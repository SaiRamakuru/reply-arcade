/* Pickle Arcade brag bar.
   Watches for a game's results share box, then adds a brag line and share buttons under it.
   Reads the game's own share text and never touches game state, scoring or localStorage.
   No third-party scripts: share links are plain URLs. Load with <script src="../brag.js" data-game="slug" defer>. */
(function () {
  "use strict";
  var me = document.currentScript;
  var slug = (me && me.getAttribute("data-game")) || location.pathname.split("/").filter(Boolean)[0] || "";

  function frac(t, re) { var m = t.match(re); return m ? { n: +m[1], d: +m[2] } : null; }
  function greens(t) { return (t.match(/🟩/g) || []).length; }
  function squares(t) { return (t.match(/🟩|🟥|🟨/g) || []).length; }

  // Drop games share "🟩 1/1 · 8:30 PM ET · Nov 28" and, once both of today's drops are done, "Today: 2/2 pts".
  function drop(t) { var f = frac(t, /Today: (\d+)\/(\d+) pts/) || frac(t, /[🟩🟥🟨] (\d+)\/(\d+) · /); return f && { r: f.n / f.d, s: f.n + "/" + f.d }; }
  var GAMES = {
    "real-or-fake": { box: "#sharebox", hide: ["#pkd-copy"], name: function () { return "Real or Fake"; }, score: drop },
    "fandom-trivia": { box: "textarea#share", hide: ["#pkd-copy"],
      name: function (t) { var m = t.match(/Fandom Trivia 📺 (.+?)(?: · Drop|$)/m); return m ? "Fandom Trivia (" + m[1].trim() + ")" : "Fandom Trivia"; }, score: drop },
    "emoji-movie-night": { box: "#sb", hide: ["#pkd-copy"], name: function (t) { var m = /^Emoji Movie Night (Telugu|Hindi|Tamil|Kannada)\b/.exec(t); return m ? "Emoji Movie Night (" + m[1] + ")" : "Emoji Movie Night"; }, score: drop },
    "reel-pickle": { box: "#sb", hide: ["#copy"],
      name: function (t) { var m = /Reel Pickle (\w+) #/.exec(t); return m ? "Reel Pickle (" + m[1] + ")" : "Reel Pickle"; },
      score: function (t) { var f = frac(t, /Today: (\d+)\/(16) pts/) || frac(t, /(\d+)\/(8) pts/); return f && { r: f.n / f.d, s: f.n + "/" + f.d }; } },
    "cricket-cards": { box: "#sb", hide: ["#copy"],
      name: function (t) { var m = /Cricket Cards (Men|Women) #/.exec(t); return m ? "Cricket Cards (" + m[1] + ")" : "Cricket Cards"; },
      score: function (t) { var f = frac(t, /Today: (\d+)\/(16) pts/) || frac(t, /(\d+)\/(8) pts/); return f && { r: f.n / f.d, s: f.n + "/" + f.d }; } },
    "football-cards": { box: "#sb", hide: ["#copy"],
      name: function (t) { var m = /Football Cards (Men) #/.exec(t); return m ? "Football Cards (" + m[1] + ")" : "Football Cards"; },
      score: function (t) { var f = frac(t, /Today: (\d+)\/(16) pts/) || frac(t, /(\d+)\/(8) pts/); return f && { r: f.n / f.d, s: f.n + "/" + f.d }; } },
    "basketball-cards": { box: "#sb", hide: ["#copy"],
      name: function (t) { var m = /Basketball Cards (Men) #/.exec(t); return m ? "Basketball Cards (" + m[1] + ")" : "Basketball Cards"; },
      score: function (t) { var f = frac(t, /Today: (\d+)\/(16) pts/) || frac(t, /(\d+)\/(8) pts/); return f && { r: f.n / f.d, s: f.n + "/" + f.d }; } },
    "gridiron-cards": { box: "#sb", hide: ["#copy"],
      name: function (t) { var m = /Gridiron Cards (Pro) #/.exec(t); return m ? "Gridiron Cards (" + m[1] + ")" : "Gridiron Cards"; },
      score: function (t) { var f = frac(t, /Today: (\d+)\/(16) pts/) || frac(t, /(\d+)\/(8) pts/); return f && { r: f.n / f.d, s: f.n + "/" + f.d }; } },
    "baseball-cards": { box: "#sb", hide: ["#copy"],
      name: function (t) { var m = /Baseball Cards (Hitters|Pitchers) #/.exec(t); return m ? "Baseball Cards (" + m[1] + ")" : "Baseball Cards"; },
      score: function (t) { var f = frac(t, /Today: (\d+)\/(16) pts/) || frac(t, /(\d+)\/(8) pts/); return f && { r: f.n / f.d, s: f.n + "/" + f.d }; } },
    "tennis-cards": { box: "#sb", hide: ["#copy"],
      name: function (t) { var m = /Tennis Cards (Men|Women) #/.exec(t); return m ? "Tennis Cards (" + m[1] + ")" : "Tennis Cards"; },
      score: function (t) { var f = frac(t, /Today: (\d+)\/(16) pts/) || frac(t, /(\d+)\/(8) pts/); return f && { r: f.n / f.d, s: f.n + "/" + f.d }; } },
    "grand-prix-cards": { box: "#sb", hide: ["#copy"],
      name: function (t) { var m = /Grand Prix Cards (Drivers) #/.exec(t); return m ? "Grand Prix Cards (" + m[1] + ")" : "Grand Prix Cards"; },
      score: function (t) { var f = frac(t, /Today: (\d+)\/(16) pts/) || frac(t, /(\d+)\/(8) pts/); return f && { r: f.n / f.d, s: f.n + "/" + f.d }; } },
    "higher-or-lower": { box: "#sh", hide: ["#pkd-copy"], name: function () { return "Higher or Lower"; },
      score: function (t) { var f = drop(t); if (f) f.v = "called"; return f; } },
    "who-said-it": { box: "#sh", hide: ["#pkd-copy"], name: function () { return "Who Said It?"; }, score: drop }
  };
  var G = GAMES[slug];
  if (!G) return;

  function bragLine(t) {
    var name = G.name(t), sc = G.score(t);
    if (!sc) return "I just played " + name + " on Pickle Arcade 🥒 Can you beat me?";
    if (sc.r >= 1) return "I aced " + name + " with " + sc.s + " 🥒 Beat that.";
    if (sc.r < 0.4) return "I got into a pickle on " + name + " with " + sc.s + " 🥒 Can you do better?";
    return "I " + (sc.v || "scored") + " " + sc.s + " on " + name + " 🥒 Can you beat me?";
  }

  var CSS = ".pk-brag{display:flex;flex-direction:column;gap:10px;width:100%;margin:4px 0 2px;text-align:left}" +
    ".pk-brag .pk-h{font-family:var(--f-pixel,monospace);font-size:11px;color:var(--lime,#A3E635);letter-spacing:0;margin:0;text-transform:uppercase}" +
    ".pk-brag .pk-line{font-family:var(--f-display,system-ui);font-weight:700;font-size:18px;line-height:1.3;color:var(--gold,#FFC83D);margin:0}" +
    ".pk-brag .pk-main{display:grid;grid-template-columns:1fr 1fr;gap:10px}" +
    ".pk-brag .pk-main .btn{width:100%;margin:0}" +
    ".pk-brag .pk-soc{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}" +
    "@media (max-width:420px){.pk-brag .pk-soc{grid-template-columns:1fr 1fr}}" +
    ".pk-brag .pk-s{display:flex;align-items:center;justify-content:center;gap:7px;min-height:44px;padding:8px 6px;border:2px solid var(--line,#7E62AE);border-radius:8px;background:var(--paper,#2C1650);color:var(--ink,#F6F1FF);" +
      "font-family:var(--f-display,system-ui);font-weight:700;font-size:15px;text-decoration:none;box-shadow:0 3px 0 var(--hard,#0B0414);transition:transform .08s}" +
    ".pk-brag .pk-s:hover{border-color:var(--lime,#A3E635)}" +
    ".pk-brag .pk-s:active{transform:translateY(2px);box-shadow:0 1px 0 var(--hard,#0B0414)}" +
    ".pk-brag .pk-s i{width:10px;height:10px;flex:none;box-shadow:2px 2px 0 var(--hard,#0B0414)}" +
    ".pk-brag .pk-ok{font-family:var(--f-mono,monospace);font-size:13px;color:var(--ok,#6EE7A0);min-height:1.2em;margin:0}" +
    ".pk-brag .pk-pts{font-size:14px;line-height:1.4;color:var(--muted,#C9BCE6);margin:0}" +
    ".pk-brag .pk-pts a{color:var(--gold,#FFC83D);font-weight:700;text-decoration:none;white-space:nowrap}" +
    ".pk-brag .pk-thx{color:var(--ink,#F6F1FF)}" +
    ".pk-brag .pk-save a.pk-skip{color:var(--muted,#C9BCE6);font-weight:400;text-decoration:underline;margin-left:6px}" +
    "@media (prefers-reduced-motion:reduce){.pk-brag .pk-s{transition:none}}";

  function addStyle() {
    if (document.getElementById("pk-brag-css")) return;
    var s = document.createElement("style"); s.id = "pk-brag-css"; s.textContent = CSS; document.head.appendChild(s);
  }

  function copy(text, box, done) {
    function fallback() {
      try { box.focus(); box.select(); if (document.execCommand("copy")) return done("Copied. Paste it anywhere."); } catch (e) {}
      done("Selected. Press copy on your keyboard or phone.");
    }
    try { navigator.clipboard.writeText(text).then(function () { done("Copied. Paste it anywhere."); }, fallback); } catch (e) { fallback(); }
  }

  function el(tag, attrs, text) {
    var e = document.createElement(tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (text != null) e.textContent = text;
    return e;
  }

  /* GoatCounter event "finished/<game>" once per finished drop (today's or an earlier one).
     A replay or reload of a drop already counted on this device is not counted again.
     Sends only the game name: no drop, score, nickname or code. */
  function countFinished(dropKey) {
    if (!/#\d+/.test(dropKey)) return;
    var KEY = "pk-gc:finished", list = [], k = slug + "|" + dropKey.slice(0, 80);
    try { list = JSON.parse(localStorage.getItem(KEY) || "[]"); if (!Array.isArray(list)) list = []; } catch (e) { list = []; }
    if (list.indexOf(k) >= 0) return;
    var tries = 0;
    (function send() {
      var gc = window.goatcounter;
      if (!gc || typeof gc.count !== "function") { if (++tries < 20) setTimeout(send, 500); return; }
      try {
        gc.count({ path: "finished/" + slug, title: "Finished drop: " + G.name(""), event: true });
        list.push(k); if (list.length > 400) list = list.slice(-400);
        localStorage.setItem(KEY, JSON.stringify(list));
      } catch (e) {}
    })();
  }

  function enhance(box) {
    if (box.getAttribute("data-brag")) return;
    box.setAttribute("data-brag", "1");
    var base = box.value.trim();
    countFinished((base.split("\n")[0] || "").replace(/ · earlier drop$/, "").trim());
    var links = base.match(/https?:\/\/\S+/g) || [];
    var link = links.length ? links[links.length - 1] : location.href.split(/[?#]/)[0];
    var brag = bragLine(base);
    // Pickle Points: tag the site links with this player's referral code, so friends who play count for them.
    var PP = window.PicklePoints;
    if (PP) {
      base = base.replace(/https?:\/\/(?:www\.)?pickle-arcade\.com\/[^\s]*/g, function (u) { return PP.tag(u); });
      link = PP.tag(link);
    }
    var full = brag + "\n" + base;
    var enc = encodeURIComponent;
    // Source tags: each button sends links tagged with where they were shared (utm_source), so GoatCounter
    // shows which channel brings friends in. Campaign "player-share" keeps these apart from our own posts.
    function src(u, s) {
      try { var x = new URL(u); x.searchParams.set("utm_source", s); x.searchParams.set("utm_campaign", "player-share"); return x.href; }
      catch (e) { return u; }
    }
    function srcText(t, s) { return t.replace(/https?:\/\/(?:www\.)?pickle-arcade\.com\/[^\s]*/g, function (u) { return src(u, s); }); }
    var fullCopy = srcText(full, "copy"), fullShare = srcText(full, "share");

    box.value = fullCopy;
    box.rows = Math.max(box.rows || 3, full.split("\n").length);

    // The bar's Copy replaces the game's own copy button, so hide that one (and let its row-mates fill the row).
    G.hide.forEach(function (sel) {
      var b = document.querySelector(sel);
      if (!b || b === box) return;
      b.style.display = "none";
      var row = b.parentNode;
      if (row && row.classList && row.classList.contains("row2")) {
        [].forEach.call(row.children, function (c) { if (c.style.display !== "none") c.style.gridColumn = "1 / -1"; });
      }
      if (row && row.classList && row.classList.contains("row") && ![].some.call(row.children, function (c) { return c.style.display !== "none" && !c.hidden; })) row.style.display = "none";
    });

    var wrap = el("div", { "class": "pk-brag", role: "group", "aria-label": "Share your score" });
    wrap.appendChild(el("p", { "class": "pk-h" }, "Brag about it"));
    wrap.appendChild(el("p", { "class": "pk-line" }, brag));

    var main = el("div", { "class": "pk-main" });
    var shareBtn = el("button", { type: "button", "class": "btn" }, "📲 Share");
    var copyBtn = el("button", { type: "button", "class": "btn alt" }, "📋 Copy");
    main.appendChild(shareBtn); main.appendChild(copyBtn);
    wrap.appendChild(main);

    var soc = el("div", { "class": "pk-soc" });
    [
      ["X", "#F6F1FF", "https://twitter.com/intent/tweet?text=" + enc(srcText(full, "x"))],
      ["WhatsApp", "#25D366", "https://wa.me/?text=" + enc(srcText(full, "whatsapp"))],
      ["Facebook", "#4C8DF6", "https://www.facebook.com/sharer/sharer.php?u=" + enc(src(link, "facebook"))],
      ["Reddit", "#FF5700", "https://www.reddit.com/submit?url=" + enc(src(link, "reddit")) + "&title=" + enc(brag)]
    ].forEach(function (s) {
      var a = el("a", { "class": "pk-s", href: s[2], target: "_blank", rel: "noopener noreferrer", "aria-label": "Share on " + s[0] });
      var dot = el("i", { "aria-hidden": "true" }); dot.style.background = s[1];
      a.appendChild(dot); a.appendChild(document.createTextNode(s[0]));
      soc.appendChild(a);
    });
    wrap.appendChild(soc);

    var ok = el("p", { "class": "pk-ok", role: "status", "aria-live": "polite" });
    wrap.appendChild(ok);
    function say(m) { ok.textContent = m; }

    copyBtn.addEventListener("click", function () { copy(fullCopy, box, say); });
    shareBtn.addEventListener("click", function () {
      if (navigator.share) {
        navigator.share({ text: fullShare }).then(function () { say("Shared. Nice."); }, function (e) {
          if (!e || e.name !== "AbortError") copy(fullCopy, box, say);
        });
      } else copy(fullCopy, box, say);
    });

    if (PP) {
      var pts = el("p", { "class": "pk-pts" }), ptsText = document.createTextNode("🥒 Friends who play from your link earn you 50 Pickle Points. ");
      pts.appendChild(ptsText);
      pts.appendChild(el("a", { href: new URL("points/" + (PP.live ? "" : "index.html"), PP.base).href }, "My points ▸"));
      wrap.appendChild(pts);
      // This drop: +2 Pickle Points, once per drop, up to 20 a day, today's drops only. The drop is the share text's first line (game, category, #N).
      var head = base.split("\n")[0] || "", earlier = / · earlier drop$/.test(head), dropKey = head.replace(/ · earlier drop$/, "").trim();
      if (PP.play && /#\d+/.test(dropKey)) PP.play(slug, dropKey, earlier).then(function (r) {
        if (!r) return;
        var e = PP.earn || { drop: 2, dayCap: 20 };
        ptsText.nodeValue = r.earlier ? "🥒 Earlier drops are practice, so no points. Today's drops earn " + e.drop + " each. "
          : r.added ? "🥒 +" + e.drop + " Pickle Points for this drop. Friends who play from your link earn you 50. "
          : r.today >= e.dayCap / e.drop ? "🥒 You've earned today's " + e.dayCap + " play points. Friends who play from your link still earn you 50. "
          : "🥒 This drop's points are in. Friends who play from your link earn you 50. ";
      });
      // After the 3rd finished drop: one quiet line offering the free email login, until saved or skipped.
      if (PP.askSave && PP.askSave()) {
        var sv = el("p", { "class": "pk-pts pk-save" });
        sv.appendChild(document.createTextNode("💾 Keep your points on any phone with a free email login. "));
        sv.appendChild(el("a", { href: new URL("points/" + (PP.live ? "" : "index.html") + "#save", PP.base).href }, "Save my points ▸"));
        sv.appendChild(document.createTextNode(" "));
        var skip = el("a", { href: "#", "class": "pk-skip" }, "Not now");
        skip.addEventListener("click", function (e) {
          e.preventDefault(); PP.skipSave();
          sv.style.minHeight = sv.offsetHeight + "px";   // keep the line's height so nothing below moves
          sv.textContent = "💾 No problem. You can save them any time from My points.";
        });
        sv.appendChild(skip);
        wrap.appendChild(sv);
      }
      PP.finished(slug).then(function (c) {
        if (!c) return;
        var note = el("p", { "class": "pk-pts pk-thx" }, "🥒 You came in on " + c.by + "'s link, so they just earned 50 Pickle Points. Share yours to earn your own.");
        wrap.insertBefore(note, pts);
      });
      PP.register();
    }
    box.parentNode.insertBefore(wrap, box.nextSibling);
  }

  function scan() {
    var b = document.querySelector(G.box);
    if (b && b.tagName === "TEXTAREA" && !b.getAttribute("data-brag")) enhance(b);
  }

  function start() {
    addStyle(); scan();
    new MutationObserver(scan).observe(document.body, { childList: true, subtree: true });
  }
  if (document.body) start(); else document.addEventListener("DOMContentLoaded", start);
})();
