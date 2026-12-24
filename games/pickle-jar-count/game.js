/* Pickle Jar Count (Sprout, ages 4 to 6): move the right number of pickles, then put the lid on. */
(function () {
  "use strict";
  const BP = window.BP;
  BP.run({
    key: "pjc", title: "Pickle Jar Count", per: 5, grace: 1,
    how: [["👆", "Tap a pickle to move it. Dragging works too."], ["🔢", "Count along as the jar fills up."], ["🫙", "Stop at the right number and the lid goes on."]],
    css: `.jc { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; padding: 12px; min-height: 330px; }
      .jc-shelf, .jc-in { display: flex; flex-wrap: wrap; align-content: flex-end; justify-content: center; gap: 4px; }
      .jc-shelf { background: #FFFFFF; border-radius: 18px; border-bottom: 12px solid #E9D8B4; padding: 8px 4px; align-content: center; }
      .jc-jar { position: relative; border: 5px solid var(--navy); border-top: 0; border-radius: 8px 8px 34px 34px; background: rgba(255,255,255,.65); margin-top: 66px; padding: 10px 4px; display: flex; flex-direction: column; justify-content: flex-end; }
      .jc-lid { position: absolute; left: -12px; right: -12px; top: -12px; height: 16px; border-radius: 8px; background: var(--navy); }
      .jc-lid.on { background: var(--coral); height: 22px; top: -18px; border: 4px solid var(--navy); }
      .jc-card { position: absolute; right: 12px; top: 10px; width: calc(50% - 18px); text-align: center; font-size: 40px; font-weight: 800; line-height: 56px; }
      .pkl { width: 44px; height: 62px; border: 0; background: transparent; padding: 2px; } .pkl svg { width: 100%; height: 100%; display: block; }`,
    round(R) {
      const r = R.i; let start = 0, goal, text;
      if (r === 0) { goal = R.int(3, 5); text = `Put ${goal} pickles in the jar.`; }
      if (r === 1) { goal = R.int(6, 8); text = `Now put ${goal} pickles in the jar.`; }
      if (r === 2) { goal = R.int(9, 10); text = `A big one! Put ${goal} pickles in the jar.`; }
      if (r === 3) { start = R.int(3, 6); const k = R.int(2, 3); goal = start + k; text = `The jar has ${start}. Add ${k} more.`; }
      if (r === 4) { start = R.int(7, 9); const k = R.int(2, 4); goal = start - k; text = `The jar has ${start}. Take ${k} out.`; }
      const all = Math.max(goal, start) + (r === 4 ? 0 : 2);
      R.stage.innerHTML = `<div class="jc"><div class="jc-shelf" aria-label="Shelf"></div><div class="jc-jar" aria-label="Jar"><span class="jc-lid"></span><div class="jc-in"></div></div></div><div class="jc-card" aria-hidden="true">${r < 3 ? goal : r === 3 ? start + " + " + (goal - start) : start + " − " + (start - goal)}</div>`;
      const shelf = R.stage.querySelector(".jc-shelf"), jar = R.stage.querySelector(".jc-jar"), inn = R.stage.querySelector(".jc-in");
      const n = () => inn.children.length;
      const move = (el, toJar) => {
        if (R.over) return;
        (toJar ? inn : shelf).appendChild(el);
        el.setAttribute("aria-label", toJar ? "Pickle in the jar" : "Pickle on the shelf");
        BP.tone(330 + n() * 40, 0.12, { type: "triangle" }); BP.say(String(n()));
        R.settle(() => n() === goal, lid, 1900); // the child stopped at the right number: that is the answer
      };
      for (let k = 0; k < all; k++) {
        const b = document.createElement("button"); b.type = "button"; b.className = "pkl"; b.innerHTML = BP.pk({ c: ["#A9C79A", "#B9D0A0", "#9FC0A2"][k % 3] });
        const inJar = k < start; (inJar ? inn : shelf).appendChild(b); b.setAttribute("aria-label", inJar ? "Pickle in the jar" : "Pickle on the shelf");
        BP.piece(b, { spots: ".jc-jar, .jc-shelf", can: () => !R.over, tap: el => { move(el, el.parentNode !== inn); return true; }, drop: s => { const to = s === jar; if (to !== (b.parentNode === inn)) move(b, to); } });
      }
      R.msg(text);
      const lid = () => {
        const d = n() - goal;
        if (!d) { R.stage.querySelector(".jc-lid").classList.add("on"); R.win(r < 3 ? `${goal} pickles in the jar.` : r === 3 ? `${start} and ${goal - start} more makes ${goal}.` : `${start} take away ${start - goal} leaves ${goal}.`); }
        else R.oops(`That's ${n()}. ${d > 0 ? "Take " + d + " out." : "It needs " + -d + " more."}`);
      };
      R.button("Lid on", lid, "butter");
      R.helper(() => { while (n() < goal) move(shelf.lastChild, true); while (n() > goal) move(inn.lastChild, false); R.msg(`That's ${goal}. Put the lid on!`); });
    }
  });
})();
