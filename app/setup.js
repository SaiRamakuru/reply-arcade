/* Baby Pickle play time: the one thing a grown-up fills in. Who is playing, how old, how long today, then Start.
   The first time it opens straight away. After that it sits behind the grown-up check, so a child can't add time.
   The same sheet adds or changes a child from the grown-ups panel. Saved on this device only. */
(function () {
  "use strict";
  var F = window.BPFam, G = window.BPGo, HOME = new URL("../", document.currentScript.src).href;
  var AGES = [[3, "2-3"], [4, "4"], [5, "5"], [6, "6"], [7, "7"], [8, "8"], [9, "9"], [10, "10"], [11, "11"], [12, "12"]], MINS = [[10, "10 min"], [20, "20 min"], [30, "30 min"], [45, "45 min"], [0, "No limit"]];
  var s = null;

  function open(o) {
    o = o || {}; shut();
    var kids = F.kids(), me = F.now(), who = o.child ? o.id || "new" : me ? me.id : kids.length ? kids[0].id : "new";
    var was = F.json("mins", 20), v = { age: 0, sex: "", pic: kids.length % F.PICS.length, m: MINS.some(function (x) { return x[0] === was; }) ? was : 20 };
    s = document.createElement("div"); s.id = "setup"; s.className = "pa-scrim su"; s.setAttribute("role", "dialog"); s.setAttribute("aria-modal", "true"); s.setAttribute("aria-labelledby", "su-h");
    s.innerHTML = '<div class="pa-sheet"><div class="pa-head"><h2 id="su-h"></h2><button class="pa-x" type="button" aria-label="Close">\u2715</button></div>' +
      '<div id="su-who" class="su-row" role="group" aria-label="Who is playing"></div>' +
      '<div id="su-kid"><label class="su-k" for="su-name">Who\u2019s playing?</label><input id="su-name" type="text" maxlength="12" autocomplete="off" autocapitalize="words" placeholder="Nickname">' +
        '<div class="g-pics" id="su-pics" role="group" aria-label="Pick a pickle"></div>' +
        '<p class="su-k" id="su-a">How old?</p><div id="su-age" class="su-row five" role="group" aria-labelledby="su-a"></div><p class="su-note" id="su-little" hidden>The games are made for 4 and up. With a 2 or 3 year old, sit together and tap together. We\u2019ll pick the three gentlest.</p>' +
        '<p class="su-k" id="su-s">Boy or girl? <span>You can skip this. The games are the same.</span></p><div id="su-sex" class="su-row" role="group" aria-labelledby="su-s"></div></div>' +
      '<div id="su-time"><p class="su-k" id="su-t">How long today?</p><div id="su-min" class="su-row" role="group" aria-labelledby="su-t"></div></div>' +
      '<p class="su-msg" id="su-msg" aria-live="polite"></p><button class="ph-cta" type="button" id="su-go"></button>' +
      '<p class="su-foot" id="su-foot"></p></div>';
    document.body.appendChild(s);
    var $ = function (id) { return s.querySelector("#" + id); };
    function chips(id, list, on) { $(id).innerHTML = list.map(function (x) { return '<button type="button" class="ph-chip" data-v="' + x[0] + '" aria-pressed="' + (x[0] === on) + '">' + x[1] + "</button>"; }).join(""); }
    function pics() { $("su-pics").innerHTML = F.PICS.map(function (p, i) { return '<button type="button" data-v="' + i + '" aria-label="' + p[2] + ' pickle" aria-pressed="' + (i === v.pic) + '">' + F.face(i) + "</button>"; }).join(""); }
    function load() {
      var k = kids.filter(function (x) { return x.id === who; })[0];
      if (k) { v.age = k.age || 0; v.sex = k.sex || ""; v.pic = k.pic; } else { v.age = 0; v.sex = ""; v.pic = kids.length % F.PICS.length; }
      $("su-name").value = k ? k.name : "";
    }
    function paint() {
      var k = kids.filter(function (x) { return x.id === who; })[0], ask = o.child || !k || !k.age;
      $("su-h").textContent = o.child ? (k ? "Change " + k.name : "Add a child") : "Play time";
      $("su-who").hidden = o.child || !kids.length;
      $("su-who").innerHTML = kids.map(function (x) { return '<button type="button" class="ph-chip su-face" data-v="' + x.id + '" aria-pressed="' + (x.id === who) + '">' + F.face(x.pic) + "<b></b></button>"; }).join("") + (kids.length < F.MAX ? '<button type="button" class="ph-chip" data-v="new" aria-pressed="' + (who === "new") + '">+ Add</button>' : "");
      kids.forEach(function (x, i) { $("su-who").querySelectorAll("b")[i].textContent = x.name; });
      $("su-kid").hidden = !ask; $("su-pics").hidden = !o.child; pics();
      chips("su-age", AGES, v.age); $("su-little").hidden = v.age !== 3 || !ask;
      chips("su-sex", [["b", "Boy"], ["g", "Girl"]], v.sex);
      $("su-time").hidden = !!o.child; chips("su-min", MINS, v.m);
      $("su-go").textContent = o.child ? "Save" : "Start \u25b8";
      $("su-foot").textContent = o.child ? "A nickname is best, not a full name. Saved on this device only." : "We pick the games for their age. When time is up, they finish the round and the pickle rests. Saved on this device only.";
    }
    load(); paint();
    s.addEventListener("click", function (e) {
      if (e.target === s || e.target.closest(".pa-x")) { shut(); return; }
      if (e.target.closest("#su-go")) { go(); return; }
      var b = e.target.closest("[data-v]"), box = b && b.parentNode.id, x = b && b.getAttribute("data-v"); if (!b) return;
      if (box === "su-who") { who = x; load(); } else if (box === "su-age") v.age = +x; else if (box === "su-sex") v.sex = v.sex === x ? "" : x; else if (box === "su-min") v.m = +x; else v.pic = +x;
      $("su-msg").textContent = ""; paint();
      var again = $(box).querySelector('[data-v="' + x + '"]'); if (again) again.focus({ preventScroll: true });
      if (box === "su-who" && x === "new") $("su-name").focus();
    });
    function go() { // a plain button, not a form: some pages that show this app inside a frame switch forms off
      var n = $("su-name").value, more = { age: v.age, sex: v.sex }, id = who;
      if (!$("su-kid").hidden) {
        if (!n.trim()) { $("su-msg").textContent = "Type a nickname first."; $("su-name").focus(); return; }
        if (!v.age) { $("su-msg").textContent = "Tap their age, so we can pick the right games."; return; }
        if (who === "new") { var k = F.add(n, v.pic, more); id = k && k.id; } else if (!F.edit(who, n, v.pic, more)) id = "";
        if (!id) { $("su-msg").textContent = "That didn\u2019t save. This browser may be blocking storage."; return; }
      }
      if (o.child) { shut(); if (o.then) o.then(); return; }
      F.pick(id); F.put("mins", v.m); G.start(v.m);
      var to = new URL("games/" + G.next().slug + "/index.html#path", HOME), here = to.pathname === location.pathname;
      location.href = to.href; if (here) location.reload(); // the first game may be the page we are on
    }
    s.addEventListener("keydown", function (e) { if (e.key === "Enter" && e.target.id === "su-name") { e.preventDefault(); go(); } if (e.key === "Escape") { e.stopPropagation(); shut(); } });
    ($("su-kid").hidden ? $("su-go") : $("su-name")).focus({ preventScroll: true });
  }
  function shut() { if (s) { s.remove(); s = null; } }
  function ask() { if (F.kids().length) window.BPGate.ask(function () { open(); }); else open(); }
  window.BPSetup = { open: open, ask: ask };
  document.addEventListener("click", function (e) { if (e.target.closest && e.target.closest("[data-setup]")) { e.preventDefault(); ask(); } });
})();
