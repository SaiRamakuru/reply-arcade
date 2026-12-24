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
  var HOME = document.currentScript ? new URL("../", document.currentScript.src).href : "./"; // works in any folder
  var ARCADE = "https://pickle-arcade.com/"; // a separate site, for grown-ups

  var Fam = window.BPFam, editing = null, pic = 0, changed = false;

  function el(id) { return document.getElementById(id); }

  /* a button that deletes asks once more, in place */
  function sure(b, ask, go) {
    var first = b.textContent, t = 0;
    b.addEventListener("click", function () {
      if (!t) { b.textContent = ask; t = setTimeout(function () { t = 0; b.textContent = first; }, 5000); return; }
      clearTimeout(t); t = 0; b.textContent = first; go();
    });
  }
  function when(t) { try { return new Date(t).toLocaleDateString(undefined, { month: "short", day: "numeric" }); } catch (e) { return ""; } }
  function many(n, w) { return n + " " + w + (n === 1 ? "" : "s"); }
  /* each child, and everything saved for them */
  function kids() {
    var box = el("g-kids"), l = Fam.kids(); box.innerHTML = "";
    l.forEach(function (k) {
      var s = Fam.stats(k.id), d = document.createElement("div"), n = Object.keys(s.games).length; d.className = "g-kid";
      d.innerHTML = Fam.face(k.pic) + '<span><b></b><span></span></span><button type="button" data-edit="' + k.id + '">Change</button><button type="button" class="g-del">Delete</button>';
      d.querySelector("b").textContent = k.name;
      d.querySelector("span span").textContent = many(s.stars, "star") + ", " + many(n, "game") + (s.last && s.last.t ? ". Last played " + when(s.last.t) : "");
      sure(d.querySelector(".g-del"), "Sure?", function () { Fam.remove(k.id); changed = true; kids(); Fam.paint(); });
      box.appendChild(d);
    });
    if (!l.length) { var p = document.createElement("p"), g = Fam.stats(null); p.textContent = g.stars ? "No child added yet. The " + many(g.stars, "star") + " earned so far will go to the first one you add." : "No child added yet. Add each one, so everybody keeps their own stars."; box.appendChild(p); }
    el("g-add").hidden = l.length >= Fam.MAX;
  }
  function pics() { el("g-pics").innerHTML = Fam.PICS.map(function (p, i) { return '<button type="button" data-pic="' + i + '" aria-label="' + p[2] + ' pickle" aria-pressed="' + (i === pic) + '">' + Fam.face(i) + "</button>"; }).join(""); }
  /* id: change that child. null: a new one. false: close the form */
  function form(id) {
    var k = Fam.kids().filter(function (x) { return x.id === id; })[0];
    editing = k ? k.id : null; pic = k ? k.pic : Fam.kids().length % Fam.PICS.length;
    el("g-form").hidden = id === false; el("g-add").hidden = id !== false || Fam.kids().length >= Fam.MAX;
    el("g-name").value = k ? k.name : ""; el("g-msg").textContent = ""; pics();
    if (id !== false) el("g-name").focus();
  }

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
          '<div class="g-top"><h2>For grown-ups</h2><button class="pa-x" id="bp-gate-close" type="button" aria-label="Close">\u2715</button></div>' +
          '<h3>Children on this device</h3>' +
          '<div id="g-kids"></div>' +
          '<form id="g-form" hidden>' +
            '<label for="g-name" id="g-label">Nickname</label><input id="g-name" type="text" maxlength="12" autocomplete="off" autocapitalize="words">' +
            '<p class="g-small">A nickname is best, not a full name. It stays on this device.</p>' +
            '<div class="g-pics" id="g-pics" role="group" aria-label="Pick a pickle"></div>' +
            '<p class="msg" id="g-msg" aria-live="polite"></p>' +
            '<div class="row"><button class="big-btn sage" type="submit">Save</button><button class="big-btn ghost" id="g-cancel" type="button">Cancel</button></div>' +
          '</form>' +
          '<button class="big-btn sage" id="g-add" type="button">Add a child</button>' +
          '<h3>What is saved</h3>' +
          '<p>For each child: the nickname and pickle, stars, finished sets, the last game and the days they played. For the device: sound on or off.</p>' +
          '<p>All of it stays on this device. We never see it. There are no ads and no tracking.</p>' +
          '<div id="bp-install" hidden><h3>Keep it on this device</h3><button class="big-btn sage" id="bp-install-go" type="button">Add to home screen</button></div>' +
          '<div id="bp-ios" hidden><h3>On iPhone and iPad, do this first</h3><p>Tap <b>Share</b>, then <b>Add to Home Screen</b>, and add your children there. Safari can clear saved stars after a week without a visit. The home screen app keeps them.</p></div>' +
          '<h3>More</h3>' +
          '<div class="row">' +
            '<a class="big-btn sky" href="' + ARCADE + '" rel="noopener">Pickle Arcade</a>' +
            '<a class="big-btn ghost" href="' + HOME + 'privacy.html">Privacy</a>' +
            '<button class="big-btn coral" id="bp-gate-reset" type="button">Delete everything</button>' +
          '</div>' +
          '<p class="g-small">Pickle Arcade is our games site for grown-ups.</p>' +
          '<p class="msg" id="bp-gate-done" aria-live="polite"></p>' +
        '</div>' +
      '</div>';
    document.body.appendChild(g);

    el("bp-gate-ok").addEventListener("click", check);
    el("bp-gate-in").addEventListener("keydown", function (e) { if (e.key === "Enter") check(); });
    el("bp-gate-x").addEventListener("click", close);
    el("bp-gate-close").addEventListener("click", close);
    sure(el("bp-gate-reset"), "Tap again to delete everything", function () { Fam.wipe(); changed = true; kids(); Fam.paint(); el("bp-gate-done").textContent = "Deleted. Nothing is saved on this device now."; });
    el("g-add").addEventListener("click", function () { form(null); });
    el("g-cancel").addEventListener("click", function () { form(false); });
    el("g-form").addEventListener("submit", function (e) {
      e.preventDefault();
      var n = el("g-name").value, ok = editing ? Fam.edit(editing, n, pic) : Fam.add(n, pic);
      if (!ok) { el("g-msg").textContent = n.trim() ? "That didn\u2019t save. This browser may be blocking storage." : "Type a nickname first."; return; }
      changed = true; form(false); kids(); Fam.paint();
    });
    el("g-pics").addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) { pic = +b.getAttribute("data-pic"); pics(); } });
    el("g-kids").addEventListener("click", function (e) { var b = e.target.closest("[data-edit]"); if (b) form(b.getAttribute("data-edit")); });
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

  /* ---------- install and offline ---------- */
  var ask = null, app = window.matchMedia && matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); ask = e; });
  function installRow() {
    var ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (/mac/i.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
    el("bp-install").hidden = !ask || !!app;
    el("bp-ios").hidden = !ios || !!app;
    el("bp-install-go").onclick = function () { if (ask) { ask.prompt(); ask = null; el("bp-install").hidden = true; } };
  }
  if ("serviceWorker" in navigator && /^https:/.test(location.protocol)) window.addEventListener("load", function () { navigator.serviceWorker.register(HOME + "sw.js").then(function () { return navigator.serviceWorker.ready; }).then(function (r) {
    if (r && r.active && !(navigator.connection && navigator.connection.saveData)) setTimeout(function () { r.active.postMessage("save-voice"); }, 4000);
  }).catch(function () {}); });

  function check() {
    var v = (el("bp-gate-in").value || "").replace(/\D/g, "");
    if (+v === answer) {
      el("bp-gate-ask").hidden = true;
      el("bp-gate-in-panel").hidden = false;
      installRow(); form(false); kids();
    } else {
      el("bp-gate-msg").textContent = "Not quite. Ask a grown-up to help.";
      el("bp-gate-in").value = "";
    }
  }

  function close() { var g = el("bp-gate"); if (!g || !g.classList.contains("open")) return; g.classList.remove("open"); if (changed) location.reload(); }

  window.BPGate = { open: open, close: close };
  document.addEventListener("click", function (e) {
    var t = e.target.closest ? e.target.closest("[data-grownups]") : null;
    if (t) { e.preventDefault(); open(); }
  });
})();
