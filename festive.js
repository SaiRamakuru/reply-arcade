/* Pickle Arcade holiday look, Dec 1 to Jan 6 (US Eastern). Loaded by nav.js.
   Only adds decoration that takes no space: string lights along the top bar, a light static snowfall,
   a bow on each game tile and, to Dec 25, a Santa hat on the home mascot. Nothing moves, nothing shifts the page.
   To end the season early, delete this file or the two lines in nav.js that load it. */
(function () {
  "use strict";
  if (window.__paFest) return;
  window.__paFest = 1;
  var LIVE = /(^|\.)pickle-arcade\.com$/.test(location.hostname);
  function etDay() {
    try { return new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date()); }
    catch (e) { return new Date().toISOString().slice(0, 10); }
  }
  var d = etDay();
  if (LIVE && !(d >= "2026-12-01" && d <= "2027-01-06")) return;
  if (/^\/baby-pickle(\/|$)/.test(location.pathname)) return;   // the kids' corner keeps its own calm look

  function svg(w, h, body) { return 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + " " + h + '" width="' + w + '" height="' + h + '" shape-rendering="crispEdges">' + body + "</svg>") + '")'; }
  // string lights: a wire and four bulbs per 32px
  var lights = svg(32, 8, '<path fill="#0B0414" d="M0 1h32v1h-32z"/>' +
    '<path fill="#FF5A6E" d="M2 2h3v4h-3z"/><path fill="#A3E635" d="M10 2h3v4h-3z"/><path fill="#FFC83D" d="M18 2h3v4h-3z"/><path fill="#7CC4F0" d="M26 2h3v4h-3z"/>' +
    '<path fill="#FFFFFF" fill-opacity=".55" d="M2 2h1v1h-1zM10 2h1v1h-1zM18 2h1v1h-1zM26 2h1v1h-1z"/>');
  // still snow: a sparse tile of pixel flakes
  var snow = svg(180, 240, '<g fill="#FFFFFF">' +
    '<path fill-opacity=".5" d="M14 18h2v2h-2zM96 6h2v2h-2zM150 52h2v2h-2zM40 98h2v2h-2zM120 132h2v2h-2zM70 176h2v2h-2zM164 196h2v2h-2zM24 222h2v2h-2z"/>' +
    '<path fill-opacity=".35" d="M60 40h1v3h-1zM59 41h3v1h-3zM134 92h1v3h-1zM133 93h3v1h-3zM8 150h1v3h-1zM7 151h3v1h-3zM104 214h1v3h-1zM103 215h3v1h-3z"/></g>');
  var bow = svg(14, 8, '<path fill="#A4161A" d="M0 1h1v4h-1zM13 1h1v4h-1zM1 0h4v1h-4zM9 0h4v1h-4zM1 5h4v1h-4zM9 5h4v1h-4z"/>' +
    '<path fill="#E5383B" d="M1 1h4v4h-4zM9 1h4v4h-4zM4 6h2v2h-2zM8 6h2v2h-2z"/><path fill="#FFC83D" d="M5 1h4v4h-4z"/><path fill="#A8740C" d="M5 4h4v1h-4z"/>');
  var hat = svg(18, 12, '<path fill="#E5383B" d="M2 7h14v1h-14zM3 6h12v1h-12zM4 5h10v1h-10zM5 4h8v1h-8zM6 3h7v1h-7zM8 2h6v1h-6zM11 1h4v1h-4zM13 0h2v1h-2z"/>' +
    '<path fill="#A4161A" d="M12 5h2v3h-2zM12 3h1v2h-1z"/><path fill="#F6F1FF" d="M15 0h3v3h-3zM0 8h18v3h-18z"/><path fill="#C9BCE6" d="M0 11h18v1h-18zM16 2h2v1h-2z"/>');

  var css = [
    ".ra-nav::after{content:'';position:absolute;left:0;right:0;bottom:2px;height:8px;background:" + lights + " repeat-x 0 0/32px 8px;pointer-events:none;image-rendering:pixelated}",
    ".pa-snow{position:fixed;inset:0;z-index:59;pointer-events:none;background:" + snow + " repeat 0 0/180px 240px;image-rendering:pixelated}",
    ".grid .frame,.featured .frame{position:relative}",
    ".grid .frame::after,.featured .frame::after{content:'';position:absolute;top:-9px;left:50%;width:28px;height:16px;margin-left:-14px;background:" + bow + " no-repeat 0 0/28px 16px;pointer-events:none;image-rendering:pixelated}",
    ".art .pa-hat{position:absolute;left:43%;top:-11%;width:37%;aspect-ratio:18/12;background:" + hat + " no-repeat 0 0/100% 100%;pointer-events:none;image-rendering:pixelated}",
    "@media print{.pa-snow{display:none}}"
  ].join("\n");
  var st = document.createElement("style"); st.id = "pa-fest-css"; st.textContent = css; document.head.appendChild(st);
  function decorate() {
    if (!document.querySelector(".pa-snow")) { var s = document.createElement("div"); s.className = "pa-snow"; s.setAttribute("aria-hidden", "true"); document.body.appendChild(s); }
    var art = document.querySelector(".hero .art");
    // The Santa hat comes off after Christmas Day on the visitor's own clock. Until Jan 17 sankranti.js then has the mascot fly a kite.
    if (art && !art.querySelector(".pa-hat") && Date.now() < new Date(2026, 11, 26).getTime()) { var h = document.createElement("span"); h.className = "pa-hat"; h.setAttribute("aria-hidden", "true"); art.appendChild(h); }
    document.documentElement.classList.add("pa-fest");
  }
  if (document.body) decorate(); else document.addEventListener("DOMContentLoaded", decorate);
})();
