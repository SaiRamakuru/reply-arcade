/* Pickle Arcade daily leaderboard.
   One board per game per game day. A day starts with its 11:30 AM US Eastern drop and runs until the next one. After both of today's drops, players can post a nickname and see today's top 10.
   Reads each game's own result share box. Never touches game state, scoring or the game's localStorage keys.
   Load on a game page with a script tag: src="../leaderboard.js" data-game="slug" defer
   Load on the boards page with: src="../leaderboard.js" data-page="all" defer
   Load on the home page with: src="leaderboard.js" data-page="home" defer (adds a crowned-pickle button to the nav that opens Hot Pickle)
   Hot Pickle: each daily game scores up to 100 (your score as a share of that game's max), summed per nickname per day.
   Only the public project URL and publishable key live here. The database enforces score ranges, one entry per
   name per game per day, a name filter, a rate limit, and insert/read only. */
(function () {
  "use strict";
  var API = "https://qkvxzcrpgxivuvzptwzq.supabase.co/rest/v1/scores";
  var KEY = "sb_publishable_FcDEuF1AOC5HgzFGrEUmdA_giruVnns";
  var me = document.currentScript;
  var slug = (me && me.getAttribute("data-game")) || "";
  var pageMode = (me && me.getAttribute("data-page")) || "";
  var pageAll = pageMode === "all", pageHome = pageMode === "home";
  var HOT = "https://qkvxzcrpgxivuvzptwzq.supabase.co/rest/v1/rpc/hot_pickle";
  var BOARDS = pageHome ? "leaderboards/" : "../leaderboards/";

  /* ---------- per-game rules: how to read today's daily score from the share text ---------- */
  function num(t, re) { var m = t.match(re); return m ? +m[1] : null; }
  function gv(name) { try { return Function("return typeof " + name + " !== 'undefined' ? " + name + " : undefined")(); } catch (e) { return undefined; } }

  /* Drop games post a day score: today's two drops added up, from the "Today: x/y pts" line. Archive plays never post. */
  function dropDay(t, max) {
    if (/ · (archive|earlier drop)/.test(t)) return { why: "Earlier drops are practice. Only today's two drops go on the leaderboard." };
    var s = num(t, new RegExp("Today: (\\d+)\\/" + 2 * max + " pts"));
    return s == null ? { why: "Play both of today's drops to post your day score." } : { score: s };
  }
  var GAMES = {
    "real-or-fake": { name: "Real or Fake", unit: "/2", max: 2, box: "#sharebox",
      read: function (t) { return dropDay(t, 1); } },
    "fandom-trivia": { name: "Fandom Trivia", unit: "/2", max: 2, box: "textarea#share",
      read: function (t) {
        var r = dropDay(t, 1), id = (t.match(/fandom-trivia\/(?:\?pp=[a-z0-9]+)?#([a-z0-9-]+)/) || [])[1];
        if (r.score == null) return r;
        return id ? { score: r.score, detail: id } : null;
      } },
    "emoji-movie-night": { name: "Emoji Movie Night", unit: "/10", max: 10, box: "#sb",
      route: function (t) { return /(^|\n)Emoji Movie Night Telugu\b/.test(t) ? "emoji-movie-night-telugu" : /(^|\n)Emoji Movie Night Hindi\b/.test(t) ? "emoji-movie-night-hindi" : /(^|\n)Emoji Movie Night Tamil\b/.test(t) ? "emoji-movie-night-tamil" : /(^|\n)Emoji Movie Night Kannada\b/.test(t) ? "emoji-movie-night-kannada" : null; },
      read: function (t) { return dropDay(t, 5); } },
    "emoji-movie-night-hindi": { name: "Emoji Movie Night · Hindi", unit: "/10", max: 10, box: "#sb", page: "emoji-movie-night/#hindi",
      read: function (t) { return dropDay(t, 5); } },
    "emoji-movie-night-tamil": { name: "Emoji Movie Night · Tamil", unit: "/10", max: 10, box: "#sb", page: "emoji-movie-night/#tamil",
      read: function (t) { return dropDay(t, 5); } },
    "emoji-movie-night-kannada": { name: "Emoji Movie Night · Kannada", unit: "/10", max: 10, box: "#sb", page: "emoji-movie-night/#kannada",
      read: function (t) { return dropDay(t, 5); } },
    "emoji-movie-night-telugu": { name: "Emoji Movie Night · Telugu", unit: "/10", max: 10, box: "#sb", page: "emoji-movie-night/#telugu",
      read: function (t) { return dropDay(t, 5); } },
    "higher-or-lower": { name: "Higher or Lower", unit: "/2", max: 2, box: "#sh",
      read: function (t) { return dropDay(t, 1); } },
    "who-said-it": { name: "Who Said It?", unit: "/2", max: 2, box: "#sh",
      read: function (t) { return dropDay(t, 1); } },
    "pickle-jars": { name: "Pickle Jars", unit: "/12", max: 12, box: "#sb",
      read: function (t) { return dropDay(t, 6); } },
    "odd-pickle-out": { name: "Odd Pickle Out", unit: "/1000", max: 1000, box: "#opsb",
      read: function (t) { return dropDay(t, 500); } },
    "reel-pickle": { name: "Reel Pickle", unit: "/16", max: 16, box: "#sb",
      route: function (t) { return /(^|\n)Reel Pickle Telugu #/.test(t) ? "reel-pickle-telugu" : /(^|\n)Reel Pickle Hindi #/.test(t) ? "reel-pickle-hindi" : /(^|\n)Reel Pickle Tamil #/.test(t) ? "reel-pickle-tamil" : /(^|\n)Reel Pickle Kannada #/.test(t) ? "reel-pickle-kannada" : /(^|\n)Reel Pickle Malayalam #/.test(t) ? "reel-pickle-malayalam" : /(^|\n)Reel Pickle Hollywood #/.test(t) ? "reel-pickle-hollywood" : null; },
      read: function () { return { why: "Pick a cinema and play both of today's drops to post your day score." }; } },
    "reel-pickle-telugu": { name: "Reel Pickle · Telugu", unit: "/16", max: 16, box: "#sb", page: "reel-pickle/#telugu",
      read: function (t) {
        if (/ · (archive|earlier drop)/.test(t)) return { why: "Earlier drops are practice. Only today's two drops go on the leaderboard." };
        var s = num(t, /Today: (\d+)\/16 pts/);
        return s == null ? { why: "Play both of today's drops, then post your day score out of 16." } : { score: s };
      } },
    "reel-pickle-hindi": { name: "Reel Pickle · Hindi", unit: "/16", max: 16, box: "#sb", page: "reel-pickle/#hindi",
      read: function (t) {
        if (/ · (archive|earlier drop)/.test(t)) return { why: "Earlier drops are practice. Only today's two drops go on the leaderboard." };
        var s = num(t, /Today: (\d+)\/16 pts/);
        return s == null ? { why: "Play both of today's drops, then post your day score out of 16." } : { score: s };
      } },
    "reel-pickle-tamil": { name: "Reel Pickle · Tamil", unit: "/16", max: 16, box: "#sb", page: "reel-pickle/#tamil",
      read: function (t) {
        if (/ · (archive|earlier drop)/.test(t)) return { why: "Earlier drops are practice. Only today's two drops go on the leaderboard." };
        var s = num(t, /Today: (\d+)\/16 pts/);
        return s == null ? { why: "Play both of today's drops, then post your day score out of 16." } : { score: s };
      } },
    "reel-pickle-kannada": { name: "Reel Pickle · Kannada", unit: "/16", max: 16, box: "#sb", page: "reel-pickle/#kannada",
      read: function (t) {
        if (/ · (archive|earlier drop)/.test(t)) return { why: "Earlier drops are practice. Only today's two drops go on the leaderboard." };
        var s = num(t, /Today: (\d+)\/16 pts/);
        return s == null ? { why: "Play both of today's drops, then post your day score out of 16." } : { score: s };
      } },
    "reel-pickle-malayalam": { name: "Reel Pickle · Malayalam", unit: "/16", max: 16, box: "#sb", page: "reel-pickle/#malayalam",
      read: function (t) {
        if (/ · (archive|earlier drop)/.test(t)) return { why: "Earlier drops are practice. Only today's two drops go on the leaderboard." };
        var s = num(t, /Today: (\d+)\/16 pts/);
        return s == null ? { why: "Play both of today's drops, then post your day score out of 16." } : { score: s };
      } },
    "reel-pickle-hollywood": { name: "Reel Pickle · Hollywood", unit: "/16", max: 16, box: "#sb", page: "reel-pickle/#hollywood",
      read: function (t) {
        if (/ · (archive|earlier drop)/.test(t)) return { why: "Earlier drops are practice. Only today's two drops go on the leaderboard." };
        var s = num(t, /Today: (\d+)\/16 pts/);
        return s == null ? { why: "Play both of today's drops, then post your day score out of 16." } : { score: s };
      } },
    "cricket-cards": { name: "Cricket Cards", unit: "/16", max: 16, box: "#sb",
      route: function (t) { return /(^|\n)Cricket Cards Men #/.test(t) ? "cricket-cards-men" : /(^|\n)Cricket Cards Women #/.test(t) ? "cricket-cards-women" : null; },
      read: function () { return { why: "Pick men or women and play both of today's drops to post your day score." }; } },
    "cricket-cards-men": { name: "Cricket Cards · Men", unit: "/16", max: 16, box: "#sb", page: "cricket-cards/#men",
      read: function (t) {
        if (/ · (archive|earlier drop)/.test(t)) return { why: "Earlier drops are practice. Only today's two drops go on the leaderboard." };
        var s = num(t, /Today: (\d+)\/16 pts/);
        return s == null ? { why: "Play both of today's drops, then post your day score out of 16." } : { score: s };
      } },
    "cricket-cards-women": { name: "Cricket Cards · Women", unit: "/16", max: 16, box: "#sb", page: "cricket-cards/#women",
      read: function (t) {
        if (/ · (archive|earlier drop)/.test(t)) return { why: "Earlier drops are practice. Only today's two drops go on the leaderboard." };
        var s = num(t, /Today: (\d+)\/16 pts/);
        return s == null ? { why: "Play both of today's drops, then post your day score out of 16." } : { score: s };
      } },
    "football-cards": { name: "Football Cards", unit: "/16", max: 16, box: "#sb",
      route: function (t) { return /(^|\n)Football Cards Men #/.test(t) ? "football-cards-men" : null; },
      read: function () { return { why: "Play both of today's drops to post your day score." }; } },
    "football-cards-men": { name: "Football Cards · Men", unit: "/16", max: 16, box: "#sb", page: "football-cards/#men",
      read: function (t) {
        if (/ · (archive|earlier drop)/.test(t)) return { why: "Earlier drops are practice. Only today's two drops go on the leaderboard." };
        var s = num(t, /Today: (\d+)\/16 pts/);
        return s == null ? { why: "Play both of today's drops, then post your day score out of 16." } : { score: s };
      } },
    "basketball-cards": { name: "Basketball Cards", unit: "/16", max: 16, box: "#sb",
      route: function (t) { return /(^|\n)Basketball Cards Men #/.test(t) ? "basketball-cards-men" : null; },
      read: function () { return { why: "Play both of today's drops to post your day score." }; } },
    "basketball-cards-men": { name: "Basketball Cards · Men", unit: "/16", max: 16, box: "#sb", page: "basketball-cards/#men",
      read: function (t) {
        if (/ · (archive|earlier drop)/.test(t)) return { why: "Earlier drops are practice. Only today's two drops go on the leaderboard." };
        var s = num(t, /Today: (\d+)\/16 pts/);
        return s == null ? { why: "Play both of today's drops, then post your day score out of 16." } : { score: s };
      } },
    "gridiron-cards": { name: "Gridiron Cards", unit: "/16", max: 16, box: "#sb",
      route: function (t) { return /(^|\n)Gridiron Cards Pro #/.test(t) ? "gridiron-cards-pro" : null; },
      read: function () { return { why: "Play both of today's drops to post your day score." }; } },
    "gridiron-cards-pro": { name: "Gridiron Cards · Pro", unit: "/16", max: 16, box: "#sb", page: "gridiron-cards/#pro",
      read: function (t) {
        if (/ · (archive|earlier drop)/.test(t)) return { why: "Earlier drops are practice. Only today's two drops go on the leaderboard." };
        var s = num(t, /Today: (\d+)\/16 pts/);
        return s == null ? { why: "Play both of today's drops, then post your day score out of 16." } : { score: s };
      } },
    "baseball-cards": { name: "Baseball Cards", unit: "/16", max: 16, box: "#sb",
      route: function (t) { return /(^|\n)Baseball Cards Hitters #/.test(t) ? "baseball-cards-hitters" : /(^|\n)Baseball Cards Pitchers #/.test(t) ? "baseball-cards-pitchers" : null; },
      read: function () { return { why: "Pick hitters or pitchers and play both of today's drops to post your day score." }; } },
    "baseball-cards-hitters": { name: "Baseball Cards · Hitters", unit: "/16", max: 16, box: "#sb", page: "baseball-cards/#hitters",
      read: function (t) {
        if (/ · (archive|earlier drop)/.test(t)) return { why: "Earlier drops are practice. Only today's two drops go on the leaderboard." };
        var s = num(t, /Today: (\d+)\/16 pts/);
        return s == null ? { why: "Play both of today's drops, then post your day score out of 16." } : { score: s };
      } },
    "baseball-cards-pitchers": { name: "Baseball Cards · Pitchers", unit: "/16", max: 16, box: "#sb", page: "baseball-cards/#pitchers",
      read: function (t) {
        if (/ · (archive|earlier drop)/.test(t)) return { why: "Earlier drops are practice. Only today's two drops go on the leaderboard." };
        var s = num(t, /Today: (\d+)\/16 pts/);
        return s == null ? { why: "Play both of today's drops, then post your day score out of 16." } : { score: s };
      } },
    "tennis-cards": { name: "Tennis Cards", unit: "/16", max: 16, box: "#sb",
      route: function (t) { return /(^|\n)Tennis Cards Men #/.test(t) ? "tennis-cards-men" : /(^|\n)Tennis Cards Women #/.test(t) ? "tennis-cards-women" : null; },
      read: function () { return { why: "Pick men or women and play both of today's drops to post your day score." }; } },
    "tennis-cards-men": { name: "Tennis Cards · Men", unit: "/16", max: 16, box: "#sb", page: "tennis-cards/#men",
      read: function (t) {
        if (/ · (archive|earlier drop)/.test(t)) return { why: "Earlier drops are practice. Only today's two drops go on the leaderboard." };
        var s = num(t, /Today: (\d+)\/16 pts/);
        return s == null ? { why: "Play both of today's drops, then post your day score out of 16." } : { score: s };
      } },
    "tennis-cards-women": { name: "Tennis Cards · Women", unit: "/16", max: 16, box: "#sb", page: "tennis-cards/#women",
      read: function (t) {
        if (/ · (archive|earlier drop)/.test(t)) return { why: "Earlier drops are practice. Only today's two drops go on the leaderboard." };
        var s = num(t, /Today: (\d+)\/16 pts/);
        return s == null ? { why: "Play both of today's drops, then post your day score out of 16." } : { score: s };
      } },
    "grand-prix-cards": { name: "Grand Prix Cards", unit: "/16", max: 16, box: "#sb",
      route: function (t) { return /(^|\n)Grand Prix Cards Drivers #/.test(t) ? "grand-prix-cards-drivers" : null; },
      read: function () { return { why: "Play both of today's drops to post your day score." }; } },
    "grand-prix-cards-drivers": { name: "Grand Prix Cards · Drivers", unit: "/16", max: 16, box: "#sb", page: "grand-prix-cards/#drivers",
      read: function (t) {
        if (/ · (archive|earlier drop)/.test(t)) return { why: "Earlier drops are practice. Only today's two drops go on the leaderboard." };
        var s = num(t, /Today: (\d+)\/16 pts/);
        return s == null ? { why: "Play both of today's drops, then post your day score out of 16." } : { score: s };
      } }
  };
  var ORDER = ["real-or-fake", "emoji-movie-night", "emoji-movie-night-hindi", "emoji-movie-night-telugu", "emoji-movie-night-tamil", "emoji-movie-night-kannada", "higher-or-lower", "who-said-it", "pickle-jars", "odd-pickle-out", "fandom-trivia", "reel-pickle-telugu", "reel-pickle-hindi", "reel-pickle-tamil", "reel-pickle-kannada", "reel-pickle-malayalam", "reel-pickle-hollywood", "cricket-cards-men", "cricket-cards-women", "football-cards-men", "basketball-cards-men", "gridiron-cards-pro", "baseball-cards-hitters", "baseball-cards-pitchers", "tennis-cards-men", "tennis-cards-women", "grand-prix-cards-drivers"];

  /* ---------- small helpers ---------- */
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  /* ---------- House pickles: display-only mascot rivals ----------
     A few named house rivals so a quiet board never looks dead. They are drawn in the browser only:
     never stored, never posted, never counted, and they earn no Pickle Points, prizes or crowns.
     They look like any other row and take a place number like everyone else, with a small jar after the name.
     Tapping the jar says what they are. They only show on boards with 10 or fewer real players, and their
     scores always sit under the lowest real score, so every real player ranks above them.
          With no real scores yet, they show modest scores anyone can beat. Same rivals and scores all day. */
  var HOUSE = ["Dill Bot", "Sour Sam", "Gherkin Gus", "Brine Bea", "Kosher Kev"];
  var HOUSE_TIP = "House pickle: a practice rival from Pickle Arcade. Not a real player, and never earns points or prizes.";
  /* A tiny pixel pickle jar: the house pickle marker (the 🥒 badge already means 150+ Pickle Points) */
  var JAR = '<svg viewBox="0 0 8 10" width="11" height="14" shape-rendering="crispEdges" aria-hidden="true">' +
    '<path fill="#FFC83D" d="M1 0h6v2H1z"/><path fill="#C9BCE6" d="M0 2h8v8H0z"/><path fill="#2C1650" d="M1 3h6v6H1z"/><path fill="#4F8A12" d="M3 4h2v4H3z"/><path fill="#A3E635" d="M3 4h1v3H3z"/></svg>';
  function seeded(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    h = h || 1;
    return function () { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 100000) / 100000; };
  }
  /* scores: today's real scores, high to low. total: how many real scores the board has. max: the board's best possible score.
     Returns 3 house rows, or none once the board has more than 10 real players (they'd be off the top 10 anyway). */
  function housePickles(seed, scores, total, max) {
    var n = total || 0, q = Math.floor(n * 0.75), cap, lo, rnd = seeded(seed), names = HOUSE.slice();
    if (n > 10 || q > scores.length - 1 && n) return [];
    for (var i = names.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t = names[i]; names[i] = names[j]; names[j] = t; }
    if (n) { cap = Math.max(0, scores[n - 1] - 1); lo = Math.floor(cap * 0.6); } // under the lowest real score, so every real player ranks above them
    else { cap = Math.max(1, Math.round(max * 0.45)); lo = Math.round(max * 0.15); } // nobody yet: modest and beatable
    return names.slice(0, 3).map(function (nm) { return { nickname: nm, score: lo + Math.floor(rnd() * (cap - lo + 1)), house: true }; })
      .sort(function (a, b) { return b.score - a.score; });
  }
  /* Real rows keep their order. Each house row goes after every real row with the same or a higher score. */
  function withHouse(rows, house, key) {
    var out = rows.slice();
    house.forEach(function (h) {
      var i = 0;
      while (i < out.length && +out[i][key] >= h.score) i++;
      var r = { nickname: h.nickname, house: true }; r[key] = h.score;
      out.splice(i, 0, r);
    });
    // Place numbers count every row on the board. Real rows keep the server's ties, moved down by the house rows above them.
    var hb = 0;
    out.forEach(function (r, i) {
      if (r.house) { r.place = i + 1; hb++; }
      else r.place = r.rank != null ? +r.rank + hb : i + 1;
    });
    return out;
  }
  function houseAbove(house, v) { return house.filter(function (h) { return h.score > v; }).length; }
  function houseName(n) { return HOUSE.some(function (h) { return h.toLowerCase() === String(n).trim().toLowerCase(); }); }
  /* Two drops a day. Up to drop #15 (Nov 28) they landed at midnight and noon US Central.
     From #16 on they land at 11:30 AM and 8:30 PM US Eastern, daylight saving included.
     A day's first drop is the odd one, so the day pairs and the archive numbers never move. */
  var CUT = 16, DAY0 = Date.UTC(2026, 10, 21), FMT = {};
  function zoneWall(tz, t) {           // that zone's wall clock at instant t, written as a UTC timestamp
    var f = FMT[tz] || (FMT[tz] = new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" }));
    var p = {}; f.formatToParts(new Date(t)).forEach(function (x) { p[x.type] = x.value; });
    return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute, +p.second);
  }
  function wallToUtc(tz, w, fb) { try { var t = w - (zoneWall(tz, w) - w); return w - (zoneWall(tz, t) - t); } catch (e) { return w - fb * 36e5; } }
  function dropAt(n) {                 // when drop n lands
    var day = DAY0 + Math.floor((n - 1) / 2) * 864e5, first = n % 2 === 1;
    return n < CUT ? wallToUtc("America/Chicago", day + (first ? 0 : 12) * 36e5, -6)
      : wallToUtc("America/New_York", day + (first ? 11.5 : 20.5) * 36e5, -5);
  }
  function dropNow() { var now = Date.now(), n = 2 * Math.floor((now - DAY0) / 864e5) + 4; while (n > 1 && dropAt(n) > now) n--; return Math.max(1, n); }
  function msToNext() { return dropAt(dropNow() + 1) - Date.now(); }
  function slot(n) { return n < CUT ? (n % 2 ? "Midnight" : "Noon") : (n % 2 ? "11:30 AM" : "8:30 PM"); }
  function slotAt(n) { return n < CUT ? (n % 2 ? "midnight Central" : "noon Central") : (n % 2 ? "11:30 AM Eastern" : "8:30 PM Eastern"); }
  function today() {                   // the game day: the date of the day's first drop, as YYYY-MM-DD
    return new Date(DAY0 + Math.floor((dropNow() - 1) / 2) * 864e5).toISOString().slice(0, 10);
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
    // Logged-in players post with their login, so the server knows a saved nickname is theirs.
    var PPx = window.PicklePoints, tok = PPx && PPx.authToken && PPx.accountNick && PPx.accountNick() ? PPx.authToken().catch(function () { return null; }) : Promise.resolve(null);
    return tok.then(function (t) {
      var x = { Prefer: "return=representation" }; if (t) x.Authorization = "Bearer " + t;
      return fetch(API, { method: "POST", headers: headers(x), body: JSON.stringify(row) });
    })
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
    if (houseName(n)) return "That's a house pickle's name. Try another.";
    var sq = n.toLowerCase().replace(/0/g, "o").replace(/1/g, "i").replace(/3/g, "e").replace(/4/g, "a").replace(/5/g, "s").replace(/[^a-z]/g, "");
    for (var i = 0; i < BAD.length; i++) if (sq.indexOf(BAD[i]) >= 0) return "Keep it friendly. Try another name.";
    return "";
  }
  function serverProblem(e) {
    if (e.code === "23505" && /saved player/.test(e.detail)) return "That name belongs to a saved player. Try another.";
    if (e.code === "23505") return "Someone already posted as that name today. Try another.";
    if (e.code === "P0001") return "Too many scores from here. Try again in a few minutes.";
    if (e.code === "23514" && /nickname/.test(e.detail)) return "Keep it friendly. Try another name.";
    if (e.code === "23514") return "That score doesn't look right, so it wasn't posted.";
    return "Couldn't reach the leaderboard. Check your connection and try again.";
  }

  /* ---------- funny pickle names: prefilled so posting is one tap ---------- */
  var PUNS = ["Sir Dill-a-Lot", "Dillinator", "Gherkinator", "Dillionaire", "Big Dill", "Brinejitsu", "Count Pickula",
    "Dilldozer", "Brinestorm", "Picklenaut", "Dilly Dally", "Cukemaster", "Dill Sergeant", "Pickle Overlord", "Relish Rebel",
    "Brine Wizard", "Briny Bandit", "Gherkin Goblin", "Sour Supreme", "The Big Brine", "Dill Pickler", "Pickle Prince",
    "Kosher Knight", "Spear Captain", "Crunch Lord", "Dillusional", "Brine Time", "Relish Royalty", "Pickle Pirate", "Duke of Dill"];
  var TITLES = ["Sir", "Lady", "Lord", "Duke", "Baron", "Count", "Captain", "Chef", "Dr.", "Agent", "King", "Queen", "Lil", "DJ", "Mister", "Madam", "Professor"];
  var ADJS = ["Salty", "Briny", "Sour", "Zesty", "Crunchy", "Spicy", "Tangy", "Funky", "Pickled", "Snappy", "Sneaky", "Mighty",
    "Cosmic", "Turbo", "Mega", "Grumpy", "Jolly", "Chill", "Fancy", "Wobbly", "Soggy", "Feisty", "Dapper", "Rowdy"];
  var NOUNS = ["Dill", "Brine", "Gherkin", "Pickle", "Relish", "Cuke", "Spear", "Crunch", "Cornichon", "Kimchi", "Jalapeno", "Vinegar"];
  var ROLES = ["Lord", "Wizard", "Knight", "Goblin", "Bandit", "Rebel", "Ninja", "Pirate", "Boss", "Gremlin", "Legend", "Maestro", "Monarch", "Raccoon", "Goose", "Yeti"];
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  /* Mirrors the database's own word check, so a rolled name is never refused for wording */
  var DB_SUB = ["fuck", "fuk", "shit", "cunt", "nigg", "nigr", "faggot", "bitch", "whore", "slut", "rape", "nazi", "hitler", "pussy", "porn", "penis", "vagina", "twat", "wank", "retard", "kike", "chink", "asshole", "bastard", "dildo", "jizz", "boob", "tits", "cocksuck", "motherf", "phuck", "wtf", "stfu", "kkk", "isis", "incel", "pedo", "molest", "anal", "sexy", "horny", "nude"];
  var DB_WORD = ["ass", "cock", "dick", "tit", "cum", "sex", "hoe", "fag", "fap", "spic", "gook", "coon", "dyke", "homo", "jap", "piss", "crap", "damn", "hell", "arse", "knob", "prick", "poop", "pee", "nsfw", "xxx", "suck", "kill", "die", "god", "jesus", "allah"];
  function dbOk(n) {
    var low = n.toLowerCase().replace(/[013457@$!|]/g, function (c) { return { "0": "o", "1": "i", "3": "e", "4": "a", "5": "s", "7": "t", "@": "a", "$": "s", "!": "i", "|": "i" }[c]; });
    var squashed = low.replace(/[^a-z]/g, ""), tokens = low.replace(/[^a-z ]/g, " ").split(/\s+/);
    for (var i = 0; i < DB_SUB.length; i++) if (squashed.indexOf(DB_SUB[i]) >= 0) return false;
    if (DB_WORD.indexOf(squashed) >= 0) return false;
    for (var j = 0; j < tokens.length; j++) if (DB_WORD.indexOf(tokens[j]) >= 0) return false;
    return true;
  }
  function pickleName(withNum) {
    for (var tries = 0; tries < 50; tries++) {
      var r = Math.random(), n;
      if (r < 0.3) n = pick(PUNS);
      else if (r < 0.55) n = pick(TITLES) + " " + pick(NOUNS);
      else if (r < 0.8) n = pick(ADJS) + " " + pick(NOUNS);
      else n = pick(NOUNS) + " " + pick(ROLES);
      if (withNum) { var k = 10 + Math.floor(Math.random() * 89); n += " " + (k >= 69 ? k + 1 : k); }
      if (n.length <= 16 && !nameProblem(n) && dbOk(n)) return n;
    }
    return "Pickle " + (1000 + Math.floor(Math.random() * 9000));
  }
  /* A few fresh candidates, plain ones first, then numbered ones as backups */
  function candidates(keep) {
    var out = keep ? [keep] : [];
    while (out.length < 8) {
      var n = pickleName(out.length >= 3);
      if (out.map(function (x) { return x.toLowerCase(); }).indexOf(n.toLowerCase()) < 0) out.push(n);
    }
    return out;
  }
  /* Names anyone has ever posted (any game, any day), so a rolled name is truly yours */
  function takenOf(names) {
    var or = names.map(function (n) { return 'nickname.ilike."' + encodeURIComponent(n) + '"'; }).join(",");
    return get("select=nickname&or=(" + or + ")&limit=50").then(function (r) {
      return r.rows.map(function (x) { return String(x.nickname).toLowerCase(); });
    });
  }
  function freshName(keep) {
    var list = candidates(keep);
    return takenOf(list).then(function (taken) {
      for (var i = 0; i < list.length; i++) if (taken.indexOf(list[i].toLowerCase()) < 0) return list[i];
      return pickleName(true);
    }, function () { return list[keep ? 0 : 3]; });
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
    ".pk-lb .pk-roll{flex:none;padding:8px 12px;font-size:20px;line-height:1;background:var(--paper,#2C1650);border-color:var(--gold,#FFC83D);color:var(--ink,#F6F1FF)}" +
    ".pk-lb .pk-roll:hover:not(:disabled){transform:rotate(-12deg)}" +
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
    ".pk-lb .pk-hp{all:unset;cursor:pointer;display:inline-block;margin-left:6px;padding:1px 2px;border-radius:4px;line-height:0;vertical-align:-1px}" +
    ".pk-lb .pk-hp:focus-visible{outline:2px solid var(--lime,#A3E635)}" +
    ".pk-lb li .n small.pk-hp-note{white-space:normal}" +
    ".pk-lb a{color:var(--lime,#A3E635);font-weight:700}" +
    "details.pk-lb{padding:0}details.pk-lb>summary{cursor:pointer;padding:12px 14px;font-family:var(--f-pixel,monospace);font-size:12px;line-height:1.5;color:var(--gold,#FFC83D);text-transform:uppercase;list-style:none}" +
    "details.pk-lb>summary::-webkit-details-marker{display:none}details.pk-lb>summary::after{content:' ▸'}details.pk-lb[open]>summary::after{content:' ▾'}" +
    "details.pk-lb>.pk-in{padding:0 14px 14px;display:flex;flex-direction:column;gap:10px}" +
    ".pk-boards{display:grid;gap:16px}" +
    ".pk-hot .pk-crown{display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:8px;border:2px dashed var(--gold,#FFC83D);background:rgba(255,200,61,.08)}" +
    ".pk-hot .pk-crown .b{font-size:28px;line-height:1;flex:none}" +
    ".pk-hot .pk-crown .t{min-width:0;display:flex;flex-direction:column;gap:2px}" +
    ".pk-hot .pk-crown .k{font-family:var(--f-pixel,monospace);font-size:10px;line-height:1.5;color:var(--gold,#FFC83D);text-transform:uppercase}" +
    ".pk-hot .pk-crown .w{font-family:var(--f-display,system-ui);font-weight:700;font-size:20px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}" +
    ".pk-hot .pk-lead{font-size:15px;margin:0}.pk-hot .pk-lead b{color:var(--lime,#A3E635)}" +
    "#pk-hot{margin:0 0 16px}" +
    ".pk-lb li .n.pk-pp-gold{box-shadow:inset 0 0 0 2px var(--gold,#FFC83D);border-radius:4px;padding:1px 6px}" +
    ".pk-lb li .n .pk-pp-badge{margin-left:4px;font-size:13px}" +
    ".pk-lb li .n .pk-pp-eps{margin-left:5px;font-family:var(--f-mono,monospace);font-size:10px;font-weight:700;letter-spacing:.04em;color:var(--gold,#FFC83D);vertical-align:1px}";
  function addCss() {
    if (document.getElementById("pk-lb-css")) return;
    var s = document.createElement("style"); s.id = "pk-lb-css"; s.textContent = CSS; document.head.appendChild(s);
  }

  /* ---------- rendering ---------- */
  function houseLi(r, val) {
    return '<li class="house"><span class="r">#' + r.place + '</span><span class="n" data-pp="1">' + esc(r.nickname) +
      '<button type="button" class="pk-hp" aria-expanded="false" aria-label="What is ' + esc(r.nickname) + '?" title="' + esc(HOUSE_TIP) + '">' + JAR + '</button>' +
      '<small class="pk-hp-note" hidden>' + esc(HOUSE_TIP) + '</small></span><span class="s">' + val + "</span></li>";
  }
  /* Tap the jar on a house pickle row to show or hide what it is */
  document.addEventListener("click", function (e) {
    var b = e.target && e.target.closest ? e.target.closest(".pk-hp") : null;
    if (!b) return;
    e.preventDefault(); e.stopPropagation();
    var note = b.closest("li").querySelector(".pk-hp-note"), open = note.hidden;
    note.hidden = !open; b.setAttribute("aria-expanded", open ? "true" : "false");
  });
  function listHtml(game, rows, mineId, house) {
    var G = GAMES[game], all = withHouse(rows, house || [], "score");
    if (!all.length) return '<p class="pk-empty">No scores yet today. Be the first pickle on the board.</p>';
    return "<ol>" + all.map(function (r) {
      if (r.house) return houseLi(r, r.score + G.unit);
      return '<li class="' + (r.id === mineId ? "me" : "") + '"><span class="r">#' + r.place + '</span><span class="n">' + esc(r.nickname) +
        (r.detail ? "<small>" + esc(showTitle(r.detail)) + "</small>" : "") + '</span><span class="s">' + r.score + G.unit + "</span></li>";
    }).join("") + "</ol>" + (rows.length ? "" : '<p class="pk-empty">No players yet today. Beat the house pickles to top the board.</p>');
  }
  function fill(el, game, mine) {
    var day = (mine && mine.day) || today();
    el.innerHTML = '<p class="pk-empty">Loading today\'s top 10…</p>';
    return top(game, day, 10).then(function (res) {
      var house = housePickles(game + ":" + day, res.rows.map(function (r) { return +r.score; }), res.total == null ? res.rows.length : res.total, GAMES[game].max);
      var html = listHtml(game, res.rows, mine && mine.id, house);
      var shown = mine && res.rows.some(function (r) { return r.id === mine.id; });
      if (mine && !shown) {
        return rankOf(Object.assign({ game: game }, mine)).then(function (rank) {
          el.innerHTML = html + '<ol><li class="me"><span class="r">#' + rank + '</span><span class="n">' + esc(mine.nickname) + '</span><span class="s">' + mine.score + GAMES[game].unit + "</span></li></ol>";
          return { rank: rank, total: res.total };
        });
      }
      el.innerHTML = html;
      var rank = shown ? res.rows.findIndex(function (r) { return r.id === mine.id; }) + 1 + houseAbove(house, +mine.score) : null;
      return { rank: rank, total: (res.total || 0) + house.length };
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
      wrap.innerHTML = "<h3>🏆 Today's top</h3><p class=\"pk-sub\">" + esc(got.why) + '</p><div class="pk-list"></div><p class="pk-sub"><a href="' + BOARDS + '">All leaderboards</a> · <a href="' + BOARDS + '#all-time">All-time</a></p>';
      fill(wrap.querySelector(".pk-list"), game, saved);
      return wrap;
    }
    if (saved) { showPosted(wrap, game, saved); return wrap; }
    wrap.innerHTML = "<h3>🏆 Post to today's leaderboard</h3>" +
      '<p class="pk-sub">You scored <b>' + got.score + G.unit + "</b>" + (got.detail ? " on " + esc(showTitle(got.detail)) : "") +
      ". Here's your pickle name: keep it, edit it or roll a new one. No sign-up, and one post per name per day" + (game === "fandom-trivia" ? ", so post your best round." : ".") + "</p>" +
      '<form novalidate><label class="pk-sub" for="pk-name" style="position:absolute;left:-9999px">Nickname</label>' +
      '<input id="pk-name" name="nick" maxlength="16" autocomplete="nickname" autocapitalize="off" spellcheck="false" placeholder="Nickname, 3 to 16 characters">' +
      '<button type="button" class="pk-roll" title="Roll a new pickle name" aria-label="Roll a new pickle name">🎲</button>' +
      '<button type="submit" class="pk-go">Post my score</button></form><p class="pk-err" aria-live="polite"></p>' +
      '<div class="pk-list"></div>';
    var input = wrap.querySelector("input"), btn = wrap.querySelector(".pk-go"), roll = wrap.querySelector(".pk-roll"), err = wrap.querySelector(".pk-err");
    var auto = "", rollNo = 0;
    function setAuto(n) { auto = n; input.value = n; if (!store.get("name", "")) store.set("auto", n); }
    function reroll(msg) {
      var my = ++rollNo;
      roll.disabled = true;
      setAuto(pickleName(Math.random() < 0.5));
      freshName(input.value).then(function (n) {
        if (my === rollNo && input.value === auto && n !== auto) setAuto(n);
        if (msg) err.textContent = msg;
      }).then(function () { roll.disabled = false; }, function () { roll.disabled = false; });
    }
    var mineName = store.get("name", ""), accNick = window.PicklePoints && window.PicklePoints.accountNick ? window.PicklePoints.accountNick() : "";
    if (accNick) {   // logged in: one nickname everywhere, changed only on My points
      input.value = accNick; input.readOnly = true; roll.style.display = "none";
      var note = document.createElement("p"); note.className = "pk-sub";
      note.innerHTML = 'Your saved nickname. <a href="' + (pageHome ? "" : "../") + 'points/">Change it on My points</a>';
      err.parentNode.insertBefore(note, err);
    } else if (mineName) input.value = mineName;
    else {
      /* First visit: start with the rolled name from last time (if nobody took it since), or roll one */
      var prev = store.get("auto", "");
      setAuto(prev || pickleName(false));
      freshName(input.value).then(function (n) { if (!rollNo && input.value === auto && n !== auto) setAuto(n); });
    }
    roll.addEventListener("click", function () { err.textContent = ""; reroll(); });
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
        btn.disabled = false; btn.textContent = "Post my score";
        /* A rolled name got snapped up today: roll a fresh one instead of making them think of one */
        if (e2.code === "23505" && n === auto) { err.textContent = ""; reroll("That name just got taken. Here's a fresh one, tap Post again."); return; }
        err.textContent = serverProblem(e2);
      });
    });
    return wrap;
  }
  function showPosted(wrap, game, entry) {
    wrap.innerHTML = "<h3>🏆 Today's top</h3><p class=\"pk-you\" aria-live=\"polite\"></p><div class=\"pk-list\"></div>" +
      '<p class="pk-sub">Posted as <b>' + esc(entry.nickname) + "</b>. <a href=\"" + BOARDS + '">All leaderboards</a> · <a href="' + BOARDS + '#all-time">All-time</a></p>';
    fill(wrap.querySelector(".pk-list"), game, entry).then(function (r) {
      if (r && r.rank) wrap.querySelector(".pk-you").textContent = "You're #" + r.rank + " of " + r.total + " today 🥒";
    });
  }

  /* The "Today's top" drawer on every game page, above the footer */
  function boardNow() { var b = document.documentElement.getAttribute("data-board"); return b && GAMES[b] ? b : slug; }
  function drawer(base) {
    var game = boardNow();
    var d = document.createElement("details");
    d.className = "pk-lb pk-drawer";
    function label() { return "🏆 Today's top 10" + (game !== base ? " · " + GAMES[game].name.split(" · ").pop() : "") + " · " + niceDay(today()); }
    d.innerHTML = "<summary>" + esc(label()) + '</summary><div class="pk-in"><div class="pk-list"></div><p class="pk-sub">Finish today\'s ' +
      (game === "fandom-trivia" ? "round" : "daily round") + ' to post your score. <a href="' + BOARDS + '">All leaderboards</a> · <a href="' + BOARDS + '#all-time">All-time</a></p></div>';
    var loaded = null;
    function load() { if (d.open && loaded !== game) { loaded = game; fill(d.querySelector(".pk-list"), game, store.get(game + ":" + today(), null)); } }
    d.addEventListener("toggle", load);
    document.addEventListener("pk-board", function () {
      if (boardNow() === game) return;
      game = boardNow(); d.querySelector("summary").textContent = label(); load();
    });
    return d;
  }

  /* ---------- Hot Pickle: best combined score of the day ---------- */
  function hot(day, n) {
    return fetch(HOT + "?d=" + day + "&lim=" + (n || 10), { headers: headers() }).then(function (r) {
      if (!r.ok) throw new Error("http " + r.status);
      return r.json();
    });
  }
  function dayBefore(d) { var p = d.split("-").map(Number); return new Date(Date.UTC(p[0], p[1] - 1, p[2] - 1)).toISOString().slice(0, 10); }
  function myTotal(day) {
    var name = store.get("name", ""), pts = 0, games = 0;
    ORDER.forEach(function (g) {
      var e = store.get(g + ":" + day, null);
      if (e && name && e.nickname && e.nickname.toLowerCase() === name.toLowerCase()) { pts += Math.min(100, Math.round(100 * e.score / GAMES[g].max)); games++; }
    });
    return { name: name, pts: pts, games: games };
  }
  function hotRows(rows, mine, house) {
    return "<ol>" + withHouse(rows, house || [], "points").map(function (r) {
      if (r.house) return houseLi(r, r.points);
      var isMe = mine && r.nickname.toLowerCase() === mine.toLowerCase();
      return '<li class="' + (isMe ? "me" : "") + '"><span class="r">#' + r.place + '</span><span class="n">' + esc(r.nickname) +
        "<small>" + r.games + (r.games === 1 ? " game" : " games") + '</small></span><span class="s">' + r.points + "</span></li>";
    }).join("") + "</ol>";
  }
  function hotPanel(n) {
    var s = document.createElement("section");
    s.className = "pk-lb pk-hot"; s.setAttribute("aria-label", "Hot Pickle of the day");
    s.innerHTML = (pageAll ? "<h3>Hot Pickle: best combined score today</h3>" : "") + '<div class="pk-crown"><span class="b" aria-hidden="true">🥒🔥</span><span class="t"><span class="k">Yesterday\'s Hot Pickle</span><span class="w">…</span></span></div>' +
      '<p class="pk-lead" aria-live="polite">Loading today\'s race…</p><div class="pk-list"></div><p class="pk-you" hidden></p>' +
      '<p class="pk-sub">Your Hot Pickle score: each daily game adds up to 100 (your score as a share of that game\'s max). Use the same nickname in each game. A perfect day is 500. The crown is for bragging only and pays no Pickle Points.' +
      (pageAll ? "" : ' <a href="' + BOARDS + '">All leaderboards</a> · <a href="' + BOARDS + '#all-time">All-time</a>') + "</p>";
    var day = today(), mine = myTotal(day), win = s.querySelector(".w"), lead = s.querySelector(".pk-lead"), you = s.querySelector(".pk-you"), list = s.querySelector(".pk-list");
    hot(dayBefore(day), 1).then(function (rows) {
      win.textContent = rows.length ? rows[0].nickname + " · score " + rows[0].points : "No winner yet. Today it could be you.";
    }).catch(function () { win.textContent = "Couldn't load right now."; });
    hot(day, 50).then(function (rows) {
      var house = housePickles("hot:" + day, rows.map(function (r) { return +r.points; }), rows.length, 150);   // 150 keeps an empty day modest (about 25 to 70)
      if (!rows.length) lead.textContent = "Nobody's on the board today. Finish a daily game and post a nickname to take the lead.";
      else lead.innerHTML = "Leading today: <b>" + esc(rows[0].nickname) + "</b> with a score of " + rows[0].points + ". Whoever's on top when the 11:30 AM Eastern drop lands takes the crown.";
      if (rows.length || house.length) list.innerHTML = hotRows(rows.slice(0, n), mine.name, house);
      if (mine.games) {
        var at = rows.filter(function (r) { return r.nickname.toLowerCase() === mine.name.toLowerCase(); })[0];
        you.textContent = "Your Hot Pickle score today: " + (at ? at.points : mine.pts) + " from " + (at ? at.games : mine.games) + " of 5 games" + (at ? ", #" + (+at.rank + houseAbove(house, +at.points)) : "") + " 🥒";
        you.hidden = false;
      }
    }).catch(function () { lead.textContent = "Couldn't load the Hot Pickle right now."; });
    return s;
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
      var game = (G.route && G.route(text)) || slug;
      var got = GAMES[game].read(text);
      if (!got) return;
      var host = box.closest(".result") || box.parentNode;
      var old = host.querySelector(".pk-lb"); if (old) old.remove();
      host.appendChild(resultPanel(game, got));
    }
    new MutationObserver(check).observe(stage, { childList: true, subtree: true });
    check();
  }
  function bootAll() {
    addCss();
    var host = document.getElementById("pk-boards"); if (!host) return;
    var dayEl = document.getElementById("pk-day"); if (dayEl) dayEl.textContent = niceDay(today());
    host.className = "pk-boards";
    var hotHost = document.getElementById("pk-hot");
    if (hotHost) hotHost.appendChild(hotPanel(10));
    ORDER.forEach(function (game) {
      var s = document.createElement("section"); s.className = "pk-lb";
      var ic = BOARD_ART[game] ? '<img src="../emoji-movie-night/img/' + BOARD_ART[game] + '-' + portraitN() + '.webp" alt="" width="28" height="28" style="width:28px;height:28px;object-fit:cover;object-position:50% 15%;border:2px solid #FFC83D;border-radius:4px;vertical-align:middle;margin-right:8px">' : "";
      s.innerHTML = '<h3><a href="../' + (GAMES[game].page || game + "/") + '" style="color:inherit;text-decoration:none">' + ic + esc(GAMES[game].name) + ' ▸</a></h3><div class="pk-list"></div>';
      host.appendChild(s);
      fill(s.querySelector(".pk-list"), game, store.get(game + ":" + today(), null));
    });
  }
  function portraitN() { var d = new Date(); return 1 + Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5) % 8; }
  var BOARD_ART = {"emoji-movie-night": "hollywood", "emoji-movie-night-hindi": "hindi", "emoji-movie-night-telugu": "telugu", "emoji-movie-night-tamil": "tamil", "emoji-movie-night-kannada": "kannada"};
  /* Home: a small crowned pickle in the nav. Tapping it opens the Hot Pickle list (loaded on first open). */
  function px(fill, cells) { return '<path fill="' + fill + '" d="' + cells.map(function (c) { return "M" + c[0] + " " + c[1] + "h" + (c[2] || 1) + "v1h-" + (c[2] || 1) + "z"; }).join("") + '"/>'; }
  var CROWN_ICON = '<svg viewBox="0 0 16 16" width="26" height="26" shape-rendering="crispEdges" aria-hidden="true">' +
    px("#FFC83D", [[4, 0], [8, 0], [12, 0], [4, 1, 2], [7, 1, 3], [11, 1, 2], [4, 2, 9], [4, 3, 4], [9, 3, 4]]) +
    px("#E8456B", [[8, 3]]) +
    px("#1C3A0B", [[5, 4, 7], [4, 5], [12, 5], [4, 6], [12, 6], [4, 7], [12, 7], [4, 8], [12, 8], [4, 9], [12, 9], [4, 10], [12, 10], [4, 11], [12, 11], [4, 12], [12, 12], [4, 13], [12, 13], [5, 14], [11, 14], [6, 15, 5]]) +
    px("#4F8A12", [[5, 5, 7], [7, 6, 5], [7, 7, 2], [10, 7, 2], [6, 8, 6], [5, 9, 2], [8, 9, 4], [6, 10, 6], [6, 11, 3], [10, 11, 2], [5, 12, 7], [5, 13, 7], [6, 14, 5]]) +
    px("#A3E635", [[5, 6, 2], [5, 7, 2], [5, 8], [5, 10], [5, 11]]) +
    px("#2F5A0A", [[9, 7], [7, 9], [9, 11]]) + "</svg>";
  var CROWN_CSS = ".pk-crown-btn{display:inline-flex;align-items:center;justify-content:center;width:40px;height:36px;padding:0;border-radius:8px;border:2px solid var(--gold,#FFC83D);background:var(--panel,#2C1650);cursor:pointer}" +
    ".pk-crown-btn:hover,.pk-crown-btn[aria-expanded=true]{background:var(--panel-2,#22103F);border-color:var(--lime,#A3E635)}" +
    ".pk-pop{position:fixed;z-index:50;right:max(16px,env(safe-area-inset-right,0px));width:min(380px,calc(100vw - 32px));max-height:min(78vh,640px);overflow:auto;border-radius:10px;box-shadow:6px 6px 0 var(--hard,#0B0414)}" +
    ".pk-pop .pk-hot{box-shadow:none}" +
    ".pk-pop .pk-top{display:flex;align-items:center;justify-content:space-between;gap:8px}" +
    ".pk-pop .pk-x{font:inherit;font-size:18px;line-height:1;width:32px;height:32px;padding:0;border-radius:6px;border:2px solid var(--line,#7E62AE);background:transparent;color:var(--ink,#F6F1FF);cursor:pointer;box-shadow:none}";
  function bootHome() {
    addCss();
    var st = document.createElement("style"); st.textContent = CROWN_CSS; document.head.appendChild(st);
    var btn = document.createElement("button");
    btn.type = "button"; btn.className = "pk-crown-btn"; btn.innerHTML = CROWN_ICON;
    btn.title = "Hot Pickle: today's top players";
    btn.setAttribute("aria-label", "Hot Pickle: today's top players");
    btn.setAttribute("aria-haspopup", "dialog"); btn.setAttribute("aria-expanded", "false");
    var links = document.querySelector(".ra-nav .ra-links");
    if (links) links.insertBefore(btn, links.firstChild);
    else { btn.style.cssText = "position:fixed;z-index:50;right:max(16px,env(safe-area-inset-right,0px));bottom:max(16px,env(safe-area-inset-bottom,0px))"; document.body.appendChild(btn); }
    var pop = null;
    function place() {
      var nav = document.querySelector(".ra-nav"), r = (nav || btn).getBoundingClientRect();
      pop.style.top = Math.max(8, Math.round(r.bottom + 8)) + "px";
      if (!links) { pop.style.top = "auto"; pop.style.bottom = "64px"; }
    }
    function close(back) {
      if (!pop || pop.hidden) return;
      pop.hidden = true; btn.setAttribute("aria-expanded", "false");
      if (back) btn.focus();
    }
    function open() {
      if (!pop) {
        pop = document.createElement("div");
        pop.className = "pk-pop"; pop.setAttribute("role", "dialog"); pop.setAttribute("aria-label", "Hot Pickle");
        var panel = hotPanel(5);
        var top = document.createElement("div"); top.className = "pk-top";
        top.innerHTML = '<h3>Hot Pickle</h3><button type="button" class="pk-x" aria-label="Close">×</button>';
        panel.insertBefore(top, panel.firstChild);
        pop.appendChild(panel); document.body.appendChild(pop);
        top.querySelector(".pk-x").addEventListener("click", function () { close(true); });
      }
      place(); pop.hidden = false; btn.setAttribute("aria-expanded", "true");
      pop.querySelector(".pk-x").focus();
    }
    btn.addEventListener("click", function (e) { e.stopPropagation(); if (pop && !pop.hidden) close(false); else open(); });
    document.addEventListener("click", function (e) { if (pop && !pop.hidden && !pop.contains(e.target)) close(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(true); });
    window.addEventListener("resize", function () { if (pop && !pop.hidden) place(); });
  }
  /* ---------- Pickle Points: gold name frame and pickle badge (150+ lifetime points), EPS tag for the Elite Pickle Society (500+) ---------- */
  var PPT = "https://qkvxzcrpgxivuvzptwzq.supabase.co/rest/v1/rpc/pp_tiers", ppKnown = {}, ppBusy = false, ppTimer = 0;
  function ppName(el) { var t = el.firstChild; return t && t.nodeType === 3 ? t.nodeValue.trim().toLowerCase() : ""; }
  function ppApply() {
    var els = [].slice.call(document.querySelectorAll(".pk-lb li .n:not([data-pp])"));
    if (!els.length) return;
    var ask = [];
    els.forEach(function (el) { var n = ppName(el); if (n && !(n in ppKnown) && ask.indexOf(n) < 0) ask.push(n); });
    if (ask.length) {
      if (ppBusy) return;
      ppBusy = true;
      fetch(PPT, { method: "POST", headers: { apikey: KEY, "Content-Type": "application/json" }, body: JSON.stringify({ p_names: ask.slice(0, 50) }) })
        .then(function (r) { return r.ok ? r.json() : []; }, function () { return []; })
        .then(function (rows) {
          ask.slice(0, 50).forEach(function (n) { ppKnown[n] = 0; });
          (rows || []).forEach(function (r) { ppKnown[String(r.nickname).toLowerCase()] = +r.points || 0; });
          ppBusy = false; ppApply();
        });
      return;
    }
    els.forEach(function (el) {
      el.setAttribute("data-pp", "1");
      var f = ppKnown[ppName(el)] || 0;
      if (f >= 150) { el.classList.add("pk-pp-gold"); el.title = f + " lifetime Pickle Points"; }
      if (f >= 150) { var b = document.createElement("span"); b.className = "pk-pp-badge"; b.textContent = "🥒"; b.setAttribute("aria-label", "Pickle badge"); el.insertBefore(b, el.firstChild.nextSibling); }
      if (f >= 500) { var e = document.createElement("span"); e.className = "pk-pp-eps"; e.textContent = "EPS"; e.title = "Member of the Elite Pickle Society"; e.setAttribute("aria-label", "Member of the Elite Pickle Society"); el.appendChild(e); el.title = "Member of the Elite Pickle Society. " + f + " lifetime Pickle Points"; }
    });
  }
  function ppWatch() {
    new MutationObserver(function () { clearTimeout(ppTimer); ppTimer = setTimeout(ppApply, 150); }).observe(document.body, { childList: true, subtree: true });
    ppApply();
  }
  function boot() { if (pageHome) bootHome(); else if (pageAll) bootAll(); else bootGame(); try { ppWatch(); } catch (e) {} }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
