/* Baby Pickle kit: the shared pieces every kids' game uses.
   One drop a day at 11:30 AM US Eastern (drop #1 was Nov 21, 2026), seeded picks,
   device-only storage, one set per child (family.js), and our own recorded read-aloud voice.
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

  /* ---------- device-only storage, for the child who is playing (see family.js) ---------- */
  function get(k) { return window.BPFam.get(k); }
  function set(k, v) { window.BPFam.set(k, v); }

  /* ---------- read-aloud: our own recorded voice, shipped inside the app ----------
     Clips live in app/voice.js (shared) and games/<name>/voice.js, keyed by the words they say.
     A line plays as the fewest clips that cover it, so "That clue ruled out 57 codes" is two clips.
     Only one line plays at a time: a new line always stops the one before. */
  var clips = {}, voiceOn = get("voice") !== "0", ac = null, line = 0, now = null, waiting = null, files = 0, early = null, told = null;
  function audio() {
    try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {}
    return ac;
  }
  /* a sentence -> its bare words, each with "c" when a comma follows it */
  function words(s) {
    return s.toLowerCase().replace(/ = /g, " is ").replace(/\b([1-9])(\d\d)\b/g, function (m, h, r) { return h + " hundred" + (+r ? " and " + (+r) : ""); })
      .split(/\s+/).map(function (w) { return { w: w.replace(/^[^\w=]+(?=.)|[^\w=+×÷−₂-₉]+$/g, "") || (/[+×÷−]/.test(w) ? w : ""), c: /,$/.test(w) }; }).filter(function (x) { return x.w; });
  }
  function sentences(text) { return (String(text).match(/.+?(?:[.!?:]+(?=\s|$)|$)/g) || []).map(function (s) { return s.trim(); }); }
  function key(s) { return words(s).map(function (x) { return x.w; }).join(" "); }
  /* text -> [{ k: clip key, gap: seconds of quiet before it }]; a sentence no clip can cover gives { miss } */
  function pieces(text) {
    var out = [];
    sentences(text).forEach(function (s, n) {
      var w = words(s), i = 0, gap = n ? 0.26 : 0, got = [];
      while (i < w.length) {
        var k = "", j = w.length;
        for (; j > i; j--) { k = w.slice(i, j).map(function (x) { return x.w; }).join(" "); if (clips[k]) break; }
        if (j === i) { got = [{ miss: s }]; break; }
        got.push({ k: k, gap: gap }); i = j; gap = w[i - 1].c ? 0.14 : 0.02;
      }
      out = out.concat(got);
    });
    return out;
  }
  /* told: who asked to hear when the line is over. Called once: true when it was spoken to the end, false when it wasn't */
  function tell(ok) { var f = told; told = null; if (f) f(ok); }
  function hush() { line++; waiting = early = null; if (now) { now.forEach(function (s) { try { s.onended = null; s.stop(); } catch (e) {} }); now = null; } tell(false); }
  function bytes(b64) { var b = atob(b64), a = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a.buffer; }
  function decode(k) {
    var c = clips[k];
    if (typeof c !== "string") return c;
    return clips[k] = new Promise(function (ok, no) { audio().decodeAudioData(bytes(c), ok, no); });
  }
  /* wait: seconds to hold back, so a chime can ring first. then(spoken): called once when the line is over */
  function say(text, wait, then) {
    hush(); told = then || null;
    if (files < 2) { early = text; return; } // the recordings are still on their way: say it when they land
    if (!voiceOn || !audio()) return tell(false);
    var me = line, ps = pieces(text).filter(function (p) { return p.k; });
    if (!ps.length) return tell(false);
    if (ac.state === "suspended") ac.resume();
    if (ac.state !== "running") waiting = text; // the browser wants a first tap: say it then
    Promise.all(ps.map(function (p) { return decode(p.k); })).then(function (bufs) {
      if (me !== line || !voiceOn || ac.state !== "running") return;
      waiting = null;
      var t = ac.currentTime + 0.03 + (wait || 0);
      now = bufs.map(function (b, i) {
        var s = ac.createBufferSource(); s.buffer = b; s.connect(ac.destination);
        t += ps[i].gap; s.start(t); t += b.duration;
        return s;
      });
      now[now.length - 1].onended = function () { if (me === line) tell(true); };
    }).catch(function () { if (me === line) tell(false); });
  }
  function wake() {
    if (!ac || !voiceOn) return;
    var p = ac.state === "running" ? null : ac.resume(), late = waiting;
    if (late) Promise.resolve(p).then(function () { setTimeout(function () { if (waiting === late) say(late); }, 60); }).catch(function () {});
  }
  ["pointerup", "touchend", "keydown"].forEach(function (e) { document.addEventListener(e, wake, true); });
  document.addEventListener("visibilitychange", function () { if (document.hidden) hush(); });
  window.addEventListener("pagehide", hush);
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
      if (voiceOn) say("Sound is on."); else hush();
    });
    paint();
  }

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  window.BP = { todayDrop: todayDrop, rng: rng, shuffle: shuffle, get: get, set: set, say: say, hush: hush, audio: audio, pieces: pieces, sentences: sentences, key: key, clips: function (o) { for (var k in o) clips[k] = o[k]; if (++files === 2 && early) say(early); }, esc: esc, wireVoice: wireVoice, soundOn: function () { return voiceOn; } };
})();
