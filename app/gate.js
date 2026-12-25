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
  var ME = document.currentScript ? document.currentScript.src : "", HOME = ME ? new URL("../", ME).href : "./"; // works in any folder
  var ARCADE = "https://pickle-arcade.com/"; // a separate site, for grown-ups

  var Fam = window.BPFam, changed = false, after = null;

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
      d.querySelector("span span").textContent = (k.age ? "Age " + (k.age < 4 ? "2 or 3" : k.age) + ". " : "") + many(s.stars, "star") + ", " + many(n, "game") + (s.last && s.last.t ? ". Last played " + when(s.last.t) : "") + (k.age ? "" : ". Tap Change to add their age");
      sure(d.querySelector(".g-del"), "Sure?", function () { Fam.remove(k.id); changed = true; kids(); Fam.paint(); });
      box.appendChild(d);
    });
    if (!l.length) { var p = document.createElement("p"), g = Fam.stats(null); p.textContent = g.stars ? "No child added yet. The " + many(g.stars, "star") + " earned so far will go to the first one you add." : "No child added yet. Add each one, so everybody keeps their own stars."; box.appendChild(p); }
    el("g-add").hidden = l.length >= Fam.MAX;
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
          '<button class="big-btn sage" id="g-play" type="button">Start play time</button>' +
          '<h3>Children on this device</h3>' +
          '<div id="g-kids"></div>' +
          '<button class="big-btn ghost" id="g-add" type="button">Add a child</button>' +
          '<h3>Weather on the home page</h3>' +
          '<p>Pick the closest city. The sky on the home page then shows its weather, by day and by night.</p>' +
          '<select id="g-city" aria-label="City for the home page sky"><option value="">No city: follow the clock</option></select>' +
          '<p class="g-ok" id="g-sky" aria-live="polite"></p>' +
          '<p class="g-small">We never ask this device where it is. The home page asks the US National Weather Service about that city\u2019s airport, at most once an hour. It sends no name, age or play time.</p>' +
          '<h3>What is saved</h3>' +
          '<p>For each child: the nickname and pickle, their age, boy or girl if you said, stars, finished sets, the games on their path and the days they played. For the device: sound on or off, today\u2019s play time, and the city if you picked one.</p>' +
          '<p>All of it stays on this device. We never see it. There are no ads. We only count how often each page is opened.</p>' +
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
    sure(el("bp-gate-reset"), "Tap again to delete everything", function () { Fam.wipe(); changed = true; kids(); cities(); Fam.paint(); el("bp-gate-done").textContent = "Deleted. Nothing is saved on this device now."; });
    function saved() { changed = true; kids(); Fam.paint(); }
    el("g-add").addEventListener("click", function () { window.BPSetup.open({ child: true, then: saved }); });
    el("g-play").addEventListener("click", function () { window.BPSetup.open(); });
    el("g-kids").addEventListener("click", function (e) { var b = e.target.closest("[data-edit]"); if (b) window.BPSetup.open({ child: true, id: b.getAttribute("data-edit"), then: saved }); });
    g.addEventListener("click", function (e) { if (e.target === g) close(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && g.classList.contains("open")) close(); });
  }

  /* the city for the home page sky (sky.js). The list only loads when a grown-up is looking */
  function cities() {
    var s = el("g-city"), was = Fam.json("sky", null);
    if (!window.BPCities) { if (!cities.on) { cities.on = document.createElement("script"); cities.on.src = HOME + "app/cities.js" + (/\?v=\w+/.exec(ME) || [""])[0]; cities.on.onload = cities; cities.on.onerror = function () { cities.on = null; }; document.head.appendChild(cities.on); } return; }
    if (s.length === 1) {
      window.BPCities.forEach(function (st) { var g = document.createElement("optgroup"); g.label = st[0]; st[1].forEach(function (c) { var o = document.createElement("option"); o.value = c[1]; o.textContent = c[0]; o.city = c; g.appendChild(o); }); s.appendChild(g); });
      s.addEventListener("change", function () { var o = s.options[s.selectedIndex]; Fam.drop("wx"); if (o.city) Fam.put("sky", JSON.stringify(o.city)); else Fam.drop("sky"); changed = true; el("g-sky").textContent = o.city ? "Saved. The home page now shows " + o.city[0] + "\u2019s sky." : "Saved. The sky follows the clock."; });
    }
    s.value = was && was[1] || "";
  }

  /* then: what to do after the check, in place of the grown-ups panel */
  function open(then) {
    after = typeof then === "function" ? then : null;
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
  /* the offline worker (sw.js). It is asked for a newer version each time the app is opened or looked at again. A page that is only a menu then
     refreshes itself, as long as nobody has touched it. A game never does: the new version comes with the next page. */
  if ("serviceWorker" in navigator && /^https:/.test(location.protocol)) {
    var sw = navigator.serviceWorker, reg = null, touched = false, mine = (/[?&]v=(\w+)/.exec(ME) || [])[1];
    var again = function () { touched = false; if (reg) reg.update().catch(function () {}); };
    ["pointerdown", "keydown", "scroll"].forEach(function (t) { window.addEventListener(t, function () { touched = true; }, { passive: true, capture: true }); });
    document.addEventListener("visibilitychange", function () { if (!document.hidden) again(); });
    window.addEventListener("pageshow", function (e) { if (e.persisted) again(); });
    if (sw.addEventListener) sw.addEventListener("message", function (e) {
      if (e.data && e.data.version && e.data.version !== mine && !touched && !document.body.classList.contains("playing") && !el("setup")) location.reload();
    });
    /* the voice is big, so only the ages of the children here are saved ahead. Any other game's voice is saved when it is opened */
    var ages = function () {
      var F = window.BPFam, G = window.BPGo, l = F.kids().map(function (k) { return G.lane(k.age); }).concat(document.body.getAttribute("data-age") || "").map(function (a) { return a === "little" ? "sprout" : a; });
      l = l.filter(function (a, i) { return a && l.indexOf(a) === i; }); return l.length ? l : ["sprout"];
    };
    window.addEventListener("load", function () { sw.register(HOME + "sw.js").then(function (r) { reg = r; return sw.ready; }).then(function (r) {
      if (r && r.active && !(navigator.connection && navigator.connection.saveData)) setTimeout(function () { r.active.postMessage({ voice: ages() }); }, 4000);
    }).catch(function () {}); });
  }

  function check() {
    var v = (el("bp-gate-in").value || "").replace(/\D/g, "");
    if (+v === answer && after) { var f = after; after = null; close(); f(); return; }
    if (+v === answer) {
      el("bp-gate-ask").hidden = true;
      el("bp-gate-in-panel").hidden = false;
      installRow(); kids(); cities();
    } else {
      el("bp-gate-msg").textContent = "Not quite. Ask a grown-up to help.";
      el("bp-gate-in").value = "";
    }
  }

  function close() { var g = el("bp-gate"); if (!g || !g.classList.contains("open")) return; g.classList.remove("open"); if (changed) location.reload(); }

  window.BPGate = { open: open, ask: open, close: close };
  document.addEventListener("click", function (e) {
    var t = e.target.closest ? e.target.closest("[data-grownups]") : null;
    if (t) { e.preventDefault(); open(); }
  });
})();
