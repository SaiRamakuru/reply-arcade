/* Pickle Arcade UX pass (Dec 13). One small script on every page:
   1. How to play: a 3-step card at the top of each game. Open on your first visit, then a small "How to play" pill.
      It never blocks the game: you can play straight away.
   2. Pickers: the cinema / category grid folds into one line ("Cinema: Telugu · Change") until you tap it.
   3. Readability: no text smaller than 13px; titles, buttons and labels use a clean bold sans (Atkinson Hyperlegible).
      The pixel fonts stay only on logos, section headings and big countdown digits.
   4. Pickle hosts (Dec 13): one of the eight pickles hosts each game group. The host gives the how-to tip on your first visit
      (gone on your first tap), says one still line on the result, fronts the What's new banner and each language in the pickers. */
(function () {
  var ME = document.currentScript && document.currentScript.src;
  var BASE = ME ? ME.replace(/ux\.js(\?.*)?$/, "") : "/";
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
    "pickle-airport": [["✈️", "Every pickle is a real flight near New York JFK."], ["👆", "Tap one to see who it is."], ["🔍", "Then answer the drop's questions about the sky."]],
    "dunesday": [["🏜️", "A new 5-question drop every day until Dec 18."], ["👆", "Tap an answer for each question."], ["🥒", "Finish a drop for +2 Pickle Points."]],
    "pickle-wrapped": [["🎁", "Five quick questions on a slice of 2026."], ["👆", "Tap an answer for each one."], ["🎄", "Finish on the day for double Pickle Points."]],
    "cricket-cards": SPORT("cricketer"), "football-cards": SPORT("footballer"), "basketball-cards": SPORT("player"),
    "gridiron-cards": SPORT("player"), "baseball-cards": SPORT("player"), "tennis-cards": SPORT("player"), "grand-prix-cards": SPORT("driver")
  };
  var NOFONT = { "dill-drive": 1 };

  /* ---------- 4. Pickle hosts ---------- */
  var PK = {
    dylan: { n: "Dylan", lines: ["Correct. Not even correct-ish.", "Correct-ish. I'll allow it.", "I've seen worse. Not many.", "Let's call that research."] },
    gerry: { n: "Gerry", lines: ["I'm crying. Happy tears this time.", "Not bad! I have a fan theory about you.", "It's fine. I'm only crying a little.", "Saddest ending since Titanic."] },
    ravi: { n: "Ravi", lines: ["Mass entry! Full whistles.", "Decent. The hero always wins the second half.", "Interval twist. Comeback next drop.", "Flop this time. Re-release next drop."] },
    dilly: { n: "Dilly", lines: ["10 jars. No notes.", "Solid 6 jars. Lowkey good.", "It's giving... effort.", "0 jars. Respectfully."] },
    vince: { n: "Vince", lines: ["Fine. Back in my day that got a medal.", "Not bad, kid.", "My knees run faster than that.", "Back in my day we got at least one."] },
    hallie: { n: "Hallie", lines: ["That's a wrap. Perfect take.", "Good take. We'll fix the rest in the edit.", "I've seen half of that. Next take.", "Cut! Let's go again."] },
    pip: { n: "Pip", lines: ["Wow. How did you know all that?", "That's really good. Is it? It is.", "I'd have got fewer. Probably.", "It's okay. I'm not pickled yet either."] },
    bea: { n: "Bea", lines: ["", "", "", ""] }
  };
  // which pickle hosts which game (Dilly is 14, so she stays off Pickle Dilemma and the 18+ Shop)
  var HOST = {
    "dunesday": "gerry", "pickle-wrapped": "gerry", "pickle-dilemma": "gerry",
    "real-or-fake": "dilly", "higher-or-lower": "dilly", "who-said-it": "dilly",
    "reel-pickle": "ravi", "emoji-movie-night": "ravi", "pickle-jars": "dylan", "fandom-trivia": "dylan",
    "cricket-cards": "vince", "football-cards": "vince", "basketball-cards": "vince", "gridiron-cards": "vince",
    "baseball-cards": "vince", "tennis-cards": "vince", "grand-prix-cards": "vince", "dill-drive": "vince",
    "pickle-airport": "pip", "pickle-tv": "hallie", "shop": "bea", "leaderboards": "hallie"
  };
  var LANG = { telugu: "ravi", hindi: "hallie", tamil: "vince", kannada: "gerry", malayalam: "bea", hollywood: "dylan", english: "dylan", korean: "dilly" };
  function pkSrc(k, face) { return BASE + "pickles/" + k + (face ? "-face" : "") + ".webp?v=1"; }
  function pkImg(k, cls, face, size) {
    return '<img class="' + cls + '" src="' + pkSrc(k, face) + '" alt="" width="' + size + '" height="' + size + '" decoding="async" loading="lazy" onerror="this.remove()">';
  }
  function langOf(t) { var m = String(t || "").toLowerCase().match(/telugu|hindi|tamil|kannada|malayalam|hollywood|english|korean/); return m ? LANG[m[0]] : null; }   // full-screen game with its own tight HUD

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
    var hk = HOST[slug], host = hk && PK[hk];
    var card = h("section", "ux-how", '<div class="ux-how-h">' + (host ? '<span class="pk-who">' + pkImg(hk, "pk-face", 1, 44) + "<span><b>How to play</b><small>with " + host.n + "</small></span></span>" : "<b>How to play</b>") + '<button type="button" class="ux-x" aria-label="Hide how to play">✕</button></div><ol>' +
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
    // with a host, the first-visit tip is a speech bubble above the dock instead: nothing moves, and your first tap anywhere clears it
    if (host && !seen) { open(false); tipBubble(hk, steps, key); } else open(!seen);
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

  function tipBubble(hk, steps, key) {
    var b = h("aside", "pk-tip", '<span class="pk-tip-f">' + pkImg(hk, "pk-face", 1, 56) + '</span><span class="pk-tip-t"><b>' + esc(PK[hk].n) + "</b>" +
      steps.map(function (s) { return '<span class="pk-tip-l"><span aria-hidden="true">' + s[0] + "</span> " + esc(s[1]) + "</span>"; }).join("") + "</span>");
    b.setAttribute("aria-label", "How to play, from " + PK[hk].n);
    b.setAttribute("role", "note");
    document.body.appendChild(b);
    function gone(e) {
      // a tap on the bubble itself only clears it; any other tap clears it and still does what it does
      if (e && b.contains(e.target)) { e.preventDefault(); e.stopPropagation(); }
      set(key, "1"); b.remove();
      document.removeEventListener("pointerdown", gone, true); document.removeEventListener("keydown", gone, true);
    }
    document.addEventListener("pointerdown", gone, true); document.addEventListener("keydown", gone, true);
  }

  /* ---------- 4b. Hosts on results, home rows, What's new, language pickers, loading lines ---------- */
  function band(sec) {
    var t = sec.querySelector(".pkd-pts"), txt = (t ? t.textContent : sec.textContent) || "";
    var m = txt.match(/(\d+)\s*\/\s*(\d+)/);
    if (!m || +m[2] === 0) return -1;
    var r = +m[1] / +m[2];
    return r >= 0.9 ? 0 : r >= 0.5 ? 1 : r > 0 ? 2 : 3;
  }
  function resultLine(sec) {
    var hk = HOST[slug]; if (!hk || hk === "bea" || sec.dataset.pk) return;
    sec.dataset.pk = "1";
    var b = band(sec), line = b < 0 ? "Nice one. See you at the next drop." : PK[hk].lines[b];
    var row = h("p", "pk-say", pkImg(hk, "pk-face", 1, 40) + "<span><b>" + esc(PK[hk].n) + "</b> " + esc(line) + "</span>");
    var pts = sec.querySelector(".pkd-pts");
    if (pts) pts.parentNode.insertBefore(row, pts.nextSibling); else sec.appendChild(row);
  }
  function results(root) {
    var list = root.querySelectorAll ? root.querySelectorAll(".pkd-res,section.result,[aria-label=Result]") : [];
    for (var i = 0; i < list.length; i++) resultLine(list[i]);
    if (root.matches && root.matches(".pkd-res,section.result,[aria-label=Result]")) resultLine(root);
  }
  function langBadges(root) {
    var bs = (root.querySelectorAll ? root : document).querySelectorAll(".cinemas .cin, .cins .cin");
    for (var i = 0; i < bs.length; i++) {
      var bt = bs[i]; if (bt.dataset.pk) continue; bt.dataset.pk = "1";
      var k = langOf(bt.getAttribute("data-k") + " " + bt.textContent); if (!k) continue;
      bt.classList.add("pk-has-lang"); bt.insertAdjacentHTML("beforeend", pkImg(k, "pk-lang", 1, 30));
    }
    // small pill pickers (Pickle Jars): the pickle sits inline before the name
    var ps = (root.querySelectorAll ? root : document).querySelectorAll('[role="group"][aria-label*="cinema" i] button');
    for (var j = 0; j < ps.length; j++) {
      var pb = ps[j]; if (pb.dataset.pk || pb.closest(".cinemas,.cins")) continue; pb.dataset.pk = "1";
      var pk = langOf(pb.textContent); if (!pk) continue;
      pb.classList.add("pk-pill"); pb.insertAdjacentHTML("afterbegin", pkImg(pk, "pk-face pk-pill-f", 1, 22));
    }
  }
  function loadingPip(root) {
    var ps = (root.querySelectorAll ? root : document).querySelectorAll("p");
    for (var i = 0; i < ps.length; i++) {
      var p = ps[i];
      if (p.dataset.pk || p.children.length || !/^Loading\b/.test(p.textContent.trim())) continue;
      p.dataset.pk = "1"; p.classList.add("pk-loading");
      p.insertAdjacentHTML("afterbegin", pkImg("pip", "pk-face", 1, 36));
      p.insertAdjacentHTML("beforeend", ' <span class="pk-muted">Pip is fetching it.</span>');
    }
  }
  var ROWS = { "cat-pop": "gerry", "cat-quick": "dilly", "cat-movies": "dylan", "cat-sports": "vince", "cat-racing": "vince", "cat-soon": "pip" };
  var SLIDE = { "fandom-trivia": "dylan", "dunesday": "gerry", "pickle-wrapped": "gerry", "pickle-tv": "hallie", "dill-drive": "vince", "#cat-quick": "dilly" };
  function home() {
    Object.keys(ROWS).forEach(function (id) {
      var sec = document.getElementById(id), k = ROWS[id]; if (!sec || sec.dataset.pk) return; sec.dataset.pk = "1";
      var sub = sec.querySelector(".cat-sub");
      if (sub) { sub.classList.add("pk-host"); sub.insertAdjacentHTML("afterbegin", pkImg(k, "pk-face", 1, 40) + "<b>" + PK[k].n + "</b> "); }
    });
    var wh = document.querySelector(".whatsnew .wn-h");
    if (wh && !wh.dataset.pk) { wh.dataset.pk = "1"; wh.insertAdjacentHTML("beforeend", '<span class="pk-wn-by">' + pkImg("hallie", "pk-face", 1, 36) + "<span><b>Hallie</b> picks what's new</span></span>"); }
    document.querySelectorAll(".wn-slide").forEach(function (a) {
      if (a.dataset.pk) return; a.dataset.pk = "1";
      var href = a.getAttribute("href") || "", k = null;
      Object.keys(SLIDE).forEach(function (m) { if (!k && href.indexOf(m) === 0) k = SLIDE[m]; });
      var t = a.querySelector(".wn-txt"); if (!k || !t) return;
      t.classList.add("pk-wn-has"); t.insertAdjacentHTML("beforeend", pkImg(k, "pk-wn-body", 0, 112));
    });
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
      var c = current(), lk = langOf(c);
      btn.innerHTML = (lk ? pkImg(lk, "pk-face pk-pick-f", 1, 34) : "") + '<span><span class="k">' + esc(noun) + '</span><span class="v">' + esc(c || "Choose") + '</span></span><span class="c">' + (btn.getAttribute("aria-expanded") === "true" ? "Close ▴" : "Change ▾") + "</span>";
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

  function start() {
    if (slug !== "home" && !NOFONT[slug]) document.documentElement.classList.add("ux-game");
    howTo(); pickers(); fixFonts(document.body);
    if (slug === "home" || document.querySelector(".whatsnew")) home();
    results(document.body); langBadges(document); loadingPip(document);
    new MutationObserver(function (ms) {
      ms.forEach(function (m) { m.addedNodes.forEach(function (n) {
        if (n.nodeType !== 1 || n.closest(".ux-how,.ux-pick,.pk-tip,.pk-say")) return;
        // hosts go in before the browser paints, so nothing shifts after it shows
        results(n); langBadges(n); loadingPip(n); later(n);
      }); });
    }).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
