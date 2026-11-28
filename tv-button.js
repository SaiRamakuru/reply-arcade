/* Small Pickle TV button in the top bar of every page. It sits right after the Hot Pickle crown
   where the page has one (home), otherwise first in the bar, and opens the big Pickle TV page.
   Load with <script src="tv-button.js" defer></script> (or ../tv-button.js from a subfolder).
   Below 420px it also tightens the bar a little, so the logo, crown, TV and Shop stay on one line. */
(function () {
  "use strict";
  var me = document.currentScript;
  var links = document.querySelector(".ra-nav .ra-links");
  if (!links || links.querySelector(".ptv-nav")) return;
  var base = me && me.src ? me.src : location.href;
  var here = /\/pickle-tv\/?$/.test(location.pathname);

  var css = document.createElement("style");
  css.id = "ptv-nav-css";
  css.textContent =
    ".ptv-nav{display:inline-flex;align-items:center;justify-content:center;flex:none;width:40px;height:36px;padding:0!important;border-radius:8px;border:2px solid var(--gold,#FFC83D)!important;background:var(--panel,#2C1650);text-decoration:none}" +
    ".ptv-nav svg{display:block;width:26px;height:26px}" +
    ".ptv-nav:hover,.ptv-nav[aria-current=page]{background:var(--panel-2,#22103F)!important;border-color:var(--lime,#A3E635)!important}" +
    ".ptv-nav:focus-visible{outline:3px solid var(--lime,#A3E635);outline-offset:2px}" +
    "@media (max-width:420px){.ra-nav{gap:8px!important}.ra-nav .ra-links{gap:4px;flex-wrap:nowrap}" +
      ".ra-nav .ra-links a:not(.ptv-nav){padding:6px 9px;font-size:14px}" +
      ".ra-nav .ptv-nav,.ra-nav .pk-crown-btn{width:34px;height:34px}.ra-nav .ptv-nav svg{width:22px;height:22px}" +
      ".ra-nav .ra-home{gap:6px;font-size:11px}}";
  document.head.appendChild(css);

  var a = document.createElement("a");
  a.className = "ptv-nav";
  a.href = new URL("pickle-tv/", new URL("./", base)).href;
  a.title = "Pickle TV";
  a.setAttribute("aria-label", "Pickle TV");
  if (here) a.setAttribute("aria-current", "page");
  a.innerHTML = '<svg viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">' +
    '<path fill="#C9BCE6" d="M4 0h1v1h-1zM5 1h1v1h-1zM6 2h1v1h-1zM11 0h1v1h-1zM10 1h1v1h-1zM9 2h1v1h-1z"/><path fill="#FFC83D" d="M7 3h2v1h-2z"/>' +
    '<path fill="#2A1209" d="M1 4h14v1h-14zM0 5h1v8h-1zM15 5h1v8h-1zM1 13h14v1h-14zM2 14h2v1h-2zM12 14h2v1h-2z"/>' +
    '<path fill="#7A4528" d="M1 5h14v8h-14z"/><path fill="#0C2010" d="M2 6h9v6h-9z"/><path fill="#A3E635" d="M3 7h3v1h-3zM3 9h5v1h-5zM3 10h2v1h-2z"/>' +
    '<path fill="#FFC83D" d="M12 6h2v2h-2zM12 9h2v2h-2z"/></svg>';

  // After the crown if it is already there; the crown, added later, goes first on its own.
  var crown = links.querySelector(".pk-crown-btn");
  links.insertBefore(a, crown ? crown.nextSibling : links.firstChild);
})();
