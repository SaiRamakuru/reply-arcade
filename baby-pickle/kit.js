/* Baby Pickle kit: the shared pieces every kids' game uses.
   One drop a day at 11:30 AM US Eastern (drop #1 was Nov 21, 2026), seeded picks,
   device-only storage under "bp." keys, an on-device read-aloud voice, and the start and end screens.
   Nothing here talks to a server. */
(function () {
  "use strict";

  var LAUNCH_WALL = Date.UTC(2026, 10, 21, 11, 30);

  /* ---------- clock ---------- */
  var fmt = null;
  function easternWall(t) {
    try {
      fmt = fmt || new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" });
      var p = {};
      fmt.formatToParts(new Date(t)).forEach(function (x) { p[x.type] = x.value; });
      return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute);
    } catch (e) { return t - 5 * 36e5; }
  }
  function todayDrop() { return Math.max(1, Math.floor((easternWall(Date.now()) - LAUNCH_WALL) / 864e5) + 1); }

  /* ---------- seeded picks ---------- */
  function rng(seed) {
    var s = seed >>> 0;
    return function () { s = (s + 0x6D2B79F5) >>> 0; var t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function shuffle(arr, r) { var a = arr.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var x = a[i]; a[i] = a[j]; a[j] = x; } return a; }

  /* ---------- device-only storage ---------- */
  function get(k) { try { return localStorage.getItem("bp." + k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem("bp." + k, v); } catch (e) {} }

  /* ---------- read-aloud, on-device voice only ---------- */
  var voice = null, voiceOn = get("voice") !== "0";
  function pickVoice() {
    if (!("speechSynthesis" in window)) return;
    var vs = window.speechSynthesis.getVoices() || [];
    var local = vs.filter(function (v) { return v.localService && /^en/i.test(v.lang); });
    voice = local.filter(function (v) { return /en-US/i.test(v.lang); })[0] || local[0] || null;
  }
  if ("speechSynthesis" in window) { pickVoice(); window.speechSynthesis.onvoiceschanged = pickVoice; }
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
  function wireVoice() {
    var b = document.getElementById("voice");
    if (!b) return;
    function paint() {
      b.innerHTML = voiceOn ? SPEAKER_ON : SPEAKER_OFF;
      b.setAttribute("aria-pressed", voiceOn ? "true" : "false");
      b.setAttribute("aria-label", voiceOn ? "Sound and read-aloud are on" : "Sound and read-aloud are off");
    }
    b.addEventListener("click", function () {
      voiceOn = !voiceOn; set("voice", voiceOn ? "1" : "0"); paint();
      if (!voiceOn && "speechSynthesis" in window) { try { window.speechSynthesis.cancel(); } catch (e) {} } else say("Sound is on.");
    });
    paint();
  }

  /* ---------- art ---------- */
  var MASCOT = '<svg viewBox="0 0 160 160" aria-hidden="true"><ellipse cx="80" cy="146" rx="44" ry="8" fill="#DCEBF5"/><rect x="44" y="26" width="72" height="116" rx="36" fill="#A9C79A" stroke="#3E5C76" stroke-width="5"/><circle cx="64" cy="84" r="3.5" fill="#7FA372"/><circle cx="98" cy="102" r="3.5" fill="#7FA372"/><path d="M48 56h64" stroke="#3E5C76" stroke-width="5"/><circle cx="66" cy="56" r="13" fill="#DCEBF5" stroke="#3E5C76" stroke-width="5"/><circle cx="94" cy="56" r="13" fill="#DCEBF5" stroke="#3E5C76" stroke-width="5"/><circle cx="69" cy="58" r="4" fill="#3E5C76"/><circle cx="97" cy="58" r="4" fill="#3E5C76"/><path d="M66 86q14 12 28 0" fill="none" stroke="#3E5C76" stroke-width="5" stroke-linecap="round"/><circle cx="58" cy="80" r="6" fill="#F2B8A0"/><circle cx="102" cy="80" r="6" fill="#F2B8A0"/></svg>';

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  /* ---------- a game's daily loop ----------
     cfg: { key, title, noun, blurb, art, per, play(n), endTitle } */
  function game(cfg) {
    var app = document.getElementById("app");
    function done(n) { var v = get(cfg.key + ".d" + n); return v === null ? -1 : +v; }
    function nextEarlier(from) { for (var n = from - 1; n >= 1; n--) if (done(n) < 0) return n; return 0; }
    function top() { try { window.scrollTo(0, 0); } catch (e) {} }

    function start(n) {
      var label = n === todayDrop() ? "Today's " + cfg.noun : "Earlier " + cfg.noun;
      app.innerHTML =
        '<div class="card start">' + (cfg.art || MASCOT) +
        '<h1>' + esc(cfg.title) + '</h1>' +
        '<p>' + esc(label) + ' #' + n + '. ' + esc(cfg.blurb) + '</p>' +
        '<button class="big-btn sage" id="go" type="button">Play ▶</button>' +
        '</div>';
      document.getElementById("go").addEventListener("click", function () { cfg.play(n); top(); });
      say(cfg.title + ". " + cfg.blurb);
    }

    function finish(n, stars) {
      if (done(n) < 0) {
        set(cfg.key + ".d" + n, String(stars));
        set(cfg.key + ".total", String((+get(cfg.key + ".total") || 0) + stars));
      }
      end(n, stars);
      top();
    }

    function end(n, stars) {
      var today = todayDrop();
      var earlier = nextEarlier(n) || nextEarlier(today + 1);
      var row = "";
      for (var i = 0; i < cfg.per; i++) row += i < stars ? "⭐" : "☆";
      var total = +get(cfg.key + ".total") || 0;
      app.innerHTML =
        '<div class="card end">' + MASCOT +
        '<h2>' + esc(cfg.endTitle || "Great job!") + '</h2>' +
        '<div class="stars" aria-label="' + stars + (stars === 1 ? ' star' : ' stars') + ' out of ' + cfg.per + '">' + row + '</div>' +
        '<p>' + (n === today ? "See you tomorrow for a new " + esc(cfg.noun) + ", Pickle!" : "That was " + esc(cfg.noun) + " #" + n + ".") + '</p>' +
        (total ? '<p>All your stars: ' + total + ' ⭐</p>' : '') +
        '<div class="row">' +
          (earlier ? '<button class="big-btn sage" id="earlier" type="button">Earlier ' + esc(cfg.noun) + ' ▶</button>' : '') +
          '<a class="big-btn ghost" href="../">All games</a>' +
        '</div></div>';
      if (earlier) document.getElementById("earlier").addEventListener("click", function () { cfg.play(earlier); top(); });
      say((cfg.endTitle || "Great job!") + " You got " + stars + (stars === 1 ? " star." : " stars."));
    }

    function boot() {
      wireVoice();
      var t = todayDrop(), had = done(t);
      if (had >= 0) end(t, had); else start(t);
    }
    return { boot: boot, finish: finish, start: start };
  }

  window.BP = { todayDrop: todayDrop, rng: rng, shuffle: shuffle, get: get, set: set, say: say, esc: esc, MASCOT: MASCOT, game: game, wireVoice: wireVoice, soundOn: function () { return voiceOn; } };
})();
