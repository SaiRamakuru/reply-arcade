/* Baby Pickle grown-up gate. A quick adult check before anything that leaves the kids' area.
   It keeps little ones from wandering off. It is not age verification. Nothing typed here is saved or sent. */
(function () {
  "use strict";
  var WORDS = {
    21: "twenty-one", 32: "thirty-two", 43: "forty-three", 54: "fifty-four", 65: "sixty-five",
    76: "seventy-six", 87: "eighty-seven", 98: "ninety-eight", 39: "thirty-nine", 57: "fifty-seven"
  };
  var keys = Object.keys(WORDS);
  var answer = 0;
  var ROOT = document.currentScript ? new URL("../", document.currentScript.src).href : "/"; // the arcade next door

  function el(id) { return document.getElementById(id); }

  function build() {
    var g = document.createElement("div");
    g.className = "gate";
    g.id = "bp-gate";
    g.setAttribute("role", "dialog");
    g.setAttribute("aria-modal", "true");
    g.setAttribute("aria-labelledby", "bp-gate-title");
    g.innerHTML =
      '<div class="card">' +
        '<div id="bp-gate-ask">' +
          '<h2 id="bp-gate-title">Grown-ups only</h2>' +
          '<p id="bp-gate-q"></p>' +
          '<input id="bp-gate-in" type="text" inputmode="numeric" autocomplete="off" aria-label="Answer">' +
          '<p class="msg" id="bp-gate-msg" aria-live="polite"></p>' +
          '<div class="row">' +
            '<button class="big-btn sage" id="bp-gate-ok" type="button">Continue</button>' +
            '<button class="big-btn ghost" id="bp-gate-x" type="button">Back to games</button>' +
          '</div>' +
        '</div>' +
        '<div id="bp-gate-in-panel" hidden>' +
          '<h2>For grown-ups</h2>' +
          '<ul>' +
            '<li><strong>We collect nothing.</strong> No accounts, no names, no ads, no tracking.</li>' +
            '<li>Stars live only in this browser, on this device.</li>' +
            '<li>Read-aloud uses your device\'s own voice.</li>' +
            '<li>Each game has a fresh set every day, and earlier sets stay open.</li>' +
          '</ul>' +
          '<p style="margin:0 0 8px;font-weight:800">Your turn? Try Pickle Arcade, our site for grown-ups.</p>' +
          '<div class="row" style="margin-bottom:10px">' +
            '<a class="act sky" href="' + ROOT + 'su-dill-ku/">Su-Dill-Ku</a><a class="act sky" href="' + ROOT + 'brinesweeper/">Brinesweeper</a><a class="act sky" href="' + ROOT + 'pickle-merge/">Pickle Merge</a>' +
          '</div>' +
          '<div class="row">' +
            '<a class="big-btn sky" href="' + ROOT + '" id="bp-gate-arcade">All of Pickle Arcade</a>' +
            '<button class="big-btn coral" id="bp-gate-reset" type="button">Reset stars</button>' +
            '<button class="big-btn ghost" id="bp-gate-close" type="button">Back to games</button>' +
          '</div>' +
          '<p class="msg" id="bp-gate-done" aria-live="polite"></p>' +
        '</div>' +
      '</div>';
    document.body.appendChild(g);

    el("bp-gate-ok").addEventListener("click", check);
    el("bp-gate-in").addEventListener("keydown", function (e) { if (e.key === "Enter") check(); });
    el("bp-gate-x").addEventListener("click", close);
    el("bp-gate-close").addEventListener("click", close);
    el("bp-gate-reset").addEventListener("click", function () {
      try {
        for (var i = localStorage.length - 1; i >= 0; i--) {
          var k = localStorage.key(i);
          if (k && k.indexOf("bp.") === 0) localStorage.removeItem(k);
        }
        el("bp-gate-done").textContent = "Stars cleared on this device.";
      } catch (e) { el("bp-gate-done").textContent = "Nothing was saved here."; }
    });
    g.addEventListener("click", function (e) { if (e.target === g) close(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && g.classList.contains("open")) close(); });
  }

  function open() {
    if (!el("bp-gate")) build();
    answer = +keys[Math.floor(Math.random() * keys.length)];
    el("bp-gate-q").textContent = "Type " + WORDS[answer] + " as a number.";
    el("bp-gate-in").value = "";
    el("bp-gate-msg").textContent = "";
    el("bp-gate-done").textContent = "";
    el("bp-gate-ask").hidden = false;
    el("bp-gate-in-panel").hidden = true;
    el("bp-gate").classList.add("open");
    setTimeout(function () { el("bp-gate-in").focus(); }, 50);
  }

  function check() {
    var v = (el("bp-gate-in").value || "").replace(/\D/g, "");
    if (+v === answer) {
      el("bp-gate-ask").hidden = true;
      el("bp-gate-in-panel").hidden = false;
    } else {
      el("bp-gate-msg").textContent = "Not quite. Ask a grown-up to help.";
      el("bp-gate-in").value = "";
    }
  }

  function close() { var g = el("bp-gate"); if (g) g.classList.remove("open"); }

  window.BPGate = { open: open, close: close };
  document.addEventListener("click", function (e) {
    var t = e.target.closest ? e.target.closest("[data-grownups]") : null;
    if (t) { e.preventDefault(); open(); }
  });
})();
