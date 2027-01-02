/* Pickle Arcade brag.
   Watches for a game's finished-drop share box (a hidden textarea), then wires the result's three moves:
   Brag (one button: the phone's share sheet, or copy on a computer) and Play other games (the game picker).
   Adds one quiet Pickle Points line under them.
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
    "real-or-fake": { box: "#sharebox", name: function () { return "Real or Fake"; }, score: drop },
    "fandom-trivia": { box: "textarea#share",
      name: function (t) { var m = t.match(/Fandom Trivia 📺 (.+?)(?: · Drop|$)/m); return m ? "Fandom Trivia (" + m[1].trim() + ")" : "Fandom Trivia"; }, score: drop },
    "emoji-movie-night": { box: "#sb", name: function (t) { var m = /^Emoji Movie Night (Telugu|Hindi|Tamil|Kannada)\b/.exec(t); return m ? "Emoji Movie Night (" + m[1] + ")" : "Emoji Movie Night"; }, score: drop },
    "reel-pickle": { box: "#sb",
      name: function (t) { var m = /Reel Pickle (\w+) #/.exec(t); return m ? "Reel Pickle (" + m[1] + ")" : "Reel Pickle"; },
      score: function (t) { var f = frac(t, /Today: (\d+)\/(16) pts/) || frac(t, /(\d+)\/(8) pts/); return f && { r: f.n / f.d, s: f.n + "/" + f.d }; } },
    "cricket-cards": { box: "#sb",
      name: function (t) { var m = /Cricket Cards (Men|Women) #/.exec(t); return m ? "Cricket Cards (" + m[1] + ")" : "Cricket Cards"; },
      score: function (t) { var f = frac(t, /Today: (\d+)\/(16) pts/) || frac(t, /(\d+)\/(8) pts/); return f && { r: f.n / f.d, s: f.n + "/" + f.d }; } },
    "football-cards": { box: "#sb",
      name: function (t) { var m = /Football Cards (Men) #/.exec(t); return m ? "Football Cards (" + m[1] + ")" : "Football Cards"; },
      score: function (t) { var f = frac(t, /Today: (\d+)\/(16) pts/) || frac(t, /(\d+)\/(8) pts/); return f && { r: f.n / f.d, s: f.n + "/" + f.d }; } },
    "basketball-cards": { box: "#sb",
      name: function (t) { var m = /Basketball Cards (Men) #/.exec(t); return m ? "Basketball Cards (" + m[1] + ")" : "Basketball Cards"; },
      score: function (t) { var f = frac(t, /Today: (\d+)\/(16) pts/) || frac(t, /(\d+)\/(8) pts/); return f && { r: f.n / f.d, s: f.n + "/" + f.d }; } },
    "gridiron-cards": { box: "#sb",
      name: function (t) { var m = /Gridiron Cards (Pro) #/.exec(t); return m ? "Gridiron Cards (" + m[1] + ")" : "Gridiron Cards"; },
      score: function (t) { var f = frac(t, /Today: (\d+)\/(16) pts/) || frac(t, /(\d+)\/(8) pts/); return f && { r: f.n / f.d, s: f.n + "/" + f.d }; } },
    "baseball-cards": { box: "#sb",
      name: function (t) { var m = /Baseball Cards (Hitters|Pitchers) #/.exec(t); return m ? "Baseball Cards (" + m[1] + ")" : "Baseball Cards"; },
      score: function (t) { var f = frac(t, /Today: (\d+)\/(16) pts/) || frac(t, /(\d+)\/(8) pts/); return f && { r: f.n / f.d, s: f.n + "/" + f.d }; } },
    "tennis-cards": { box: "#sb",
      name: function (t) { var m = /Tennis Cards (Men|Women) #/.exec(t); return m ? "Tennis Cards (" + m[1] + ")" : "Tennis Cards"; },
      score: function (t) { var f = frac(t, /Today: (\d+)\/(16) pts/) || frac(t, /(\d+)\/(8) pts/); return f && { r: f.n / f.d, s: f.n + "/" + f.d }; } },
    "grand-prix-cards": { box: "#sb",
      name: function (t) { var m = /Grand Prix Cards (Drivers) #/.exec(t); return m ? "Grand Prix Cards (" + m[1] + ")" : "Grand Prix Cards"; },
      score: function (t) { var f = frac(t, /Today: (\d+)\/(16) pts/) || frac(t, /(\d+)\/(8) pts/); return f && { r: f.n / f.d, s: f.n + "/" + f.d }; } },
    "higher-or-lower": { box: "#sh", name: function () { return "Higher or Lower"; },
      score: function (t) { var f = drop(t); if (f) f.v = "called"; return f; } },
    "who-said-it": { box: "#sh", name: function () { return "Who Said It?"; }, score: drop },
    // Pickle Jars brags in mistakes: "🫙 Telugu jars · 1 mistake" is the share's second line.
    "pickle-jars": { box: "#sb", name: function () { return "Pickle Jars"; }, score: drop,
      brag: function (t) {
        var m = /^🫙 (\w+) jars · (\d) mistakes?/m.exec(t), won = /^🟩 \d\/6 · /m.test(t);
        if (!m) return "I just played Pickle Jars on Pickle Arcade 🥒 Can you sort them?";
        if (!won) return "Today's " + m[1] + " jars spilled my brine on Pickle Jars 🥒 Can you sort them?";
        return m[2] === "0" ? "I sorted today's " + m[1] + " jars with no mistakes on Pickle Jars 🥒 Beat that."
          : "I sorted today's " + m[1] + " jars with " + m[2] + (m[2] === "1" ? " mistake" : " mistakes") + " on Pickle Jars 🥒 Can you do better?";
      } },
    // Pickle Wrapped 2026: the share's second line is "🎁 <theme> · 🟩🟥… n/5 · <drop time>".
    "pickle-wrapped": { box: "#sb", name: function () { return "Pickle Wrapped 2026"; }, score: drop,
      brag: function (t) {
        var m = /^🎁 (.+?) · [🟩🟥]+ (\d)\/5 · /m.exec(t);
        if (!m) return "I'm unwrapping 2026 on Pickle Wrapped 🎁🥒 How much of this year do you remember?";
        return m[2] === "5" ? "I remembered all of " + m[1] + " on Pickle Wrapped 2026 🎁🥒 5/5. Your turn."
          : "I got " + m[2] + "/5 on " + m[1] + " in Pickle Wrapped 2026 🎁🥒 How much of this year do you remember?";
      } },
    // Dunesday Brine-Off: the share's second line is "<icon> <drop title> · 🟩🟥… n/5 · <film>".
    "dunesday": { box: "#sb", name: function () { return "Dunesday Brine-Off"; }, score: drop,
      brag: function (t) {
        var m = /^\S+ (.+?) · [🟩🟥]+ (\d+)\/(\d+) · (.+)$/m.exec(t);
        if (!m) return "I'm counting down to Dunesday on Pickle Arcade 🥒 Dune or Doom, which do you know better?";
        return m[2] === m[3] ? m[2] + "/" + m[3] + " on today's Dunesday countdown drop 🥒 Beat that."
          : "I got " + m[2] + "/" + m[3] + " on today's Dunesday countdown drop 🥒 Can you beat me?";
      } },
    "pickle-airport": { box: "#pasb", name: function () { return "Pickle Airport"; }, score: drop },
    // Pickle Dilemma has no right answer: the brag is your pick and how many agree.
    // Odd Pickle Out: line 2 is "<squares> n/500 oddness[ · k Golden Gherkin(s)]".
    "odd-pickle-out": { box: "#opsb", name: function () { return "Odd Pickle Out"; }, score: function () { return null; },
      brag: function (t) {
        var m = /(\d+)\/500 oddness/.exec(t), g = /Golden Gherkin/.test(t);
        if (!m) return "Can you name the answer nobody else does? Odd Pickle Out 🥒🌟";
        return g ? "Found a Golden Gherkin on Odd Pickle Out 🌟🥒 " + m[1] + "/500 oddness. Name what nobody else does."
          : "I scored " + m[1] + "/500 oddness on Odd Pickle Out 🥒 Name the movies and cricketers nobody else thinks of.";
      } },
    "pickle-dilemma": { box: "#pdsb", name: function () { return "Pickle Dilemma"; }, score: function () { return null; },
      brag: function (t) {
        var m = /^I picked: (.+?) \((\d+)% agree\)$/m.exec(t);
        if (!m) return "I picked a side on Pickle Dilemma 🥒 Pick yours.";
        var p = +m[2];
        return p <= 30 ? "Bold pick on Pickle Dilemma: " + m[1] + ". Only " + p + "% agree 🥒 Pick yours."
          : p >= 70 ? "I picked " + m[1] + " on Pickle Dilemma, with " + p + "% of everyone 🥒 Pick yours."
          : "I picked " + m[1] + " on Pickle Dilemma. It's " + p + "% vs " + (100 - p) + "% 🥒 Pick yours.";
      } },
    // Nostalgia games (Dec 14). Line 2 of each share carries the result.
    "book-cricket": { box: "#bcsb", name: function () { return "Pickle Book Cricket"; }, score: function () { return null; },
      brag: function (t) {
        if (/✅/.test(t)) { var m = /Chased (\d+): (\d+\/\d+)/.exec(t); return "Chased " + (m ? m[1] : "it") + " in Pickle Book Cricket, just like on the back bench 📒🏏 Can you?"; }
        if (/🤝/.test(t)) return "Tied it on the last page in Pickle Book Cricket 📒🏏 Your turn.";
        return "The notebook got me in Pickle Book Cricket 📒🏏 Remember flipping pages in class? Your turn.";
      } },
    "brinesweeper": { box: "#bwsb", name: function () { return "Brinesweeper"; }, score: function () { return null; },
      brag: function (t) {
        var m = /Cleared in (\d+)s/.exec(t);
        return m ? "Cleared today's Brinesweeper board in " + m[1] + "s 🫙 The old desktop mines game, pickled. Beat my time."
          : "A brine jar got me on Brinesweeper 🫙 The old desktop mines game, pickled. Can you clear it?";
      } },
    "jar-pet": { box: "#jpsb", name: function () { return "Jar Pet"; }, score: function () { return null; },
      brag: function (t) {
        var m = /🫙 (.+?) the (.+?) · (\d+) check-in/.exec(t);
        if (m && m[2] === "Baby") return "I just hatched a pickle called " + m[1] + " on Jar Pet 🥚🥒 Remember 90s pocket pets? Hatch your own.";
        return m ? "My Jar Pet " + m[1] + " is a " + m[2] + " now 🫙🥒 Remember 90s pocket pets? Hatch your own pickle."
          : "I'm raising a pickle on Jar Pet 🫙🥒 Remember 90s pocket pets? Hatch your own.";
      } },
    // Pickle picks (Dec 16). Line 2 of each share carries the result.
    "desk-pickle": { box: "#dpsb", name: function () { return "Desk Pickle"; }, score: function () { return null; },
      brag: function (t) { var m = /Balanced (\d+)/.exec(t); return m ? "I balanced " + m[1] + " sheets on Desk Pickle and my boss thinks I was working 📊🥒 Your turn." : "My spreadsheet is secretly a pickle puzzle 📊🥒 Try Desk Pickle."; } },
    "jar-scrub": { box: "#jssb", name: function () { return "Jar Scrub"; }, score: function () { return null; },
      brag: function (t) { var m = /Spotless in (\d+)s/.exec(t), p = /(\d+)% clean/.exec(t); return m ? "Scrubbed today's crusty pickle jar spotless in " + m[1] + "s ✨🫙 Can you beat it?" : "Got today's pickle jar " + (p ? p[1] : "mostly") + "% clean on Jar Scrub 🧽🫙 Weirdly satisfying. Your turn."; } },
    "pickle-housie": { box: "#phsb", name: function () { return "Pickle Housie"; }, score: function () { return null; },
      brag: function (t) { if (/Full House/.test(t)) return "FULL HOUSE on Pickle Housie 🏠🥒 Live calls in English, Hindi and Telugu. Join the next round."; var m = /(\d)\/5 prizes/.exec(t); return m && +m[1] ? "Won " + m[1] + " prize" + (m[1] === "1" ? "" : "s") + " on Pickle Housie 🎟🥒 A new live round every 5 minutes. Eyes down!" : "Playing live Pickle Housie 🎟🥒 New round every 5 minutes, calls in English, Hindi and Telugu. Join me."; } },
    "gherkin-fishin": { box: "#gfsb", name: function () { return "Gherkin Gone Fishin'"; }, score: function () { return null; },
      brag: function (t) { var m = /best: (.+?) \((\w+)\)/.exec(t); return m ? "Reeled in a " + m[1] + " (" + m[2] + ") on Gherkin Gone Fishin' 🎣🥒 What's in your net?" : "Went fishing in the pickle sea 🎣🥒 Try Gherkin Gone Fishin'."; } },
    "quick-dill": { box: "#qdsb", name: function () { return "Quick Dill"; }, score: function () { return null; },
      brag: function (t) { var m = /Average (\d+) ms/.exec(t); return m ? "My Quick Dill average is " + m[1] + " ms ⚡🥒 Tap the instant the jar pops. Beat me." : "How fast are you? ⚡🥒 Try Quick Dill."; } },
    "super-over": { box: "#sosb", name: function () { return "Super Over"; }, score: function () { return null; },
      brag: function (t) { if (/✅/.test(t)) { var m = /Chased (\d+)/.exec(t); return "Chased " + (m ? m[1] : "it") + " in the Super Over 🏏🥒 Six balls, all timing. Can you?"; } return "The Super Over got me today 🏏🥒 Six balls, two wickets. Your turn."; } },
    "pickle-stall": { box: "#pssb", name: function () { return "Pickle Stall"; }, score: function () { return null; },
      brag: function (t) { var m = /(\d+)\/8 happy/.exec(t); return m ? m[1] + " of 8 customers left my Pickle Stall happy 🪙🥒 Can you give better change?" : "Ran a roadside pickle stall today 🪙🥒 Try Pickle Stall."; } },
    "brine-lab": { box: "#blsb", name: function () { return "Brine Lab"; }, score: function () { return null; },
      brag: function (t) { var m = /Made (.+?) \+/.exec(t) || /Made (.+)$/m.exec(t); return m ? "Just mixed up " + m[1] + " in Brine Lab 🧪🥒 40 pickles to find. Who will you make?" : "Mixing pickles in Brine Lab 🧪🥒 Who will you make?"; } },
    "jar-stack": { box: "#jksb", name: function () { return "Jar Stack"; }, score: function () { return null; },
      brag: function (t) { var m = /Score (\d+)/.exec(t); return m ? "Scored " + m[1] + " on today's Jar Stack shelf 🫙🥒 Same pieces for everyone. Beat me." : "Stacking pickle jars on Jar Stack 🫙🥒 Beat my shelf."; } },
    "pickle-mini": { box: "#pmsb", name: function () { return "Pickle Mini"; }, score: function () { return null; },
      brag: function (t) { var m=/Solved in (\d+:\d\d)/.exec(t); if (!m) return "Pickle Mini 🧩 Your turn."; return /no help/.test(t) ? "Solved the Pickle Mini in "+m[1]+" with no help 🧩 Beat me." : "Solved the Pickle Mini in "+m[1]+" 🧩 Beat me."; } },
    "pickle-hive": { box: "#phvsb", name: function () { return "Pickle Hive"; }, score: function () { return null; },
      brag: function (t) { var m = /(Golden Jar|Big Dill|Dill|Gherkin|Cucumber|Sprout|Seed) · (\d+) words?/.exec(t); if (!m) return "7 letters on a jar lid, one gold one 🫙🥒 How many words can you make? Try Pickle Hive."; if (m[1] === "Golden Jar") return "Golden Jar on Pickle Hive 🫙✨ " + m[2] + " word" + (m[2] === "1" ? "" : "s") + " from 7 letters. Top that."; return "Reached " + m[1] + " on Pickle Hive 🫙🥒 " + m[2] + " word" + (m[2] === "1" ? "" : "s") + " from 7 letters. Beat me."; } },
    "dill-hunt": { box: "#dhsb", name: function () { return "Dill Hunt"; }, score: function () { return null; },
      brag: function (t) { var m = /Found (\d+)\/(\d+) in (\d+:\d\d) · (\d+) hint/.exec(t); return m ? "Found all " + m[2] + " hidden words in " + m[3] + (m[4] === "0" ? " with no hints" : "") + " on Dill Hunt 🔎🥒 Same grid for everyone. Beat my time." : "Hunting words on Dill Hunt 🔎🥒 A themed word search every drop."; } },
    "save-the-pickle": { box: "#stpsb", name: function () { return "Save the Pickle"; }, score: function () { return null; },
      brag: function (t) { var m=/(\w+) · saved (\d)\/5 · (\d+)/.exec(t); return m? "Saved "+m[2]+"/5 pickles on "+m[1]+" films in Save the Pickle 🥒 "+m[3]+" pts. Beat me." : "Save the Pickle 🥒 Your turn."; } },
    "gherkin-grid": { box: "#ggsb", name: function () { return "Gherkin Grid"; }, score: function () { return null; },
      brag: function (t) { var m=/(Men|Women) · (\d)\/9/.exec(t); return m? "Filled "+m[2]+"/9 on the "+m[1].toLowerCase()+"'s Gherkin Grid 🥒 Your turn." : "Gherkin Grid 🥒 Your turn."; } },
    "su-dill-ku": { box: "#sdsb", name: function () { return "Su-Dill-Ku"; }, score: function () { return null; },
      brag: function (t) { var m = /(Easy dill|Spicy) · ([\d:]+) · (\d+) checks?/.exec(t); return m ? "Solved the " + m[1] + " Su-Dill-Ku in " + m[2] + (m[3] === "0" ? " with zero checks" : "") + " 🥒🔢 Same sudoku for everyone. Beat my time." : "Daily sudoku, pickled: Su-Dill-Ku 🥒🔢 Your turn."; } },
    "pixel-pickle": { box: "#pxsb", name: function () { return "Pixel Pickle"; }, score: function () { return null; },
      brag: function (t) { var m = /· (\d+:\d\d) · (\d+) checks?/.exec(t); return m ? "Revealed today's Pixel Pickle picture in " + m[1] + (m[2] === "0" ? " with zero checks" : "") + " 🖼🥒 Your turn." : "Pixel Pickle 🖼🥒 A daily picture logic puzzle. Your turn."; } },
    "dill-crowns": { box: "#dcsb", name: function () { return "Dill Crowns"; }, score: function () { return null; },
      brag: function (t) { var m = /(\d+x\d+) · (\d+:\d\d)/.exec(t); return m ? "Crowned every pickle on today's " + m[1] + " Dill Crowns board in " + m[2] + " 👑🥒 Pure logic, no guessing. Beat my time." : "Crowning pickles on Dill Crowns 👑🥒 A daily logic puzzle. Your turn."; } },
    "pickle-merge": { box: "#pmgsb", name: function () { return "Pickle Merge"; }, score: function () { return null; },
      brag: function (t) { var m = /^(.+?) · ([\d,]+)$/m.exec((t || '').split('\n')[1] || ''); return m ? "Grew a " + m[1] + " and scored " + m[2] + " in Pickle Merge 🫙🥒 Same tiles for everyone. Beat me." : "Merging pickles into a Golden Jar on Pickle Merge 🫙🥒 Your turn."; } },
    "logic-shelf": { box: "#lssb", name: function () { return "Pickle Logic Shelf"; }, score: function () { return null; },
      brag: function (t) { var m = /3\/3 jars · (\d+:\d+)/.exec(t); return m ? "Filled all three jars on today's Pickle Logic Shelf in " + m[1] + " 🫙🧠 Lamps, bridges, pipes. Beat my time." : "Three tiny logic puzzles on the Pickle Logic Shelf 🫙🧠 Your turn."; } },
    "brine-wars": { box: "#bwrsb", name: function () { return "Brine Wars"; }, score: function () { return null; },
      brag: function (t) { var m = /pumped (\d+) ml for (.+)$/m.exec(t); return m ? "Pumped " + m[1] + " ml of brine for " + m[2] + " in Brine Wars 🫙🥒 Pick your side." : "US vs India in Brine Wars 🫙🥒 Pick your side and pump."; } }
  };
  var G = GAMES[slug];
  if (!G) return;

  function bragLine(t) {
    if (G.brag) return G.brag(t);
    var name = G.name(t), sc = G.score(t);
    if (!sc) return "I just played " + name + " on Pickle Arcade 🥒 Can you beat me?";
    if (sc.r >= 1) return "I aced " + name + " with " + sc.s + " 🥒 Beat that.";
    if (sc.r < 0.4) return "I got into a pickle on " + name + " with " + sc.s + " 🥒 Can you do better?";
    return "I " + (sc.v || "scored") + " " + sc.s + " on " + name + " 🥒 Can you beat me?";
  }

  var CSS = ".pk-brag{display:flex;flex-direction:column;gap:6px;width:100%;margin:0;text-align:left}" +
    ".pk-brag .pk-pts{font-size:14px;line-height:1.4;color:var(--muted,#C9BCE6);margin:0}" +
    ".pk-brag .pk-pts a{color:var(--gold,#FFC83D);font-weight:700;text-decoration:none;white-space:nowrap}" +
    ".pk-brag .pk-thx{color:var(--ink,#F6F1FF)}" +
    ".pk-brag .pk-save a.pk-skip{color:var(--muted,#C9BCE6);font-weight:400;text-decoration:underline;margin-left:6px}" +
    ".pk-sr{position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden}";

  function addStyle() {
    if (document.getElementById("pk-brag-css")) return;
    var s = document.createElement("style"); s.id = "pk-brag-css"; s.textContent = CSS; document.head.appendChild(s);
  }

  function copy(text, box, done) {
    function fallback() {
      try { box.focus({ preventScroll: true }); box.select(); if (document.execCommand("copy")) return done("✓ Copied", "Copied. Paste it anywhere."); } catch (e) {}
      done("Couldn't copy", "Couldn't copy on this browser.");
    }
    try { navigator.clipboard.writeText(text).then(function () { done("✓ Copied", "Copied. Paste it anywhere."); }, fallback); } catch (e) { fallback(); }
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
    var brag = bragLine(base);
    // Pickle Points: tag the site links with this player's referral code, so friends who play count for them.
    var PP = window.PicklePoints;
    if (PP) {
      base = base.replace(/https?:\/\/(?:www\.)?pickle-arcade\.com\/[^\s]*/g, function (u) { return PP.tag(u); });
    }
    var full = brag + "\n" + base;
    // Source tags: links say how they were shared (utm_source share or copy), so GoatCounter
    // shows which brings friends in. Campaign "player-share" keeps these apart from our own posts.
    function src(u, s) {
      try { var x = new URL(u); x.searchParams.set("utm_source", s); x.searchParams.set("utm_campaign", "player-share"); return x.href; }
      catch (e) { return u; }
    }
    function srcText(t, s) { return t.replace(/https?:\/\/(?:www\.)?pickle-arcade\.com\/[^\s]*/g, function (u) { return src(u, s); }); }
    var fullCopy = srcText(full, "copy"), fullShare = srcText(full, "share");

    box.value = fullCopy;

    var host = box.closest(".result") || box.parentNode;
    var bragBtn = host.querySelector('[data-act="brag"]'), games = host.querySelector('[data-act="games"]');
    // Play other games: open the arcade's game picker in place when nav.js is on the page, else go home.
    if (games) games.addEventListener("click", function (e) {
      if (typeof window.paOpenGames === "function") { e.preventDefault(); window.paOpenGames(); }
    });

    var wrap = el("div", { "class": "pk-brag" });
    var live = el("p", { "class": "pk-sr", role: "status", "aria-live": "polite" });
    wrap.appendChild(live);
    // Brag: one button. The label flips for a moment so nothing on screen moves.
    if (bragBtn) {
      var label = bragBtn.textContent, t = null;
      var say = function (short, long) {
        bragBtn.textContent = short; live.textContent = long || short;
        clearTimeout(t); t = setTimeout(function () { bragBtn.textContent = label; }, 2500);
      };
      bragBtn.addEventListener("click", function () {
        if (navigator.share) {
          navigator.share({ text: fullShare }).then(function () { say("✓ Shared", "Shared. Nice."); }, function (e) {
            if (!e || e.name !== "AbortError") copy(fullCopy, box, say);
          });
        } else copy(fullCopy, box, say);
      });
    }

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
          : r.added ? (slug === "pickle-wrapped" ? "🎄 +" + (2 * e.drop) + " holiday Pickle Points for this Wrapped drop, double the usual. Friends who play from your link earn you 50. " : "🥒 +" + e.drop + " Pickle Points for this drop. Friends who play from your link earn you 50. ")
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
    box.parentNode.insertBefore(wrap, box);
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
