/* Pickle Arcade daily leaderboard.
   One board per game per day (US Central). After a daily round, players can post a nickname and see today's top 10.
   Reads each game's own result share box. Never touches game state, scoring or the game's localStorage keys.
   Load on a game page with a script tag: src="../leaderboard.js" data-game="slug" defer
   Load on the boards page with: src="../leaderboard.js" data-page="all" defer
   Only the public project URL and publishable key live here. The database enforces score ranges, one entry per
   name per game per day, a name filter, a rate limit, and insert/read only. */
(function () {
  "use strict";
  var API = "https://qkvxzcrpgxivuvzptwzq.supabase.co/rest/v1/scores";
  var KEY = "sb_publishable_FcDEuF1AOC5HgzFGrEUmdA_giruVnns";
  var me = document.currentScript;
  var slug = (me && me.getAttribute("data-game")) || "";
  var pageAll = me && me.getAttribute("data-page") === "all";
  var BOARDS = "../leaderboards/";

  /* ---------- per-game rules: how to read today's daily score from the share text ---------- */
  function num(t, re) { var m = t.match(re); return m ? +m[1] : null; }
  function gv(name) { try { return Function("return typeof " + name + " !== 'undefined' ? " + name + " : undefined")(); } catch (e) { return undefined; } }

  var GAMES = {
    "real-or-fake": { name: "Real or Fake", unit: "/10", box: "#sharebox",
      read: function (t) {
        var no = num(t, /No\.\s*(\d+)/), today = gv("todayNo");
        if (no == null || (today != null && no !== today + 1)) return { why: "Only today's puzzle goes on the leaderboard." };
        var s = num(t, /(\d+)\/10\b/); return s == null ? null : { score: s };
      } },
    "fandom-trivia": { name: "Fandom Trivia", unit: " pts", box: "textarea#share",
      read: function (t) {
        var s = num(t, /(\d+)\/\d+ pts/), id = (t.match(/fandom-trivia\/#([a-z0-9-]+)/) || [])[1];
        return s == null || !id ? null : { score: s, detail: id };
      } },
    "emoji-movie-night": { name: "Emoji Movie Night", unit: "/38", box: "#sb",
      read: function (t) {
        if (!/^Emoji Movie Night · /.test(t)) return { why: "Only today's round goes on the leaderboard, not free play." };
        var s = num(t, /(\d+)\/38 points/); return s == null ? null : { score: s };
      } },
    "higher-or-lower": { name: "Higher or Lower", unit: "/10", box: "#sh",
      read: function (t) {
        if (!/Higher or Lower #\d+/.test(t)) return { why: "Only the daily round goes on the leaderboard, not free play." };
        var s = num(t, /(\d+)\/10\s*\n/); return s == null ? null : { score: s };
      } },
    "who-said-it": { name: "Who Said It?", unit: " pts", box: "#sh",
      read: function (t) {
        if (!/Who Said It\? #\d+/.test(t)) return { why: "Only the daily round goes on the leaderboard, not free play." };
        var s = num(t, /(\d+) pts/); return s == null ? null : { score: s };
      } }
  };
  var ORDER = ["real-or-fake", "emoji-movie-night", "higher-or-lower", "who-said-it", "fandom-trivia"];

  /* ---------- small helpers ---------- */
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function today() {
    try { return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Chicago", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date()); }
    catch (e) { return new Date().toISOString().slice(0, 10); }
  }
  function niceDay(d) { var p = d.split("-").map(Number); return new Date(p[0], p[1] - 1, p[2]).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" }); }
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem("pk-lb:" + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem("pk-lb:" + k, JSON.stringify(v)); } catch (e) {} }
  };
  function showTitle(id) {
    var shows = gv("SHOWS");
    if (shows && shows.length) for (var i = 0; i < shows.length; i++) if (shows[i].id === id) return shows[i].title;
    return id.replace(/-/g, " ").replace(/\b\w/g, function (c) { return c.toUpperCase(); });
  }
  function headers(extra) {
    var h = { apikey: KEY, "Content-Type": "application/json" };
    for (var k in extra || {}) h[k] = extra[k];
    return h;
  }
  function get(q, extra) {
    return fetch(API + "?" + q, { headers: headers(extra) }).then(function (r) {
      if (!r.ok) throw new Error("http " + r.status);
      var range = r.headers.get("content-range"), total = range ? +range.split("/")[1] : null;
      return r.json().then(function (rows) { return { rows: rows, total: total }; });
    });
  }
  function top(game, day, n) {
    return get("select=id,nickname,score,detail,created_at&game=eq." + game + "&day=eq." + day +
      "&order=score.desc,created_at.asc&limit=" + (n || 10), { Prefer: "count=exact" });
  }
  function rankOf(entry) {
    var ts = encodeURIComponent(entry.created_at);
    return get("select=id&game=eq." + entry.game + "&day=eq." + entry.day +
      "&or=(score.gt." + entry.score + ",and(score.eq." + entry.score + ",created_at.lt." + ts + "))&limit=1",
      { Prefer: "count=exact" }).then(function (r) { return (r.total || 0) + 1; });
  }
  function post(row) {
    return fetch(API, { method: "POST", headers: headers({ Prefer: "return=representation" }), body: JSON.stringify(row) })
      .then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (b) {
          if (r.ok) return Array.isArray(b) ? b[0] : b;
          var err = new Error((b && b.message) || "http " + r.status); err.code = b && b.code; err.detail = (b && b.message) || ""; throw err;
        });
      });
  }

  /* ---------- name check (the database runs a stricter one too) ---------- */
  var NAME_RE = /^[A-Za-z0-9][A-Za-z0-9 _.\-]{1,14}[A-Za-z0-9]$/;
  var BAD = ["fuck", "shit", "cunt", "nigg", "fag", "bitch", "whore", "slut", "rape", "nazi", "hitler", "pussy", "porn", "penis", "twat", "wank", "retard", "asshole", "dick", "cock", "tits"];
  function nameProblem(n) {
    if (n.length < 3 || n.length > 16) return "Use 3 to 16 characters.";
    if (!NAME_RE.test(n) || /\s{2,}/.test(n)) return "Letters, numbers, spaces, dots, dashes and underscores only.";
    var sq = n.toLowerCase().replace(/0/g, "o").replace(/1/g, "i").replace(/3/g, "e").replace(/4/g, "a").replace(/5/g, "s").replace(/[^a-z]/g, "");
    for (var i = 0; i < BAD.length; i++) if (sq.indexOf(BAD[i]) >= 0) return "Keep it friendly. Try another name.";
    return "";
  }
  function serverProblem(e) {
    if (e.code === "23505") return "Someone already posted as that name today. Try another.";
    if (e.code === "P0001") return "Too many scores from here. Try again in a few minutes.";
    if (e.code === "23514" && /nickname/.test(e.detail)) return "Keep it friendly. Try another name.";
    if (e.code === "23514") return "That score doesn't look right, so it wasn't posted.";
    return "Couldn't reach the leaderboard. Check your connection and try again.";
  }

  /* ---------- styles ---------- */
  var CSS = ".pk-lb{width:100%;text-align:left;background:var(--panel-2,#22103F);border:2px solid var(--gold,#FFC83D);border-radius:10px;box-shadow:4px 4px 0 var(--hard,#0B0414);padding:14px;display:flex;flex-direction:column;gap:10px;color:var(--ink,#F6F1FF)}" +
    ".pk-lb h3{font-family:var(--f-pixel,monospace);font-weight:400;font-size:12px;line-height:1.5;color:var(--lime,#A3E635);margin:0;text-transform:uppercase;letter-spacing:0}" +
    ".pk-lb .pk-sub{font-size:14px;color:var(--muted,#C9BCE6);margin:0}" +
    ".pk-lb form{display:flex;gap:8px;flex-wrap:wrap}" +
    ".pk-lb input{flex:1 1 160px;min-width:0;font:inherit;font-size:16px;padding:10px 12px;border-radius:8px;border:2px solid var(--line,#7E62AE);background:var(--bg,#1B0B2E);color:var(--ink,#F6F1FF)}" +
    ".pk-lb input:focus{border-color:var(--lime,#A3E635);outline:none}" +
    ".pk-lb button{font-family:var(--f-display,system-ui);font-weight:700;font-size:16px;padding:10px 16px;border-radius:8px;border:2px solid var(--hard,#0B0414);background:var(--lime,#A3E635);color:var(--hi-ink,#1B0B2E);box-shadow:3px 3px 0 var(--hard,#0B0414);cursor:pointer}" +
    ".pk-lb button:disabled{opacity:.6;cursor:default}" +
    ".pk-lb .pk-err{color:var(--no,#FF8A8A);font-size:14px;margin:0;min-height:1em}" +
    ".pk-lb ol{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:4px}" +
    ".pk-lb li{display:grid;grid-template-columns:2.2em 1fr auto;gap:8px;align-items:baseline;padding:6px 8px;border-radius:6px;background:rgba(255,255,255,.04);font-size:15px}" +
    ".pk-lb li .r{font-family:var(--f-mono,monospace);color:var(--gold,#FFC83D);font-weight:700}" +
    ".pk-lb li .n{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}" +
    ".pk-lb li .n small{display:block;color:var(--muted,#C9BCE6);font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
    ".pk-lb li .s{font-family:var(--f-mono,monospace);font-weight:700}" +
    ".pk-lb li.me{background:var(--lime,#A3E635);color:var(--hi-ink,#1B0B2E)}" +
    ".pk-lb li.me .r,.pk-lb li.me small{color:var(--hi-ink,#1B0B2E)}" +
    ".pk-lb .pk-you{font-family:var(--f-display,system-ui);font-weight:700;font-size:18px;color:var(--gold,#FFC83D);margin:0}" +
    ".pk-lb .pk-empty{font-size:14px;color:var(--muted,#C9BCE6);margin:0}" +
    ".pk-lb a{color:var(--lime,#A3E635);font-weight:700}" +
    "details.pk-lb{padding:0}details.pk-lb>summary{cursor:pointer;padding:12px 14px;font-family:var(--f-pixel,monospace);font-size:12px;line-height:1.5;color:var(--gold,#FFC83D);text-transform:uppercase;list-style:none}" +
    "details.pk-lb>summary::-webkit-details-marker{display:none}details.pk-lb>summary::after{content:' ▸'}details.pk-lb[open]>summary::after{content:' ▾'}" +
    "details.pk-lb>.pk-in{padding:0 14px 14px;display:flex;flex-direction:column;gap:10px}" +
    ".pk-boards{display:grid;gap:16px}";
  function addCss() {
    if (document.getElementById("pk-lb-css")) return;
    var s = document.createElement("style"); s.id = "pk-lb-css"; s.textContent = CSS; document.head.appendChild(s);
  }

  /* ---------- rendering ---------- */
  function listHtml(game, rows, mineId) {
    if (!rows.length) return '<p class="pk-empty">No scores yet today. Be the first pickle on the board.</p>';
    var G = GAMES[game];
    return "<ol>" + rows.map(function (r, i) {
      return '<li class="' + (r.id === mineId ? "me" : "") + '"><span class="r">#' + (i + 1) + '</span><span class="n">' + esc(r.nickname) +
        (r.detail ? "<small>" + esc(showTitle(r.detail)) + "</small>" : "") + '</span><span class="s">' + r.score + G.unit + "</span></li>";
    }).join("") + "</ol>";
  }
  function fill(el, game, mine) {
    var day = (mine && mine.day) || today();
    el.innerHTML = '<p class="pk-empty">Loading today\'s top 10…</p>';
    return top(game, day, 10).then(function (res) {
      var html = listHtml(game, res.rows, mine && mine.id);
      var shown = mine && res.rows.some(function (r) { return r.id === mine.id; });
      if (mine && !shown) {
        return rankOf(Object.assign({ game: game }, mine)).then(function (rank) {
          el.innerHTML = html + '<ol><li class="me"><span class="r">#' + rank + '</span><span class="n">' + esc(mine.nickname) + '</span><span class="s">' + mine.score + GAMES[game].unit + "</span></li></ol>";
          return { rank: rank, total: res.total };
        });
      }
      el.innerHTML = html;
      var rank = shown ? res.rows.findIndex(function (r) { return r.id === mine.id; }) + 1 : null;
      return { rank: rank, total: res.total };
    }).catch(function () {
      el.innerHTML = '<p class="pk-err">Couldn\'t load the leaderboard right now.</p>';
      return null;
    });
  }

  /* The panel under a finished round */
  function resultPanel(game, got) {
    var G = GAMES[game];
    var wrap = document.createElement("section");
    wrap.className = "pk-lb"; wrap.setAttribute("aria-label", "Today's leaderboard");
    var day = today(), saved = store.get(game + ":" + day, null);
    if (got.why) {
      wrap.innerHTML = "<h3>🏆 Today's top</h3><p class=\"pk-sub\">" + esc(got.why) + '</p><div class="pk-list"></div><p class="pk-sub"><a href="' + BOARDS + '">All leaderboards</a></p>';
      fill(wrap.querySelector(".pk-list"), game, saved);
      return wrap;
    }
    if (saved) { showPosted(wrap, game, saved); return wrap; }
    wrap.innerHTML = "<h3>🏆 Post to today's leaderboard</h3>" +
      '<p class="pk-sub">You scored <b>' + got.score + G.unit + "</b>" + (got.detail ? " on " + esc(showTitle(got.detail)) : "") +
      ". Pick a nickname. No sign-up, and one post per name per day" + (game === "fandom-trivia" ? ", so post your best round." : ".") + "</p>" +
      '<form novalidate><label class="pk-sub" for="pk-name" style="position:absolute;left:-9999px">Nickname</label>' +
      '<input id="pk-name" name="nick" maxlength="16" autocomplete="nickname" autocapitalize="off" spellcheck="false" placeholder="Nickname, 3 to 16 characters">' +
      '<button type="submit">Post my score</button></form><p class="pk-err" aria-live="polite"></p>' +
      '<div class="pk-list"></div>';
    var input = wrap.querySelector("input"), btn = wrap.querySelector("button"), err = wrap.querySelector(".pk-err");
    input.value = store.get("name", "");
    fill(wrap.querySelector(".pk-list"), game, null);
    wrap.querySelector("form").addEventListener("submit", function (e) {
      e.preventDefault();
      var n = input.value.trim().replace(/\s+/g, " ");
      var p = nameProblem(n);
      if (p) { err.textContent = p; input.focus(); return; }
      err.textContent = ""; btn.disabled = true; btn.textContent = "Posting…";
      var row = { game: game, nickname: n, score: got.score };
      if (got.detail) row.detail = got.detail;
      post(row).then(function (saved) {
        var entry = { id: saved.id, day: saved.day, created_at: saved.created_at, nickname: saved.nickname, score: saved.score };
        store.set("name", n);
        store.set(game + ":" + saved.day, entry);
        showPosted(wrap, game, entry);
      }).catch(function (e2) {
        err.textContent = serverProblem(e2); btn.disabled = false; btn.textContent = "Post my score";
      });
    });
    return wrap;
  }
  function showPosted(wrap, game, entry) {
    wrap.innerHTML = "<h3>🏆 Today's top</h3><p class=\"pk-you\" aria-live=\"polite\"></p><div class=\"pk-list\"></div>" +
      '<p class="pk-sub">Posted as <b>' + esc(entry.nickname) + "</b>. New board tomorrow. <a href=\"" + BOARDS + '">All leaderboards</a></p>';
    fill(wrap.querySelector(".pk-list"), game, entry).then(function (r) {
      if (r && r.rank) wrap.querySelector(".pk-you").textContent = "You're #" + r.rank + " of " + r.total + " today 🥒";
    });
  }

  /* The "Today's top" drawer on every game page, above the footer */
  function drawer(game) {
    var d = document.createElement("details");
    d.className = "pk-lb pk-drawer";
    d.innerHTML = "<summary>🏆 Today's top 10 · " + esc(niceDay(today())) + '</summary><div class="pk-in"><div class="pk-list"></div><p class="pk-sub">Finish today\'s ' +
      (game === "fandom-trivia" ? "round" : "daily round") + ' to post your score. <a href="' + BOARDS + '">All leaderboards</a></p></div>';
    var loaded = false;
    d.addEventListener("toggle", function () {
      if (d.open && !loaded) { loaded = true; fill(d.querySelector(".pk-list"), game, store.get(game + ":" + today(), null)); }
    });
    return d;
  }

  /* ---------- boot ---------- */
  function bootGame() {
    var G = GAMES[slug]; if (!G) return;
    addCss();
    var foot = document.querySelector("footer.foot"), stage = document.getElementById("stage");
    if (foot && foot.parentNode) foot.parentNode.insertBefore(drawer(slug), foot);
    if (!stage) return;
    var seen = null;
    function check() {
      var box = stage.querySelector(G.box);
      if (!box) { seen = null; return; }
      if (box === seen) return;
      seen = box;
      var text = box.value || box.textContent || "";
      var got = G.read(text);
      if (!got) return;
      var host = box.closest(".result") || box.parentNode;
      var old = host.querySelector(".pk-lb"); if (old) old.remove();
      host.appendChild(resultPanel(slug, got));
    }
    new MutationObserver(check).observe(stage, { childList: true, subtree: true });
    check();
  }
  function bootAll() {
    addCss();
    var host = document.getElementById("pk-boards"); if (!host) return;
    var dayEl = document.getElementById("pk-day"); if (dayEl) dayEl.textContent = niceDay(today());
    host.className = "pk-boards";
    ORDER.forEach(function (game) {
      var s = document.createElement("section"); s.className = "pk-lb";
      s.innerHTML = '<h3><a href="../' + game + '/" style="color:inherit;text-decoration:none">' + esc(GAMES[game].name) + ' ▸</a></h3><div class="pk-list"></div>';
      host.appendChild(s);
      fill(s.querySelector(".pk-list"), game, store.get(game + ":" + today(), null));
    });
  }
  function boot() { if (pageAll) bootAll(); else bootGame(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
