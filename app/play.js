/* Baby Pickle play kit (Dec 24). Every kids' game runs on this:
   - a tap on a game lands straight in round 1, with no start screen
   - the result card, with Back and a quiet Next, sits in the same box the buttons were in, so nothing jumps
   - one set a day, 3 to 5 rounds, and every earlier set stays playable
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

  /* ---------- pieces you can drag, or tap and then tap a spot ---------- */
  let held = null;
  function hold(el) { if (held) held.classList.remove("held"); held = el; if (el) el.classList.add("held"); }
  function piece(el, o) {
    /* o.spots: selector of the places it can go. o.drop(spot, el): return false to send it back. */
    let sx = 0, sy = 0, on = false, moved = false, id = null, wasDrag = 0, k = 1;
    el.style.touchAction = "none";
    el._piece = o;
    el.addEventListener("pointerdown", e => {
      if (el.disabled || (o.can && !o.can())) return;
      on = true; moved = false; sx = e.clientX; sy = e.clientY; id = e.pointerId;
      const svg = el.ownerSVGElement; k = svg ? svg.viewBox.baseVal.width / svg.getBoundingClientRect().width : (el.offsetWidth / el.getBoundingClientRect().width) || 1; // the picture can be drawn smaller to fit the screen
      try { el.setPointerCapture(id); } catch (x) {}
    });
    el.addEventListener("pointermove", e => {
      if (!on) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (!moved && Math.hypot(dx, dy) < 7) return;
      if (!moved) { moved = true; hold(null); el.classList.add("dragging"); }
      if (el.ownerSVGElement) el.setAttribute("transform", `translate(${dx * k} ${dy * k})`);
      else el.style.transform = `translate(${dx * k}px, ${dy * k}px) scale(1.06)`;
    });
    const up = e => {
      if (!on) return;
      on = false;
      if (!moved) return;
      wasDrag = Date.now();
      let hit = null;
      if (e.type !== "pointercancel") {
        el.style.pointerEvents = "none";
        const c = el.getBoundingClientRect(), pts = [[e.clientX, e.clientY], [c.left + c.width / 2, c.top + c.height / 2]];
        for (const p of pts) { for (const x of document.elementsFromPoint(p[0], p[1])) { const s = x.closest && x.closest(o.spots); if (s) { hit = s; break; } } if (hit) break; }
        el.style.pointerEvents = "";
      }
      el.classList.remove("dragging");
      if (el.ownerSVGElement) el.removeAttribute("transform"); else el.style.transform = "";
      if (hit) o.drop(hit, el);
    };
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("click", e => {
      if (Date.now() - wasDrag < 350) { e.stopPropagation(); return; }
      if (o.can && !o.can()) return;
      if (o.tap && o.tap(el) !== undefined) { e.stopPropagation(); return; }
      const spot = held && held !== el && el.closest(held._piece.spots);
      if (spot) return; // a held piece is going onto this one: let the stage listener place it
      e.stopPropagation(); sfx.tap(); hold(held === el ? null : el);
    });
  }
  document.addEventListener("click", e => {
    if (!held) return;
    const h = held, s = e.target.closest && e.target.closest(h._piece.spots);
    if (!s) return;
    hold(null);
    if (h.isConnected) h._piece.drop(s, h);
  });

  /* ---------- the round loop ----------
     cfg: { key, title, per, grace, how:[[emoji, text] x3], css, round(R) } */
  function hash(s) { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; }

  function run(cfg) {
    const app = $("app"), today = BP.todayDrop(), Go = window.BPGo;
    let onPath = location.hash === "#path"; // came from Keep going: Next leads to the next game on the path
    let lvl = window.BPGo ? window.BPGo.level() : 1, set = 0, i = 0, marks = [], clean = [], R = null;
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
    /* one game on one phone screen: when the buttons would sit under the bottom bar, draw the picture smaller (never under 6 tenths) */
    let size = 1;
    function fit(fresh) {
      const stage = $("stage"), ctl = $("ctl"), bar = document.querySelector(".pa-dock");
      if (ctl.hidden && !fresh) return;
      if (fresh) { size = 1; stage.style.transform = ""; stage.style.marginBottom = ""; }
      const h = stage.offsetHeight, end = Math.max(stage.getBoundingClientRect().bottom, ctl.getBoundingClientRect().bottom) + (window.scrollY || 0);
      const over = end + 8 - (bar ? bar.getBoundingClientRect().top : innerHeight);
      if (!(over > 0) || !h || size <= 0.6) return;
      size = Math.max(0.6, size - over / h);
      stage.style.transform = `scale(${size.toFixed(3)})`;
      stage.style.marginBottom = `${Math.round(h * (size - 1))}px`;
    }
    if (window.ResizeObserver) { new ResizeObserver(() => fit(false)).observe($("ctl")); }
    let wide = innerWidth;
    window.addEventListener("resize", () => { if (innerWidth !== wide) { wide = innerWidth; fit(true); } });
    function wipe() { clean.forEach(f => { try { f(); } catch (e) {} }); clean = []; hold(null); }

    function go() {
      wipe();
      const dock = $("dock"), stage = $("stage"), ctl = $("ctl"), res = $("res");
      stage.innerHTML = ""; stage.className = "stage " + (cfg.cls || ""); ctl.innerHTML = ""; ctl.hidden = false; res.hidden = true; res.innerHTML = ""; $("help").innerHTML = "";
      let misses = 0, helped = false, over = false, helpFn = null;
      R = {
        n: set, i, per: cfg.per, level: lvl, rnd: BP.rng((hash(cfg.key) ^ Math.imul(set, 7919) ^ Math.imul(i + 1, 104729)) >>> 0),
        setRnd: BP.rng((hash(cfg.key) ^ Math.imul(set, 7919)) >>> 0),
        stage, ctl, get over() { return over; }, get misses() { return misses; },
        int(a, b) { return a + Math.floor(this.rnd() * (b - a + 1)); },
        pick(a) { return a[Math.floor(this.rnd() * a.length)]; },
        mix(a) { return BP.shuffle(a, this.rnd); },
        msg(t, quiet, wait) { $("msg").textContent = t; if (!quiet) BP.say(t, wait); },
        svg(w, h, inner, attr) { stage.innerHTML = `<svg class="scene" viewBox="0 0 ${w} ${h}" ${attr || ""}>${inner}</svg>`; return stage.firstChild; },
        later(f, ms) { const t = setTimeout(() => { if (!gone) f(); }, ms); clean.push(() => clearTimeout(t)); return t; },
        loop(f) { let id = 0, last = 0, stop = false; const step = t => { if (stop) return; const dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016; last = t; if (f(dt, t / 1000) === false) { stop = true; return; } id = requestAnimationFrame(step); }; id = requestAnimationFrame(step); const off = () => { stop = true; cancelAnimationFrame(id); }; clean.push(off); return off; },
        clean(f) { clean.push(f); },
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
          const star = !helped && misses <= (cfg.grace === undefined ? 2 : cfg.grace) && !(o && o.star === false);
          marks.push(star); dots(); sfx.good();
          const last = i === cfg.per - 1, total = marks.filter(Boolean).length;
          const head = star ? ["You got it!", "Nice thinking!", "Spot on!"][(set + i) % 3] : (o && o.head) || "You did it!";
          if (last && !done(set)) {
            BP.set(cfg.key + ".d" + set, String(total));
            BP.set(cfg.key + ".total", String((+BP.get(cfg.key + ".total") || 0) + total));
          }
          if (last && Go) Go.done(document.body.dataset.slug, total, cfg.per);
          const up = Go && Go.up(), lead = last && onPath && Go && Go.next();
          if (up) stop();
          $("msg").textContent = last ? `All ${cfg.per} rounds done.` : `Round ${i + 1} of ${cfg.per} done.`;
          dock.style.minHeight = dock.offsetHeight + "px";
          ctl.hidden = true; $("help").innerHTML = "";
          res.hidden = false;
          res.innerHTML = `<section class="nres" aria-label="Result"><p class="nres-h">${head}</p>${last ? `<p class="score" aria-label="${total} of ${cfg.per} stars"><i class="st"></i> ${total}/${cfg.per}</p>` : ""}<p class="nres-sub line">${BP.esc(line)}</p>${up ? `<div class="nap small" aria-hidden="true">${pk({ face: "sleep" })}</div><p class="nres-sub">Time for a rest. Your games will wait for you.</p><div class="pk-acts one"><a class="pk-act" href="${HOME}">Done</a></div>` : `${lead ? `<p class="nres-sub">Next on your path: <b>${BP.esc(lead.title)}</b></p>` : ""}<div class="pk-acts"><a class="pk-act" href="${HOME}">Back</a><button class="pk-act" id="next" type="button">Next</button></div>`}</section>`;
          if (up) document.body.classList.add("resting"); else $("next").addEventListener("click", next);
          slide(); setTimeout(slide, 350); // Back and Next always end up above the bottom bar
          BP.say(head + " " + line + (last ? ` ${total} ${total === 1 ? "star" : "stars"}.` : "") + (up ? " Time for a rest. Your games will wait for you." : ""), 0.4);
        }
      };
      let gone = false; clean.push(() => { gone = true; });
      dots();
      $("setno").innerHTML = set < 1000 ? "set #<b>" + set + "</b>" : "<b>extra set</b>";
      cfg.round(R);
      dock.style.minHeight = "";
      fit(true);
      window.BPR = R;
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
    function next() {
      const to = onPath && i === cfg.per - 1 && Go && Go.next();
      if (to && to.slug !== document.body.dataset.slug) { location.href = `../${to.slug}/index.html#path`; return; }
      if (window.scrollY > 0) window.scrollTo(0, 0);
      if (i === cfg.per - 1) { set = pickSet(); i = 0; marks = []; } else i++;
      go();
    }
    set = pickSet();
    /* a set that play time cut short picks up where it stopped */
    try { const p = JSON.parse(BP.get(cfg.key + ".part")); if (p && p.n === set && p.m.length < cfg.per) { marks = p.m; i = marks.length; } } catch (e) {}
    BP.set(cfg.key + ".part", "");
    const q = /^#s(\d+)r(\d)(?:l([123]))?$/.exec(location.hash || ""); // a direct link to one round, for checking
    if (q) { set = +q[1]; i = Math.min(cfg.per - 1, +q[2] - 1); lvl = +q[3] || 1; }
    BP.wireVoice();
    if (Go && Go.resting()) { rest(); return; }
    go();
    if (Go) Go.clock(() => { if (R && !R.over) { stop(); rest(); } });
  }

  const an = w => (/^[aeiou]/i.test(w) ? "an " : "a ") + w;
  Object.assign(BP, { an, run, tone, sfx, pk, pkG, pkAt, piece, hold, NAVY });
})();
