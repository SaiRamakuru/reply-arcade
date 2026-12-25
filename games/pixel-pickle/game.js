/* Pixel Pickle (Dill, ages 10 to 12): turn rows of 1s and 0s into a picture and back, then pack them as runs, then give each square two bits of color. */
(function () {
  "use strict";
  const BP = window.BP, N = BP.NAVY, J = `stroke="${N}" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round"`, COL = ["#FFFFFF", "#8DB87A", "#F6DE8D", "#D9776C"], CN = ["white", "green", "yellow", "red"], PX = 19;
  // one digit per square: 0 white, 1 green, 2 yellow, 3 red
  const TWO = { heart: "01100110 11111111 11111111 11111111 01111110 00111100 00011000 00000000", fish: "00000000 00111001 01111011 11011111 11111111 01111011 00111001 00000000", boat: "00010000 00011000 00011100 00011110 00010000 11111111 01111110 00111100", tree: "00011000 00111100 01111110 00111100 01111110 11111111 00011000 00011000", cup: "00000000 11111100 11111111 11111101 11111101 11111111 11111100 01111000", mushroom: "00111100 01111110 11011011 11111111 00011000 00011000 00111100 00000000", key: "00000000 01100000 10010000 10011111 10010101 01100000 00000000 00000000", house: "00011000 00111100 01111110 11111111 01111110 01100110 01100110 01100110", duck: "00011000 00111000 00101110 00111000 10011100 11111110 11111110 01111100", rabbit: "01100110 01100110 01100110 01111110 11011011 11111111 11100111 01111110" };
  const FOUR = { flower: "00033000 03322330 03322330 00033000 00011000 01011010 00111100 00011000", pickle: "00111100 01111110 01011010 03111130 01133110 01111110 01111110 00111100", snail: "00000000 00022200 00233320 10232320 10233320 11022200 11111111 00000000", apple: "00001000 00010110 03333330 33333333 33233333 33233333 03333330 00330330", boat: "00010000 00013000 00013300 00013330 00010000 22222222 02222220 00000000", sun: "20022002 02000020 00222200 20233202 20233202 00222200 02000020 20022002", cake: "00022000 00011000 02222220 02323230 02222220 33333333 22222222 11111111" };
  const an = n => `It's ${BP.an(n)}.`;
  BP.run({
    key: "cpx", title: "Pixel Pickle", per: 4, grace: 3,
    how: [["🖥️", "A picture on a screen is a grid of little squares called pixels."], ["👆", "Work on the yellow row. Tap a square to change it."], ["🖨️", "Press Print row. Fix any square that has a red ring."]],
    css: `.msg { min-height: 2.6em !important; } .cx { cursor: pointer; }`,
    round(R) {
      const set = R.i === 3 ? FOUR : TWO, names = BP.shuffle(Object.keys(set), BP.rng(R.i === 3 ? 5 : 9)), name = names[(R.i === 3 ? R.n - 1 : (R.n - 1) * 3 + R.i) % names.length], pic = set[name].split(" ").map(r => [...r].map(Number));
      const fun = pic.map((r, y) => [y, new Set(r).size > 1 ? r.filter((c, x) => x && c !== r[x - 1]).length + R.rnd() : -1]).sort((a, b) => b[1] - a[1]).map(q => q[0]), todo = fun.slice(0, [3, 3, 4, 3][R.i] + R.level - 1).sort((a, b) => a - b), enc = R.i === 1, runs = R.i === 2, four = R.i === 3;
      let at = 0, row = Array(8).fill(0), wrong = [], done = pic.map((r, y) => !todo.includes(y)), fresh = -1;
      const svg = R.svg(340, 262, "");
      const pack = r => { const o = []; r.forEach(c => { const l = o[o.length - 1]; if (l && l[0] === c) l[1]++; else o.push([c, 1]); }); return o; };
      function draw() {
        const y0 = todo[at], sx = 17, sy = 16, tx = 194, S = PX;
        let s = `<rect width="340" height="262" fill="#E3EAF0"/><path d="M0 180h340v82H0z" fill="#DCC6A2"/><path d="M0 180h340" stroke="#C4AB82" stroke-width="3"/><path d="M76 176h34v9H76z" fill="#9FB3C2" ${J}/><rect x="5" y="4" width="${8 * S + 24}" height="${8 * S + 24}" rx="13" fill="#9FB3C2" ${J}/><rect x="${sx - 2}" y="${sy - 2}" width="${8 * S + 4}" height="${8 * S + 4}" fill="${N}"/>`;
        pic.forEach((r, y) => r.forEach((c, x) => { const now = y === y0 && at < todo.length, v = enc || done[y] ? c : now ? row[x] : -1; s += `<rect x="${sx + x * S + .6}" y="${sy + y * S + .6}" width="${S - 1.2}" height="${S - 1.2}" fill="${v < 0 ? "#6E879C" : COL[v]}"/>`; }));
        if (at < todo.length) s += `<rect x="${sx - 1}" y="${sy + y0 * S - 1}" width="${8 * S + 2}" height="${S + 2}" fill="none" stroke="#F0C94F" stroke-width="4"/>`;
        // the paper tape with the code for every row
        s += `<path d="M${tx - 9} 6h147v170h-147z" fill="#FFFDF8" ${J}/>`;
        if (four) s += `<text x="${tx + 64}" y="29" text-anchor="middle" font-size="14.500" font-weight="800" fill="${N}">Two bits, one color</text>` + COL.map((c, k) => `<text x="${tx + 24}" y="${59 + k * 32}" text-anchor="middle" font-size="19" font-weight="800" fill="${N}">${k >> 1}${k & 1}</text><rect x="${tx + 44}" y="${42 + k * 32}" width="24" height="23" rx="5" fill="${c}" stroke="${N}" stroke-width="2.600"/><text x="${tx + 76}" y="${59 + k * 32}" font-size="15" font-weight="700" fill="${N}">${CN[k]}</text>`).join("");
        else pic.forEach((r, y) => {
          const ty = sy + y * S + S / 2 + 5, now = y === y0 && at < todo.length; if (now) s += `<rect x="${tx - 6}" y="${sy + y * S}" width="141" height="${S}" rx="4" fill="#F6DE8D"/>`;
          if (runs) { const l = pack(r), w = Math.min(33, 136 / l.length); l.forEach(([c, n], k) => { s += `<text x="${tx + 5 + k * w}" y="${ty}" text-anchor="middle" font-size="14" font-weight="800" fill="${N}">${n}</text><rect x="${tx + 10.5 + k * w}" y="${ty - 10}" width="10" height="10" rx="2" fill="${COL[c]}" stroke="${N}" stroke-width="1.600"/>`; }); }
          else r.forEach((c, x) => { const v = enc && !done[y] ? (now ? row[x] : "·") : c; s += `<text x="${tx + 5 + x * 17}" y="${ty}" text-anchor="middle" font-size="14.500" font-weight="800" fill="${N}">${v}</text>`; });
        });
        // the row being worked on, big enough to tap
        if (at < todo.length) {
          if (runs) { const l = pack(pic[y0]); let x = 0; l.forEach(([c, n]) => { const a = 7 + x * 41, w = n * 41 - 3; s += `<path d="M${a + 3} 209v-5h${w - 4}v5" fill="none" stroke="${N}" stroke-width="2.600"/><rect x="${a + w / 2 - 19}" y="184" width="38" height="20" rx="6" fill="#FFFDF8" stroke="${N}" stroke-width="2.200"/><text x="${a + w / 2 - 7}" y="199.500" text-anchor="middle" font-size="15" font-weight="800" fill="${N}">${n}</text><rect x="${a + w / 2 + 2}" y="188" width="12" height="12" rx="2.500" fill="${COL[c]}" stroke="${N}" stroke-width="1.800"/>`; x += n; }); }
          else if (!enc) pic[y0].forEach((c, x) => { s += `<text x="${26 + x * 41}" y="204" text-anchor="middle" font-size="20" font-weight="800" fill="${N}">${four ? `${c >> 1}${c & 1}` : c}</text>`; });
          else pic[y0].forEach((c, x) => { s += `<rect x="${15 + x * 41}" y="185" width="23" height="21" rx="4" fill="${COL[c]}" stroke="${N}" stroke-width="2.600"/>`; });
          row.forEach((v, x) => { s += `<g class="cx" data-x="${x}" role="button" tabindex="0" aria-label="Square ${x + 1}, ${enc ? v : CN[v]}"><rect x="${6 + x * 41}" y="211" width="41" height="46" fill="transparent"/><rect x="${8 + x * 41}" y="212" width="36" height="43" rx="8" fill="${enc ? "#FFFDF8" : COL[v]}" stroke="${N}" stroke-width="3.200"/>${enc ? `<text x="${26 + x * 41}" y="242" text-anchor="middle" font-size="25" font-weight="800" fill="${N}">${v}</text>` : ""}${wrong.includes(x) ? `<rect x="${8 + x * 41}" y="212" width="36" height="43" rx="8" fill="none" stroke="#D9776C" stroke-width="5.500"/><circle cx="${26 + x * 41}" cy="${enc ? 218 : 233}" r="${enc ? 0 : 4}" fill="#D9776C"/>` : ""}</g>`; });
        } else s += BP.pkAt(170, 257, 66) + `<path d="M196 214q34-4 34 14t-34 16l-8 6 1-9" fill="none"/>`;
        svg.innerHTML = s;
        svg.querySelectorAll(".cx").forEach(g => { const f = () => { if (R.over || at >= todo.length) return; const x = +g.dataset.x; row[x] = (row[x] + 1) % (four ? 4 : 2); wrong = wrong.filter(q => q !== x); BP.tone(330 + row[x] * 110, .07, { type: "triangle", vol: .07 }); draw(); }; g.addEventListener("click", f); g.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); f(); const again = svg.querySelector(`.cx[data-x="${g.dataset.x}"]`); if (again) again.focus(); } }); });
      }
      function print() {
        if (at >= todo.length) return; const goal = pic[todo[at]]; wrong = goal.map((c, x) => (c === row[x] ? -1 : x)).filter(x => x >= 0);
        if (wrong.length) { draw(); return R.oops(enc ? "Green is 1 and white is 0. Check the ringed ones." : runs ? "Count each run from the left. Check the ringed squares." : four ? "Match both bits to the color list. Check the ringed squares." : "1 means green and 0 means white. Check the ringed squares."); }
        done[todo[at]] = true; at++; row = Array(8).fill(0); [0, 1, 2].forEach(k => BP.tone(440 + at * 40 + k * 60, .06, { type: "triangle", vol: .07, at: k * .07 })); draw();
        if (at < todo.length) return R.msg(at === todo.length - 1 ? "That row is in. One more to go." : "That row is in. Now the next one.");
        R.win(`${an(name)} ${["Each square is a pixel, and one bit turns it on or off.", "8 bits make 1 byte, so every row here is one byte.", "Long runs of one color pack into just a few numbers.", "One bit gives 2 colors. Two bits give 4."][R.i]}`);
      }
      R.button(enc ? "Save row" : "Print row", print, "butter"); draw();
      R.msg(["1 is green, 0 is white. Paint this row.", "Now go backward. Turn the yellow row into 1s and 0s.", "Shorter code! Each number says how many squares in a row.", "Two bits pick a color. Tap a square to change its color."][R.i]);
      R.helper(() => { if (at >= todo.length) return; row = pic[todo[at]].slice(); wrong = []; draw(); R.msg(enc ? "That's this row in 1s and 0s. Press Save row." : "That's this row. Press Print row."); });
      R.sol = () => pic[todo[at]]; R.left = () => at < todo.length;
    }
  });
})();
