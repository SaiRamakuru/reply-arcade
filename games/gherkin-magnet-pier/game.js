/* Gherkin Magnet Pier (Gherkin, ages 7 to 9): lower the magnet. Iron and steel stick, most other metals don't, and poles push or pull. */
(function () {
  "use strict";
  const BP = window.BP, N = BP.NAVY;
  const YES = [["📎", "steel clip"], ["🔩", "steel bolt"], ["🔨", "steel hammer"], ["🥫", "steel can"], ["🧷", "safety pin"], ["⛓️", "iron chain"], ["🔧", "steel wrench"], ["🪛", "steel screwdriver"], ["🪚", "steel saw"], ["🪝", "steel hook"], ["⚓", "iron anchor"], ["🍳", "iron pan"]];
  const NO1 = [["✏️", "pencil", "wood"], ["🦆", "rubber duck", "rubber"], ["🍃", "leaf", "a leaf"], ["🪶", "feather", "a feather"], ["⚽", "ball", "plastic"], ["🥒", "pickle", "a pickle"], ["🧦", "sock", "wool"], ["🧱", "brick", "a brick"], ["🧸", "teddy", "a teddy"], ["🍎", "apple", "an apple"], ["🧼", "soap", "soap"], ["🕯️", "candle", "wax"], ["🧽", "sponge", "a sponge"], ["📄", "paper", "paper"], ["🥛", "glass of milk", "glass"]];
  const NO2 = [["💍", "gold ring", "gold"], ["🪙", "copper coin", "copper"], ["🔔", "brass bell", "brass"], ["🥇", "gold medal", "gold"], ["🥈", "silver medal", "silver"], ["🗝️", "brass key", "brass"], ["🎺", "brass trumpet", "brass"], ["🥄", "silver spoon", "silver"]];
  BP.run({
    key: "gmp", title: "Gherkin Magnet Pier", per: 3, grace: 1,
    how: [["🎣", "Tap something in the water to lower the magnet onto it."], ["🧲", "Iron and steel stick. Bring up only those."], ["🔁", "Magnets have two ends, N and S. Opposite ends pull together."]],
    css: `.pier { position: relative; height: 404px; background: linear-gradient(#E9F3F8 0 26%, #A8CFE8 26% 100%); overflow: hidden; }
      .deck { position: absolute; left: 0; right: 0; top: 0; height: 26%; border-bottom: 12px solid #C9A98A; } .deck .who { position: absolute; left: 10px; bottom: 0; width: 50px; } .deck .who svg { display: block; } .rod { position: absolute; left: 0; top: 0; z-index: 4; width: 60px; margin-left: -30px; transition: left .35s ease, height .55s ease; height: 20%; border: 0; pointer-events: none; } .rod::before { content: ""; position: absolute; left: 28px; top: 0; bottom: 30px; width: 4px; background: var(--navy); }
      .mag { position: absolute; bottom: 0; left: 6px; width: 48px; height: 36px; border: 4px solid var(--navy); border-radius: 10px; background: linear-gradient(90deg, #D9776C 50%, #A8CFE8 50%); font-weight: 800; text-align: center; line-height: 28px; } .mag.N { background: #D9776C; } .mag.S { background: #6FA3CF; }
      .it { position: absolute; width: 78px; margin-left: -39px; border: 0; background: transparent; font: inherit; font-size: 13px; font-weight: 800; color: var(--navy); padding: 0; z-index: 2; transition: top .55s ease, opacity .3s; line-height: 1.15; } .it span { display: block; font-size: 40px; line-height: 1.15; } .it .m { width: 62px; height: 42px; margin: 0 auto 2px; border: 4px solid var(--navy); border-radius: 10px; font-size: 22px; line-height: 34px; } .it .N { background: #D9776C; } .it .S { background: #6FA3CF; }
      .tally { position: absolute; right: 12px; top: 8px; font-size: 20px; font-weight: 800; z-index: 5; }`,
    round(R) {
      const poles = R.i === 2; let items, goal, my = R.pick(["N", "S"]), got = 0, busy = false;
      if (poles) { goal = 4 + R.level; items = R.mix(Array.from({ length: goal }, (_, k) => k < 2 ? "N" : k < 4 ? "S" : R.pick(["N", "S"]))).map(p => ({ p, yes: true, n: "magnet" })); }
      else { const y = R.mix(YES).slice(0, 4), hard = R.i === 1 || R.level > 1, n = !hard ? R.mix(NO1).slice(0, 4) : [...R.mix(NO2).slice(0, R.level === 3 ? 4 : 3), ...(R.level === 3 ? [] : [R.pick(NO1)])]; goal = 4; items = R.mix([...y.map(v => ({ e: v[0], n: v[1], yes: true })), ...n.map(v => ({ e: v[0], n: v[1], of: v[2] }))]); }
      R.id = items.map(o => o.p || o.n).join() + (poles ? my : ""); const cols = 3;
      R.stage.innerHTML = `<div class="pier"><div class="deck"><div class="who">${BP.pk({})}</div></div><div class="tally" aria-live="off">0 of ${goal}</div><div class="rod" style="left:50%"><div class="mag ${poles ? my : ""}">${poles ? my : ""}</div></div>${items.map((o, k) => { const row = Math.floor(k / cols), c = k % cols, x = 18 + c * 32 + (row === 2 ? 16 : 0), y = 32 + row * 21 + (c % 2) * 3; return `<button type="button" class="it" data-k="${k}" style="left:${x}%;top:${y}%" aria-label="${poles ? "magnet, " + o.p + " end up" : o.n}">${poles ? `<div class="m ${o.p}">${o.p}</div>` : `<span aria-hidden="true">${o.e}</span>${o.n}`}</button>`; }).join("")}</div>`;
      const rod = R.stage.querySelector(".rod"), mag = R.stage.querySelector(".mag"), box = R.stage.firstChild;
      const bs = [...R.stage.querySelectorAll(".it")];
      bs.forEach(b => b.addEventListener("click", () => {
        if (busy || R.over || b.dataset.got) return;
        const o = items[+b.dataset.k], ok = poles ? o.p !== my : o.yes; busy = true;
        rod.style.left = b.style.left; rod.style.height = `calc(${parseFloat(b.style.top)}% + 4px)`;
        R.later(() => {
          if (ok) {
            BP.sfx.pop(); b.dataset.got = "1"; got++; rod.style.height = "20%"; b.style.top = "19%"; R.msg(poles ? `${my} and ${o.p} pull together. Snap!` : `Click! The ${o.n} sticks.`);
            R.later(() => { b.style.opacity = "0"; b.style.pointerEvents = "none"; R.stage.querySelector(".tally").textContent = `${got} of ${goal}`; busy = false; if (got === goal) R.win(["Magnets grab iron and steel.", "Gold, copper, brass and silver are metals, but magnets can't grab them.", "Opposite ends pull. Matching ends push away."][R.i]); }, 650);
          } else {
            R.oops(poles ? `${my} and ${o.p} push apart! Flip your magnet.` : NO2.some(z => z[1] === o.n) ? `The ${o.n} won't stick. ${o.of[0].toUpperCase() + o.of.slice(1)} is a metal, but not that kind.` : `Nothing. A magnet can't grab ${o.of}.`);
            rod.style.height = "20%"; if (poles) { const l = b.style.left; b.style.left = `calc(${l} + 16px)`; R.later(() => { b.style.left = l; }, 400); } R.later(() => { busy = false; }, 600);
          }
        }, 600);
      }));
      if (poles) R.button("Flip my magnet", () => { if (busy) return; my = my === "N" ? "S" : "N"; mag.className = "mag " + my; mag.textContent = my; BP.sfx.tap(); }, "sky");
      R.msg(["Which things will stick to a magnet? Bring up 4.", "These are nearly all metal. Which 4 will stick?", `Now everything is a magnet! Pull up all ${goal}.`][R.i]);
      R.helper(() => { const o = bs.find(b => !b.dataset.got && items[+b.dataset.k].yes); if (poles) R.msg(`Your ${my} end pulls the ${my === "N" ? "S" : "N"} ones.`); else { bs.forEach(b => { if (items[+b.dataset.k].yes) b.style.filter = "drop-shadow(0 0 6px #fff) drop-shadow(0 0 3px #fff)"; }); R.msg("The glowing ones are iron or steel."); } });
      R.sol = () => { const b = bs.find(z => !z.dataset.got && (poles ? items[+z.dataset.k].p !== my : items[+z.dataset.k].yes)); return b || R.ctl.querySelector(".act"); };
    }
  });
})();
