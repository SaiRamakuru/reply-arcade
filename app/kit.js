/* Baby Pickle kit: the shared pieces every kids' game uses.
   One drop a day at 11:30 AM US Eastern (drop #1 was Nov 21, 2026), seeded picks,
   device-only storage under "bp." keys, and an on-device read-aloud voice.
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

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  window.BP = { todayDrop: todayDrop, rng: rng, shuffle: shuffle, get: get, set: set, say: say, esc: esc, wireVoice: wireVoice, soundOn: function () { return voiceOn; } };
})();
