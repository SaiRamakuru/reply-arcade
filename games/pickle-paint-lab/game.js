/* Pickle Paint Lab (Sprout, ages 4 to 6): mix drops of paint to match the color, and the picture gets painted. */
(function () {
  "use strict";
  const BP = window.BP, N = BP.NAVY;
  const P = { r: ["red", "#D9776C"], y: ["yellow", "#F0CF6B"], b: ["blue", "#6FA3CF"], w: ["white", "#FFFFFF"] };
  const MIX = { ry: ["orange", "#E8A35E"], by: ["green", "#8DB87A"], br: ["purple", "#9A83B8"], rw: ["pink", "#EFB5AC"], bw: ["light blue", "#B5D3EA"], wy: ["cream", "#F8E9B4"],
    rwy: ["peach", "#F4CDA6"], bwy: ["mint", "#C4DDB9"], brw: ["lilac", "#CCBFDD"], bry: ["brown", "#8A6F5E"] };
  const s = `stroke="${N}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
  const PICS = {
    balloon: c => `<path d="M100 150q-8 20 4 40" fill="none" ${s}/><ellipse cx="100" cy="82" rx="54" ry="64" fill="${c}" ${s}/><path d="M92 146h16l-8-10z" fill="${c}" ${s}/>`,
    kite: c => `<path d="M100 160q22 10 6 32" fill="none" ${s}/><path d="M100 14l54 62-54 84-54-84z" fill="${c}" ${s}/><path d="M100 14v146M46 76h108" fill="none" ${s}/>`,
    car: c => `<path d="M24 130v-28q0-10 12-12l22-4 16-28q4-8 14-8h40q10 0 16 8l18 28 12 4q10 2 10 14v26z" fill="${c}" ${s}/><path d="M78 84l12-20h34l14 20z" fill="#fff" ${s}/><circle cx="62" cy="134" r="19" fill="#DCEBF5" ${s}/><circle cx="146" cy="134" r="19" fill="#DCEBF5" ${s}/>`,
    fish: c => `<path d="M148 100l38-34v68z" fill="${c}" ${s}/><ellipse cx="92" cy="100" rx="68" ry="46" fill="${c}" ${s}/><circle cx="58" cy="88" r="7" fill="${N}"/><path d="M92 74q22 26 0 52" fill="none" ${s}/>`,
    umbrella: c => `<path d="M100 96v72q0 16 16 16t16-14" fill="none" ${s}/><path d="M22 98q10-72 78-74 68 2 78 74-14-14-26 0-12-14-26 0-12-14-26 0-12-14-26 0-14-14-26 0-12-14-26 0z" fill="${c}" ${s}/>`,
    hat: c => `<ellipse cx="100" cy="138" rx="82" ry="22" fill="${c}" ${s}/><path d="M50 136q-2-90 50-90t50 90z" fill="${c}" ${s}/><path d="M51 118q49 18 98 0" fill="none" ${s}/>`,
    flower: c => `<path d="M100 120v70" ${s}/>${[0, 60, 120, 180, 240, 300].map(a => `<ellipse cx="100" cy="42" rx="22" ry="30" transform="rotate(${a} 100 82)" fill="${c}" ${s}/>`).join("")}<circle cx="100" cy="82" r="18" fill="#FBF7EE" ${s}/>`,
    star: c => `<path d="M100 14l25 54 59 7-44 40 12 59-52-30-52 30 12-59-44-40 59-7z" fill="${c}" ${s}/><circle cx="84" cy="96" r="6" fill="${N}"/><circle cx="116" cy="96" r="6" fill="${N}"/><path d="M86 114q14 12 28 0" fill="none" ${s}/>`,
    heart: c => `<path d="M100 178C10 118 14 34 66 34q28 0 34 32 6-32 34-32c52 0 56 84-34 144z" fill="${c}" ${s}/><path d="M50 62q4-10 14-12" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/>`,
    house: c => `<path d="M36 92h128v92H36z" fill="${c}" ${s}/><path d="M18 96l82-74 82 74z" fill="#fff" ${s}/><path d="M84 184v-46h32v46M54 112h28v26H54zM120 112h28v26h-28z" fill="#fff" ${s}/>`,
    mug: c => `<path d="M136 80h18q24 0 24 28t-24 28h-20" fill="none" ${s}/><path d="M36 56h104v98q0 24-24 24H60q-24 0-24-24z" fill="${c}" ${s}/><path d="M66 40q-10-12 0-24M100 40q-10-12 0-24" fill="none" ${s}/>`,
    sock: c => `<path d="M66 20h62v86l40 26q18 14 4 34-10 14-34 12l-58-18q-22-8-22-36z" fill="${c}" ${s}/><path d="M66 20h62v26H66z" fill="#fff" ${s}/><path d="M66 70h62M66 88h62" fill="none" ${s}/>`,
    snail: c => `<path d="M14 168h150q18-4 18-32v-40q0-14-14-14t-14 14v34q-16 22-46 22H40q-20 0-26 16z" fill="#FBF7EE" ${s}/><circle cx="88" cy="96" r="54" fill="${c}" ${s}/><path d="M88 96q0-16 16-14t14 24-34 20-28-36 36-38" fill="none" ${s}/><path d="M162 84l-6-24M174 84l8-24" ${s}/><circle cx="172" cy="100" r="5" fill="${N}"/>`,
    butterfly: c => `<path d="M94 92Q60 14 22 36t22 70q-30 12-14 44t64-26zM106 92q34-78 72-56t-22 70q30 12 14 44t-64-26z" fill="${c}" ${s}/><rect x="90" y="60" width="20" height="96" rx="10" fill="#fff" ${s}/><path d="M96 60q-4-26-20-30M104 60q4-26 20-30" fill="none" ${s}/>`,
    turtle: c => `<path d="M30 132q-2 26 22 26v-20M148 132q2 26-22 26v-20" fill="#C4DDB9" ${s}/><path d="M160 122q-6-34 16-36t18 22-20 26z" fill="#C4DDB9" ${s}/><path d="M18 134q6-80 74-80t74 80z" fill="${c}" ${s}/><path d="M92 54v80M50 72l20 62M134 72l-20 62" fill="none" ${s}/><circle cx="180" cy="104" r="4" fill="${N}"/>`,
    crown: c => `<path d="M24 158L16 58l44 38 40-62 40 62 44-38-8 100z" fill="${c}" ${s}/><path d="M24 158h152v22H24z" fill="#fff" ${s}/><circle cx="100" cy="126" r="11" fill="#fff" ${s}/><circle cx="56" cy="130" r="8" fill="#fff" ${s}/><circle cx="144" cy="130" r="8" fill="#fff" ${s}/>`,
    shirt: c => `<path d="M66 28L14 58l18 42 26-12v88h84V88l26 12 18-42-52-30q-34 28-68 0z" fill="${c}" ${s}/><path d="M66 28q34 40 68 0" fill="none" ${s}/><path d="M58 120h84" fill="none" ${s}/>`,
    whale: c => `<path d="M20 110q0-60 70-60t84 62q20-6 18-34-20 2-24 14-10-16-28-12 4 22 20 30-8 58-70 58T20 110z" fill="${c}" ${s}/><path d="M24 126q50 26 104 20" fill="none" ${s}/><circle cx="58" cy="98" r="6" fill="${N}"/><path d="M84 46q-14-24-26-14M84 46q14-24 26-14" fill="none" ${s}/>`,
    rocket: c => `<path d="M100 10q42 38 34 118H66Q58 48 100 10z" fill="${c}" ${s}/><path d="M66 96l-32 44 34-2M134 96l32 44-34-2" fill="#fff" ${s}/><circle cx="100" cy="74" r="16" fill="#DCEBF5" ${s}/><path d="M84 132q16 60 32 0z" fill="#F6DE8D" ${s}/>`,
    boat: c => `<path d="M100 20v104" ${s}/><path d="M108 28l58 82h-58z" fill="${c}" ${s}/><path d="M92 46l-46 64h46z" fill="${c}" ${s}/><path d="M28 126h144l-22 40H50z" fill="#fff" ${s}/>`
  };
  const NAMES = Object.keys(PICS);
  BP.run({
    key: "ppl", title: "Pickle Paint Lab", per: 5, grace: 1,
    how: [["🎯", "Look at the color in the ring. That's the one to make."], ["👆", "Tap paint pots to drop paint in the bowl."], ["🎨", "The mix is right when the picture gets painted."]],
    css: `.pots .opt { flex-direction: column; font-size: 16px; min-height: 86px; gap: 2px; } .pots .opt i { width: 44px; height: 44px; border-radius: 50%; border: 4px solid var(--navy); }`,
    round(R) {
      const EASY = ["ry", "by", "br"], TWO = [...EASY, "rw", "bw", "wy"], BIG = ["rwy", "bwy", "brw", "bry"], from = R.level === 1 ? [EASY, TWO, TWO, TWO, BIG][R.i] : R.level === 2 ? [TWO, TWO, BIG, TWO, BIG][R.i] : [TWO, BIG, BIG, TWO, BIG][R.i];
      const goal = R.pick(from.filter(g => g !== R.trip.last)), pic = R.pick(NAMES), need = goal.length, [gn, gc] = MIX[goal];
      R.id = goal + pic; let bowl = [], busy = false;
      const draw = (paint, bc) => R.svg(340, 250,
        `<g transform="translate(4 24)">${PICS[pic](paint || "#FFFFFF")}</g>` +
        `<circle cx="268" cy="62" r="40" fill="#fff" stroke="${N}" stroke-width="4" stroke-dasharray="8 7"/><circle cx="268" cy="62" r="29" fill="${gc}" stroke="${N}" stroke-width="4"/>` +
        `<path d="M212 158h112q-4 62-56 62t-56-62z" fill="#fff" stroke="${N}" stroke-width="5"/>` +
        (bowl.length ? `<path d="M219 176h98q-10 38-49 38t-49-38z" fill="${bc}"/>` : "") +
        Array.from({ length: need }, (_, k) => `<circle cx="${268 + (k - (need - 1) / 2) * 26}" cy="138" r="10" fill="${bowl[k] ? P[bowl[k]][1] : "none"}" stroke="${N}" stroke-width="3" ${bowl[k] ? "" : 'stroke-dasharray="4 4"'}/>`).join(""),
        `role="img" aria-label="Picture to paint ${gn}: ${pic}"`);
      const mixOf = b => { const u = [...new Set(b)].sort().join(""); return u.length === 1 ? P[u] : MIX[u] || ["a muddle", "#A39A8C"]; };
      draw(); R.msg(`Make ${gn}! It takes ${need} drops.`);
      const add = v => {
        if (busy) return;
        bowl.push(v); BP.sfx.pop();
        const m = mixOf(bowl);
        if (bowl.length < need) { draw(null, m[1]); BP.say(P[v][0]); return; }
        const names = bowl.map(x => P[x][0]), said = names.length === 2 ? names.join(" and ") : names[0] + ", " + names[1] + " and " + names[2];
        if ([...bowl].sort().join("") === goal) { R.trip.last = goal; draw(gc, m[1]); R.win(`${said[0].toUpperCase() + said.slice(1)} make ${gn}.`); return; }
        busy = true; draw(null, m[1]);
        R.oops(new Set(bowl).size === 1 ? `Only ${names[0]}, so it stays ${names[0]}. We need ${gn}.` : `That made ${m[0]}. We need ${gn}.`);
        R.later(() => { bowl = []; busy = false; draw(); }, 1500);
      };
      R.choices(["r", "y", "b", "w"].map(k => ({ v: k, label: P[k][0], html: `<i style="background:${P[k][1]}"></i>${P[k][0]}` })), add, "four pots");
      R.helper(() => R.msg(`Try ${goal.split("").map(x => P[x][0]).join(" and ")}.`));
      R.sol = () => goal.split("");
    }
  });
})();
