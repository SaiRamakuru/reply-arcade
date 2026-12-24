/* Baby Pickle home: show the stars this device has earned. Reads local storage only. */
(function () {
  "use strict";
  var all = 0;
  document.querySelectorAll("[data-key]").forEach(function (a) {
    var n = 0; try { n = +localStorage.getItem("bp." + a.getAttribute("data-key") + ".total") || 0; } catch (e) {}
    all += n; if (n) a.querySelector(".t-star").textContent = "⭐ " + n;
  });
  var t = document.getElementById("all-stars");
  if (t && all) t.textContent = "⭐ " + all + (all === 1 ? " star" : " stars") + " on this device";
})();
