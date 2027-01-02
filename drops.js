/* Pickle Arcade drops: two new questions a day, at 11:30 AM and 8:30 PM US Eastern (midnight and noon US Central up to Nov 28).
   The latest drop sits on top with a countdown to the next one. Every earlier drop waits below in the archive for practice.
   Your day score is today's two drops added up. Only that goes on the leaderboard, never an archive play.
   Same timing as Reel Pickle. Load it with a script tag (src="../drops.js") before the game's own script.
   A game calls PKDrops.mount({...}) once per category (a cinema, a show, or the whole game). */
(function () {
  "use strict";
  var LAUNCH = Date.UTC(2026, 10, 21); // drop #1 landed at midnight US Central on Nov 21, 2026, so the archive starts full
  /* Two drops a day. Up to drop #15 (Nov 28) they landed at midnight and noon US Central.
     From #16 on they land at 11:30 AM and 8:30 PM US Eastern, daylight saving included.
     A day's first drop is the odd one, so the day pairs and the archive numbers never move. */
  var CUT = 16, DAY0 = LAUNCH, FMT = {};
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
  function isNoon(n) { return n % 2 === 0; }
  function firstOfDay(n) { return isNoon(n) ? n - 1 : n; }
  function dropDate(n) { return new Date(LAUNCH + Math.floor((n - 1) / 2) * 864e5).toLocaleDateString("en-US", { timeZone: "UTC", month: "short", day: "numeric" }); }
  function dropName(n) { return slot(n) + (n < CUT ? "" : " ET") + " · " + dropDate(n); }
  function clock(ms) { var s = Math.max(0, Math.floor(ms / 1000)), p = function (x) { return String(x).padStart(2, "0"); }; return p(Math.floor(s / 3600)) + ":" + p(Math.floor(s % 3600 / 60)) + ":" + p(s % 60); }
  function hm(ms) { var s = Math.ceil(ms / 6e4); return Math.floor(s / 60) + "h " + String(s % 60).padStart(2, "0") + "m"; }
  function hash(str) { var h = 2166136261; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function shuffle(arr, r) { r = r || Math.random; var a = arr.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  // Drop n's item: a random order of the whole pool, the same for everyone, with no repeat until the pool runs out.
  function pick(pool, key, n) {
    var cycle = Math.floor((n - 1) / pool.length);
    return shuffle(pool, rng(hash(key) + cycle * 7919))[(n - 1) % pool.length];
  }
  // A random stream that is the same for everyone on drop n (for answer order and the like).
  function rngFor(key, n) { return rng(hash(key + ":" + n)); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

  var CSS = ".pkd{display:flex;flex-direction:column;gap:14px}" +
    ".pkd-head{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:6px 12px;border-bottom:2px dashed var(--line,#7E62AE);padding-bottom:8px}" +
    ".pkd-head h2{margin:0;font-family:var(--f-display,system-ui);font-size:20px;color:var(--lime,#A3E635)}" +
    ".pkd-head small{display:block;font-family:var(--f-body,system-ui);font-size:13px;color:var(--muted,#C9BCE6);font-weight:500}" +
    ".pkd-tag{font-family:var(--f-mono,monospace);font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;border:2px solid var(--gold,#FFC83D);color:var(--gold,#FFC83D);border-radius:6px;padding:2px 7px}" +
    ".pkd-tag.prac{border-color:var(--line,#7E62AE);color:var(--muted,#C9BCE6)}" +
    ".pkd-cd{margin:0;font-size:14px;color:var(--muted,#C9BCE6)}.pkd-cd b{color:var(--gold,#FFC83D);font-variant-numeric:tabular-nums}" +
    ".pkd-next{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 12px;margin:0;background:var(--hard,#0B0414);border:3px solid var(--gold,#FFC83D);border-radius:10px;padding:9px 12px;box-shadow:4px 4px 0 var(--hard,#0B0414)}" +
    ".pkd-next .l{font-family:var(--f-pixel,monospace);font-size:10px;line-height:1.5;text-transform:uppercase;color:var(--gold,#FFC83D)}" +
    ".pkd-next .t{font-family:var(--f-pixel,monospace);font-size:clamp(16px,5vw,20px);line-height:1.2;color:var(--lime,#A3E635);font-variant-numeric:tabular-nums;letter-spacing:.04em}" +
    ".pkd-next .s{flex-basis:100%;font-size:13px;color:var(--muted,#C9BCE6)}" +
    ".pkd-day{margin:0;font-size:15px}.pkd-day b{color:var(--gold,#FFC83D)}" +
    ".pkd-res{display:flex;flex-direction:column;gap:10px;align-items:stretch;text-align:left}" +
    ".pkd-go{display:flex;flex-direction:column;gap:8px}" +
    ".pkd-goline{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:6px 12px}" +
    ".pkd-res .pkd-pts{font-family:var(--f-pixel,monospace);font-size:18px;color:var(--gold,#FFC83D);margin:0}" +
    ".pkd-back{font:inherit;font-size:14px;font-weight:700;color:var(--muted,#C9BCE6);background:none;border:0;padding:6px 0;cursor:pointer;text-decoration:none}.pkd-back:hover{color:var(--lime,#A3E635)}" +
    ".pkd-res textarea{width:100%;box-sizing:border-box;min-height:92px;font:inherit;font-size:14px;border:2px solid var(--line,#7E62AE);border-radius:8px;background:var(--paper,#2C1650);color:var(--ink,#F6F1FF);padding:8px;resize:vertical}" +
    ".pkd-row{display:flex;flex-wrap:wrap;gap:8px}" +
    ".pkd-nx{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:2px 10px;width:100%;margin:0;padding:9px 12px;text-align:left;cursor:pointer;background:var(--paper,#2C1650);border:2px solid var(--line,#7E62AE);border-radius:8px;color:var(--ink,#F6F1FF);font:inherit;font-size:15px}" +
    ".pkd-nx:hover{border-color:var(--lime,#A3E635)}.pkd-nx .l{font-weight:700;color:var(--lime,#A3E635)}.pkd-nx .s{font-size:13px;color:var(--muted,#C9BCE6)}" +
    ".pkd-nx.done{cursor:default;background:none;border:0;padding:0}.pkd-nx.done .l{font-weight:400;color:var(--muted,#C9BCE6)}" +
    ".pkd-btn{font-family:var(--f-display,system-ui);font-weight:700;font-size:15px;padding:9px 15px;border-radius:8px;border:2px solid var(--hard,#0B0414);background:var(--lime,#A3E635);color:var(--hi-ink,#1B0B2E);cursor:pointer}" +
    ".pkd-btn.alt{background:var(--paper,#2C1650);color:var(--ink,#F6F1FF);border-color:var(--line,#7E62AE)}" +
    ".pkd-arch{display:flex;flex-direction:column;gap:8px;margin-top:6px;scroll-margin-top:76px}" +
    ".pkd-arch h3{margin:0;font-family:var(--f-display,system-ui);font-size:17px;color:var(--ink,#F6F1FF)}" +
    ".pkd-arch .n{margin:0;font-size:13px;color:var(--muted,#C9BCE6)}" +
    ".pkd-aday{display:grid;grid-template-columns:4.2em 1fr 1fr;gap:6px;align-items:center}" +
    ".pkd-aday .d{font-size:13px;color:var(--muted,#C9BCE6)}" +
    ".pkd-a{display:flex;justify-content:space-between;align-items:center;gap:6px;cursor:pointer;border:2px solid var(--line,#7E62AE);background:var(--paper,#2C1650);border-radius:8px;padding:8px 10px;font:inherit;font-size:14px;color:var(--ink,#F6F1FF);text-align:left;min-width:0}" +
    ".pkd-a:hover{border-color:var(--lime,#A3E635)}.pkd-a[aria-current=true]{border-color:var(--gold,#FFC83D)}" +
    ".pkd-a span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.pkd-a .r{font-size:12.5px;color:var(--muted,#C9BCE6);font-variant-numeric:tabular-nums}" +
    ".pkd-a.won{border-color:var(--ok,#6EE7A0)}.pkd-a.won .r{color:var(--ink,#F6F1FF)}.pkd-a.blank{visibility:hidden}" +
    ".pkd-qt{display:inline-flex;align-items:baseline;gap:4px;font-family:var(--f-mono,monospace);font-size:13px;font-weight:700;color:var(--muted,#C9BCE6);font-variant-numeric:tabular-nums}.pkd-qt b{color:var(--gold,#FFC83D);font-size:15px}.pkd-qt.low b{color:var(--no,#FF8A8A)}" +
    "@media (max-width:420px){.pkd-aday{grid-template-columns:1fr 1fr}.pkd-aday .d{grid-column:1/-1}}" +
    /* UX pass Dec 13: the countdown is one quiet line, Earlier drops fold into one button, and reel games swipe to the next drop */
    ".pkd-next{padding:7px 12px;border-width:2px;box-shadow:none;gap:2px 10px}.pkd-next .l{font-family:var(--f-display,system-ui);font-size:14px;font-weight:700;letter-spacing:0;text-transform:none}" +
    ".pkd-next .t{font-size:15px}.pkd-next .s{font-size:13.5px}" +
    ".pkd-archtog{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;cursor:pointer;border:2px solid var(--line,#7E62AE);background:var(--paper,#2C1650);border-radius:10px;padding:11px 14px;font:inherit;color:var(--ink,#F6F1FF);text-align:left}" +
    ".pkd-archtog:hover{border-color:var(--lime,#A3E635)}.pkd-archtog b{font-family:var(--f-display,system-ui);font-size:17px}.pkd-archtog .c{font-size:14px;color:var(--muted,#C9BCE6)}.pkd-archtog .ch{font-size:15px;color:var(--lime,#A3E635);transition:transform .15s}" +
    ".pkd-archtog[aria-expanded=true] .ch{transform:rotate(90deg)}" +
    ".pkd.reel{gap:10px}.pkd.reel .pkd-head{border-bottom:0;padding-bottom:0}" +
    ".pkd-card{position:relative;will-change:transform}.pkd-card.swipe{touch-action:pan-x pinch-zoom}" +
    ".pkd-card.out{transition:transform .18s ease-in,opacity .18s ease-in;transform:translateY(-36px);opacity:0}" +
    ".pkd-card.in{animation:pkdIn .2s ease-out}@keyframes pkdIn{from{transform:translateY(36px);opacity:0}to{transform:none;opacity:1}}" +
    ".pkd-card.back{animation:pkdBack .2s ease-out}@keyframes pkdBack{from{transform:translateY(-36px);opacity:0}to{transform:none;opacity:1}}" +
    ".pkd-reelbar{position:sticky;z-index:5;bottom:calc(max(10px,env(safe-area-inset-bottom,0px)) + 82px);display:flex;flex-direction:column;align-items:stretch;gap:4px;margin-top:2px;padding:6px 0 2px}" +
    ".pkd-reelnext{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;cursor:pointer;border:0;border-radius:12px;padding:14px 16px;background:var(--lime,#A3E635);color:var(--hi-ink,#1B0B2E);font:inherit;text-align:left;box-shadow:inset 0 -4px 0 var(--lime-deep,#4F8A12),0 3px 0 var(--hard,#0B0414)}" +
    ".pkd-reelnext .l{font-family:var(--f-display,system-ui);font-weight:700;font-size:19px;line-height:1.1}.pkd-reelnext .s{display:block;font-size:13.5px;font-weight:700;opacity:.8;margin-top:2px}.pkd-reelnext .ar{font-size:24px;line-height:1}" +
    ".pkd-hint{margin:0;text-align:center;font-size:13.5px;color:var(--ink,#F6F1FF);text-shadow:0 1px 3px #000,0 0 6px #000}.pkd-reelbar .pk-done{margin:0;text-align:center}" +
    ".pkd-quiet{display:flex;flex-wrap:wrap;justify-content:center;gap:6px 18px}.pkd-quiet .pk-act{background:none!important;border:0!important;box-shadow:none!important;padding:6px 4px!important;font-size:15px!important;color:var(--muted,#C9BCE6)!important;text-decoration:underline;text-underline-offset:3px;min-height:0!important;width:auto!important}" +
    ".pkd.reel .pkd-res .pkd-pts{font-size:15px;text-align:center}" +
    ".pkd.reel .pk-lb{margin-top:4px}" +
    "@media (prefers-reduced-motion:reduce){.pkd-card.out,.pkd-card.in,.pkd-card.back{transition:none;animation:none;transform:none;opacity:1}}";
  function css() { if (document.getElementById("pkd-css")) return; var s = document.createElement("style"); s.id = "pkd-css"; s.textContent = CSS; document.head.appendChild(s); }

  /* opts:
     stage       element to draw into
     ns          localStorage namespace for this game and category, e.g. "rof" or "emn-te"
     title       share-text heading, e.g. "Real or Fake" or "Emoji Movie Night Telugu"
     label       what the countdown calls a drop, e.g. "Real or Fake" or "Telugu"
     link        URL at the end of the share text
     boxId       id of the share textarea (the leaderboard reads it)
     max         points one drop is worth
     unit        " pt" style suffix for the archive badges (optional)
     item(n)     the question for drop n
     play(el, q, n, finish)   draw the question into el; call finish({ p: points, g: "🟩", x: anything to keep })
     reveal(q, res, n)        HTML for the answer, shown with the result
     onView(n, isToday)       optional: called whenever a drop is shown (games use it to update their header)
     score(res)               optional: the big line under the result (default "p/max PTS")
     badge(res)               optional: an Earlier drops badge for a played drop (default "🟩 p/max")
     share(n, res, isToday)   optional: the share text's lines after the first ("Title · Drop #n"), as an array
     noDay                    optional: true for games with no day score (no "Today: x/y" line)
     nextLabel                optional: the label of the first after-drop move (default "Play earlier drops ▸")
     first                    optional: the game's first drop number; nothing older shows (default 1)
     cell(n, saved)           optional: the Earlier drops button's label for drop n (default "8:30 PM #n"), e.g. its theme
     nextMove(n)              optional: the move to another pick (show, cinema) once every drop here is played. Until then Next stays here.
                              Return { label, sub, go } or null to fall back to the default. */
  function mount(o) {
    css();
    var FIRST = o.first || 1, DROP = dropNow(), view = DROP, archAll = false, archOpen = false, timer = null, stop = false, hist = [];
    var store = {
      get: function (k, d) { try { var v = localStorage.getItem(o.ns + ":" + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
      set: function (k, v) { try { localStorage.setItem(o.ns + ":" + k, JSON.stringify(v)); } catch (e) {} }
    };
    function saved(n) { return store.get("drop:" + n, null); }
    function isToday(n) { return n >= firstOfDay(DROP); }
    function dayTotal() {
      var a = firstOfDay(DROP), b = a + 1;
      if (b > DROP) return null;
      var x = saved(a), y = saved(b);
      return x && y ? x.p + y.p : null;
    }
    function streak() { var s = store.get("streak", { n: 0, last: 0 }); return s.last >= DROP - 1 ? s.n : 0; }
    function bump(n, won) {
      if (!isToday(n) || n < DROP - 1) return;
      var s = store.get("streak", { n: 0, last: 0 });
      if (s.last === n) return;
      store.set("streak", won ? { n: s.last === n - 1 ? s.n + 1 : 1, last: n } : { n: 0, last: n });
    }
    function shareText(n, res) {
      var today = isToday(n), tot = today && !o.noDay ? dayTotal() : null;
      var head = o.title + " · Drop #" + n + (today ? "" : " · earlier drop");
      if (o.share) return [head].concat(o.share(n, res, today), [o.link]).join("\n");
      var out = [head, res.g + " " + res.p + "/" + o.max + " · " + dropName(n)];
      if (tot != null) out.push("Today: " + tot + "/" + (2 * o.max) + " pts");
      out.push(o.link);
      return out.join("\n");
    }
    function head(n) {
      var today = isToday(n);
      return '<div class="pkd-head"><h2>Drop #' + n + "<small>" + esc(dropName(n)) + "</small></h2>" +
        (n === DROP ? '<span class="pkd-tag">Latest</span>' : today ? '<span class="pkd-tag">Today</span>' : '<span class="pkd-tag prac">Archive · practice</span>') + "</div>";
    }
    function cdHTML() {
      return '<p class="pkd-next" role="timer" aria-label="Time until the next drop"><span class="l">⏱ Next drop in</span><b class="t" id="pkd-cd"></b>' +
        '<span class="s">' + esc(o.label) + " #" + (DROP + 1) + " lands at " + slotAt(DROP + 1) + ".</span></p>";
    }
    function tick() {
      clearTimeout(timer);
      var el = document.getElementById("pkd-cd");
      if (stop || !el || !o.stage.contains(el)) return;
      el.textContent = clock(msToNext());
      timer = setTimeout(tick, 1000);
    }
    function badge(n) { var x = saved(n); return x ? (o.badge ? o.badge(x) : x.g + " " + x.p + "/" + o.max) : n === DROP ? "new" : "play"; }
    function archHTML() {
      var top = DROP - 1;
      if (top < FIRST) return '<section class="pkd-arch"><h3>Earlier drops</h3><p class="n">Earlier drops show up here for practice.</p></section>';
      var rows = [], last = firstOfDay(top);
      for (var a = last; a >= FIRST - 1 && a >= 1; a -= 2) rows.push(a);
      var shown = archAll ? rows : rows.slice(0, 7);
      var cell = function (n) {
        if (n > top || n < FIRST) return '<span class="pkd-a blank" aria-hidden="true"></span>';
        var x = saved(n);
        return '<button type="button" class="pkd-a' + (x && x.p > 0 ? " won" : "") + '" data-n="' + n + '" aria-current="' + (n === view) + '"><span>' + (o.cell ? esc(o.cell(n, x)) : slot(n) + " #" + n) + '</span><span class="r">' + badge(n) + "</span></button>";
      };
      var left = 0; for (var k = top; k >= FIRST; k--) if (!saved(k)) left++;
      var tog = '<button type="button" class="pkd-archtog" id="pkd-archtog" aria-expanded="' + archOpen + '" aria-controls="pkd-archlist"><span><b>Earlier drops</b><br><span class="c">' + (left ? left + " to play for practice" : "All played") + '</span></span><span class="ch" aria-hidden="true">▸</span></button>';
      if (!archOpen) return '<section class="pkd-arch" id="pkd-arch" aria-label="Earlier drops">' + tog + "</section>";
      return '<section class="pkd-arch" id="pkd-arch" aria-label="Earlier drops">' + tog + '<div id="pkd-archlist" class="pkd-arch"><p class="n">' + (o.noDay ? "Newest first. Just for fun." : "Newest first. Practice only, except today\'s other drop, which counts toward your day score.") + '</p>' +
        shown.map(function (a) { return '<div class="pkd-aday"><span class="d">' + dropDate(a) + "</span>" + cell(a) + cell(a + 1) + "</div>"; }).join("") +
        (!archAll && rows.length > shown.length ? '<button type="button" class="pkd-btn alt" id="pkd-more">Show older drops</button>' : "") + "</div></section>";
    }
    // only for taps far down in Earlier drops: bring the new question into view, no animation
    function toPlay() {
      var p = document.getElementById("pkd-play"); if (!p) return;
      var t = p.getBoundingClientRect().top;
      if (t < 0 || t > window.innerHeight - 160) window.scrollTo({ top: Math.max(0, t + window.pageYOffset - 76), behavior: "instant" });
    }
    function wireArch() {
      o.stage.querySelectorAll(".pkd-a[data-n]").forEach(function (b) { b.onclick = function () { archOpen = false; go(+b.dataset.n, 0); toPlay(); }; });
      var m = document.getElementById("pkd-more"); if (m) m.onclick = function () { archAll = true; refreshArch(); };
      var tg = document.getElementById("pkd-archtog"); if (tg) tg.onclick = function () { archOpen = !archOpen; refreshArch(); };
    }
    function dayLine(n) {
      if (!isToday(n) || o.noDay) return "";
      var tot = dayTotal(), a = firstOfDay(DROP), b = a + 1;
      if (tot != null) return '<p class="pkd-day">Today: <b>' + tot + "/" + (2 * o.max) + "</b> across both drops. That's your leaderboard score.</p>";
      if (b > DROP) return '<p class="pkd-day">Your day score is both of today\'s drops, out of ' + (2 * o.max) + ". The " + slot(b) + " drop lands in " + hm(msToNext()) + ".</p>";
      var other = n === a ? b : a;
      return saved(other) ? "" : '<p class="pkd-day">Play today\'s ' + slot(other) + " drop #" + other + " too. Your day score is both, out of " + (2 * o.max) + ".</p>";
    }
    function nextUnplayed(n) { for (var k = DROP; k >= FIRST; k--) if (k !== n && !saved(k)) return k; return 0; }
    // the first of the three after-drop moves: the newest drop this player hasn't played yet, swapped in place
    var move = null;
    function nextHTML(n) {
      // stay inside the player's pick (cinema, show, language): its older drops come first; another pick only once this one is used up
      move = o.nextMove && !nextUnplayed(n) ? o.nextMove(n) : null;
      if (move) return '<button type="button" class="pk-act pri" id="pkd-next" data-move="1"><span class="l">' + esc(move.label) + '</span><span class="s">' + esc(move.sub) + "</span></button>";
      var k = nextUnplayed(n);
      if (!k) return '<p class="pk-done">All caught up. The next drop lands in ' + hm(msToNext()) + ".</p>";
      var sub = (o.nextMove && o.label ? o.label + " · " : "") + slot(k) + " #" + k + " · " + (isToday(k) ? "today, earns points" : dropDate(k) + ", just for fun");
      return '<button type="button" class="pk-act pri" id="pkd-next" data-n="' + k + '"><span class="l">' + (o.nextLabel || (k === DROP ? "Play the latest drop ▸" : "Play earlier drops ▸")) + '</span><span class="s">' + sub + "</span></button>";
    }
    // result, score, then just three moves: next unplayed drop, other games, brag (brag.js wires Brag and Other games)
    function resultHTML(n, q, res) {
      if (o.reel) return reelResultHTML(n, q, res);
      return '<section class="pkd-res result" aria-label="Result">' + o.reveal(q, res, n) +
        '<div class="pkd-go"><p class="pkd-pts">' + (o.score ? o.score(res) : res.p + "/" + o.max + " PTS") + "</p>" +
        '<div class="pk-acts">' + nextHTML(n) + '<a class="pk-act" href="../" data-act="games">Play other games</a><button type="button" class="pk-act" data-act="brag">📲 Brag</button></div></div>' +
        dayLine(n) +
        '<textarea id="' + o.boxId + '" class="pk-sharebox" readonly rows="4" tabindex="-1" aria-hidden="true">' + esc(shareText(n, res)) + "</textarea></section>";
    }
    // Reel games (Real or Fake, Higher or Lower): the answer, then one big Next and a swipe up, like a feed. Brag and other games stay, quietly.
    function reelResultHTML(n, q, res) {
      var k = nextUnplayed(n), nx;
      move = null;
      if (k) nx = '<button type="button" class="pkd-reelnext" id="pkd-next" data-n="' + k + '"><span><span class="l">' + (isToday(k) ? "Next: today's other drop" : "Next drop") + '</span><span class="s">#' + k + " · " + (isToday(k) ? "earns points" : dropDate(k) + " · practice") + '</span></span><span class="ar" aria-hidden="true">↑</span></button><p class="pkd-hint">or swipe up</p>';
      else nx = '<p class="pk-done">All caught up. The next drop lands in ' + hm(msToNext()) + ".</p>";
      var tot = isToday(n) && !o.noDay ? dayTotal() : null;
      return '<section class="pkd-res result" aria-label="Result">' + o.reveal(q, res, n) +
        '<div class="pkd-reelbar">' + nx + "</div>" +
        '<p class="pkd-pts">' + (o.score ? o.score(res) : res.p + "/" + o.max + " PTS") + (tot != null ? " · today " + tot + "/" + (2 * o.max) : "") + "</p>" +
        '<div class="pk-acts pkd-quiet"><button type="button" class="pk-act" data-act="brag">📲 Brag</button><a class="pk-act" href="../" data-act="games">Other games</a></div>' +
        '<textarea id="' + o.boxId + '" class="pk-sharebox" readonly rows="4" tabindex="-1" aria-hidden="true">' + esc(shareText(n, res)) + "</textarea></section>";
    }
    // move to drop n; dir 1 = forward (slides up), -1 = back (slides down), 0 = jump. Remembers where you came from so a swipe down goes back.
    var busy = false, reduceMo = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    function go(n, dir) {
      if (busy) return;
      if (dir >= 0 && n !== view) hist.push(view);
      var card = document.getElementById("pkd-play");
      if (!o.reel || !dir || !card || reduceMo) return show(n);
      busy = true; card.classList.add("out");
      setTimeout(function () {
        show(n); busy = false;
        var c = document.getElementById("pkd-play"); if (!c) return;
        c.classList.remove("out", "in", "back"); void c.offsetWidth; c.classList.add(dir > 0 ? "in" : "back");
        var top = c.closest(".pkd").getBoundingClientRect().top;
        if (top < 0) window.scrollTo({ top: Math.max(0, top + window.pageYOffset - 76), behavior: "instant" });
      }, 170);
    }
    function wireReel() {
      if (!o.reel || o.stage.dataset.reel) return;
      o.stage.dataset.reel = "1";
      // On an answered card a quick flick up is Next and a flick down goes back; a slow drag still scrolls the page.
      var x0 = 0, y0 = 0, yl = 0, t0 = 0, on = false;
      o.stage.addEventListener("touchstart", function (e) {
        var c = e.target.closest("#pkd-play");
        if (!c || !c.classList.contains("swipe") || e.target.closest("a,button,input,textarea")) return;
        on = true; x0 = e.touches[0].clientX; y0 = yl = e.touches[0].clientY; t0 = Date.now();
      }, { passive: true });
      o.stage.addEventListener("touchmove", function (e) {
        if (!on) return; var y = e.touches[0].clientY; window.scrollBy(0, yl - y); yl = y;
      }, { passive: true });
      o.stage.addEventListener("touchend", function (e) {
        if (!on) return; on = false;
        var t = e.changedTouches[0], dx = t.clientX - x0, dy = t.clientY - y0;
        if (Math.abs(dy) < 50 || Math.abs(dx) > Math.abs(dy) * .8 || Date.now() - t0 > 380) return;
        if (dy < 0) { var b = document.getElementById("pkd-next"); if (b && b.dataset.n && saved(view)) go(+b.dataset.n, 1); }
        else if (hist.length && saved(view)) go(hist.pop(), -1);
      }, { passive: true });
      document.addEventListener("keydown", function (e) {
        if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
        if (e.target.matches && e.target.matches("input,textarea,select")) return;
        if (!saved(view)) return;
        if (e.key === "ArrowDown") { var b = document.getElementById("pkd-next"); if (b && b.dataset.n) { e.preventDefault(); go(+b.dataset.n, 1); } }
        else if (hist.length) { e.preventDefault(); go(hist.pop(), -1); }
      });
    }
    function show(n) {
      DROP = dropNow(); view = n = Math.max(FIRST, Math.min(n, DROP));
      var q = o.item(n), res = saved(n), today = isToday(n);
      var el = document.getElementById("pkd-play"), root = el && o.stage.contains(el) && el.parentNode;
      if (root) {                    // swap in place: same spot on screen, nothing scrolls
        var t = document.createElement("div"); t.innerHTML = head(n) + cdHTML();
        root.querySelector(".pkd-head").replaceWith(t.firstChild); root.querySelector(".pkd-next").replaceWith(t.firstChild);
        el.innerHTML = ""; refreshArch();
      } else {
        o.stage.innerHTML = '<div class="pkd' + (o.reel ? " reel" : "") + '">' + head(n) + '<div id="pkd-play" class="pkd-card"></div>' + cdHTML() + archHTML() + "</div>";
        el = document.getElementById("pkd-play"); wireArch(); wireReel();
      }
      el.classList.toggle("swipe", !!(o.reel && res));
      if (res) { el.innerHTML = resultHTML(n, q, res); wireResult(n); }
      else o.play(el, q, n, function (r) {
        if (saved(n)) return;
        store.set("drop:" + n, r);
        (window.paDone = window.paDone || []).push("");   // one finished game; points.js reads which game from the address
        bump(n, r.p > 0);
        if (o.onView) o.onView(n, today, streak());
        el.innerHTML = resultHTML(n, q, r); wireResult(n); if (o.reel) el.classList.add("swipe");
        refreshArch();
        var b = document.getElementById("pkd-next"); if (b) b.focus({ preventScroll: true });
      });
      tick();
      if (o.onView) o.onView(n, today, streak());
    }
    function refreshArch() {
      var old = o.stage.querySelector(".pkd-arch"); if (!old) return;
      var t = document.createElement("div"); t.innerHTML = archHTML(); old.replaceWith(t.firstChild); wireArch();
    }
    function wireResult(n) {
      var x = document.getElementById("pkd-next"); if (!x) return;
      if (x.dataset.move) { var m = move; x.onclick = function () { if (m) m.go(); }; }
      else x.onclick = function () { go(+x.dataset.n, o.reel ? 1 : 0); };   // swaps in place, nothing scrolls
    }
    var iv = setInterval(function () { if (stop) return clearInterval(iv); var d = dropNow(); if (d !== DROP) { var wasLatest = view === DROP; DROP = d; if (wasLatest && !o.stage.querySelector("input:focus")) show(d); else refreshArch(); } }, 30000);
    // open the latest drop; if it's done and today's other one isn't, that one comes next only when the player taps it
    show(DROP);
    return { show: show, go: go, stop: function () { stop = true; clearTimeout(timer); clearInterval(iv); }, streak: streak, store: store };
  }

  /* A per-question countdown. t = PKDrops.qtimer(45, onUp); put t.html() in the question; it ticks on its own,
     keeps going across re-renders (it finds its chip again each second) and stops when the player leaves or t.stop() is called. */
  var qtSeq = 0;
  function qtimer(secs, onUp) {
    css();
    var id = "pkd-qt-" + (++qtSeq), until = Date.now() + secs * 1000, iv = null, gone = 0, over = false;
    function left() { return Math.max(0, Math.ceil((until - Date.now()) / 1000)); }
    function stopT() { over = true; clearInterval(iv); }
    function step() {
      if (over) return;
      var el = document.getElementById(id);
      if (!el) { if (++gone > 2) stopT(); return; }
      gone = 0;
      var s = left(), b = el.querySelector("b");
      if (b && b.textContent !== String(s)) b.textContent = s;
      el.classList.toggle("low", s <= 10);
      if (s <= 0) { stopT(); onUp(); }
    }
    iv = setInterval(step, 250);
    return {
      html: function () { var s = left(); return '<span class="pkd-qt' + (s <= 10 ? " low" : "") + '" id="' + id + '" role="timer" aria-label="Seconds left">⏱ <b>' + s + "</b>s</span>"; },
      stop: stopT, left: left
    };
  }

  window.PKDrops = { mount: mount, qtimer: qtimer, dropNow: dropNow, msToNext: msToNext, isNoon: isNoon, firstOfDay: firstOfDay, dropName: dropName, dropDate: dropDate, dropAt: dropAt, slot: slot, slotAt: slotAt,
    pick: pick, rngFor: rngFor, rng: rng, shuffle: shuffle, hash: hash, esc: esc };
})();
