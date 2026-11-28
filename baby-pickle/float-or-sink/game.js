/* Float or Sink (Baby Pickle, ages 4 to 6).
   One new splash a day at 11:30 AM US Eastern, same slot as Pickle Arcade's first drop. Every earlier splash stays playable.
   A splash is 3 rounds of 2 things: easy, medium, then a surprise. Each round has one floater and one sinker.
   Nothing leaves the device: stars sit in localStorage under "bp." keys, and read-aloud uses only an on-device voice. */
(function () {
  "use strict";

  // e: emoji, n: name, a: article, f: floats?, t: tier (1 easy, 2 medium, 3 surprise), w: why (said after the splash)
  var THINGS = [
    // tier 1: easy
    { e: "🦆", n: "duck", a: "a", f: true, t: 1, w: "Ducks have air trapped in their feathers, so they float." },
    { e: "🍃", n: "leaf", a: "a", f: true, t: 1, w: "Leaves are light and flat, so they float." },
    { e: "🪶", n: "feather", a: "a", f: true, t: 1, w: "Feathers are super light, so they float." },
    { e: "⚽", n: "ball", a: "a", f: true, t: 1, w: "Balls are full of air, so they float." },
    { e: "⛵", n: "toy boat", a: "a", f: true, t: 1, w: "Boats are made to float." },
    { e: "🛟", n: "swim ring", a: "a", f: true, t: 1, w: "Swim rings are full of air, so they float." },
    { e: "🎈", n: "balloon", a: "a", f: true, t: 1, w: "Balloons are full of air, so they float." },
    { e: "🪨", n: "rock", a: "a", f: false, t: 1, w: "Rocks are heavy for their size, so they sink." },
    { e: "🔑", n: "key", a: "a", f: false, t: 1, w: "Keys are made of metal, so they sink." },
    { e: "⚓", n: "anchor", a: "an", f: false, t: 1, w: "Anchors sink. That's their job!" },
    { e: "🧱", n: "brick", a: "a", f: false, t: 1, w: "Bricks are heavy for their size, so they sink." },
    { e: "🔨", n: "hammer", a: "a", f: false, t: 1, w: "The heavy metal head makes a hammer sink." },
    // tier 2: medium
    { e: "🧊", n: "ice cube", a: "an", f: true, t: 2, w: "Ice floats. That's why ice cubes bob in your drink." },
    { e: "✏️", n: "pencil", a: "a", f: true, t: 2, w: "Pencils are made of wood, and wood floats." },
    { e: "🥒", n: "cucumber", a: "a", f: true, t: 2, w: "Cucumbers float, just like a pickle in a pool!" },
    { e: "🍌", n: "banana", a: "a", f: true, t: 2, w: "Bananas are a little lighter than water, so they float." },
    { e: "🍋", n: "lemon", a: "a", f: true, t: 2, w: "Lemons have air in their peel, so they float." },
    { e: "🍎", n: "apple", a: "an", f: true, t: 2, w: "Apples have tiny air pockets inside, so they float." },
    { e: "🥄", n: "spoon", a: "a", f: false, t: 2, w: "Metal spoons sink." },
    { e: "💍", n: "ring", a: "a", f: false, t: 2, w: "Rings are made of metal, so they sink." },
    { e: "🔔", n: "bell", a: "a", f: false, t: 2, w: "Bells are made of metal, so they sink." },
    { e: "🧲", n: "magnet", a: "a", f: false, t: 2, w: "Magnets are heavy for their size, so they sink." },
    { e: "🥔", n: "potato", a: "a", f: false, t: 2, w: "Potatoes are packed tight inside, so they sink." },
    { e: "🔩", n: "nut and bolt", a: "a", f: false, t: 2, w: "Nuts and bolts are metal, so they sink." },
    { e: "🥕", n: "carrot", a: "a", f: false, t: 2, w: "Carrots are a little heavier than water, so they sink." },
    { e: "✂️", n: "pair of scissors", a: "a", f: false, t: 2, w: "Scissors are metal, so they sink." },
    // tier 3: surprises
    { e: "🍊", n: "orange", a: "an", f: true, t: 3, w: "Surprise! Oranges float. Their peel is full of tiny air pockets." },
    { e: "🪵", n: "big log", a: "a", f: true, t: 3, w: "Even a big, heavy log floats. Wood is lighter than water." },
    { e: "🥥", n: "coconut", a: "a", f: true, t: 3, w: "Coconuts float, so they can sail across the sea to new beaches." },
    { e: "🍉", n: "watermelon", a: "a", f: true, t: 3, w: "Even a giant watermelon floats!" },
    { e: "🎃", n: "pumpkin", a: "a", f: true, t: 3, w: "Pumpkins are hollow inside, so even big ones float." },
    { e: "🪙", n: "coin", a: "a", f: false, t: 3, w: "A tiny coin sinks! Small doesn't always mean it floats." },
    { e: "🍇", n: "grape", a: "a", f: false, t: 3, w: "Grapes are tiny, but they sink. No air pockets inside!" },
    { e: "🥚", n: "egg", a: "an", f: false, t: 3, w: "A fresh egg sinks in tap water." }
  ];

  var LAUNCH_WALL = Date.UTC(2026, 10, 21, 11, 30); // splash #1: Nov 21, 2026 at 11:30 AM US Eastern
  var PER_DROP = 6;

  /* ---------- clock ---------- */
  var fmt = null;
  function easternWall(t) { // the US Eastern wall clock at instant t, written as a UTC timestamp
    try {
      fmt = fmt || new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" });
      var p = {}; fmt.formatToParts(new Date(t)).forEach(function (x) { p[x.type] = x.value; });
      return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute);
    } catch (e) { return t - 5 * 36e5; }
  }
  function todayDrop() { return Math.max(1, Math.floor((easternWall(Date.now()) - LAUNCH_WALL) / 864e5) + 1); }

  /* ---------- picks ---------- */
  function rng(seed) {
    var s = seed >>> 0;
    return function () { s = (s + 0x6D2B79F5) >>> 0; var t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function dropThings(n) {
    var r = rng(n * 7919 + 1234567), out = [];
    [1, 2, 3].forEach(function (tier) {
      var fl = THINGS.filter(function (x) { return x.t === tier && x.f; });
      var sk = THINGS.filter(function (x) { return x.t === tier && !x.f; });
      var pair = [fl[Math.floor(r() * fl.length)], sk[Math.floor(r() * sk.length)]];
      if (r() < 0.5) pair.reverse();
      out.push(pair[0], pair[1]);
    });
    return out;
  }

  /* ---------- device-only storage ---------- */
  function get(k) { try { return localStorage.getItem("bp." + k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem("bp." + k, v); } catch (e) {} }
  function doneStars(n) { var v = get("fos.d" + n); return v === null ? -1 : +v; }

  /* ---------- read-aloud, on-device voice only ---------- */
  var voice = null, voiceOn = get("voice") !== "0";
  function pickVoice() {
    if (!("speechSynthesis" in window)) return;
    var vs = window.speechSynthesis.getVoices() || [];
    var local = vs.filter(function (v) { return v.localService && /^en/i.test(v.lang); });
    voice = local.filter(function (v) { return /en-US/i.test(v.lang); })[0] || local[0] || null;
  }
  if ("speechSynthesis" in window) {
    pickVoice();
    window.speechSynthesis.onvoiceschanged = pickVoice;
  }
  function say(text) {
    if (!voiceOn || !voice) return;
    try {
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.voice = voice; u.lang = voice.lang; u.rate = 0.9; u.pitch = 1.1;
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }
  var SPEAKER_ON = '<svg viewBox="0 0 24 24" fill="none" stroke="#3E5C76" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z" fill="#A8CFE8"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/><path d="M19 6a8.5 8.5 0 0 1 0 12"/></svg>';
  var SPEAKER_OFF = '<svg viewBox="0 0 24 24" fill="none" stroke="#3E5C76" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z" fill="#DCEBF5"/><path d="M17 9l5 6M22 9l-5 6"/></svg>';
  var vBtn = document.getElementById("voice");
  function paintVoice() {
    vBtn.innerHTML = voiceOn ? SPEAKER_ON : SPEAKER_OFF;
    vBtn.setAttribute("aria-pressed", voiceOn ? "true" : "false");
    vBtn.setAttribute("aria-label", voiceOn ? "Read aloud is on" : "Read aloud is off");
  }
  vBtn.addEventListener("click", function () {
    voiceOn = !voiceOn; set("voice", voiceOn ? "1" : "0"); paintVoice();
    if (!voiceOn && "speechSynthesis" in window) { try { window.speechSynthesis.cancel(); } catch (e) {} }
    else say("Read aloud is on.");
  });
  paintVoice();

  /* ---------- art ---------- */
  var MASCOT = '<svg viewBox="0 0 160 160" aria-hidden="true"><ellipse cx="80" cy="146" rx="44" ry="8" fill="#DCEBF5"/><rect x="44" y="26" width="72" height="116" rx="36" fill="#A9C79A" stroke="#3E5C76" stroke-width="5"/><circle cx="64" cy="84" r="3.5" fill="#7FA372"/><circle cx="98" cy="102" r="3.5" fill="#7FA372"/><path d="M48 56h64" stroke="#3E5C76" stroke-width="5"/><circle cx="66" cy="56" r="13" fill="#DCEBF5" stroke="#3E5C76" stroke-width="5"/><circle cx="94" cy="56" r="13" fill="#DCEBF5" stroke="#3E5C76" stroke-width="5"/><circle cx="69" cy="58" r="4" fill="#3E5C76"/><circle cx="97" cy="58" r="4" fill="#3E5C76"/><path d="M66 86q14 12 28 0" fill="none" stroke="#3E5C76" stroke-width="5" stroke-linecap="round"/><circle cx="58" cy="80" r="6" fill="#F2B8A0"/><circle cx="102" cy="80" r="6" fill="#F2B8A0"/></svg>';
  var FLOAT_ICON = '<svg viewBox="0 0 64 64" fill="none" stroke="#3E5C76" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M32 34V8"/><path d="M22 18l10-10 10 10"/><path d="M6 46q6.5-6 13 0t13 0 13 0 13 0"/><path d="M6 56q6.5-6 13 0t13 0 13 0 13 0"/></svg>';
  var SINK_ICON = '<svg viewBox="0 0 64 64" fill="none" stroke="#3E5C76" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 12q6.5-6 13 0t13 0 13 0 13 0"/><path d="M32 22v28"/><path d="M22 40l10 10 10-10"/><path d="M10 58h44"/></svg>';

  /* ---------- game ---------- */
  var app = document.getElementById("app");
  var drop = 0, list = [], idx = 0, marks = [], busy = false;

  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  function nextEarlier(from) {
    for (var n = from - 1; n >= 1; n--) if (doneStars(n) < 0) return n;
    return 0;
  }

  function showStart(n) {
    var today = todayDrop();
    var label = n === today ? "Today's splash" : "Earlier splash";
    app.innerHTML =
      '<div class="card start">' + MASCOT +
      '<h1>Float or Sink</h1>' +
      '<p>' + label + ' #' + n + '. Guess, then drop it in the tub!</p>' +
      '<div class="emoji-row" aria-hidden="true">🦆 🪨 🍊</div>' +
      '<button class="big-btn sage" id="go" type="button">Play ▶</button>' +
      '</div>';
    document.getElementById("go").addEventListener("click", function () { play(n); });
  }

  function play(n) {
    drop = n; list = dropThings(n); idx = 0; marks = []; busy = false;
    ask();
    try { window.scrollTo(0, 0); } catch (e) {}
  }

  function dotsHtml() {
    var h = "";
    for (var i = 0; i < PER_DROP; i++) {
      var c = i < marks.length ? (marks[i] ? "star" : "try") : (i === idx ? "now" : "");
      h += '<span class="dot ' + c + '"></span>';
    }
    return h;
  }

  function ask() {
    var t = list[idx];
    busy = false;
    app.innerHTML =
      '<div class="top-line"><span>Splash #' + drop + '</span><span class="dots" aria-label="Thing ' + (idx + 1) + ' of ' + PER_DROP + '">' + dotsHtml() + '</span></div>' +
      '<div class="scene" aria-hidden="true">' +
        '<div class="rim"></div>' +
        '<div class="tub"><div class="water"></div></div>' +
        '<div class="thing" id="thing">' + t.e + '</div>' +
        '<div class="tub front"><div class="water"></div></div>' +
        '<div class="fx" id="fx"></div>' +
      '</div>' +
      '<div class="ask"><p class="name">' + esc(cap(t.n)) + '</p><p class="q">Will it float or sink?</p></div>' +
      '<div class="choices" id="choices">' +
        '<button class="choice float-btn" type="button" data-pick="float">' + FLOAT_ICON + 'Float</button>' +
        '<button class="choice sink-btn" type="button" data-pick="sink">' + SINK_ICON + 'Sink</button>' +
      '</div>' +
      '<div class="result" id="result"></div>';
    Array.prototype.forEach.call(app.querySelectorAll("[data-pick]"), function (b) {
      b.addEventListener("click", function () { guess(b.getAttribute("data-pick") === "float", b); });
    });
    say(cap(t.a) + " " + t.n + ". Will it float, or sink?");
  }

  function fx(kind) {
    var box = document.getElementById("fx");
    if (!box) return;
    var h = "";
    if (kind === "splash") {
      h = '<div class="drip">';
      [-60, -30, 0, 30, 60].forEach(function (dx, i) { h += '<i style="left:' + (73 + dx / 3) + 'px;--dx:' + dx + 'px;animation-delay:' + (i * 0.03) + 's"></i>'; });
      h += '</div>';
    } else {
      h = '<div class="bubbles">';
      for (var i = 0; i < 6; i++) h += '<i style="left:' + (8 + (i * 9) % 44) + 'px;animation-delay:' + (0.5 + i * 0.22) + 's"></i>';
      h += '</div>';
    }
    box.innerHTML = h;
  }

  function guess(saidFloat, btn) {
    if (busy) return;
    busy = true;
    var t = list[idx], right = saidFloat === t.f;
    Array.prototype.forEach.call(app.querySelectorAll("[data-pick]"), function (b) { b.disabled = true; });
    btn.classList.add("picked");
    var th = document.getElementById("thing");
    th.classList.add("splash");
    setTimeout(function () { fx("splash"); th.classList.remove("splash"); th.classList.add(t.f ? "float" : "sink"); if (!t.f) fx("bubbles"); }, 600);
    setTimeout(function () { reveal(t, right); }, t.f ? 1500 : 2300);
  }

  function reveal(t, right) {
    marks.push(right);
    var last = idx === PER_DROP - 1;
    var head = right ? "You got it!" : "Good guess!";
    var line = "It " + (t.f ? "floats" : "sinks") + ". " + t.w;
    var ch = document.getElementById("choices");
    if (ch) ch.hidden = true;
    var r = document.getElementById("result");
    r.innerHTML =
      (right ? '<span class="star-pop" aria-hidden="true">⭐</span>' : '') +
      '<h2>' + head + '</h2><p>' + esc(line) + '</p>' +
      '<button class="big-btn butter" id="next" type="button">' + (last ? "Finish ▶" : "Next ▶") + '</button>';
    var dots = app.querySelector(".dots");
    if (dots) dots.innerHTML = dotsHtml();
    document.getElementById("next").addEventListener("click", function () {
      if (last) finish(); else { idx++; ask(); }
    });
    say(head + " " + line);
  }

  function finish() {
    var stars = marks.filter(Boolean).length;
    if (doneStars(drop) < 0) {
      set("fos.d" + drop, String(stars));
      set("fos.total", String((+get("fos.total") || 0) + stars));
    }
    showEnd(drop, stars);
    try { window.scrollTo(0, 0); } catch (e) {}
  }

  function showEnd(n, stars) {
    var earlier = nextEarlier(n) || nextEarlier(todayDrop() + 1);
    var row = "";
    for (var i = 0; i < PER_DROP; i++) row += i < stars ? "⭐" : "☆";
    var total = +get("fos.total") || 0;
    app.innerHTML =
      '<div class="card end">' + MASCOT +
      '<h2>Great splashing!</h2>' +
      '<div class="stars" aria-label="' + stars + (stars === 1 ? ' star' : ' stars') + ' out of ' + PER_DROP + '">' + row + '</div>' +
      '<p>' + (n === todayDrop() ? "See you tomorrow for a new splash, Pickle!" : "That was splash #" + n + ".") + '</p>' +
      (total ? '<p>All your stars: ' + total + ' ⭐</p>' : '') +
      '<div class="row">' +
        (earlier ? '<button class="big-btn sage" id="earlier" type="button">Earlier splash ▶</button>' : '') +
        '<a class="big-btn ghost" href="../">All games</a>' +
      '</div></div>';
    if (earlier) document.getElementById("earlier").addEventListener("click", function () { play(earlier); });
    say(n === todayDrop() ? "Great splashing! You got " + stars + " stars. See you tomorrow!" : "Great splashing! You got " + stars + " stars.");
  }

  /* ---------- start ---------- */
  var today = todayDrop();
  var had = doneStars(today);
  if (had >= 0) showEnd(today, had); else showStart(today);
})();
