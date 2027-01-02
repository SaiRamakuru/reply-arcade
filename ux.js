/* Pickle Arcade UX pass (Dec 13). One small script on every page:
   1. How to play: a 3-step card at the top of each game. Open on your first visit, then a small "How to play" pill.
      It never blocks the game: you can play straight away.
   2. Pickers: the cinema / category grid folds into one line ("Cinema: Telugu · Change") until you tap it.
   3. Readability: no text smaller than 13px; titles, buttons and labels use a clean bold sans (Atkinson Hyperlegible).
      The pixel fonts stay only on logos, section headings and big countdown digits. */
(function () {
  var parts = location.pathname.split("/").filter(function (p) { return p && p !== "index.html"; });
  var slug = parts[parts.length - 1] || "home";

  var SPORT = function (who) {
    return [["🃏", "You start with one clue about the mystery " + who + "."], ["⌨️", "Type any name and tap a suggestion. Each guess fills in the card."],
      ["🟩", "Green is a match, yellow is close. Crack it in 8 guesses."]];
  };
  var HOW = {
    "real-or-fake": [["📰", "Read both headlines."], ["👆", "Tap the one that really ran in the news."], ["⬆️", "Swipe up for the next pair."]],
    "higher-or-lower": [["👀", "You see the first number."], ["▲", "Guess if the second one is higher or lower."], ["⬆️", "Swipe up for the next pair."]],
    "reel-pickle": [["🎬", "Type any movie from your cinema."], ["🗂️", "Each guess fills in clues: year, director, stars, music."], ["🏆", "Name the mystery movie in 8 guesses."]],
    "emoji-movie-night": [["🍿", "Read the emoji clue."], ["⌨️", "Type the movie's name."], ["💡", "Stuck? Take a hint. Each one costs a point."]],
    "fandom-trivia": [["📺", "Pick a show you know."], ["👆", "Tap the right answer."], ["➡️", "The next show's question comes straight up."]],
    "who-said-it": [["💬", "Read the famous movie line."], ["👆", "Tap who said it."], ["⭐", "One point a line. New lines twice a day."]],
    "pickle-jars": [["🫙", "Tap 4 films that share something."], ["🔒", "Tap Seal to close the jar."], ["⚠️", "Four wrong jars and the brine spills."]],
    "pickle-dilemma": [["⚖️", "Read the dilemma."], ["👆", "Pick a side."], ["📊", "See how everyone else voted."]],
    "odd-pickle-out": [["🎬", "Five movie and cricket prompts, 25 seconds each."], ["⌨️", "Type a right answer the crowd won't think of."], ["🌟", "The rarer it is, the more oddness. Find the hidden Golden Gherkin."]],
    "pickle-airport": [["✈️", "Every pickle is a real flight near New York JFK."], ["👆", "Tap one to see who it is."], ["🔍", "Then answer the drop's questions about the sky."]],
    "dunesday": [["🏜️", "A new 5-question drop every day until Dec 18."], ["👆", "Tap an answer for each question."], ["🥒", "Finish a drop for +2 Pickle Points."]],
    "pickle-wrapped": [["🎁", "Five quick questions on a slice of 2026."], ["👆", "Tap an answer for each one."], ["🎄", "Finish on the day for double Pickle Points."]],
    "book-cricket": [["📖", "Tap Flip to open the notebook."], ["🏏", "Last digit of the left page: 2, 4, 6 are runs, 0 is out, 8 is a no-ball."], ["🏆", "Reach the target before the balls or wickets run out."]],
    "brinesweeper": [["👆", "Tap a square. Your first tap is always safe."], ["🔢", "A number shows how many brine jars touch it."], ["🚩", "Long-press, right-click or use Flag mode to mark a jar. Open every safe square."]],
    "jar-pet": [["🥚", "Tap the egg to hatch your pickle."], ["🫙", "Feed it, play Left or Right, and clean its jar."], ["📈", "Fill all three bars to check in. It grows with every check-in."]],
    "desk-pickle": [["👆", "Tap numbers in the sheet. The status bar adds them up."], ["🎯", "Hit the formula-bar target exactly to balance them."], ["🙈", "Esc or Boss key hides it all and pauses the clock."]],
    "jar-scrub": [["👆", "Drag over the jar to scrub."], ["🧽", "Thick crust takes a few passes."], ["⏱", "60 seconds. Get it 100% clean to finish early."]],
    "pickle-housie": [["🎟", "Tap a called number on your ticket to daub it."], ["🏆", "Claim Early Five, a line or Full House the moment you have it."], ["🫙", "House pickles claim one call late in solo rounds. In a room they wait 2 calls, and play when the host invites them or you are alone."]],
    "quick-dill": [["👀", "Watch the jar."], ["⚡", "Tap the instant the lid pops."], ["🏁", "Five pops make your average. Share it to dare a friend."]],
    "super-over": [["🏏", "The bowler runs in on their own."], ["👆", "Tap when the ball reaches the gold line."], ["🎯", "Reach the target in 6 balls, with 2 wickets."]],
    "pickle-stall": [["🫙", "A customer buys a jar and hands you money."], ["🪙", "Tap notes and coins to make their change."], ["🤝", "Tap Hand over. 8 customers a round."]],
    "gherkin-fishin": [["👆", "Tap the water to cast."], ["✊", "When it bites, press and hold to reel."], ["🐟", "Keep the fish in the green net to land it."]],
    "brine-lab": [["🧪", "Pick a brine and a spice."], ["🌀", "Tap Mix, then squish the jar."], ["📖", "40 pickles to find. Make 3 to finish a round."]],
    "jar-stack": [["👆", "Tap a piece, then a spot on the shelf. Or drag it."], ["🧹", "Full rows and columns clear."], ["🏁", "It ends when no piece fits."]],
    "pickle-mini": [["👆", "Tap a square. Tap again to turn across or down."], ["⌨️", "Type the answer to the clue above the grid."], ["🏁", "Fill every square right to finish."]],
    "pickle-hive": [["👆", "Tap the letters or type a word, then Enter."], ["🟡", "Every word needs the gold centre letter."], ["🫙", "Seal the jar when you're done."]],
    "dill-hunt": [["🔎", "Read the theme, then spot the words."], ["👆", "Drag across a word, or tap first and last letter."], ["⏱", "Find them all. Beat your time."]],
    "save-the-pickle": [["🎬", "Pick a cinema: Telugu, Hindi, Tamil, Kannada or Hollywood."], ["🔤", "Guess the movie title letter by letter."], ["🫙", "Six wrong letters and the pickle plops."]],
    "gherkin-grid": [["👆", "Tap a square in the grid."], ["⌨️", "Type a cricketer who fits its row and column."], ["🏁", "9 guesses to fill 9 squares."]],
    "su-dill-ku": [["👆", "Tap a square, then a number."], ["✏️", "Notes for pencil marks. Check marks mistakes."], ["🏁", "Fill the board to seal the jar."]],
    "pixel-pickle": [["🔢", "Numbers show the runs of filled squares."], ["👆", "Tap or drag to fill. Long press marks X."], ["🖼", "Every line fits, the picture appears."]],
    "dill-crowns": [["👆", "Tap once for ✕, twice for a crowned pickle. Drag to lay ✕s."], ["🎨", "One pickle in every row, column and colour patch."], ["🚫", "Pickles can't touch, not even at a corner."]],
    "pickle-merge": [["👆", "Swipe or use the arrow keys."], ["🥒", "Matching pickles merge into the next one."], ["🏁", "Ends when you're stuck, or tap Bank it."]],
    "logic-shelf": [["💡", "Tap a jar to pick a puzzle."], ["🧠", "Lamps, bridges, pipes: one answer each."], ["🏁", "Fill all three jars to finish."]],
    "cricket-cards": SPORT("cricketer"), "football-cards": SPORT("footballer"), "basketball-cards": SPORT("player"),
    "gridiron-cards": SPORT("player"), "baseball-cards": SPORT("player"), "tennis-cards": SPORT("player"), "grand-prix-cards": SPORT("driver")
  };
  var NOFONT = { "dill-drive": 1 };   // full-screen game with its own tight HUD

  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function h(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  /* ---------- 1. How to play ---------- */
  function howTo() {
    var steps = HOW[slug], mast = document.querySelector("header.mast"), stage = document.getElementById("stage");
    if (!steps || !mast || !stage) return;
    // the long intro paragraph under the logo says the same thing at length; the card replaces it
    var p = mast.nextElementSibling;
    while (p && p !== stage && !p.contains(stage)) {
      if (p.matches("p.howto") && p.textContent.length > 40) p.classList.add("ux-intro-hidden");
      p = p.nextElementSibling;
    }
    var key = "ux-how:" + slug, seen = get(key) === "1";
    var card = h("section", "ux-how", '<div class="ux-how-h"><b>How to play</b><button type="button" class="ux-x" aria-label="Hide how to play">✕</button></div><ol>' +
      steps.map(function (s) { return '<li><span class="e" aria-hidden="true">' + s[0] + "</span><span>" + esc(s[1]) + "</span></li>"; }).join("") + "</ol>" +
      (document.getElementById("how-to-play") || document.querySelector("details.rules") ? '<button type="button" class="more">Full rules and FAQ</button>' : ""));
    card.setAttribute("aria-label", "How to play");
    var wrap = h("div", "ux-howwrap"), pill = h("button", "ux-how-pill", '<span aria-hidden="true">❓</span> How to play');
    pill.type = "button"; pill.setAttribute("aria-expanded", "false"); wrap.appendChild(pill);
    var anchor = mast.nextElementSibling && mast.nextElementSibling.classList.contains("ux-intro-hidden") ? mast.nextElementSibling : mast;
    var row = mast.querySelector(".chips,.dateline");
    if (row) { row.appendChild(pill); wrap = pill; } else anchor.parentNode.insertBefore(wrap, anchor.nextSibling);
    anchor.parentNode.insertBefore(card, anchor.nextSibling);
    function open(on) { card.hidden = !on; wrap.hidden = on; pill.setAttribute("aria-expanded", String(on)); }
    open(!seen);
    pill.onclick = function () { open(true); };
    card.querySelector(".ux-x").onclick = function () { set(key, "1"); open(false); pill.focus({ preventScroll: true }); };
    var more = card.querySelector(".more");
    if (more) more.onclick = function () {
      var d = document.getElementById("how-to-play") || document.querySelector("details.rules");
      d.open = true; d.scrollIntoView({ block: "start" });
    };
    // once a round is finished, the card starts folded next time (it doesn't move anything now)
    new MutationObserver(function (m, obs) {
      if (stage.querySelector(".result,.pkd-res,[aria-label=Result]")) { set(key, "1"); obs.disconnect(); }
    }).observe(stage, { childList: true, subtree: true });
  }

  /* ---------- 2. Folded pickers ---------- */
  function foldPicker(group) {
    if (group.dataset.uxFold) return; group.dataset.uxFold = "1";
    var noun = (group.getAttribute("aria-label") || "Pick").replace(/^Which /, "");
    var host = group.parentNode, lbl = host.querySelector("p.lbl, p:not([class])");
    if (lbl && lbl.parentNode !== host) lbl = null;
    var btn = h("button", "ux-pick", ""); btn.type = "button"; btn.setAttribute("aria-expanded", "false"); btn.setAttribute("aria-controls", group.id || "");
    host.insertBefore(btn, lbl || group);
    function current() {
      var on = group.querySelector('[aria-pressed="true"],[aria-current="true"],.on,.active');
      if (!on) return "";
      var first = on.querySelector("span, b, strong");
      return (first ? first.textContent : on.textContent).trim();
    }
    function draw() {
      var c = current();
      btn.innerHTML = '<span><span class="k">' + esc(noun) + '</span><span class="v">' + esc(c || "Choose") + '</span></span><span class="c">' + (btn.getAttribute("aria-expanded") === "true" ? "Close ▴" : "Change ▾") + "</span>";
    }
    function open(on) {
      btn.setAttribute("aria-expanded", String(on));
      group.classList.toggle("ux-folded", !on);
      if (lbl) lbl.classList.toggle("ux-lbl-hidden", !on);
      draw();
    }
    open(false);
    btn.onclick = function () { open(btn.getAttribute("aria-expanded") !== "true"); };
    group.addEventListener("click", function (e) { if (e.target.closest("button")) setTimeout(function () { open(false); }, 0); });
    new MutationObserver(draw).observe(group, { subtree: true, attributes: true, childList: true, attributeFilter: ["aria-pressed", "aria-current", "class"] });
  }
  function pickers() {
    document.querySelectorAll('.cinemas[role="group"]').forEach(function (g) { if (g.children.length) foldPicker(g); });
  }

  /* ---------- 3. Readability floor ---------- */
  var queue = [], qt = null;
  var SANS = '"PA Sans","Atkinson Hyperlegible",system-ui,-apple-system,"Segoe UI",sans-serif';
  var KEEP_PIXEL = "h1,.logo,.ra-home,.sec h2,.pa-social-label,footer b";
  function fixFonts(root) {
    if (NOFONT[slug]) return;
    var els = root.querySelectorAll ? root.querySelectorAll("*") : [];
    for (var i = -1; i < els.length; i++) {
      var el = i < 0 ? root : els[i];
      if (!el || el.nodeType !== 1 || el.closest("svg,canvas,script,style,textarea,noscript")) continue;
      var txt = false;
      for (var n = el.firstChild; n; n = n.nextSibling) if (n.nodeType === 3 && n.nodeValue.trim()) { txt = true; break; }
      if (!txt) continue;
      var cs = getComputedStyle(el), fs = parseFloat(cs.fontSize), ff = cs.fontFamily;
      if (!fs) continue;
      if (/Press Start/i.test(ff)) {
        // the blocky pixel font stays only on logos, section headings and big countdown digits
        if (fs < 22 && !el.closest(KEEP_PIXEL)) { el.style.fontFamily = SANS; el.style.fontWeight = "700"; el.style.letterSpacing = ".02em"; el.style.fontSize = Math.max(14, Math.round(fs * 1.15)) + "px"; }
      } else if (/Pixelify/i.test(ff)) {
        el.style.fontFamily = SANS; el.style.fontWeight = "700"; el.style.letterSpacing = ".01em";
        if (fs < 14) el.style.fontSize = "14px";
      } else if (fs < 13) el.style.fontSize = "13px";
    }
  }
  function later(node) {
    queue.push(node);
    if (qt) return;
    qt = setTimeout(function () { var q = queue; queue = []; qt = null; q.forEach(function (n) { if (n.isConnected) fixFonts(n); }); pickers(); }, 120);
  }

  /* ---------- 4. Remember the last game for the home page (Continue card, streak, "try something new") ----------
     pa-last = { s: slug, n: name, u: address with the cinema or show, t: time }, pa-days = { "2026-12-18": [slugs] } for 40 days. */
  function remember() {
    if (slug === "home" || !(HOW[slug] || NOFONT[slug])) return;
    var name = (document.title.split(" \u00b7 ")[0] || slug).replace(/ Headline$/, "").trim().slice(0, 40);
    var hash = (location.hash || "").replace(/^#/, "");
    if (/^[a-z][a-z-]{1,30}$/.test(hash)) name += " \u00b7 " + hash.replace(/-/g, " ").replace(/\b[a-z]/g, function (c) { return c.toUpperCase(); });
    var d = new Date(), day = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    var days = {}; try { days = JSON.parse(get("pa-days") || "{}") || {}; } catch (e) {}
    var list = days[day] || []; if (list.indexOf(slug) < 0) list.push(slug); days[day] = list;
    var keys = Object.keys(days).sort(); while (keys.length > 40) delete days[keys.shift()];
    set("pa-days", JSON.stringify(days));
    set("pa-last", JSON.stringify({ s: slug, n: name, u: location.href.split("?")[0], t: Date.now() }));
  }

  function start() {
    if (slug !== "home" && !NOFONT[slug]) document.documentElement.classList.add("ux-game");
    howTo(); pickers(); fixFonts(document.body); remember();
    addEventListener("hashchange", remember);
    new MutationObserver(function (ms) {
      ms.forEach(function (m) { m.addedNodes.forEach(function (n) { if (n.nodeType === 1 && !n.closest(".ux-how,.ux-pick")) later(n); }); });
    }).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
