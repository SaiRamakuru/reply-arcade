/* Baby Pickle family: who is playing, and what is saved for them.
   Kids play on a grown-up's phone, so one phone can hold up to six children. A grown-up adds, changes and deletes
   them behind the grown-up check. A child only taps their own pickle to switch.
   Everything here stays in this browser, on this device. Nothing is sent anywhere.
     bp.kids = [{ id, name, pic, age, sex }] (3 = "2 or 3", sex only if a grown-up said), bp.kid = who is playing now,
     bp.voice = sound on or off, bp.mins = the play time picked last, bp.play = today's play time (journey.js),
     bp.sky = the city a grown-up picked for the home page sky, bp.wx = its last weather (sky.js)
     bp.k.<id>.<key> = one child's stars, finished sets, last game and days played. Anything new saved with
                          BPFam.set (a place on a journey, say) lands here too, and goes when the child is deleted
     bp.<key> = the same, for play before any child is added. It moves to the first child who is added. */
(function () {
  "use strict";
  var P = "bp.", MAX = 6, DEVICE = { voice: 1, kids: 1, kid: 1, mins: 1, play: 1, sky: 1, wx: 1 };
  var PICS = [["#A9C79A", "#7FA372", "Green"], ["#A8CFE8", "#7DAAC8", "Blue"], ["#F6DE8D", "#D9BC5F", "Yellow"], ["#F2B8A0", "#D9937A", "Peach"], ["#CCBFDD", "#A594BD", "Lilac"], ["#D8C0A6", "#B4977A", "Tan"]];
  function raw(k) { try { return localStorage.getItem(P + k); } catch (e) { return null; } }
  function put(k, v) { try { localStorage.setItem(P + k, v); return true; } catch (e) { return false; } }
  function drop(k) { try { localStorage.removeItem(P + k); } catch (e) {} }
  function json(k, d) { try { return JSON.parse(raw(k)) || d; } catch (e) { return d; } }
  function names() { var out = []; try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k.indexOf(P) === 0) out.push(k.slice(P.length)); } } catch (e) {} return out; }

  function kids() { var l = json("kids", []); return Array.isArray(l) ? l.filter(function (k) { return k && /^[a-z0-9]{1,12}$/.test(k.id); }) : []; }
  function now() { var id = raw("kid"); return kids().filter(function (k) { return k.id === id; })[0] || null; }
  function pre(id) { return id ? "k." + id + "." : ""; }
  function where(k) { var n = now(); return DEVICE[k] ? k : pre(n && n.id) + k; }
  function get(k) { return raw(where(k)); }
  function set(k, v) { return put(where(k), v); }
  /* the saved keys of one child, or of play with no child added */
  function own(id) { var p = pre(id); return names().filter(function (k) { return id ? k.indexOf(p) === 0 : k.indexOf("k.") !== 0 && !DEVICE[k]; }); }

  function clean(n) { return String(n || "").replace(/[<>&"\u0000-\u001f]/g, "").replace(/\s+/g, " ").trim().slice(0, 12); }
  function one(id, name, pic, o) { var k = { id: id, name: name, pic: +pic || 0 }; o = o || {}; if (+o.age) k.age = +o.age; if (o.sex) k.sex = o.sex; return k; }
  function pick(id) { put("kid", id); }
  function add(name, pic, o) {
    var l = kids(); name = clean(name);
    if (!name || l.length >= MAX) return null;
    var id; do { id = Math.random().toString(36).slice(2, 8); } while (!id || l.some(function (k) { return k.id === id; }));
    var kid = one(id, name, pic, o);
    if (!l.length) own(null).forEach(function (k) { if (put(pre(id) + k, raw(k))) drop(k); }); // stars earned so far go to the first child
    if (!put("kids", JSON.stringify(l.concat(kid)))) return null;
    put("kid", id);
    try { navigator.storage && navigator.storage.persist && navigator.storage.persist().catch(function () {}); } catch (e) {} // ask the browser not to tidy this away
    return kid;
  }
  function edit(id, name, pic, o) { name = clean(name); if (!name) return false; return put("kids", JSON.stringify(kids().map(function (k) { return k.id === id ? one(id, name, pic, o || k) : k; }))); }
  function remove(id) {
    own(id).forEach(drop);
    var l = kids().filter(function (k) { return k.id !== id; });
    if (l.length) put("kids", JSON.stringify(l)); else drop("kids");
    if (json("play", {}).k === id) drop("play");
    if (raw("kid") === id) { if (l.length) put("kid", l[0].id); else drop("kid"); }
  }
  function wipe() { names().forEach(drop); }

  function ymd(d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  /* opening a game: remember it for "Welcome back", and that they played today (40 days kept) */
  function played(slug, title) {
    var days = {}, today = ymd(new Date());
    try { days = JSON.parse(get("days")) || {}; } catch (e) {}
    var l = days[today] || []; if (l.indexOf(slug) < 0) l.push(slug); days[today] = l;
    var ks = Object.keys(days).sort(); while (ks.length > 40) delete days[ks.shift()];
    set("days", JSON.stringify(days)); set("last", JSON.stringify({ s: slug, n: title, t: Date.now() }));
  }
  /* what is saved for one child, in numbers a grown-up can read */
  function stats(id) {
    var p = pre(id), out = { stars: 0, games: {}, sets: 0, last: null, days: {}, row: 0 };
    own(id).forEach(function (k) {
      var b = k.slice(p.length), m;
      if ((m = /^(.+)\.total$/.exec(b))) { var n = +raw(k) || 0; out.stars += n; out.games[m[1]] = n; }
      else if (/\.d\d+$/.test(b)) out.sets++;
    });
    out.last = json(p + "last", null); out.days = json(p + "days", {}) || {};
    var d = new Date(); if (!(out.days[ymd(d)] || []).length) d.setDate(d.getDate() - 1);
    while ((out.days[ymd(d)] || []).length) { out.row++; d.setDate(d.getDate() - 1); }
    out.today = (out.days[ymd(new Date())] || []).length;
    return out;
  }

  function face(pic) {
    var c = PICS[pic] || PICS[0], N = "#3E5C76";
    return '<svg viewBox="4 -6 56 72" aria-hidden="true"><path d="M32 8q-2-8 5-10 8-1 9 5-6 6-14 5z" fill="#7FA372" stroke="' + N + '" stroke-width="2.6" stroke-linejoin="round"/><path d="M31 8c11-.7 18.500 6 20.300 17 1.500 9.500 1.200 17-.6 23.500C48.500 57.500 42 62 32 62s-17-5-19-14c-1.700-8-1.500-17 .2-25C15 13.500 21.500 8.600 31 8z" fill="' + c[0] + '" stroke="' + N + '" stroke-width="3" stroke-linejoin="round"/><path d="M18 24c-1.800 7-1.600 14 0 20" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="3" stroke-linecap="round"/><circle cx="24" cy="29" r="4" fill="' + N + '"/><circle cx="40" cy="29" r="4" fill="' + N + '"/><circle cx="25.5" cy="27.5" r="1.3" fill="#fff"/><circle cx="41.5" cy="27.5" r="1.3" fill="#fff"/><path d="M26 38q6 6.500 12 0" fill="none" stroke="' + N + '" stroke-width="3" stroke-linecap="round"/><circle cx="18.500" cy="36.500" r="3.200" fill="' + (pic === 3 ? "#E8987C" : "#F2B8A0") + '"/><circle cx="45.500" cy="36.500" r="3.200" fill="' + (pic === 3 ? "#E8987C" : "#F2B8A0") + '"/><circle cx="26" cy="52" r="1.700" fill="' + c[1] + '"/><circle cx="37" cy="54" r="1.700" fill="' + c[1] + '"/><circle cx="21" cy="17" r="1.700" fill="' + c[1] + '"/></svg>';
  }

  /* ---------- "Who's playing?" sheet, opened from the pickle in the top bar ---------- */
  function sheet() {
    var old = document.getElementById("who"); if (old) old.remove();
    var l = kids(), n = now(), s = document.createElement("div"), timed = window.BPGo && window.BPGo.play();
    s.id = "who"; s.className = "pa-scrim"; s.setAttribute("role", "dialog"); s.setAttribute("aria-modal", "true"); s.setAttribute("aria-labelledby", "who-h");
    if (timed && timed.m) l = [n]; // play time was set for one child: only a grown-up changes it
    s.innerHTML = '<div class="pa-sheet"><div class="pa-head"><h2 id="who-h">Who\u2019s playing?</h2><button class="pa-x" type="button" aria-label="Close">\u2715</button></div>' +
      (l.length ? '<div class="who-row">' + l.map(function (k) { return '<button class="who" type="button" data-kid="' + k.id + '" aria-pressed="' + (n && n.id === k.id) + '">' + face(k.pic) + "<b></b></button>"; }).join("") + "</div>"
        : '<p class="who-p">Each child can have their own pickle, with their own stars. A grown-up can add you.</p>') +
      '<button class="ph-cta" type="button" data-setup>' + (l.length ? "Grown-ups: change play time" : "Grown-ups: set up play time") + "</button></div>";
    document.body.appendChild(s);
    l.forEach(function (k, i) { s.querySelectorAll(".who b")[i].textContent = k.name; });
    var from = document.activeElement;
    function close() { s.remove(); document.removeEventListener("keydown", esc); if (from && from.focus) from.focus({ preventScroll: true }); }
    function esc(e) { if (e.key === "Escape") close(); }
    document.addEventListener("keydown", esc);
    s.addEventListener("click", function (e) {
      var b = e.target.closest("[data-kid]");
      if (b) { put("kid", b.getAttribute("data-kid")); location.reload(); return; }
      if (e.target === s || e.target.closest(".pa-x") || e.target.closest("[data-setup]")) close();
    });
    s.querySelector(l.length ? ".who" : ".pa-x").focus({ preventScroll: true });
  }
  function paint() {
    var b = document.getElementById("me"), n = now(); if (!b) return;
    b.innerHTML = face(n ? n.pic : 0);
    b.setAttribute("aria-label", n ? n.name + " is playing. Change who\u2019s playing" : "Who\u2019s playing?");
  }
  document.addEventListener("click", function (e) { if (e.target.closest && e.target.closest("#me")) sheet(); });
  paint();

  window.BPFam = { MAX: MAX, PICS: PICS, get: get, set: set, kids: kids, now: now, json: json, put: put, drop: drop, ymd: ymd, pick: pick, add: add, edit: edit, remove: remove, wipe: wipe, played: played, stats: stats, face: face, paint: paint, sheet: sheet };
})();
