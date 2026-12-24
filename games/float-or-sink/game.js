/* Float or Sink (Sprout, ages 4 to 6). Guess, then drop it in the tub.
   One splash is 6 things: easy, medium, then a surprise, one floater and one sinker each time.
   First built Nov 28; moved onto the play kit on Dec 24 (same storage keys, so earlier stars still count). */
(function () {
  "use strict";
  const BP = window.BP;
  // e: emoji, n: name, a: article, f: floats?, t: tier (1 easy, 2 medium, 3 surprise), w: why (said after the splash)
  const THINGS = [
    // tier 1: easy
    { e: "🦆", n: "duck", a: "a", f: true, t: 1, w: "Ducks have air trapped in their feathers, so they float." },
    { e: "🍃", n: "leaf", a: "a", f: true, t: 1, w: "Leaves are light and flat, so they float." },
    { e: "🪶", n: "feather", a: "a", f: true, t: 1, w: "Feathers are super light, so they float." },
    { e: "⚽", n: "ball", a: "a", f: true, t: 1, w: "Balls are full of air, so they float." },
    { e: "⛵", n: "toy boat", a: "a", f: true, t: 1, w: "Boats are made to float." },
    { e: "🛟", n: "swim ring", a: "a", f: true, t: 1, w: "Swim rings are full of air, so they float." },
    { e: "🎈", n: "balloon", a: "a", f: true, t: 1, w: "Balloons are full of air, so they float." },
    { e: "🪨", n: "rock", a: "a", f: false, t: 1, w: "Rocks are heavy for their size, so they sink." },
    { e: "🔑", n: "key", a: "a", f: false, t: 1, w: "Keys are made of metal, so they sink." },
    { e: "⚓", n: "anchor", a: "an", f: false, t: 1, w: "Anchors sink. That's their job!" },
    { e: "🧱", n: "brick", a: "a", f: false, t: 1, w: "Bricks are heavy for their size, so they sink." },
    { e: "🔨", n: "hammer", a: "a", f: false, t: 1, w: "The heavy metal head makes a hammer sink." },
    // tier 2: medium
    { e: "🧊", n: "ice cube", a: "an", f: true, t: 2, w: "Ice floats. That's why ice cubes bob in your drink." },
    { e: "✏️", n: "pencil", a: "a", f: true, t: 2, w: "Pencils are made of wood, and wood floats." },
    { e: "🥒", n: "cucumber", a: "a", f: true, t: 2, w: "Cucumbers float, just like a pickle in a pool!" },
    { e: "🍌", n: "banana", a: "a", f: true, t: 2, w: "Bananas are a little lighter than water, so they float." },
    { e: "🍋", n: "lemon", a: "a", f: true, t: 2, w: "Lemons have air in their peel, so they float." },
    { e: "🍎", n: "apple", a: "an", f: true, t: 2, w: "Apples have tiny air pockets inside, so they float." },
    { e: "🥄", n: "spoon", a: "a", f: false, t: 2, w: "Metal spoons sink." },
    { e: "💍", n: "ring", a: "a", f: false, t: 2, w: "Rings are made of metal, so they sink." },
    { e: "🔔", n: "bell", a: "a", f: false, t: 2, w: "Bells are made of metal, so they sink." },
    { e: "🧲", n: "magnet", a: "a", f: false, t: 2, w: "Magnets are heavy for their size, so they sink." },
    { e: "🥔", n: "potato", a: "a", f: false, t: 2, w: "Potatoes are packed tight inside, so they sink." },
    { e: "🔩", n: "nut and bolt", a: "a", f: false, t: 2, w: "Nuts and bolts are metal, so they sink." },
    { e: "🥕", n: "carrot", a: "a", f: false, t: 2, w: "Carrots are a little heavier than water, so they sink." },
    { e: "✂️", n: "pair of scissors", a: "a", f: false, t: 2, w: "Scissors are metal, so they sink." },
    // tier 3: surprises
    { e: "🍊", n: "orange", a: "an", f: true, t: 3, w: "Surprise! Oranges float. Their peel is full of tiny air pockets." },
    { e: "🪵", n: "big log", a: "a", f: true, t: 3, w: "Even a big, heavy log floats. Wood is lighter than water." },
    { e: "🥥", n: "coconut", a: "a", f: true, t: 3, w: "Coconuts float, so they can sail across the sea to new beaches." },
    { e: "🍉", n: "watermelon", a: "a", f: true, t: 3, w: "Even a giant watermelon floats!" },
    { e: "🎃", n: "pumpkin", a: "a", f: true, t: 3, w: "Pumpkins are hollow inside, so even big ones float." },
    { e: "🪙", n: "coin", a: "a", f: false, t: 3, w: "A tiny coin sinks! Small doesn't always mean it floats." },
    { e: "🍇", n: "grape", a: "a", f: false, t: 3, w: "Grapes are tiny, but they sink. No air pockets inside!" },
    { e: "🥚", n: "egg", a: "an", f: false, t: 3, w: "A fresh egg sinks in tap water." }
  ];
  const FLOAT_ICON = '<svg viewBox="0 0 64 64" fill="none" stroke="#3E5C76" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M32 34V8"/><path d="M22 18l10-10 10 10"/><path d="M6 46q6.5-6 13 0t13 0 13 0 13 0"/><path d="M6 56q6.5-6 13 0t13 0 13 0 13 0"/></svg>';
  const SINK_ICON = '<svg viewBox="0 0 64 64" fill="none" stroke="#3E5C76" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 12q6.5-6 13 0t13 0 13 0 13 0"/><path d="M32 22v28"/><path d="M22 40l10 10 10-10"/><path d="M10 58h44"/></svg>';
  const cap = t => `${t.a[0].toUpperCase() + t.a.slice(1)} ${t.n}.`;
  function pair(R, top) {
    const up = R.rnd() < .5, two = R.mix([R.pick(THINGS.filter(x => x.f && x.t <= top)), R.pick(THINGS.filter(x => !x.f && x.t <= top))]), want = two.findIndex(t => t.f === up); let busy = false;
    R.id = two.map(t => t.n).sort().join("+") + up;
    R.stage.innerHTML = `<div class="tubby two"><div class="rim"></div><div class="tub"><div class="water"></div></div>${two.map((t, k) => `<div class="thing" style="left:${k ? 72 : 28}%" aria-hidden="true">${t.e}</div>`).join("")}<div class="tub front"><div class="water"></div></div></div>`;
    R.msg(`${cap(two[0])} ${cap(two[1])} Which one will ${up ? "float" : "sink"}?`);
    R.ctl.innerHTML = `<div class="choices">${two.map((t, k) => `<button class="choice ${k ? "sink-btn" : "float-btn"}" type="button" data-pick="${k}"><span class="em" aria-hidden="true">${t.e}</span>${t.n}</button>`).join("")}</div>`;
    const els = [...R.stage.querySelectorAll(".thing")];
    R.ctl.querySelectorAll("[data-pick]").forEach(b => b.addEventListener("click", () => {
      if (busy || R.over) return; busy = true; const k = +b.dataset.pick, t = two[want];
      R.ctl.querySelectorAll("[data-pick]").forEach(x => { x.disabled = true; }); b.classList.add("picked"); BP.sfx.tap(); els.forEach(e => e.classList.add("splash"));
      R.later(() => { BP.tone(240, 0.2, { type: "triangle" }); els.forEach((e, j) => { e.classList.remove("splash"); e.classList.add(two[j].f ? "float" : "sink"); }); }, 600);
      R.later(() => R.win(`The ${t.n} ${up ? "floats" : "sinks"}! ${t.w}`, { star: k === want, head: "Good guess!" }), 2300);
    }));
    R.sol = String(want);
  }
  BP.run({
    key: "fos", title: "Float or Sink", per: 6, grace: 0,
    how: [["🤔", "Look at the thing. Is it heavy for its size?"], ["👆", "Tap Float or Sink to make your guess."], ["🛁", "Watch what it does in the tub."]],
    css: `  .tubby { --h: 300px; --tub: 180px; --water: 130px; --size: 84px; --start: 14px; --float: 101px; --sink: 196px; --surface: 151px;
    position: relative; height: var(--h); border-radius: var(--radius); background: var(--sky-soft); overflow: hidden; }
  .tub { position: absolute; left: 6%; right: 6%; bottom: 14px; height: var(--tub); border-radius: 0 0 60px 60px; background: var(--white); border: 5px solid var(--navy); border-top: 0; overflow: hidden; z-index: 1; }
  .tub.front { background: transparent; border-color: transparent; z-index: 4; pointer-events: none; }
  .water { position: absolute; left: 0; right: 0; bottom: 0; height: var(--water); background: linear-gradient(#BFDDF0, #A8CFE8); }
  .tub.front .water { opacity: 0.55; }
  .water::before { content: ""; position: absolute; left: -30px; right: -30px; top: -9px; height: 10px; background: radial-gradient(circle at 15px 20px, #BFDDF0 11px, transparent 12px) repeat-x; background-size: 30px 20px; animation: wave 3s linear infinite; }
  @keyframes wave { from { transform: translateX(0); } to { transform: translateX(30px); } }
  .rim { position: absolute; left: 4%; right: 4%; top: calc(var(--h) - 14px - var(--tub) - 6px); height: 14px; border-radius: 8px; background: var(--navy); z-index: 2; }

  .thing { position: absolute; left: 50%; top: var(--start); width: 120px; margin-left: -60px; text-align: center; font-size: var(--size); line-height: 1; z-index: 3; user-select: none; }
  .thing.splash { top: var(--float); transition: top 0.6s cubic-bezier(0.5, 0, 0.75, 0); }
  .thing.float { top: var(--float); animation: bob 1.8s ease-in-out infinite; }
  .thing.sink { top: var(--sink); transition: top 1.5s ease-in; }
  @keyframes bob { 0%, 100% { transform: translateY(0) rotate(-3deg); } 50% { transform: translateY(6px) rotate(3deg); } }
  .fx { position: absolute; inset: 0; z-index: 5; pointer-events: none; }
  .bubbles { position: absolute; left: 50%; bottom: 30px; width: 60px; margin-left: -30px; height: 120px; }
  .bubbles i { position: absolute; bottom: 0; width: 12px; height: 12px; border-radius: 50%; border: 2px solid var(--white); opacity: 0; animation: rise 1.4s ease-out forwards; }
  @keyframes rise { 0% { opacity: 0; transform: translateY(0); } 20% { opacity: 1; } 100% { opacity: 0; transform: translateY(-110px); } }
  .drip { position: absolute; left: 50%; top: calc(var(--surface) - 14px); width: 160px; margin-left: -80px; height: 40px; }
  .drip i { position: absolute; top: 10px; width: 14px; height: 14px; border-radius: 50%; background: #BFDDF0; opacity: 0; animation: spray 0.7s ease-out forwards; }
  @keyframes spray { 0% { opacity: 1; transform: translate(0, 0); } 100% { opacity: 0; transform: translate(var(--dx), -40px); } }

  .two { --size: 66px; } .choice .em { font-size: 48px; line-height: 1.1; }
  .choices { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin-top: 14px; }
  .choices[hidden] { display: none; }
  .choice { border: 0; border-radius: var(--radius); min-height: 110px; box-shadow: var(--shadow); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; font-size: 26px; font-weight: 800; }
  .choice svg { width: 64px; height: 64px; }
  .choice.float-btn { background: var(--sky); }
  .choice.sink-btn { background: var(--sage); }
  .choice:active { transform: translateY(3px); box-shadow: 0 3px 0 rgba(62, 92, 118, 0.16); }
  .choice[disabled] { opacity: 0.45; }
  .choice.picked { outline: 5px solid var(--navy); opacity: 1; }

`,
    round(R) {
      /* first single things, dealt so all of them come by before one comes back; then two at once, which gives hundreds of pairs */
      const lv = R.level, tier = Math.min(3, 1 + Math.floor(R.i / 2) + (lv > 1 ? 1 : 0)); let busy = false;
      if (R.i >= (lv === 1 ? 4 : 2) || (lv === 3 && R.i > 0)) return pair(R, lv === 1 ? 2 : 3);
      const t = R.deal("one", R.rnd() < .5 ? THINGS.filter(x => x.t <= tier && x.f) : THINGS.filter(x => x.t <= tier && !x.f), x => x.n); R.id = t.n;
      R.stage.innerHTML = `<div class="tubby"><div class="rim"></div><div class="tub"><div class="water"></div></div><div class="thing" id="thing" aria-hidden="true">${t.e}</div><div class="tub front"><div class="water"></div></div><div class="fx" id="fx"></div></div>`;
      R.msg(`${t.a[0].toUpperCase() + t.a.slice(1)} ${t.n}. Will it float or sink?`);
      R.ctl.innerHTML = `<div class="choices"><button class="choice float-btn" type="button" data-pick="1">${FLOAT_ICON}Float</button><button class="choice sink-btn" type="button" data-pick="0">${SINK_ICON}Sink</button></div>`;
      const fx = kind => { let h = kind === "splash" ? '<div class="drip">' + [-60, -30, 0, 30, 60].map((x, i) => `<i style="left:${70 + x / 3}px;--dx:${x}px;animation-delay:${i * 0.03}s"></i>`).join("") + "</div>" : '<div class="bubbles">' + Array.from({ length: 6 }, (_, i) => `<i style="left:${8 + (i * 9) % 44}px;animation-delay:${0.5 + i * 0.22}s"></i>`).join("") + "</div>"; R.stage.querySelector("#fx").innerHTML = h; };
      R.ctl.querySelectorAll("[data-pick]").forEach(b => b.addEventListener("click", () => {
        if (busy || R.over) return; busy = true;
        const right = (b.dataset.pick === "1") === t.f, th = R.stage.querySelector("#thing");
        R.ctl.querySelectorAll("[data-pick]").forEach(x => { x.disabled = true; }); b.classList.add("picked"); BP.sfx.tap(); th.classList.add("splash");
        R.later(() => { fx("splash"); BP.tone(240, 0.2, { type: "triangle" }); th.classList.remove("splash"); th.classList.add(t.f ? "float" : "sink"); if (!t.f) fx("bubbles"); }, 600);
        R.later(() => R.win(`It ${t.f ? "floats" : "sinks"}! ${t.w}`, { star: right, head: "Good guess!" }), t.f ? 1500 : 2300);
      }));
      R.sol = t.f ? "1" : "0";
    }
  });
})();
