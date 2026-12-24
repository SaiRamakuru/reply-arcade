/* New Year 2027 look, Dec 26 to Jan 6 on the visitor's own clock. Loaded by nav.js.
   Home page: the mascot swaps the Santa hat for a small party hat. Every 15 seconds a silver mirror ball is lowered on a
   string beside it, confetti falls, and the console reads HAPPY 2027. Every page: a tiny party hat on the top bar pickle.
   Our own pixel art. It is all drawn over the page: it takes no space, shifts nothing and never catches a tap.
   The loop is CSS only and stops while the tab is hidden or the mascot is scrolled away. With reduced motion on, it is a still picture.
   To end it early, delete this file or the line in nav.js that loads it. */
(function () {
  "use strict";
  if (window.__paNY) return;
  window.__paNY = 1;
  if (/^\/baby-pickle(\/|$)/.test(location.pathname)) return;   // the kids' corner keeps its own calm look

  var START = new Date(2026, 11, 26).getTime(), END = new Date(2027, 0, 7).getTime();
  var NS = "http://www.w3.org/2000/svg";
  var PAPER = ["#FF5A6E", "#A3E635", "#FFC83D", "#7CC4F0", "#FF9DB5"];

  function p(fill, d, extra) { return '<path fill="' + fill + '" d="' + d + '"' + (extra || "") + "/>"; }

  /* ---- pixel type for the console: 3 x 5 letters ---- */
  var L = { H: "101 101 111 101 101", A: "010 101 111 101 101", P: "110 101 110 100 100", Y: "101 101 010 010 010", 2: "111 001 111 100 111", 0: "111 101 101 101 111", 7: "111 001 001 010 010" };
  function type(s, x, y) {
    var d = "";
    s.split("").forEach(function (c) {
      L[c].split(" ").forEach(function (row, j) { row.replace(/1+/g, function (run, i) { d += "M" + (x + i) + " " + (y + j) + "h" + run.length + "v1h-" + run.length + "z"; }); });
      x += 4;
    });
    return d;
  }

  /* ---- art, on the mascot's own 50 x 57 grid ---- */
  // a small paper party hat, in the site's purple and lime
  var HAT = p("#120720", "M30 -5h3v1h1v2h1v2h1v2h1v2h1v2h-13v-2h1v-2h1v-2h1v-2h1v-2h1z") +
    p("#8E6FC4", "M31 -3h1v1h-1zM30 -2h3v2h-3zM29 0h5v2h-5zM28 2h7v2h-7zM27 4h9v1h-9z") + p("#6A4C9E", "M32 -2h1v2h-1zM33 0h1v2h-1zM34 2h1v2h-1z") +
    p("#A3E635", "M30 0h1v1h-1zM32 2h1v1h-1zM29 3h1v1h-1zM27 4h9v1h-9z") + p("#F6F1FF", "M30 -5h3v1h-3zM31 -4h1v1h-1z");
  // the console front becomes a small dark sign
  var SIGN = p("#120720", "M4 48h42v7h-42z");
  var WORDS = p("#FFC83D", type("HAPPY", 6, 49)) + p("#A3E635", type("2027", 29, 49));
  function ball() {                     // a silver mirror ball, 15 pixels across, on a string; centred on 0,0
    var by = {}, x, y, d, c, lit;
    for (x = -7; x < 8; x++) for (y = -7; y < 8; y++) {
      d = Math.sqrt(x * x + y * y);
      if (d > 7.4) continue;
      lit = x + y + ((Math.floor((x + 9) / 2) * 5 + Math.floor((y + 9) / 2) * 3) % 4) * 2;      // square mirror tiles, brighter toward the top left
      c = d > 6.5 ? "#120720" : lit < -1 ? "#FFFFFF" : lit < 3 ? "#D5E2FA" : lit < 7 ? "#9FB4E3" : "#6B7DBE";
      (by[c] = by[c] || []).push("M" + x + " " + y + "h1v1h-1z");
    }
    return p("#C9C3D6", "M0 -40h1v33h-1z") + p("#FFC83D", "M-1 -8h3v2h-3z") + Object.keys(by).map(function (k) { return p(k, by[k].join("")); }).join("") +
      p("#FFFFFF", "M4 3h2v1h-2zM-5 2h1v2h-1zM1 -5h2v1h-2z", ' class="ny-g1"') + p("#FFFFFF", "M-1 5h2v1h-2zM4 -3h1v2h-1zM-2 0h2v1h-2z", ' class="ny-g2"');
  }
  var RAYS = p("#D5E2FA", "M-11 0h2v1h-2zM9 0h2v1h-2zM-8 -8h1v1h-1zM8 -8h1v1h-1zM-8 8h1v1h-1zM8 8h1v1h-1zM0 9h1v2h-1z", ' class="ny-rays"');

  // One 15 second loop: 0 to 2.7s the ball comes down, then confetti and the words, 14.1s on it is pulled back up.
  var css = [
    ".pa-ny .pa-hat,.pa-ny .hero:not(.shop) .spark.a,.pa-ny .hero:not(.shop) .spark.b{display:none}",
    ".hero .art .ny-art{position:absolute;left:0;top:0;width:100%;height:auto;overflow:visible;pointer-events:none}",
    ".hero .art .ny-drop{clip-path:inset(-44px -100vw -100px -100vw)}",                    // the ball comes out from under the top bar
    "@media (max-width:759px){.hero .art .ny-drop{clip-path:inset(-20px -100vw -100px -100vw)}}",
    ".ny-rays,.ny-fall{display:none}",
    "@media (prefers-reduced-motion:no-preference){",
    ".ny-play .ny-ball{animation:ny-drop 15s infinite both}",
    ".ny-play .ny-words{animation:ny-words 15s steps(1) infinite both}",
    ".ny-play .ny-rays{display:inline;animation:ny-rays 15s steps(1) infinite both}",
    ".ny-play .ny-g1,.ny-play .ny-g2{animation:ny-glint 2s steps(1) infinite}.ny-play .ny-g2{animation-delay:-1s}",
    ".ny-fall.ny-play{display:block;position:fixed;left:0;right:0;top:0;height:78vh;overflow:hidden;pointer-events:none;z-index:19}",   // under the bottom menu, and taps go through it
    ".ny-fall i{position:absolute;top:-12px;width:7px;height:7px;opacity:0;animation:ny-fall 15s linear infinite both}",
    "}",
    "@keyframes ny-drop{0%{transform:translateY(-26px);animation-timing-function:steps(26,end)}18%,94%{transform:translateY(0)}94%{animation-timing-function:steps(13,end)}100%{transform:translateY(-26px)}}",
    "@keyframes ny-words{0%{opacity:0}18%{opacity:1}94%{opacity:0}}",
    "@keyframes ny-rays{0%{opacity:0}18%{opacity:1}22%{opacity:0}26%{opacity:1}30%{opacity:0}}",
    "@keyframes ny-glint{0%{opacity:1}50%{opacity:0}}",
    "@keyframes ny-fall{0%,18%{opacity:0;transform:none}18.1%{opacity:1}36%{opacity:1}44%{opacity:0;transform:translate(var(--dx),78vh) rotate(500deg)}100%{opacity:0;transform:translate(var(--dx),78vh)}}",
    "@media print{.ny-fall{display:none!important}}"
  ].join("\n");

  var root = document.documentElement, svg, fall, eye, near = true, shown = null, oldLabel;

  function el(html) {
    var s = document.createElementNS(NS, "svg");
    s.setAttribute("class", "ny-art"); s.setAttribute("viewBox", "0 0 50 57"); s.setAttribute("shape-rendering", "crispEdges"); s.setAttribute("aria-hidden", "true");
    s.innerHTML = html;
    return s;
  }
  function on() {
    if (!document.getElementById("pa-ny-css")) { var st = document.createElement("style"); st.id = "pa-ny-css"; st.textContent = css; document.head.appendChild(st); }
    root.classList.add("pa-ny");
    document.querySelectorAll(".pa-hat").forEach(function (n) { n.remove(); });      // a tab left open since Christmas
    var icon = document.querySelector(".ra-home .pk-icon");      // top bar pickle: a tiny party hat
    if (icon && !icon.querySelector(".ny-cap")) {
      var g = document.createElementNS(NS, "g"); g.setAttribute("class", "ny-cap"); icon.style.overflow = "visible";
      g.innerHTML = p("#8E6FC4", "M8 -3h2v1h-2zM7 -2h4v2h-4zM6 0h6v1h-6z") + p("#A3E635", "M6 1h6v1h-6zM8 -1h1v1h-1z") + p("#F6F1FF", "M8 -4h2v1h-2z");
      icon.appendChild(g);
    }
    var m = document.querySelector(".hero:not(.shop) .art .mascot");
    if (!m || svg) return;
    var art = m.parentNode;
    svg = [el(HAT + SIGN + '<g class="ny-words">' + WORDS + "</g>"), el('<g transform="translate(-2 12)">' + RAYS + '<g class="ny-ball">' + ball() + "</g></g>")];
    svg[1].classList.add("ny-drop");
    svg.forEach(function (s) { art.appendChild(s); });
    fall = document.createElement("div"); fall.className = "ny-fall"; fall.setAttribute("aria-hidden", "true");
    for (var i = 0, h = ""; i < 36; i++) h += '<i style="left:' + ((i * 61.8 + 3) % 100).toFixed(1) + "%;background:" + PAPER[i % 5] + ";--dx:" + (i * 37 % 80 - 40) + "px;animation-delay:" + (i * 7 % 12 / 10) + 's"></i>';
    fall.innerHTML = h; document.body.appendChild(fall);
    oldLabel = m.getAttribute("aria-label");
    m.setAttribute("aria-label", "Pickle Arcade mascot: a grinning pickle in sunglasses and a small party hat, working an arcade joystick. The console reads Happy 2027");
    if (window.IntersectionObserver) { eye = new IntersectionObserver(function (e) { near = e[e.length - 1].isIntersecting; play(); }); eye.observe(m); }
    play();
  }
  function off() {
    root.classList.remove("pa-ny");
    var c = document.querySelector(".ra-home .ny-cap"); if (c) c.remove();
    if (!svg) return;
    if (eye) eye.disconnect();
    svg.forEach(function (s) { s.remove(); }); fall.remove(); svg = null;
    var m = document.querySelector(".hero .art .mascot"); if (m && oldLabel) m.setAttribute("aria-label", oldLabel);
  }
  // Everything starts and stops together, so the ball, the words and the confetti stay in step.
  function play() { if (svg) svg.concat(fall).forEach(function (n) { n.classList.toggle("ny-play", near && !document.hidden); }); }

  function check() {
    var now = Date.now(), live = now >= START && now < END;
    if (live !== shown) { if (live) on(); else off(); shown = live; }
    if (now < END) setTimeout(check, Math.min(36e5, (now < START ? START : END) - now) + 50);
  }
  document.addEventListener("visibilitychange", play);
  if (document.body) check(); else document.addEventListener("DOMContentLoaded", check);
})();
