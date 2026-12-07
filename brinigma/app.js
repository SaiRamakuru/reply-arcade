/* Brinigma page: the machine, the walkthrough and today's secret. */
(function () {
  "use strict";
  var B = window.Brinigma, A = B.A, $ = function (id) { return document.getElementById(id); };
  var ROWS = ["QWERTZUIO", "ASDFGHJK", "PYXCVBNML"]; // Enigma keyboard layout
  var SECRETS = ["THE PICKLE IS IN THE FRIDGE", "MEET AT THE BRINE BAR AT NOON", "NEVER TRUST A CUCUMBER IN SUNGLASSES", "THE JAR OPENS AT MIDNIGHT", "RELISH THE MOMENT",
    "SOUR IS THE NEW SWEET", "WE ARE IN A PICKLE", "THE GHERKIN HAS LANDED", "KEEP CALM AND BRINE ON", "BIG DILL ENERGY", "ALL YOU NEED IS BRINE", "BRING SNACKS AND A FORK",
    "THE DILL IS ON", "CRUNCH TIME AT DAWN", "HIDE THE VINEGAR", "OPERATION SOUR GRAPES IS A GO", "THE CORNICHON KNOWS TOO MUCH", "SPICY SPEARS AT SIX", "TRUST NO OLIVE", "THE BARREL IS EMPTY"];
  var LAUNCH = Date.UTC(2026, 11, 7, 16, 30); // first secret: Dec 7, 2026, 11:30 AM ET
  var day = Math.max(1, Math.floor((Date.now() - LAUNCH) / 864e5) + 1);
  function rng(s) { return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
  var r = rng(day * 7919 + 13), keyPos = "", plugs = [], used = {};
  for (var i = 0; i < 3; i++) keyPos += A[Math.floor(r() * 26)];
  while (plugs.length < 2) { var a = A[Math.floor(r() * 26)], b = A[Math.floor(r() * 26)]; if (a !== b && !used[a] && !used[b]) { used[a] = used[b] = 1; plugs.push([a, b]); } }
  var secret = SECRETS[(day - 1) % SECRETS.length], plain = secret.replace(/ /g, "");
  var enc = new B.Machine(); enc.setPos(keyPos); enc.setPlugs(plugs); var cipher = enc.run(plain);

  var M = new B.Machine(), tin = "", tout = "", pairs = [["", ""], ["", ""], ["", ""]], busy = false, auto = false;
  $("c-day").textContent = "#" + day;
  try { $("c-streak").textContent = (localStorage.getItem("brinigma.cracked") || "").split(",").filter(Boolean).length; } catch (e) {}
  $("key-pos").textContent = keyPos.split("").join("-");
  $("key-plugs").textContent = plugs.map(function (p) { return p[0] + "↔" + p[1]; }).join(", ");

  function drawCipher() {
    var h = "", done = 0;
    if (tout && plain.indexOf(tout) === 0 && tin === cipher.slice(0, tin.length)) done = tin.length;
    for (var k = 0; k < cipher.length; k++) { h += k < done ? '<span class="done">' + cipher[k] + '</span>' : cipher[k]; if (k % 4 === 3) h += " "; }
    $("cipher").innerHTML = h;
  }

  /* rotors */
  function drawRotors(bump) {
    $("rotors").innerHTML = B.ROTORS.map(function (ro, k) {
      return '<div class="rotor"><span class="name">' + ro.name + '</span><button type="button" data-r="' + k + '" data-d="1" aria-label="' + ro.name + ' rotor up">▲</button>' +
        '<div class="win' + (bump && bump[k] ? " bump" : "") + '" aria-label="' + ro.name + ' rotor shows ' + A[M.pos[k]] + '">' + A[M.pos[k]] + '</div>' +
        '<button type="button" data-r="' + k + '" data-d="-1" aria-label="' + ro.name + ' rotor down">▼</button></div>';
    }).join("");
    if (bump) setTimeout(function () { var w = document.querySelectorAll(".win.bump"); for (var q = 0; q < w.length; q++) w[q].classList.remove("bump"); }, 160);
  }
  $("rotors").addEventListener("click", function (e) { var b = e.target.closest("[data-r]"); if (!b || busy) return; var k = +b.getAttribute("data-r"); M.pos[k] = (M.pos[k] + 26 + +b.getAttribute("data-d")) % 26; drawRotors(); });

  /* lamps and keys */
  $("lamps").innerHTML = ROWS.map(function (row) { return '<div class="r">' + row.split("").map(function (c) { return '<span class="lamp" id="L' + c + '">' + c + '</span>'; }).join("") + '</div>'; }).join("");
  $("keys").innerHTML = ROWS.map(function (row) { return '<div class="r">' + row.split("").map(function (c) { return '<button class="key" type="button" data-k="' + c + '">' + c + '</button>'; }).join("") + '</div>'; }).join("");
  $("keys").addEventListener("click", function (e) { var b = e.target.closest("[data-k]"); if (b && !busy) press(b.getAttribute("data-k")); });
  document.addEventListener("keydown", function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey || /^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement && document.activeElement.tagName)) return;
    var c = e.key.toUpperCase(); if (c.length === 1 && A.indexOf(c) >= 0 && !busy) { e.preventDefault(); press(c); }
  });

  /* plugboard */
  function drawPlugs() {
    var opts = function (sel) { return '<option value="">–</option>' + A.split("").map(function (c) { return '<option' + (c === sel ? " selected" : "") + '>' + c + '</option>'; }).join(""); };
    $("plugs").innerHTML = pairs.map(function (p, k) { return '<span class="pair"><select data-p="' + k + '" data-s="0" aria-label="Pair ' + (k + 1) + ' first letter">' + opts(p[0]) + '</select>↔<select data-p="' + k + '" data-s="1" aria-label="Pair ' + (k + 1) + ' second letter">' + opts(p[1]) + '</select></span>'; }).join("");
  }
  $("plugs").addEventListener("change", function (e) {
    var s = e.target; if (!s.hasAttribute("data-p")) return;
    var k = +s.getAttribute("data-p"), side = +s.getAttribute("data-s"), v = s.value;
    if (v) pairs.forEach(function (p, j) { [0, 1].forEach(function (q) { if (p[q] === v && !(j === k && q === side)) p[q] = ""; }); });
    pairs[k][side] = v; M.setPlugs(pairs); drawPlugs();
  });

  /* pressing a key */
  var lit = null;
  function press(c) {
    var before = M.pos.slice(), res = M.encode(c), moved = res.trail[0].moved;
    tin += c; tout += res.out;
    $("tin").textContent = group(tin); $("tout").textContent = group(tout);
    if (lit) lit.classList.remove("on"); lit = $("L" + res.out); lit.classList.add("on");
    var kb = document.querySelector('[data-k="' + c + '"]'); if (kb) { kb.classList.add("hit"); setTimeout(function () { kb.classList.remove("hit"); }, 150); }
    drawRotors(moved); trail(c, res); drawCipher(); check();
    return before;
  }
  function group(s) { return s.replace(/(.{4})/g, "$1 ").trim(); }
  function trail(c, res) {
    var steps = res.trail, slow = $("slow").checked;
    var h = '<div class="trail">' + steps.map(function (s, k) {
      var ch = s.what === "Rotors click" ? s.detail : s.what === "Lamp lights" ? "💡 " + s.to : s.from + " → " + s.to;
      var note = s.note ? '<div class="small muted">' + s.note + '</div>' : "";
      return '<div class="st' + (k === steps.length - 1 ? " last" : "") + (slow && k > 0 ? " hide" : "") + '"><span class="n">' + (k + 1) + '</span><div>' + s.what + note + '</div><span class="ch">' + ch + '</span></div>';
    }).join("") + '</div>' + (slow ? '<div class="row" style="margin-top:8px"><button class="btn go" id="nextstep" type="button">Next step ▶</button></div>' : "") +
      '<p class="small muted" style="margin:8px 0 0">' + c + ' went in, ' + res.out + ' came out. Press ' + c + ' again and you\'ll get something else, because the rotors moved.</p>';
    $("trail").innerHTML = h;
    if (slow) $("nextstep").addEventListener("click", function () { var hid = $("trail").querySelector(".st.hide"); if (hid) hid.classList.remove("hide"); if (!$("trail").querySelector(".st.hide")) this.remove(); });
  }

  function check() {
    if (tout === plain) {
      $("mission-msg").innerHTML = '<div class="win-banner">🥒 ' + (auto ? "Decoded" : "Cracked") + '! The secret: "' + secret + '"</div>' + (auto ? '<p class="small muted">Crack it yourself to add it to your count: tap Set it up for me, then type the secret.</p>' : "");
      if (!auto) try { var got = (localStorage.getItem("brinigma.cracked") || "").split(",").filter(Boolean); if (got.indexOf(String(day)) < 0) got.push(day); localStorage.setItem("brinigma.cracked", got.join(",")); $("c-streak").textContent = got.length; } catch (e) {}
    } else if (tin.length && tin === cipher.slice(0, tin.length) && plain.indexOf(tout) !== 0) {
      $("mission-msg").textContent = "Hmm, the lamps spell nonsense. Check the rotors and pickle pairs, then clear the tape and try again.";
    } else if (tin.length && tin === cipher.slice(0, tin.length)) {
      $("mission-msg").textContent = "So far: " + tout + "…";
    }
  }

  function setKey() { M.setPos(keyPos); pairs = [[plugs[0][0], plugs[0][1]], [plugs[1][0], plugs[1][1]], ["", ""]]; M.setPlugs(pairs); drawPlugs(); clearTape(); drawRotors(); $("mission-msg").textContent = "All set. Now type the secret, or let me type it."; }
  function clearTape() { tin = ""; tout = ""; $("tin").textContent = ""; $("tout").textContent = ""; if (lit) lit.classList.remove("on"); drawCipher(); }
  $("setkey").addEventListener("click", setKey);
  $("clear").addEventListener("click", function () { clearTape(); $("mission-msg").textContent = ""; });
  $("auto").addEventListener("click", function () {
    if (busy) return; setKey(); busy = true; auto = true; var k = 0, btn = this; btn.disabled = true;
    (function next() { if (k >= cipher.length) { busy = false; auto = false; btn.disabled = false; return; } press(cipher[k++]); if (k >= cipher.length) check(); setTimeout(next, 320); })();
  });

  M.setPos("AAA"); drawRotors(); drawPlugs(); drawCipher();
})();
