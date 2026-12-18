/* Pickle Arcade: shared navigation.
   Adds a bottom dock (Home, All games page, Pickle Points), a game switcher sheet with
   quick links into each game's cinemas or teams, and a "Play another"
   strip above the footer of every game. Load it on every page with
   <script src="nav.js" defer> (or "../nav.js" from a game folder).
   To add a game: add one entry to GAMES below. */
(function () {
  "use strict";
  var me = document.currentScript;
  if (!me || window.__paNav) return;
  window.__paNav = 1;

  var GAMES = [
    { slug: "real-or-fake", name: "Real or Fake", icon: "📰", blurb: "Spot the real headline." },
    { slug: "fandom-trivia", name: "Fandom Trivia", icon: "📺", blurb: "A question on your favorite show.",
      modes: [{ label: "Pick a show", hash: "" }] },
    { slug: "emoji-movie-night", name: "Emoji Movie Night", icon: "🍿", blurb: "Guess the film from its emoji.",
      modes: [{ label: "Hollywood", hash: "hollywood" }, { label: "Hindi", hash: "hindi" }, { label: "Telugu", hash: "telugu" },
              { label: "Tamil", hash: "tamil" }, { label: "Kannada", hash: "kannada" }] },
    { slug: "pickle-airport", name: "Pickle Airport", icon: "🛬", blurb: "Real flights over JFK, as pickles." },
    { slug: "dunesday", name: "Dunesday Brine-Off", icon: "🏜️", blurb: "Daily Dune and Avengers countdown trivia." },
    { slug: "pickle-wrapped", name: "Pickle Wrapped 2026", icon: "🎁", blurb: "2026 in 34 drops. Holiday season." },
    { slug: "pickle-jars", name: "Pickle Jars", icon: "🫙", blurb: "Sort 16 films into 4 jars." },
    { slug: "pickle-dilemma", name: "Pickle Dilemma", icon: "⚖️", blurb: "Pick one. Defend it." },
    { slug: "higher-or-lower", name: "Higher or Lower", icon: "💰", blurb: "Box office, creators, songs, leaders: which is bigger?" },
    { slug: "reel-pickle", name: "Reel Pickle", icon: "🎬", blurb: "Guess the movie from clue tiles.",
      modes: [{ label: "Telugu", hash: "telugu" }, { label: "Hindi", hash: "hindi" }, { label: "Tamil", hash: "tamil" },
              { label: "Kannada", hash: "kannada" }, { label: "Malayalam", hash: "malayalam" }, { label: "Hollywood", hash: "hollywood" }] },
    { slug: "who-said-it", name: "Who Said It?", icon: "💬", blurb: "Match the quote to the person." },
    { slug: "cricket-cards", name: "Cricket Cards", icon: "🏏", blurb: "Guess the cricketer from stat cards.",
      modes: [{ label: "Men", hash: "men" }, { label: "Women", hash: "women" }] },
    { slug: "football-cards", name: "Football Cards", icon: "⚽", blurb: "Guess the footballer from stat cards." },
    { slug: "basketball-cards", name: "Basketball Cards", icon: "🏀", blurb: "Guess the hooper from stat cards." },
    { slug: "gridiron-cards", name: "Gridiron Cards", icon: "🏈", blurb: "Guess the gridiron star from stat cards." },
    { slug: "baseball-cards", name: "Baseball Cards", icon: "⚾", blurb: "Guess the big leaguer from stat cards.",
      modes: [{ label: "Hitters", hash: "hitters" }, { label: "Pitchers", hash: "pitchers" }] },
    { slug: "tennis-cards", name: "Tennis Cards", icon: "🎾", blurb: "Guess the tennis star from stat cards.",
      modes: [{ label: "Men", hash: "men" }, { label: "Women", hash: "women" }] },
    { slug: "grand-prix-cards", name: "Grand Prix Cards", icon: "🏎️", blurb: "Guess the racing driver from stat cards." },
    { slug: "book-cricket", name: "Pickle Book Cricket", icon: "📒", blurb: "Flip the notebook. Chase the target." },
    { slug: "brinesweeper", name: "Brinesweeper", icon: "🫙", blurb: "The old mines game, with brine jars." },
    { slug: "jar-pet", name: "Jar Pet", icon: "🥚", blurb: "Hatch a pickle. Keep it happy." },
    { slug: "quick-dill", name: "Quick Dill", icon: "⚡", blurb: "Tap the instant the jar pops." },
    { slug: "super-over", name: "Super Over", icon: "🏏", blurb: "Six balls, two wickets, one target." },
    { slug: "pickle-stall", name: "Pickle Stall", icon: "🪙", blurb: "Give the right change, fast." },
    { slug: "gherkin-fishin", name: "Gherkin Gone Fishin'", icon: "🎣", blurb: "Tap to cast, hold to reel." },
    { slug: "brine-lab", name: "Brine Lab", icon: "🧪", blurb: "Mix a brine, meet a pickle." },
    { slug: "jar-stack", name: "Jar Stack", icon: "🫙", blurb: "Fit the jars, clear the shelf." },
    { slug: "pickle-mini", name: "Pickle Mini", icon: "🧩", blurb: "A tiny daily TV crossword." },
    { slug: "pickle-hive", name: "Pickle Hive", icon: "🫙", blurb: "7 letters, one gold. Make words." },
    { slug: "dill-hunt", name: "Dill Hunt", icon: "🔎", blurb: "Daily themed word search." },
    { slug: "save-the-pickle", name: "Save the Pickle", icon: "🥒", blurb: "Guess the film, save the pickle." },
    { slug: "gherkin-grid", name: "Gherkin Grid", icon: "🥒", blurb: "Nine squares, nine cricketers." },
    { slug: "su-dill-ku", name: "Su-Dill-Ku", icon: "🔢", blurb: "Daily sudoku in jar lids." },
    { slug: "pixel-pickle", name: "Pixel Pickle", icon: "🖼", blurb: "Crack the clues, reveal the picture." },
    { slug: "dill-crowns", name: "Dill Crowns", icon: "👑", blurb: "Crown one pickle per row and patch." },
    { slug: "pickle-merge", name: "Pickle Merge", icon: "🫙", blurb: "Slide, merge, grow a Golden Jar." },
    { slug: "logic-shelf", name: "Pickle Logic Shelf", icon: "🫙", blurb: "Three daily logic puzzles." },
    { slug: "desk-pickle", name: "Desk Pickle", icon: "📊", blurb: "A spreadsheet hiding a pickle puzzle." },
    { slug: "jar-scrub", name: "Jar Scrub", icon: "🧽", blurb: "Scrub a crusty jar till it sparkles." },
    { slug: "pickle-housie", name: "Pickle Housie", icon: "🎟️", blurb: "Live Housie every 5 minutes." },
    { slug: "dill-drive", name: "Dill Drive", icon: "🚗", blurb: "An endless pickle ride. Keep the brine full." }
  ];

  var base = new URL(".", me.src);
  // Holiday look (Dec 1 to Jan 6): festive.js adds lights, snow, bows and a Santa hat. Delete these two lines to switch it off.
  if (!window.__paFest) { var fest = document.createElement("script"); fest.src = new URL("festive.js", base).href; document.head.appendChild(fest); }
  // Dunesday look (Dec 10 to 21): dunesday-skin.js dresses the home mascot for Dune and Avengers week. Delete this line to switch it off.
  if (!window.__paDunes) { var dn = document.createElement("script"); dn.src = new URL("dunesday-skin.js", base).href; document.head.appendChild(dn); }
  var IDX = me.dataset.index ? "index.html" : "";   // preview hosts need explicit index.html
  function href(path) { return new URL(path ? path + "/" + IDX : IDX, base).href; }
  function pathOf(u) { return new URL(u).pathname.replace(/index\.html$/, ""); }
  var here = location.pathname.replace(/index\.html$/, "");
  var homePath = pathOf(href(""));
  var pointsPath = pathOf(href("points"));
  var shopPath = pathOf(href("shop"));
  var gamesPath = pathOf(href("games"));
  var current = null;
  GAMES.forEach(function (g) { if (here.indexOf(pathOf(href(g.slug))) === 0) current = g; });
  var page = current ? "game" : here === pointsPath ? "referrals" : here === homePath ? "home" : here === shopPath ? "shop" : here === gamesPath ? "games" : "other";

  var css = [
    ".pa-dock{position:fixed;left:50%;transform:translateX(-50%);bottom:max(10px,env(safe-area-inset-bottom,0px));z-index:45;",
    "width:min(440px,calc(100% - 20px));display:grid;grid-template-columns:repeat(3,1fr);gap:6px;padding:6px;",
    "background:#22103F;border:3px solid #FFC83D;border-radius:12px;box-shadow:4px 4px 0 #0B0414;transition:transform .18s,opacity .18s}",
    ".pa-dock.pa-off{transform:translate(-50%,140%);opacity:0;pointer-events:none}",
    ".pa-dock a,.pa-dock button{all:unset;box-sizing:border-box;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;",
    "min-height:46px;border-radius:8px;font:600 14px/1.1 'Pixelify Sans','Trebuchet MS',system-ui,sans-serif;color:#F6F1FF;text-align:center;-webkit-tap-highlight-color:transparent}",
    ".pa-dock .pa-i{font-size:19px;line-height:1}",
    ".pa-dock a:hover,.pa-dock button:hover{background:#2C1650}",
    ".pa-dock [aria-current=page],.pa-dock [aria-expanded=true]{background:#A3E635;color:#1B0B2E;box-shadow:inset 0 -3px 0 #4F8A12}",
    ".pa-dock a:focus-visible,.pa-dock button:focus-visible{outline:3px solid #FFC83D;outline-offset:2px}",
    ".pa-spacer{height:96px}",
    // Sticky top bar: solid and edge to edge, so nothing scrolls faintly behind or beside it.
    ".ra-nav{background:#1B0B2E!important;box-shadow:0 0 0 100vmax #1B0B2E;clip-path:inset(0 -100vmax)}",
    "[id]{scroll-margin-top:84px}",
    ".pa-scrim{position:fixed;inset:0;z-index:70;background:rgba(11,4,20,.72);opacity:0;transition:opacity .18s}",
    ".pa-scrim.pa-show{opacity:1}",
    ".pa-sheet{position:fixed;left:50%;bottom:0;z-index:71;width:min(560px,100%);max-height:86vh;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;",
    "transform:translate(-50%,100%);transition:transform .22s ease-out;background:#1B0B2E;border:3px solid #FFC83D;border-bottom:0;",
    "border-radius:14px 14px 0 0;padding:14px 14px max(18px,env(safe-area-inset-bottom,0px));color:#F6F1FF;",
    "font-family:'Atkinson Hyperlegible','Nunito',system-ui,sans-serif;box-shadow:0 -6px 0 #0B0414}",
    ".pa-sheet.pa-show{transform:translate(-50%,0)}",
    ".pa-sheet h2{font:400 13px/1.4 'Press Start 2P',ui-monospace,monospace;color:#A3E635;text-transform:uppercase;margin:4px 0 0}",
    ".pa-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px}",
    ".pa-x{all:unset;cursor:pointer;width:40px;height:40px;display:grid;place-items:center;border:2px solid #7E62AE;border-radius:8px;background:#2C1650;font:700 18px/1 system-ui;color:#F6F1FF}",
    ".pa-x:focus-visible,.pa-row a:focus-visible,.pa-chip:focus-visible{outline:3px solid #FFC83D;outline-offset:2px}",
    ".pa-list{list-style:none;padding:0;margin:0;display:grid;grid-template-columns:minmax(0,1fr);gap:10px}",
    ".pa-row{background:#22103F;border:2px solid #7E62AE;border-radius:10px;padding:10px}",
    ".pa-row.pa-here{border-color:#A3E635}",
    ".pa-row .pa-name,.pa-row .pa-blurb{display:block}.pa-row>a>span:nth-child(2){min-width:0}",
    ".pa-row>a{display:grid;grid-template-columns:44px 1fr auto;align-items:center;gap:12px;text-decoration:none;color:inherit}",
    ".pa-ico{width:44px;height:44px;display:grid;place-items:center;font-size:24px;background:#2B1250;border:3px solid #A8740C;border-radius:6px}",
    ".pa-name{font:700 18px/1.15 'Pixelify Sans','Trebuchet MS',system-ui,sans-serif;color:#A3E635}",
    ".pa-blurb{font-size:13.5px;line-height:1.3;color:#C9BCE6;margin-top:2px}",
    ".pa-go{font:700 15px/1 'Pixelify Sans',system-ui,sans-serif;color:#1B0B2E;background:#A3E635;border-radius:8px;padding:8px 11px 10px;box-shadow:inset 0 -3px 0 #4F8A12}",
    ".pa-here .pa-go{background:transparent;color:#A3E635;box-shadow:none;border:2px solid #A3E635;padding:6px 9px 8px}",
    ".pa-chips{display:flex;gap:6px;overflow-x:auto;margin-top:9px;padding-bottom:2px;scrollbar-width:none}",
    ".pa-chips::-webkit-scrollbar{display:none}",
    ".pa-chip{flex:none;font:600 13.5px/1 'Pixelify Sans',system-ui,sans-serif;color:#F6F1FF;text-decoration:none;padding:7px 11px;border:2px solid #7E62AE;border-radius:8px;background:#2C1650;white-space:nowrap}",
    ".pa-chip:hover{border-color:#A3E635}",
    ".pa-more{display:flex;gap:8px;margin-top:12px}",
    ".pa-more a{flex:1;text-align:center;font:700 15px/1 'Pixelify Sans',system-ui,sans-serif;color:#F6F1FF;text-decoration:none;padding:12px 10px;border:2px solid #7E62AE;border-radius:9px;background:#2C1650}",
    ".pa-idea{display:block;text-align:center;margin-top:12px;font:700 14.5px/1 'Pixelify Sans',system-ui,sans-serif;color:#FFC83D;text-decoration:none}",
    ".pa-next{margin:36px 0 8px;border-top:2px dashed #7E62AE;padding-top:22px}",
    ".pa-next h2{font:400 13px/1.4 'Press Start 2P',ui-monospace,monospace;color:#A3E635;text-transform:uppercase;margin:0 0 12px}",
    ".pa-next h2::before{content:'';display:inline-block;width:.6em;height:.6em;background:#FFC83D;margin-right:.7em;box-shadow:2px 2px 0 #0B0414}",
    ".pa-cards{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(150px,1fr);gap:12px;overflow-x:auto;padding:2px 4px 10px 2px;scroll-snap-type:x mandatory;scrollbar-width:none}",
    ".pa-cards::-webkit-scrollbar{display:none}",
    ".pa-card{scroll-snap-align:start;display:flex;flex-direction:column;gap:6px;text-decoration:none;color:inherit;background:#22103F;border:3px solid #FFC83D;border-radius:10px;padding:10px;box-shadow:4px 4px 0 #0B0414}",
    ".pa-card .pa-ico{width:40px;height:40px;font-size:21px}",
    ".pa-card .pa-name{font-size:16.5px}",
    ".pa-card .pa-cta{margin-top:auto;font:700 14.5px/1 'Pixelify Sans',system-ui,sans-serif;color:#A3E635}",
    ".pa-all{all:unset;cursor:pointer;display:block;margin-top:6px;font:700 15px/1 'Pixelify Sans',system-ui,sans-serif;color:#FFC83D}",
    "@media (prefers-reduced-motion:reduce){.pa-dock,.pa-sheet,.pa-scrim{transition:none}}"
  ].join("");
  var st = document.createElement("style");
  st.textContent = css;
  document.head.appendChild(st);

  function el(tag, attrs, html) {
    var n = document.createElement(tag);
    for (var k in attrs || {}) n.setAttribute(k, attrs[k]);
    if (html != null) n.innerHTML = html;
    return n;
  }
  function modeHref(g, m) { return href(g.slug) + (m.hash ? "#" + m.hash : ""); }

  /* ---- Bottom dock ---- */
  var dock = el("nav", { class: "pa-dock", "aria-label": "Main menu" });
  var aHome = el("a", { href: href("") }, '<span class="pa-i" aria-hidden="true">🏠</span>Home');
  var bGames = el("a", { href: href("games") },
    '<span class="pa-i" aria-hidden="true">🎮</span>All games');
  var aRefs = el("a", { href: href("points") }, '<span class="pa-i" aria-hidden="true">🥒</span>Pickle Points');
  if (page === "home") aHome.setAttribute("aria-current", "page");
  if (page === "referrals") aRefs.setAttribute("aria-current", "page");
  if (page === "games") bGames.setAttribute("aria-current", "page");
  dock.appendChild(aHome); dock.appendChild(bGames); dock.appendChild(aRefs);
  document.body.appendChild(el("div", { class: "pa-spacer", "aria-hidden": "true" }));
  document.body.appendChild(dock);

  // Get out of the way while someone types (phone keyboards push fixed bars up).
  document.addEventListener("focusin", function (e) {
    if (e.target.matches && e.target.matches("input:not([type=button]):not([type=checkbox]):not([type=radio]),textarea,select")) dock.classList.add("pa-off");
  });
  document.addEventListener("focusout", function () { setTimeout(function () {
    var a = document.activeElement;
    if (!(a && a.matches && a.matches("input,textarea,select"))) dock.classList.remove("pa-off");
  }, 60); });

  /* ---- Game switcher sheet ---- */
  var scrim = el("div", { class: "pa-scrim", hidden: "" });
  var sheet = el("div", { class: "pa-sheet", role: "dialog", "aria-modal": "true", "aria-labelledby": "pa-title", hidden: "" });
  var rows = GAMES.map(function (g) {
    var isHere = g === current;
    var chips = (g.modes || []).filter(function (m) { return m.hash; }).map(function (m) {
      return '<a class="pa-chip" href="' + modeHref(g, m) + '" data-pa-same="' + (isHere ? 1 : 0) + '">' + m.label + "</a>";
    }).join("");
    return '<li class="pa-row' + (isHere ? " pa-here" : "") + '"><a href="' + href(g.slug) + '"' + (isHere ? ' aria-current="page"' : "") + ">" +
      '<span class="pa-ico" aria-hidden="true">' + g.icon + "</span>" +
      '<span><span class="pa-name">' + g.name + '</span><span class="pa-blurb">' + g.blurb + "</span></span>" +
      '<span class="pa-go">' + (isHere ? "You're here" : "Play ▸") + "</span></a>" +
      (chips ? '<div class="pa-chips" aria-label="' + g.name + ' jump to">' + chips + "</div>" : "") + "</li>";
  }).join("");
  sheet.innerHTML = '<div class="pa-head"><h2 id="pa-title">Pick a game</h2><button class="pa-x" type="button" aria-label="Close">✕</button></div>' +
    '<ul class="pa-list">' + rows + "</ul>" +
    '<div class="pa-more"><a href="' + href("leaderboards") + '">🏆 Leaderboards</a><a href="' + href("") + '">🏠 Home</a></div>' +
    '<a class="pa-idea" href="' + href("suggest") + '">💡 Got an idea? Suggest a game ▸</a>';
  document.body.appendChild(scrim);
  document.body.appendChild(sheet);

  var lastFocus = null;
  function openSheet() {
    lastFocus = document.activeElement;
    scrim.hidden = false; sheet.hidden = false;
    document.documentElement.style.overflow = "hidden";
    requestAnimationFrame(function () { scrim.classList.add("pa-show"); sheet.classList.add("pa-show"); });
    var t = sheet.querySelector(".pa-x"); if (t) t.focus({ preventScroll: true });
  }
  function closeSheet() {
    scrim.classList.remove("pa-show"); sheet.classList.remove("pa-show");
    document.documentElement.style.overflow = "";
    setTimeout(function () { scrim.hidden = true; sheet.hidden = true; }, 220);
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  window.paOpenGames = openSheet;
  scrim.addEventListener("click", closeSheet);
  sheet.querySelector(".pa-x").addEventListener("click", closeSheet);
  document.addEventListener("keydown", function (e) {
    if (sheet.hidden) return;
    if (e.key === "Escape") { closeSheet(); return; }
    if (e.key === "Tab") { // keep focus inside the sheet
      var f = sheet.querySelectorAll("a,button"); if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  // A cinema or team chip for the game you're already in: switch and reload so every game picks it up.
  sheet.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a");
    if (!a) return;
    if (a.getAttribute("aria-current") === "page") { e.preventDefault(); closeSheet(); return; }
    if (a.dataset.paSame === "1") { e.preventDefault(); location.href = a.href; location.reload(); }
  });

  /* ---- "Play another" strip on game pages ---- */
  if (current) {
    var i = GAMES.indexOf(current);
    var next = GAMES.slice(i + 1).concat(GAMES.slice(0, i));
    var cards = next.map(function (g) {
      return '<a class="pa-card" href="' + href(g.slug) + '"><span class="pa-ico" aria-hidden="true">' + g.icon + "</span>" +
        '<span class="pa-name">' + g.name + '</span><span class="pa-blurb">' + g.blurb + '</span><span class="pa-cta">Play ▸</span></a>';
    }).join("");
    var strip = el("section", { class: "pa-next", "aria-label": "Play another game" },
      "<h2>Play another</h2><div class=\"pa-cards\">" + cards + '</div><button class="pa-all" type="button">See all games ▸</button>');
    strip.querySelector(".pa-all").addEventListener("click", openSheet);
    var foot = document.querySelector("footer");
    if (foot && foot.parentNode) foot.parentNode.insertBefore(strip, foot);
    else document.body.insertBefore(strip, document.querySelector(".pa-spacer"));
  }
})();
