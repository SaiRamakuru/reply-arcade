/* Pickle Bus (Sprout, ages 4 to 6): one long ride. Riders hop on and off a ten-seat bus, and it drives on to the next stop by itself
   with the same pickles still on board. Adding, taking away and making ten. */
(function () {
  "use strict";
  const BP = window.BP, N = BP.NAVY, s = `stroke="${N}" stroke-width="4" stroke-linejoin="round"`, t = `stroke="${N}" stroke-width="3" stroke-linejoin="round"`;
  const COL = ["#A9C79A", "#B9D0A0", "#9FC0A2", "#C3D3A2"], TILE = 340;
  const seat = k => [70 + (k % 5) * 44, k < 5 ? 82 : 146], spot = k => 104 + k * 44;
  const tile = `<path d="M0 150q50-46 110-12t120-10 110 22v80H0z" fill="#C4DDB9"/><path d="M36 150v-20" ${t}/><circle cx="36" cy="118" r="17" fill="#A9C79A" ${t}/><path d="M300 154v-16" ${t}/><path d="M300 104l17 36h-34z" fill="#8DB87A" ${t}/>`;
  const road = `<path d="M10 240h46M95 240h46M180 240h46M265 240h46" stroke="#fff" stroke-width="5"/>`;
  const wheel = x => `<g transform="translate(${x} 206)"><circle r="22" fill="#6E879C" ${s}/><g class="wh"><circle r="13" fill="#FBF7EE" ${t}/><path d="M0-12V12M-12 0H12M-8.500-8.500L8.500 8.500M8.500-8.500L-8.500 8.500" stroke="${N}" stroke-width="2.600"/><circle r="4" fill="#F2B8A0" stroke="${N}" stroke-width="2.400"/></g></g>`;
  BP.run({
    key: "pbus", title: "Pickle Bus", pup: "ride", per: 4, grace: 1,
    how: [["🚏", "Tap the pickles to help them on or off the bus."], ["🔢", "Then tell the driver how many are on board."], ["🚌", "The bus drives to the next stop by itself. It has 10 seats: 5 on top, 5 below."]],
    css: `.rider { cursor: pointer; } .rider.hop > g { transform-box: fill-box; transform-origin: 50% 100%; animation: bushop .42s ease-out; } @keyframes bushop { 0% { transform: translateY(-16px) scale(.8, 1.15); } 60% { transform: translateY(0) scale(1.12, .9); } }`,
    round(R) {
      /* who is on board: the same pickles as when the bus left the last stop */
      const was = R.trip.on || Array.from({ length: R.int(1, R.level > 1 ? 5 : 3) }, () => R.int(0, 3)), before = was.length;
      const up = n => R.int(1, Math.min(n, R.level > 1 ? 5 : 4));
      let steps = [];
      if (R.i !== 3 || before === 10 || R.rnd() < .4) { // the last stop of four is mostly empty seats: what makes ten?
        const on = before === 0 ? 1 : before >= 9 ? 0 : before <= 2 ? 1 : before >= 7 ? R.rnd() < .25 : R.rnd() < .55;
        steps = [on ? up(10 - before) : -up(before)];
        const mid = before + steps[0];
        if (R.level > 1 && R.rnd() < (R.level > 2 ? .85 : .5)) steps.push(steps[0] > 0 ? -up(mid) : up(10 - mid));
        if (steps[1] === -steps[0]) steps.pop();
      }
      R.id = before + "|" + steps.join(","); let step = 0, asked = false, aboard = was.slice(), left = [], waiting = [], fresh = null;
      const crowd = () => { waiting = steps[step] > 0 ? Array.from({ length: steps[step] }, (_, k) => (k * 3 + before + step + 1) % 4) : []; left = []; };
      const g = (x, y, k, h, hop) => `<g class="rider${hop ? " hop" : ""}" data-c="${k}" tabindex="0" role="button" aria-label="Pickle"><rect x="${x - 19}" y="${y - h - 6}" width="38" height="${h + 12}" fill="transparent"/><g>${BP.pkAt(x, y, h, { c: COL[k] })}</g></g>`;
      const seats = Array.from({ length: 10 }, (_, k) => { const [x, y] = seat(k); return `<rect x="${x - 19}" y="${y - 44}" width="38" height="50" rx="8" fill="#fff" stroke="${N}" stroke-width="3"/>`; }).join("");
      const svg = R.svg(340, 290, `<rect width="340" height="290" fill="#DCEBF5"/><g id="far">${tile}<g transform="translate(${TILE} 0)">${tile}</g></g><path d="M0 222h340v68H0z" fill="#C3CDD5"/><g id="near">${road}<g transform="translate(${TILE} 0)">${road}</g></g>` +
        `<g id="bus"><rect x="34" y="28" width="282" height="176" rx="24" fill="#F6DE8D" ${s}/><path d="M34 158h282" ${s}/><rect x="278" y="58" width="38" height="50" rx="6" fill="#fff" ${s}/><clipPath id="win"><rect x="280" y="60" width="34" height="46" rx="4"/></clipPath><g clip-path="url(#win)"><g id="pal" class="peek${R.trip.pup ? " up" : ""}">${R.trip.pup || !R.calm ? BP.pupAt(290, 118, 40, "ride") : ""}</g></g><path d="M316 170h8v14h-8" fill="#F2B8A0" ${t}/><path d="M34 182h-9" ${s}/>${seats}<g id="on"></g>${wheel(92)}${wheel(256)}</g>` +
        `<g id="post"><path d="M34 284V226" stroke="${N}" stroke-width="6" stroke-linecap="round"/><rect x="10" y="190" width="48" height="40" rx="10" fill="#6FA3CF" ${t}/><path d="M22 200h24v15H22zM22 207h24" fill="none" stroke="#fff" stroke-width="3"/><circle cx="28" cy="219" r="3" fill="#fff"/><circle cx="41" cy="219" r="3" fill="#fff"/></g>` + `<g id="stop"></g>`);
      const q = x => svg.querySelector(x), on = q("#on"), stop = q("#stop"), wh = svg.querySelectorAll(".wh"); let gone = R.trip.at || 0;
      const at = d => { const m = ((gone + d) % TILE + TILE) % TILE; q("#near").setAttribute("transform", `translate(${-m.toFixed(1)} 0)`); const f = (((gone + d) * .4) % TILE + TILE) % TILE; q("#far").setAttribute("transform", `translate(${-f.toFixed(1)} 0)`); wh.forEach(w => w.setAttribute("transform", `rotate(${((gone + d) * 2.6 % 360).toFixed(1)})`)); };
      const people = x => { stop.setAttribute("transform", `translate(${x.toFixed(1)} 0)`); q("#post").setAttribute("transform", `translate(${x.toFixed(1)} 0)`); };
      /* the bus stays where a child can see it, and the road rolls by under it */
      const roll = (far, ms, ease, from, end) => { let T = 0, putt = 0; R.loop(dt => { T += dt * 1000; const p = Math.min(1, T / ms), d = ease(p) * far; at(d); people(from - d); q("#bus").setAttribute("transform", `translate(0 ${p < 1 ? (Math.sin(T / 60) * 1.4).toFixed(1) : 0})`); if ((putt += dt) > .16 && p < .92) { putt = 0; BP.tone(84 + 22 * Math.sin(p * 3), .09, { type: "triangle", vol: .05 }); } if (p === 1) { gone += far; if (end) end(); return false; } }); };
      const paint = () => {
        on.innerHTML = aboard.map((c, k) => g(seat(k)[0], seat(k)[1] + 3, c, 40, fresh === "on" && k === aboard.length - 1)).join("");
        stop.innerHTML = waiting.map((c, k) => g(spot(k), 284, c, 50)).join("") + left.map((c, k) => g(spot(k), 284, c, 50, fresh === "off" && k === left.length - 1)).join("");
        fresh = null;
        svg.querySelectorAll(".rider").forEach(el => { el.addEventListener("click", tap); el.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tap.call(el); } }); });
      };
      function tap() {
        if (R.over || asked) return;
        const ch = steps[step], k = [...this.parentNode.children].indexOf(this);
        if (ch > 0 && this.parentNode === stop) { aboard.push(waiting.splice(k, 1)[0]); fresh = "on"; }
        else if (ch < 0 && this.parentNode === on) { left.push(aboard.splice(k, 1)[0]); fresh = "off"; }
        else return;
        BP.tone(360 + aboard.length * 35, 0.12, { type: "triangle" }); BP.say(String(aboard.length)); paint();
        if (ch > 0 ? !waiting.length : left.length === -ch) { if (++step < steps.length) { asked = true; R.later(() => { asked = false; crowd(); paint(); call(); }, 900); } else ask(); }
      }
      const word = n => n > 0 ? `${n} got on.` : `${-n} got off.`;
      function call() { const ch = steps[step], one = Math.abs(ch) === 1; R.ch = ch; R.msg(`${step ? "Now tap" : "Bus stop! Tap"} ${Math.abs(ch)} ${one ? "pickle" : "pickles"} to hop ${ch > 0 ? "on" : "off"}.`); }
      function ask() {
        asked = true; const n = aboard.length, want = steps.length ? n : 10 - n;
        const opts = R.mix([want, want + 1, want - 1 >= 0 ? want - 1 : want + 2]);
        R.msg(steps.length ? `${before} ${before === 1 ? "was" : "were"} on. ${steps.map(word).join(" ")} How many now?` : `${n} ${n === 1 ? "pickle" : "pickles"} on board. How many seats are empty?`);
        R.choices(opts.map(v => ({ v, html: String(v) })), v => {
          if (v !== want) return R.oops(steps.length ? "Count the pickles in the windows." : "Count the seats with nobody in them.");
          R.trip.on = aboard.slice(); let b = before;
          R.win(steps.length ? steps.map(c => { const a = b; b += c; return `${a} ${c > 0 ? "+" : "−"} ${Math.abs(c)} = ${b}.`; }).join(" ") : `${n} and ${want} make 10.`);
        });
        R.helper(() => R.msg(`It's ${want}. Tap ${want}!`));
        R.sol = want;
      }
      /* off to the next stop: this one slides away behind, the next one comes in from the front */
      R.leave = () => { R.trip.pup = R.pup; q("#pal").classList.toggle("up", R.pup); roll(420, 1300, p => p * p, 0, () => { R.trip.at = gone; }); R.trip.come = true; return 1300; };
      crowd(); paint(); at(0);
      if (R.trip.come && !R.calm) { roll(420, 1300, p => 1 - (1 - p) * (1 - p), 420, () => { R.trip.at = gone; R.trip.come = false; R.trip.pup = false; q("#pal").classList.remove("up"); }); people(420); }
      if (!steps.length) ask(); else { R.sol = null; call(); }
    }
  });
})();
