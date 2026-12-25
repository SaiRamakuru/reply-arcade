/* Coin Counter (Gherkin, ages 7 to 9): pay for things at the stall with US coins, then give change. The coins are our own plain drawings. */
(function () {
  "use strict";
  const BP = window.BP, N = BP.NAVY, W = `stroke="${N}" stroke-linejoin="round" stroke-linecap="round"`;
  // value: name, radius (true sizes to scale: 19.05, 21.21, 17.91 and 24.26 mm across), fill, inner ring
  const C = { 1: ["penny", 20, "#D9A27E", "#C4875F"], 5: ["nickel", 22.3, "#D5DCE2", "#A9B7C3"], 10: ["dime", 18.8, "#D5DCE2", "#A9B7C3"], 25: ["quarter", 25.5, "#D5DCE2", "#A9B7C3"] }, V = [25, 10, 5, 1];
  const coin = (v, x, y) => `<circle cx="${x}" cy="${y}" r="${C[v][1]}" fill="${C[v][2]}" stroke-width="3.2" ${W}/><circle cx="${x}" cy="${y}" r="${C[v][1] - 4.5}" fill="none" stroke="${C[v][3]}" stroke-width="2"/><text x="${x}" y="${y + 6.5}" text-anchor="middle" font-size="${v === 25 ? 21 : 18}" font-weight="800" fill="${N}">${v}</text>`;
  const GOODS = ["kite", "ball", "apple", "vase", "hat", "sock", "umbrella", "magnet", "pear", "key", "jar", "boat"], few = n => { const o = []; V.forEach(v => { while (n >= v) { o.push(v); n -= v; } }); return o; };
  BP.run({
    key: "mcc", title: "Coin Counter", per: 4, grace: 2,
    how: [["🏷️", "Look at the price tag."], ["🪙", "Tap coins to put them on the tray. Tap a coin to take it back."], ["🔔", "When the amount is right, ring the bell."]],
    css: `.cn { cursor: pointer; }`,
    round(R) {
      const L = R.level, good = BP.shuffle(GOODS, R.setRnd)[R.i], change = R.i === 3, fewest = R.i === 2 || (change && L > 2), none = R.i === 1 ? (L > 1 ? 10 : 25) : 0, show = L === 1 || change;
      const paid = change ? (L > 1 ? 100 : 50) : 0, price = change ? (L > 1 ? R.int(41, 88) : R.int(21, 43)) : [R.int(11, 34), L > 1 ? R.int(37, 69) : R.int(26, 48), R.int(L > 1 ? 58 : 36, L > 1 ? 97 : 68)][R.i];
      const need = change ? paid - price : price; let tray = [], busy = false; const sum = () => tray.reduce((a, b) => a + b, 0), box = V.filter(v => v !== none);
      const svg = R.svg(340, 304, `<rect width="340" height="304" fill="#E3EEDD"/><path d="M0 46h340v150H0z" fill="#EFF5EA"/><path d="M18 40v160M322 40v160" stroke="#B9966A" stroke-width="9"/><path d="M0 0h340v26q-14 18-28 0-15 18-29 0-14 18-28 0-14 18-28 0-15 18-29 0-14 18-28 0-14 18-28 0-15 18-29 0-14 18-28 0-14 18-28 0-15 18-29 0-14 18-28 0z" fill="#F2B8A0" stroke-width="3.5" ${W}/>${[0, 1, 2, 3, 4, 5].map(k => `<path d="M${28.300 + k * 56.700} 0v26q14 18 28.300 0V0z" fill="#FFFDF8" stroke-width="3.5" ${W}/>`).join("")}
        <path d="M0 196h340v108H0z" fill="#C9A98A"/><path d="M0 196h340" stroke="${N}" stroke-width="4"/><path d="M8 212h324v84q0 6-6 6H14q-6 0-6-6z" fill="#B38F6C" stroke-width="3.5" ${W}/>${[1, 2, 3].slice(0, box.length - 1).map(k => `<path d="M${8 + k * 324 / box.length} 212v90" stroke="${N}" stroke-width="3"/>`).join("")}
        <g id="good"><circle cx="54" cy="94" r="34" fill="#FFFDF8"/>${BP.picAt(good, 54, 94, 58)}<path d="M54 126v10" stroke="${N}" stroke-width="2.5"/><path d="M20 148l12-12h52q4 0 4 4v18q0 4-4 4H32z" fill="#F6DE8D" stroke-width="3" ${W}/><circle cx="32" cy="148" r="3" fill="#fff" stroke-width="2" ${W}/><text x="61" y="156" text-anchor="middle" font-size="19" font-weight="800" fill="${N}">${price}¢</text></g>
        <rect x="98" y="50" width="234" height="142" rx="16" fill="#FFFDF8" stroke-width="4" ${W}/><rect x="104" y="56" width="222" height="130" rx="11" fill="#F3E3C2"/><g id="tray"></g>${change ? `<g><rect x="12" y="166" width="82" height="25" rx="8" fill="#fff" stroke-width="2.5" ${W}/><text x="53" y="184" text-anchor="middle" font-size="14.500" font-weight="800" fill="${N}">Paid ${paid === 100 ? "$1" : "50¢"}</text></g>` : ""}
        ${box.map((v, k) => { const x = 8 + (k + .5) * 324 / box.length; return `<g class="cn" data-v="${v}" tabindex="0" role="button" aria-label="${C[v][0]}, ${v} cents"><rect x="${x - 38}" y="214" width="76" height="86" fill="transparent"/>${coin(v, x + 3, 255)}${coin(v, x, 250)}<text x="${x}" y="294" text-anchor="middle" font-size="13.500" font-weight="700" fill="#FFFDF8">${C[v][0]}</text></g>`; }).join("")}`);
      const key = (el, f) => { el.addEventListener("click", () => { if (!R.over) f(); }); el.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); if (!R.over) f(); } }); };
      const lay = l => { let x = 108, y = 57, big = 0; return l.map(v => { const r = C[v][1] * .9 + 1.4; if (!big) big = r; if (x + r * 2 > 324) { x = 108; y += big * 2; big = r; } x += r * 2 + 1.5; return [x - r - 1.5, y + r, y + r * 2 > 190]; }); }; // coins side by side, biggest first
      const paint = () => {
        const at = lay(tray); svg.querySelector("#tray").innerHTML = tray.map((v, k) => `<g class="cn on" data-k="${k}" tabindex="0" role="button" aria-label="${C[v][0]} on the tray"><g transform="translate(${at[k][0]} ${at[k][1]}) scale(.9)">${coin(v, 0, 0)}</g></g>`).join("") + (show ? `<rect x="${change ? 126 : 172}" y="182" width="${change ? 178 : 86}" height="27" rx="9" fill="#A8CFE8" stroke-width="3" ${W}/><text x="215" y="201.500" text-anchor="middle" font-size="18" font-weight="800" fill="${N}">${change ? `${price}¢ up to ${price + sum()}¢` : sum() + "¢"}</text>` : "");
        svg.querySelectorAll(".on").forEach(el => key(el, () => { tray.splice(+el.dataset.k, 1); BP.sfx.tap(); paint(); }));
      };
      svg.querySelectorAll(".cn[data-v]").forEach(el => key(el, () => {
        const v = +el.dataset.v; if (lay([...tray, v].sort((a, b) => b - a)).some(q => q[2])) return R.msg("The tray is full. Trade small coins for a bigger one.");
        tray.push(v); tray.sort((a, b) => b - a); BP.tone(880 - C[v][1] * 14, .16, { type: "triangle" }); paint(); const s = price * change + sum(); BP.say(show && s < 100 ? String(s) : `${BP.an(C[v][0])[0].toUpperCase()}${BP.an(C[v][0]).slice(1)}.`);
      }));
      const say = change ? `It costs ${price}. You got ${paid === 100 ? "1 dollar" : "50 cents"}. Give the change.` : R.i === 1 ? `No ${none === 25 ? "quarters" : "dimes"} today. Pay ${price} cents.` : fewest ? `Pay ${price} cents with the fewest coins.` : `Pay ${price} cents.`;
      R.msg(say);
      const min = few(need).length;
      R.button("Ring the bell", () => {
        const s = sum(); if (s < need) return R.oops(change ? "Not enough yet. Count up from the price to what was paid." : show ? "Not enough yet. Add more." : `That's ${s} cents. Add more.`);
        if (s > need) return R.oops(change ? "That's too much change. Count up from the price again." : show ? "That's too much. Take some off." : `That's ${s} cents. Take some off.`);
        if (fewest && tray.length > min) return R.oops(`Right amount. Now try it with ${min} coins.`);
        R.win([price > 24 ? "Start with the big coins. Then count on." : "Start with the dimes. Then count on.", none === 25 ? "A dime is the smallest coin, but it's worth 10 cents." : "Two nickels are worth the same as one dime.", "Big coins first uses the fewest coins.", "Count up from the price to find the change."][R.i]);
      }, "butter");
      R.helper(() => { tray = none ? (() => { const o = []; let n = need; box.forEach(v => { while (n >= v) { o.push(v); n -= v; } }); return o; })() : few(need); paint(); R.msg("Like this. Now ring the bell."); });
      R.sol = () => { const o = []; let n = need; box.forEach(v => { while (n >= v) { o.push(v); n -= v; } }); return o; };
      paint();
    }
  });
})();
