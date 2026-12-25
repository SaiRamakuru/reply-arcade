/* Hello, Flags (Sprout, ages 4 to 6): put a flag together from its shapes and stripes, then plant it on its country. */
(function () {
  "use strict";
  const BP = window.BP, N = BP.NAVY, st = `stroke="${N}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
  const NAME = { NLD: "the Netherlands" }, name = f => NAME[f.id] || BP.geo.byId[f.id].name;
  const WORD = { white: "white", red: "red", dred: "red", blue: "blue", dblue: "blue", sky: "blue", yellow: "yellow", gold: "yellow", green: "green", dgreen: "green", orange: "orange", black: "black" };
  const ONE = ["JPN", "SWE", "CZE", "GHA", "BGD", "FIN"], BANDS = ["FRA", "NGA", "DEU", "IDN", "ITA", "PER", "CIV", "AUT", "GAB", "NLD"], MORE = ["COL", "CZE", "THA", "GHA", "CRI"], PAIR = [["CIV", "IRL"], ["IDN", "POL"], ["THA", "CRI"]];
  const LOOSE = { circle: "M50 16a34 34 0 1 0 .1 0z", star: "M50 12l10.200 27.500 29.300 1.200-23 18.200 8 28.200L50 71l-24.500 16.100 8-28.200-23-18.200 29.300-1.200z", triangle: "M22 14L82 50 22 86z", cross: "M12 40h20V14h18v26h38v20H50v26H32V60H12z", moon: "M66 16a36 36 0 1 0 14 54A30 30 0 0 1 66 16z" };
  const BOX = { IDN: [88, -16, 146, 14], JPN: [122, 28, 150, 48] };
  BP.run({
    key: "ghf", title: "Hello, Flags", per: 4, grace: 3,
    how: [["🖼️", "Look at the little flag on the card."], ["🧩", "Put the same shapes and colors on the big flag."], ["🌍", "Then plant the flag on its country."]],
    css: `.hf { cursor: grab; } .hf.dragging { opacity: .92; } .hole { cursor: pointer; }`,
    round(R) {
      const F = BP.flags, C = BP.flagCol, hard = R.level - 1, pairUp = R.i === 3;
      const list = [ONE, BANDS, MORE][R.i], one = q => list[(R.n * (R.i ? 3 : 1) + hard * 2 + q) % list.length], had = ONE[(R.n + hard * 2) % ONE.length];
      const go = pairUp ? PAIR[(R.n + (hard ? 1 : 0)) % (hard ? 3 : 2)] : [R.i === 2 && one(0) === had ? one(1) : one(0)], flags = go.map(id => F[id]);
      const f0 = flags[0], fw = pairUp ? 138 : 196, at = pairUp ? [[24, 74], [190, 74]] : [[30, 26]], cw = pairUp ? 58 : 92, card = pairUp ? [[64, 12], [230, 12]] : [[238, 30]], H = 322, turf = pairUp ? 196 : 200;
      const keyOf = p => p.s + WORD[p.c] + (p.share ? p.share[0] / p.share[1] > .4 && p.share[1] === 4 || p.share[0] === 2 ? "+" : "" : "");
      // which parts are missing: one shape in round 1, everything a child can carry in the later ones
      const holes = []; flags.forEach((f, q) => f.parts.forEach((p, k) => { if (p.s === "cloth" || (R.i === 0 && p.s === "stripe") || (R.i === 0 && k < f.parts.length - 1) || (pairUp && f.parts.length > 3 && p.c === "white")) return; holes.push({ q, k, p, id: q + "-" + k }); }));
      const dirOf = f => f.dir || "h", open = new Set(holes.map(h => h.id)); let bits = holes.map(h => ({ s: h.p.s, c: h.p.c, dir: dirOf(flags[h.q]), key: keyOf(h.p), share: h.p.share }));
      if (R.i === 0) { const own = bits[0], other = R.mix(["circle", "star", "triangle", "cross", "moon"].filter(s => s !== own.s)).slice(0, 2 + (hard ? 1 : 0)); bits = bits.concat(other.map(s => ({ s, c: own.c, key: s + WORD[own.c] }))); }
      else if (hard && bits.length < 5) { const have = bits.map(b => WORD[b.c]), c = R.pick(["orange", "green", "blue", "black", "yellow"].filter(x => !have.includes(x))); bits.push({ s: "stripe", c, dir: dirOf(f0), key: "stripe" + c, share: bits.find(b => b.share) ? bits.find(b => b.share).share : [1, 3] }); }
      bits = R.mix(bits); const n = bits.length, rows = n > 4 ? 2 : 1, per = Math.ceil(n / rows), pw = Math.min(100, 330 / per), ph = (H - turf - 8) / rows, big = Math.min(pw - 8, ph - 4, 88);
      const bit = (b, k) => {
        const x = 170 + (k % per - ((Math.floor(k / per) === rows - 1 ? n - per * (rows - 1) : per) - 1) / 2) * pw, y = turf + 8 + ph * (Math.floor(k / per) + .5); let art;
        if (b.s === "stripe") { const L = Math.min(pw - 14, 84), full = rows > 1 ? 66 : 78, t = Math.max(12, full * (b.share[0] / b.share[1]) * (b.share[1] > 4 ? 1.15 : 1)), a = b.dir === "h" ? [L, t] : [t * 1.15, Math.min(ph - 8, 84)]; art = `<rect x="${x - a[0] / 2}" y="${y - a[1] / 2}" width="${a[0]}" height="${a[1]}" rx="2" fill="${C[b.c]}" ${st}/>`; }
        else art = `<path d="${LOOSE[b.s]}" transform="translate(${x - big / 2} ${y - big / 2}) scale(${big / 100})" fill="${C[b.c]}" stroke="${N}" stroke-width="${3 / (big / 100)}" stroke-linejoin="round"/>`;
        return `<g class="hf" data-k="${k}" data-key="${b.key}" tabindex="0" role="button" aria-label="${WORD[b.c]} ${b.s}"><rect x="${x - pw / 2 + 1}" y="${y - ph / 2}" width="${pw - 2}" height="${ph}" fill="transparent"/>${art}</g>`;
      };
      const back = `<rect width="340" height="${H}" fill="#DCEBF5"/><path d="M0 ${turf - 16}q80-26 170-10t170-12v${H - turf + 40}H0z" fill="#BFD6B2"/><path d="M0 ${turf + 2}q110-14 200-4t140-6v${H - turf + 12}H0z" fill="#A9C79A"/>`;
      const svg = R.svg(340, H, back + flags.map((f, q) => {
        const k = fw / f.w, [x, y] = at[q], h = f.h * k;
        return `<path d="M${x - 7} ${y - 8}V${turf + 6}" stroke="${N}" stroke-width="9" stroke-linecap="round"/><path d="M${x - 7} ${y - 8}V${turf + 6}" stroke="#C9A98A" stroke-width="4" stroke-linecap="round"/><circle cx="${x - 7}" cy="${y - 11}" r="5.500" fill="#F6DE8D" stroke="${N}" stroke-width="2.500"/><g id="f${q}">${flag(q)}</g>` + cardAt(q);
      }).join("") + bits.map(bit).join(""));
      function flag(q) {
        const f = flags[q], k = fw / f.w, [x, y] = at[q];
        return `<rect x="${x}" y="${y}" width="${fw}" height="${f.h * k}" fill="#F3F0E8"/>` + BP.flagAt(f, x, y, fw, { skip: (p, i) => open.has(q + "-" + i) }) + `<g transform="translate(${x} ${y}) scale(${k})">${holes.filter(h => h.q === q && open.has(h.id)).map(h => `<path class="hole" data-id="${h.id}" d="${h.p.d}" fill="#fff" fill-opacity=".55" stroke="${N}" stroke-width="${2.6 / k}" stroke-dasharray="${7 / k} ${6 / k}"/>`).join("")}</g>`;
      }
      function cardAt(q, hid) { const f = flags[q], [x, y] = card[q], h = cw * f.h / f.w; return `<g id="c${q}" class="cardx"><g transform="rotate(${pairUp ? 0 : 3} ${x + cw / 2} ${y + h / 2})"><rect x="${x - 7}" y="${y - 7}" width="${cw + 14}" height="${h + 14}" rx="5" fill="#FFFDF8" stroke="#D9C49C" stroke-width="2.500"/>${hid ? `<rect x="${x}" y="${y}" width="${cw}" height="${h}" rx="3" fill="#CCBFDD"/><path d="M${x + cw / 2 - 20} ${y + h / 2}q20-22 40 0-20 22-40 0z" fill="#fff" stroke="${N}" stroke-width="3"/><circle cx="${x + cw / 2}" cy="${y + h / 2}" r="6" fill="${N}"/>` : BP.flagAt(f, x, y, cw, { line: 2 })}</g></g>`; }
      const ask = pairUp ? "Two flags! Which stripe goes where?" : R.i === 0 ? "Which shape is missing?" : "Build the flag on the card.";
      /* level 3: the card turns over. Tap it to peek. */
      if (R.level === 3 && R.i > 0 && !pairUp) R.later(() => { if (open.size) hide(true); }, 3500);
      function hide(on) { const g = svg.querySelector("#c0"); if (!g) return; g.outerHTML = cardAt(0, on); if (on) svg.querySelector("#c0").addEventListener("click", () => { hide(false); R.later(() => { if (open.size) hide(true); }, 2500); }); }
      const drop = (spot, el) => {
        const h = holes.find(x => x.id === spot.dataset.id); if (!h || !open.has(h.id)) return; const want = keyOf(h.p), b = bits[+el.dataset.k];
        if (b.key !== want) return R.oops(b.s !== h.p.s ? `Look at the card. This part is a ${h.p.s}.` : WORD[b.c] !== WORD[h.p.c] ? `Look at the card. This part is ${WORD[h.p.c]}.` : want.endsWith("+") ? "This stripe is a thick one." : "This stripe is a thin one.");
        el.remove(); open.delete(h.id); svg.querySelector("#f" + h.q).innerHTML = flag(h.q); BP.tone(392 + (holes.length - open.size) * 60, .15, { type: "triangle" });
        const done = q => !holes.some(x => x.q === q && open.has(x.id));
        if (!open.size) { if (pairUp) return R.win("The same colors in a new order make a new flag."); hide(false); svg.querySelectorAll(".hf").forEach(x => x.remove()); R.msg("The flag is ready!"); R.later(plant, 1100); } else if (pairUp && done(h.q) && !drop["d" + h.q]) { drop["d" + h.q] = 1; R.msg(`That's the flag of ${name(flags[h.q])}.`); }
      };
      const wire = (sel, spots, fn) => svg.querySelectorAll(sel).forEach(el => { BP.piece(el, { spots, can: () => !R.over, drop: fn }); el.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); el.dispatchEvent(new MouseEvent("click", { bubbles: true })); } }); });
      wire(".hf", ".hole", drop); R.msg(ask); R.button("Say it again", () => BP.say(planted ? `Plant the flag on ${name(f0)}.` : ask), "quiet"); let planted = false;
      R.sol = () => (planted ? null : holes.filter(h => open.has(h.id)).map(h => [h.id, keyOf(h.p)])[0]);
      R.helper(() => { if (planted) return finish(); const s = R.sol(); drop(svg.querySelector(`.hole[data-id="${s[0]}"]`), svg.querySelector(`.hf[data-key="${s[1]}"]`)); });

      const MH = 240; let P, pt; const small = (x, y, w) => { const h = w * f0.h / f0.w; return `<path d="M${x} ${y}v${-h - 18}" stroke="${N}" stroke-width="5" stroke-linecap="round"/><g class="wave">${BP.flagAt(f0, x + 2, y - h - 18, w)}</g><circle cx="${x}" cy="${y}" r="4" fill="${N}"/>`; };
      function plant() {
        planted = true; const G = BP.geo, me = G.shape(f0.id), b = G.bounds(me), cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2, half = Math.max((b[2] - b[0]) * Math.cos(cy * Math.PI / 180) / 340 * MH, b[3] - b[1], 7.5) * 1.05, wd = half * 340 / MH / Math.cos(cy * Math.PI / 180), bx = BOX[f0.id] || [cx - wd, cy - half, cx + wd, cy + half];
        P = G.region(bx, 0, 0, 340, MH); pt = P.xy(...(f0.id === "IDN" ? [114, -1] : f0.id === "JPN" ? [138, 36.5] : G.byId[f0.id].at));
        svg.innerHTML = `<rect width="340" height="${H}" fill="#A8CFE8"/><path d="${G.all(P, [bx[0] - 25, bx[1] - 12, bx[2] + 25, bx[3] + 12])}" fill="#EFE7D6" stroke="${N}" stroke-width="1.200" stroke-linejoin="round"/><g class="land"><path d="${P.path(me)}" fill="#F6DE8D" stroke="${N}" stroke-width="3" stroke-linejoin="round"/><circle cx="${pt[0]}" cy="${pt[1]}" r="34" fill="transparent"/></g><path d="M0 ${MH}h340v${H - MH}H0z" fill="#A9C79A"/><path d="M0 ${MH}h340" stroke="${N}" stroke-width="3"/><g class="hf pf" tabindex="0" role="button" aria-label="flag"><rect x="110" y="${MH + 2}" width="120" height="${H - MH - 2}" fill="transparent"/>${small(140, H - 8, 62)}</g>`;
        wire(".pf", ".land", finish); R.msg(`Plant the flag on ${name(f0)}.`);
      }
      function finish() {
        svg.querySelector(".pf").remove(); svg.insertAdjacentHTML("beforeend", small(pt[0], pt[1] + 6, 62)); const w = svg.querySelector(".wave"); let t = 0;
        R.loop(dt => { t += dt; w.setAttribute("transform", `translate(0 ${pt[1].toFixed(1)}) skewY(${(5 * Math.sin(t * 4) * Math.max(0, 1 - t / 3)).toFixed(2)}) translate(0 ${(-pt[1]).toFixed(1)})`); return t < 3; });
        R.win(`This is the flag of ${name(f0)}.`);
      }
    }
  });
})();
