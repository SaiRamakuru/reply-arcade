/* Baby Pickle page counter: tells GoatCounter that a page was opened, by its address in the app and nothing else.
   No nickname, age, play time or stars, no cookies, nothing saved, no address that led here. If it is blocked or offline, nothing changes. */
(function () {
  "use strict";
  if (location.hostname !== "baby.pickle-arcade.com" || navigator.onLine === false) return; // previews and tests don't count
  try {
    var i = new Image(1, 1); i.referrerPolicy = "no-referrer";
    i.src = "https://picklearcade.goatcounter.com/count?p=" + encodeURIComponent("/baby" + location.pathname.replace(/index\.html$/, "")) + "&rnd=" + Math.random().toString(36).slice(2, 8);
  } catch (e) {}
})();
