/* Baby Pickle play kit (Dec 24). Every kids' game runs on this:
   - a tap on a game lands straight in round 1, with no start screen
   - the result sits in the same box the buttons were in, so nothing jumps, and the next puzzle starts by itself once the line is said.
     Next only makes it come sooner. Home is always on the bottom bar
   - puzzles never run out: a new set follows the last one, no puzzle comes back while newer ones are left, a little harder after clean
     rounds and easier after hard ones
   - a finger that wobbles, rests or comes with a second finger still counts as a tap
   - one set a day, 3 to 6 rounds, and every earlier set stays playable
   - drag or tap-then-tap for every piece, sounds made on the device, stars kept on the device
   Nothing here talks to a server. Load after kit.js. */
(function () {
  "use strict";
  const BP = window.BP;
  const $ = id => document.getElementById(id);
  const NAVY = "#3E5C76", HOME = (document.querySelector(".ra-home") || { getAttribute: () => "../" }).getAttribute("href");

  /* ---------- sound: short tones made on the device ---------- */
  function tone(f, dur, o) {
    if (!BP.soundOn()) return;
    try {
      const ac = BP.audio();
      if (ac.state === "suspended") ac.resume();
      o = o || {};
      const t = ac.currentTime + (o.at || 0), g = ac.createGain(), s = ac.createOscillator();
      s.type = o.type || "sine"; s.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(o.vol || 0.14, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + (dur || 0.2));
      s.connect(g); g.connect(ac.destination); s.start(t); s.stop(t + (dur || 0.2) + 0.03);
    } catch (e) {}
  }
  const sfx = {
    tap: () => tone(520, 0.08, { vol: 0.07 }),
    pop: () => tone(760, 0.09, { vol: 0.1, type: "triangle" }),
    good: () => { tone(523, 0.16); tone(659, 0.16, { at: 0.1 }); tone(784, 0.26, { at: 0.2 }); },
    no: () => tone(196, 0.2, { vol: 0.09, type: "triangle" })
  };

  /* ---------- art: our own pickle, drawn in a 64 x 64 box ---------- */
  function pkG(o) {
    o = o || {};
    const c = o.c || "#A9C79A", d = o.d || "#7FA372", f = o.face || "smile", sw = 2.6;
    const eye = f === "sleep"
      ? `<path d="M23 24q3 3 6 0M35 24q3 3 6 0" fill="none" stroke="${NAVY}" stroke-width="${sw}" stroke-linecap="round"/>`
      : `<circle cx="26" cy="24" r="2.7" fill="${NAVY}"/><circle cx="38" cy="24" r="2.7" fill="${NAVY}"/>`;
    const m = { smile: `<path d="M27 32q5 5 10 0" fill="none"/>`, sad: `<path d="M27 35q5-5 10 0" fill="none"/>`, wow: `<circle cx="32" cy="34" r="3" fill="${NAVY}"/>`, sleep: `<path d="M29 33q3 2 6 0" fill="none"/>` }[f];
    return `<g><path d="M31 6c8-.5 14 5 15.500 14 1.600 10 1.300 19-.3 27C44.800 55 39.500 60 32 60s-13-5-14.300-12.500C16.300 38 16.500 29 18 20.500 19.500 11.500 24 6.500 31 6z" fill="${c}" stroke="${NAVY}" stroke-width="3"/><path d="M21.500 20c-1 5-1 10 0 15" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="2.400" stroke-linecap="round"/><circle cx="25" cy="46" r="1.8" fill="${d}"/><circle cx="38" cy="50" r="1.8" fill="${d}"/><circle cx="33" cy="42" r="1.5" fill="${d}"/><circle cx="36" cy="13" r="1.5" fill="${d}"/>${eye}<g stroke="${NAVY}" stroke-width="${sw}" stroke-linecap="round">${m}</g><circle cx="21.5" cy="30" r="2.6" fill="#F2B8A0"/><circle cx="42.5" cy="30" r="2.6" fill="#F2B8A0"/>${o.extra || ""}</g>`;
  }
  const pk = o => `<svg viewBox="12 2 40 62" aria-hidden="true">${pkG(o)}</svg>`;
  const pkAt = (x, y, h, o) => { const s = h / 62; return `<g transform="translate(${x - 32 * s} ${y - 62 * s}) scale(${s})">${pkG(o)}</g>`; }; // feet at x,y

  /* the puppy, about h tall, feet at x,y. cls "ride": only its head, looking out of a window */
  const head = () => { const s = window.BPPup || ""; return s.slice(s.indexOf('<g class="pup-head"')); };
  const pupAt = (x, y, h, cls) => `<g transform="translate(${x} ${y}) scale(${(h / 100).toFixed(3)})"><g class="pup ${cls || ""}"><g class="pup-hop">${cls === "ride" ? head() : window.BPPup || ""}</g></g></g>`;

  /* ---------- pieces you can drag, or tap and then tap a spot ---------- */
  let held = null;
  function hold(el) { if (held) held.classList.remove("held"); held = el; if (el) el.classList.add("held"); }
  function piece(el, o) {
    /* o.spots: selector of the places it can go. o.drop(spot, el): put it there. o.fits(spot, el): is it the right place, so a near miss snaps onto it (o.reach: how near, 46 px if not said).
       The piece rides above the finger, where a child can see it, and glides home when it is let go over nothing. */
    let sx = 0, sy = 0, on = false, moved = false, id = null, wasDrag = 0, k = 1, lift = 0, box = null;
    el.style.touchAction = "none"; el.classList.add("piece");
    el._piece = o;
    const put = (x, y, s) => { el.style.transform = `translate(${(x * k).toFixed(1)}px, ${(y * k).toFixed(1)}px) scale(${s})`; };
    /* right ones first, when the game says which are right. Then the spot whose own shape is under the middle of the piece, or under the finger:
       on a map, the box around one place lies over its neighbours. Else the nearest one within reach */
    const under = p => {
      if (!document.elementsFromPoint) return null;
      for (const x of document.elementsFromPoint(p[0], p[1])) { if (el.contains(x)) continue; const s = x.closest(o.spots); if (s && s !== el && !s.contains(el)) return s; }
      return null;
    };
    const spotAt = (x, y) => {
      if (!box) return null;
      const pts = [[x, y], [box.left + box.width / 2 + x - sx, box.top + box.height / 2 + y - sy - lift]], all = [...document.querySelectorAll(o.spots)].filter(s => !s.contains(el) && s !== el);
      const far = s => { const b = s.getBoundingClientRect(); return Math.min(...pts.map(p => Math.hypot(Math.max(b.left - p[0], 0, p[0] - b.right), Math.max(b.top - p[1], 0, p[1] - b.bottom)))); };
      const near = (l, d) => l.map(s => [far(s), s]).filter(q => q[0] <= d).sort((a, b) => a[0] - b[0]).map(q => q[1]);
      const good = o.fits ? near(all.filter(s => o.fits(s, el)), o.reach || 46) : [];
      if (good.length) { const c = s => { const b = s.getBoundingClientRect(); return Math.hypot(b.left + b.width / 2 - pts[1][0], b.top + b.height / 2 - pts[1][1]); }; return good.sort((a, b) => c(a) - c(b))[0]; }
      return under(pts[1]) || under(pts[0]) || near(all, o.fits ? 0 : 40)[0] || null;
    };
    let lit = null; const light = s => { if (s === lit) return; if (lit) lit.classList.remove("over"); lit = s; if (s) s.classList.add("over"); };
    el.addEventListener("pointerdown", e => {
      if (on || el.disabled || (o.can && !o.can())) return;
      on = true; moved = false; sx = e.clientX; sy = e.clientY; id = e.pointerId; box = el.getBoundingClientRect(); lift = e.pointerType === "mouse" ? 0 : Math.min(54, 18 + box.height / 2);
      const svg = el.ownerSVGElement; k = svg ? svg.viewBox.baseVal.width / svg.getBoundingClientRect().width : (el.offsetWidth / box.width) || 1; // the picture can be drawn smaller to fit the screen
      el.style.transition = "";
      try { el.setPointerCapture(id); } catch (x) {}
    });
    el.addEventListener("pointermove", e => {
      if (!on || e.pointerId !== id) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (!moved && Math.hypot(dx, dy) < 9) return;
      if (!moved) { moved = true; hold(null); el.classList.add("dragging"); sfx.tap(); if (o.lift) o.lift(el); }
      put(dx, dy - lift, 1.16); const s = spotAt(e.clientX, e.clientY); light(s && (!o.fits || o.fits(s, el)) ? s : null);
    });
    const up = e => {
      if (!on || e.pointerId !== id) return;
      on = false; light(null);
      if (!moved) return;
      wasDrag = Date.now();
      const hit = e.type === "pointercancel" ? null : spotAt(e.clientX, e.clientY);
      el.classList.remove("dragging");
      if (hit) { el.style.transform = ""; o.drop(hit, el); return; }
      if (Math.hypot(e.clientX - sx, e.clientY - sy) < 26 && e.type !== "pointercancel") { el.style.transform = ""; wasDrag = 0; return; } // a slip, not a drag: the tap still counts
      el.style.transition = "transform .28s ease-out"; el.style.transform = ""; setTimeout(() => { el.style.transition = ""; }, 300);
    };
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("click", e => {
      if (Date.now() - wasDrag < 350) { e.stopPropagation(); return; }
      if (o.can && !o.can()) return;
      if (o.tap && o.tap(el) !== undefined) { e.stopPropagation(); return; }
      const spot = held && held !== el && el.closest(held._piece.spots);
      if (spot) return; // a held piece is going onto this one: let the stage listener place it
      e.stopPropagation(); sfx.pop(); hold(held === el ? null : el); if (held && o.lift) o.lift(el);
    });
  }
  document.addEventListener("click", e => {
    if (!held) return;
    const h = held, s = e.target.closest && e.target.closest(h._piece.spots);
    if (!s) return;
    hold(null);
    if (h.isConnected) h._piece.drop(s, h);
  });

  /* ---------- taps ----------
     A browser drops the click when a finger slides a little, stays down for long, or another finger rests on the screen.
     Small hands do all three. So inside a game, a finger that goes down on something and lifts near it is the tap. */
  const TAP = "button, a[href], [role=button], [data-k], [data-s], [data-tap]", NEAR = 48, downs = new Map();
  let pressed = 0, mine = false, fresh = 0; // fresh: a round that a tap on Next brought in; the rest of that burst of taps isn't an answer
  const inGame = el => el && el.closest && el.closest("#app, .pa-dock, #how, .mast");
  document.addEventListener("pointerdown", e => {
    if (e.pointerType === "mouse" || !inGame(e.target)) return;
    if (Date.now() - fresh < 350) { pressed = Date.now(); return; }
    const el = e.target.closest(TAP) || (e.target.closest(".stage") ? e.target : null);
    if (el) downs.set(e.pointerId, { el, x: e.clientX, y: e.clientY });
  }, true);
  document.addEventListener("pointercancel", e => { downs.delete(e.pointerId); }, true);
  window.addEventListener("pointerup", e => {
    const d = downs.get(e.pointerId); if (!d) return; downs.delete(e.pointerId);
    const far = Math.hypot(e.clientX - d.x, e.clientY - d.y);
    if (!d.el.isConnected || d.el.disabled || far > (d.el.closest("[data-own]") ? 10 : NEAR)) return; // data-own: a place where sliding means something, like sizing a patch
    pressed = Date.now(); mine = true; swell(d.el);
    try { d.el.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, view: window, clientX: e.clientX, clientY: e.clientY })); } finally { mine = false; }
  });
  window.addEventListener("click", e => { // the browser's own click for the same finger: it has been handled
    if (mine || !e.isTrusted || e.detail === 0 || !inGame(e.target)) return;
    if (Date.now() - pressed < 700) { e.stopImmediatePropagation(); e.preventDefault(); }
  }, true);
  document.addEventListener("contextmenu", e => { if (e.target.closest && e.target.closest("#app")) e.preventDefault(); });
  document.addEventListener("click", e => { if (!mine && e.isTrusted && inGame(e.target)) swell(e.target.closest(TAP)); }, true); // the same with a mouse
  function swell(el) { if (!el || !el.animate || !(el instanceof HTMLElement) || !el.matches(TAP) || !el.closest("#app") || calm()) return; try { el.animate({ scale: ["1", "1.12", ".98", "1"] }, { duration: 280, easing: "ease-out" }); } catch (e) {} }
  const calm = () => { try { return matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; } };

  /* ---------- the round loop ----------
     cfg: { key, title, per, grace, how:[[emoji, text] x3], css, round(R) } */
  function hash(s) { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; }

  function run(cfg) {
    const app = $("app"), today = BP.todayDrop(), Go = window.BPGo;
    let onPath = location.hash === "#path"; // came from Keep going: Next leads to the next game on the path
    let fixed = 0, set = 0, i = 0, marks = [], clean = [], R = null, trip = {}, going = null;
    /* how hard: 0 to 14, kept per child and game. Up one after a clean round, down after a hard one. R.level is 1, 2 or 3 of it */
    let skill = BP.get(cfg.key + ".lv"); skill = skill === null || skill === "" || isNaN(+skill) ? ((window.BPGo ? window.BPGo.level() : 1) - 1) * 5 : +skill;
    let ease = false, alone = 1; // alone: rounds since the puppy last came by
    const level = () => fixed || Math.max(1, Math.min(3, 1 + Math.floor(skill / 5)) - (ease ? 1 : 0));
    /* the last puzzles this child saw in this game, so none comes back while there are others */
    let seen = String(BP.get(cfg.key + ".seen") || "").split(" ").filter(Boolean);
    const KEEP = 160, TRIES = 14;
    /* the pause between the end of the spoken line and the next puzzle: short for ages 4 to 6, longer from 7 up, where a result is worth a look */
    const AFTER = document.body.dataset.age === "sprout" ? 900 : 3200;
    if (cfg.css) { const st = document.createElement("style"); st.textContent = cfg.css; document.head.appendChild(st); }
    const done = n => BP.get(cfg.key + ".d" + n) !== null;
    function pickSet() {
      for (let n = today; n >= 1; n--) if (!done(n)) return n;
      return 1000 + Math.floor(Math.random() * 90000); // every daily set is done: fresh practice sets, no end
    }

    app.innerHTML =
      `<p class="msg" id="msg" aria-live="polite"></p>` +
      `<div class="stage" id="stage"></div>` +
      `<div class="dock" id="dock"><div class="ctl" id="ctl"></div><div class="help" id="help"></div><div class="res" id="res" hidden></div></div>`;
    /* How to play: folded into a button beside the name, so a tap on a game always lands in the game itself */
    $("how-list").innerHTML = cfg.how.map(h => `<li><span aria-hidden="true">${h[0]}</span><span>${BP.esc(h[1])}</span></li>`).join("");
    const showHow = on => { $("how").hidden = !on; $("how-pill").hidden = on; $("how-pill").setAttribute("aria-expanded", String(on)); };
    $("how-pill").addEventListener("click", () => { showHow(true); $("how-x").focus({ preventScroll: true }); });
    $("how-x").addEventListener("click", () => { showHow(false); $("how-pill").focus({ preventScroll: true }); });
    window.BPFam.played(document.body.dataset.slug, cfg.title);

    function dots() {
      let h = "";
      for (let k = 0; k < cfg.per; k++) h += `<span class="dot ${k < marks.length ? (marks[k] ? "star" : "try") : k === i ? "now" : ""}"></span>`;
      $("dots").innerHTML = h;
      $("dots").setAttribute("aria-label", `Round ${Math.min(i + 1, cfg.per)} of ${cfg.per}`);
    }
    /* one game on one phone screen: when the buttons would sit under the bottom bar, draw the picture smaller (never under 4 tenths) */
    let size = 1; const CARD = innerHeight < 691 ? 106 : 128;
    function fit(fresh) {
      const stage = $("stage"), ctl = $("ctl"), bar = document.querySelector(".pa-dock");
      if (ctl.hidden && !fresh) return;
      if (fresh) { size = 1; stage.style.transform = ""; stage.style.marginBottom = ""; }
      const top = $("dock").getBoundingClientRect().top, h = stage.offsetHeight; // room for the result card is always kept, so a win moves nothing
      const end = Math.max(stage.getBoundingClientRect().bottom, top + CARD, ctl.getBoundingClientRect().bottom) + (window.scrollY || 0);
      const over = end + 8 - (bar ? bar.getBoundingClientRect().top : innerHeight);
      const was = size; if (over > 0 && h) size = Math.max(0.42, size - over / h);
      /* every game page stands still: no scrolling and no bounce. Only a phone held sideways, too short for any game, may scroll */
      document.documentElement.classList.toggle("still", over - (was - size) * h < 12);
      if (!(over > 0)) return;
      stage.style.transform = `scale(${size.toFixed(3)})`;
      stage.style.marginBottom = `${Math.round(h * (size - 1))}px`;
    }
    if (window.ResizeObserver) { new ResizeObserver(() => fit(false)).observe($("ctl")); }
    let wide = innerWidth, tall = innerHeight;
    window.addEventListener("resize", () => { if (innerWidth !== wide || innerHeight !== tall) { wide = innerWidth; tall = innerHeight; fit(true); } });
    function wipe() { clean.forEach(f => { try { f(); } catch (e) {} }); clean = []; hold(null); }

    /* what the puzzle is: R.id when the game sets it (the plain facts of it, like "3+4"), else everything on the screen */
    function puzzle() {
      let s; try { s = typeof R.sol === "function" ? R.sol() : R.sol; s = JSON.stringify(s); } catch (e) { s = ""; }
      return hash(R.id === undefined ? $("msg").textContent + "|" + s + "|" + $("stage").innerHTML + $("ctl").innerHTML : i + "|" + R.id).toString(36);
    }
    function go() {
      let k = 0, best = null, id;
      for (;; k++) {
        build(k); id = puzzle(); const at = seen.indexOf(id);
        if (fixed || at < 0) break;
        if (!best || at < best.at) best = { at, k }; // seen longest ago
        if (k === TRIES) { if (best.k !== k) { build(best.k); id = puzzle(); } break; }
      }
      R.dealt.forEach(d => { BP.set(cfg.key + "." + d[0], d[1].join(" ")); });
      if (!fixed) { seen = seen.filter(x => x !== id); seen.push(id); if (seen.length > KEEP) seen = seen.slice(-KEEP); BP.set(cfg.key + ".seen", seen.join(" ")); }
      const f = R.first; R.first = null; fit(true); window.BPR = R;
      if (f && f[0]) BP.say(f[0], f[1]);
    }
    function build(salt) {
      wipe();
      const dock = $("dock"), stage = $("stage"), ctl = $("ctl"), res = $("res");
      stage.innerHTML = ""; stage.className = "stage " + (cfg.cls || ""); ctl.innerHTML = ""; ctl.hidden = false; res.hidden = true; res.innerHTML = ""; res.style.transform = ""; $("msg").style.minHeight = ""; $("help").innerHTML = "";
      let misses = 0, helped = false, over = false, helpFn = null;
      R = {
        n: set, i, per: cfg.per, level: level(), trip, calm: calm(), first: [""], rnd: BP.rng((hash(cfg.key) ^ Math.imul(set, 7919) ^ Math.imul(i + 1, 104729) ^ Math.imul(salt, 15485863)) >>> 0),
        setRnd: BP.rng((hash(cfg.key) ^ Math.imul(set, 7919)) >>> 0),
        pup: false, // true when the puppy comes along this time. cfg.pup: the game shows it itself (like riding the bus), else it stands on the Next button
        stage, ctl, get over() { return over; }, get misses() { return misses; },
        int(a, b) { return a + Math.floor(this.rnd() * (b - a + 1)); },
        pick(a) { return a[Math.floor(this.rnd() * a.length)]; },
        mix(a) { return BP.shuffle(a, this.rnd); },
        /* the next one from a hand-made list, like dealing from a pack: nothing comes back until the whole list has been out */
        dealt: [],
        deal(name, list, id) {
          id = id || String; if (fixed) return this.pick(list);
          const had = this.dealt.find(d => d[0] === name), out = had ? had[1] : String(BP.get(cfg.key + "." + name) || "").split(" ").filter(Boolean), of = x => hash(id(x)).toString(36);
          const fresh = list.filter(x => !out.includes(of(x))), x = fresh.length ? this.pick(fresh) : list.slice().sort((a, b) => out.lastIndexOf(of(a)) - out.lastIndexOf(of(b)))[0], k = of(x);
          const now = out.filter(y => y !== k).concat(k).slice(-200);
          if (had) had[1] = now; else this.dealt.push([name, now]);
          return x;
        },
        msg(t, quiet, wait) { $("msg").textContent = t; if (quiet) return; if (this.first) this.first = [t, wait]; else BP.say(t, wait); }, // while a round is being laid out, its line waits
        svg(w, h, inner, attr) { const c = /class="([^"]*)"/.exec(attr || ""); stage.innerHTML = `<svg class="scene ${c ? c[1] : ""}" viewBox="0 0 ${w} ${h}" ${(attr || "").replace(/class="[^"]*"/, "")}>${inner}</svg>`; return stage.firstChild; },
        later(f, ms) { const t = setTimeout(() => { if (!gone) f(); }, ms); clean.push(() => clearTimeout(t)); return t; },
        loop(f) { let id = 0, last = 0, stop = false; const step = t => { if (stop) return; const dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016; last = t; if (f(dt, t / 1000) === false) { stop = true; return; } id = requestAnimationFrame(step); }; id = requestAnimationFrame(step); const off = () => { stop = true; cancelAnimationFrame(id); }; clean.push(off); return off; },
        clean(f) { clean.push(f); },
        /* for the youngest: when the answer is right and the child has stopped moving things, it is taken. No button to find */
        settle(right, done, ms) { clearTimeout(this._s); if (right()) this._s = this.later(() => { if (!over && right()) done(); }, ms || 1800); },
        /* big answer buttons: [{ html, label, v }] */
        choices(list, cb, cls) {
          ctl.innerHTML = `<div class="opts ${cls || ""}">${list.map((c, k) => `<button class="opt" type="button" data-k="${k}"${c.label ? ` aria-label="${BP.esc(c.label)}"` : ""}>${c.html}</button>`).join("")}</div>`;
          ctl.querySelectorAll(".opt").forEach(b => b.addEventListener("click", () => { if (!over) cb(list[+b.dataset.k].v, b); }));
        },
        button(label, cb, cls) {
          const b = document.createElement("button"); b.type = "button"; b.className = "act " + (cls || ""); b.innerHTML = label;
          b.addEventListener("click", () => { if (!over) cb(b); });
          (ctl.querySelector(".acts") || ctl.appendChild(Object.assign(document.createElement("div"), { className: "acts" }))).appendChild(b);
          return b;
        },
        /* a miss: say why, never a dead end. After 3 the Show me button appears. */
        oops(t) { if (over) return; misses++; sfx.no(); this.msg(t, false, 0.15); if (misses >= 3 && helpFn && !helped) this.offer(); },
        helper(f) { helpFn = f; },
        offer() {
          if (helped || !helpFn || $("help").firstChild) return;
          const b = document.createElement("button"); b.type = "button"; b.className = "act quiet"; b.textContent = "Show me";
          b.addEventListener("click", () => { if (over) return; helped = true; $("help").innerHTML = ""; helpFn(); });
          $("help").appendChild(b);
        },
        win(line, o) {
          if (over) return;
          over = true; hold(null);
          R.pup = alone < 0 || (alone > 0 && Math.random() < .4); alone = alone < 0 ? alone : R.pup ? 0 : alone + 1;
          const star = !helped && misses <= (cfg.grace === undefined ? 2 : cfg.grace) && !(o && o.star === false);
          marks.push(star); dots(); sfx.good();
          const last = i === cfg.per - 1, total = marks.filter(Boolean).length;
          const head = star ? ["You got it!", "Nice thinking!", "Spot on!"][(set + i) % 3] : (o && o.head) || "You did it!";
          if (last && !done(set)) {
            BP.set(cfg.key + ".d" + set, String(total));
            BP.set(cfg.key + ".total", String((+BP.get(cfg.key + ".total") || 0) + total));
          }
          if (last && Go) Go.done(document.body.dataset.slug, total, cfg.per);
          skill = Math.max(0, Math.min(14, skill + (helped || misses > 2 ? -2 : misses > 1 ? -1 : misses ? 0 : 1))); ease = helped || misses > 1;
          if (!fixed) BP.set(cfg.key + ".lv", String(skill));
          const up = Go && Go.up(), to = last && onPath && Go && Go.next(), lead = to && to.slug !== document.body.dataset.slug ? to : null;
          if (up) stop();
          $("msg").style.minHeight = $("msg").offsetHeight + "px"; $("msg").textContent = last ? `All ${cfg.per} rounds done.` : `Round ${i + 1} of ${cfg.per} done.`;
          dock.style.minHeight = dock.offsetHeight + "px";
          ctl.hidden = true; $("help").innerHTML = "";
          res.hidden = false;
          const stars = last ? ` <span class="score" aria-label="${total} of ${cfg.per} stars"><i class="st"></i>${total}/${cfg.per}</span>` : "";
          res.innerHTML = up
            ? `<section class="nres" aria-label="Result"><p class="nres-h">${head}${stars}</p><p class="nres-sub line">${BP.esc(line)}</p><div class="nap small" aria-hidden="true">${pk({ face: "sleep" })}</div><p class="nres-sub">Time for a rest. Your games will wait for you.</p><div class="pk-acts one"><a class="pk-act" href="${HOME}">Done</a></div></section>`
            : `<section class="nres on" aria-label="Result" data-tap><p class="nres-sub line"><b>${head}${stars}</b> <span>${BP.esc(line)}</span></p>${lead ? `<p class="nres-sub">Next game: <b>${BP.esc(lead.title)}</b></p>` : ""}<button class="go-on" id="next" type="button"><i></i>${R.pup && !cfg.pup ? `<svg class="pal" viewBox="-80 -142 172 146" aria-hidden="true">${pupAt(0, 0, 100)}</svg>` : ""}<span>Next</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h13M11 4l8 8-8 8" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg></button></section>${lead ? `<button class="act quiet stay" id="stay" type="button">Stay in this game</button>` : ""}`;
          let left = 1e9; // ms until the next puzzle starts by itself
          if (up) document.body.classList.add("resting");
          else {
            res.firstChild.addEventListener("click", () => { fresh = Date.now(); next(); });
            if (lead) $("stay").addEventListener("click", () => { onPath = false; next(); });
          }
          if (up) slide(); else { const by = res.getBoundingClientRect().bottom + 8 - (document.querySelector(".pa-dock") || { getBoundingClientRect: () => ({ top: innerHeight }) }).getBoundingClientRect().top; res.style.transform = by > 1 ? `translateY(${-Math.min(120, Math.ceil(by))}px)` : ""; } // a long line lies over the edge of the picture: nothing moves
          const read = Math.min(6500, 1500 + 55 * (head + line).length);
          const soon = ms => { if (up || left < 1e8) return; left = ms + (lead ? 1800 : 0); const b = $("next"); if (b) { b.style.setProperty("--wait", left + "ms"); b.classList.add("fill"); } };
          BP.say(head + " " + line + (last ? ` ${total} ${total === 1 ? "star" : "stars"}.` : "") + (up ? " Time for a rest. Your games will wait for you." : ""), 0.4, ok => { if (!gone) soon(ok ? AFTER : read + AFTER - 900); });
          if (up) return;
          R.later(() => soon(300), 14000); // whatever the sound does, the game goes on
          const tick = () => { // waits while the page is out of sight or a sheet is open
            const hold = document.hidden || !$("how").hidden || document.querySelector(".gate.open, .pa-scrim:not([hidden])");
            $("next").classList.toggle("hold", !!hold);
            if (!hold && (left -= 100) <= 0) return next();
            R.later(tick, 100);
          };
          R.later(tick, 100);
        }
      };
      let gone = false; clean.push(() => { gone = true; });
      dots();
      $("setno").innerHTML = set < 1000 ? "set #<b>" + set + "</b>" : "<b>extra set</b>";
      cfg.round(R);
      dock.style.minHeight = "";
    }
    function slide() {
      const res = $("res"), bar = document.querySelector(".pa-dock");
      const by = res.hidden ? 0 : res.getBoundingClientRect().bottom + 10 - (bar ? bar.getBoundingClientRect().top : innerHeight);
      if (by > 1) window.scrollTo(0, (window.scrollY || 0) + by);
    }
    /* play time is up: keep the rounds done so far, and rest until a grown-up says more */
    function stop() { if (marks.length && marks.length < cfg.per) BP.set(cfg.key + ".part", JSON.stringify({ n: set, m: marks })); Go.rest(); }
    function rest() {
      const t = Go.play() || { g: 0, s: 0 }, n = (x, w) => `${x} ${w}${x === 1 ? "" : "s"}`;
      wipe(); BP.hush(); document.body.classList.add("resting");
      app.innerHTML = `<div class="nap" aria-hidden="true">${pk({ face: "sleep" })}</div><section class="nres" aria-label="Time for a rest"><p class="nres-h">Time for a rest</p><p class="nres-sub">${t.g ? `You finished ${n(t.g, "game")} and earned ${n(t.s, "star")} today.` : "You played well today."} Your games will wait for you.</p><div class="pk-acts one"><a class="pk-act" href="${HOME}">Done</a></div></section><p class="ph-cta2"><button class="ph-link su-link" type="button" data-setup>Grown-ups: more time</button></p>`;
      window.scrollTo(0, 0);
      BP.say("Time for a rest. Your games will wait for you.", 0.3);
    }
    /* on to the next puzzle: by itself, or sooner with a tap. R.leave: the game's own way out, like the bus driving off. It gives back how many ms that takes */
    function next() {
      if (going === R || !R || !R.over) return;
      going = R;
      const last = i === cfg.per - 1, to = onPath && last && Go && Go.next(), away = to && to.slug !== document.body.dataset.slug;
      const on = () => {
        if (away) { location.href = `../${to.slug}/index.html#path`; return; }
        if (window.scrollY > 0) window.scrollTo(0, 0);
        if (last) { set = pickSet(); i = 0; marks = []; } else i++;
        go();
      };
      const b = $("next"); if (b) b.classList.add("gone");
      let ms = 0; if (R.leave && !R.calm) { try { ms = R.leave() || 0; } catch (e) {} }
      if (ms) R.later(on, ms); else on();
    }
    set = pickSet();
    /* a set that play time cut short picks up where it stopped */
    try { const p = JSON.parse(BP.get(cfg.key + ".part")); if (p && p.n === set && p.m.length < cfg.per) { marks = p.m; i = marks.length; } } catch (e) {}
    BP.set(cfg.key + ".part", "");
    const q = /^#s(\d+)r(\d)(?:l([123]))?(p)?$/.exec(location.hash || ""); // a direct link to one round, for checking
    if (q) { set = +q[1]; i = Math.min(cfg.per - 1, +q[2] - 1); fixed = +q[3] || 1; if (q[4]) alone = -1; }
    BP.wireVoice();
    if (Go && Go.resting()) { rest(); return; }
    go();
    if (Go) Go.clock(() => { if (R && !R.over) { stop(); rest(); } });
  }

  const an = w => (/^[aeiou]/i.test(w) ? "an " : "a ") + w;
  Object.assign(BP, { an, run, tone, sfx, pk, pkG, pkAt, pupAt, piece, hold, NAVY });
})();
