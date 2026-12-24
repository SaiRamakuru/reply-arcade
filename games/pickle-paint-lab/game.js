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
    boat: c => `<path d="M100 20v104" ${s}/><path d="M108 28l58 82h-58z" fill="${c}" ${s}/><path d="M92 46l-46 64h46z" fill="${c}" ${s}/><path d="M28 126h144l-22 40H50z" fill="#fff" ${s}/>`
  };
  const NAMES = Object.keys(PICS);
  BP.run({
    key: "ppl", title: "Pickle Paint Lab", per: 5, grace: 1,
    how: [["🎯", "Look at the color in the ring. That's the one to make."], ["👆", "Tap paint pots to drop paint in the bowl."], ["🎨", "The mix is right when the picture gets painted."]],
    css: `.pots .opt { flex-direction: column; font-size: 16px; min-height: 86px; gap: 2px; } .pots .opt i { width: 44px; height: 44px; border-radius: 50%; border: 4px solid var(--navy); }`,
    round(R) {
      const plan = BP.shuffle(["ry", "by", "br"], R.setRnd), tint = BP.shuffle(["rw", "bw"], R.setRnd), big = BP.shuffle(["rwy", "bwy", "brw", "bry"], R.setRnd), pics = BP.shuffle(NAMES, R.setRnd);
      const goal = [plan[0], plan[1], tint[0], big[0], big[1]][R.i], pic = pics[R.i], need = goal.length, [gn, gc] = MIX[goal];
      let bowl = [], busy = false;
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
        if ([...bowl].sort().join("") === goal) { draw(gc, m[1]); R.win(`${said[0].toUpperCase() + said.slice(1)} make ${gn}.`); return; }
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
