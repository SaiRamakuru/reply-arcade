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
      .jc-card .g { color: #4F7A45; } .jc-card .y { color: #A9751F; margin-left: 14px; }
      .pkl { width: 44px; height: 62px; border: 0; background: transparent; padding: 2px; } .pkl svg { width: 100%; height: 100%; display: block; } .jc.many .pkl { width: 36px; height: 51px; }`,
    round(R) {
      /* what to do with the jar: fill it, add, take out, fill it up to 10, one more or one less, or two colors of pickle */
      const lv = R.level, kind = R.pick([["fill", "fill", "add"], lv === 1 ? ["fill", "add"] : ["two", "one"], lv === 1 ? ["fill", "one"] : ["two", "ten"], ["add", "add", "ten"], ["out"]][R.i]);
      let start = 0, goal, text, card, won, two = null; const s1 = n => n === 1 ? "" : "s";
      if (kind === "fill") { goal = R.i === 0 ? R.int(1 + lv, 4 + lv) : R.i === 1 ? R.int(5, 8) : R.int(7, 10); text = `${R.i === 1 ? "Now put" : goal > 8 ? "A big one! Put" : "Put"} ${goal} pickles in the jar.`; card = goal; won = `${goal} pickles in the jar.`; }
      if (kind === "add") { start = R.int(1, lv === 1 ? 6 : 8); const k = R.int(1, Math.min(lv === 1 ? 3 : 5, 10 - start)); goal = start + k; text = `The jar has ${start}. Add ${k} more.`; card = `${start} + ${k}`; won = `${start} and ${k} more makes ${goal}.`; }
      if (kind === "out") { start = R.int(lv === 1 ? 3 : 5, 10); const k = R.int(1, Math.min(lv === 1 ? 3 : 6, start - 1)); goal = start - k; text = `The jar has ${start}. Take ${k} out.`; card = `${start} − ${k}`; won = `${start} take away ${k} leaves ${goal}.`; }
      if (kind === "ten") { start = R.int(lv === 1 ? 5 : 1, 9); goal = 10; text = `The jar has ${start}. Fill it up to 10.`; card = "10"; won = `${start} and ${10 - start} more makes 10.`; }
      if (kind === "one") { const n = R.int(2, 9), more = n < 3 || R.rnd() < .5; goal = n + (more ? 1 : -1); text = `Put in one ${more ? "more" : "less"} than ${n}.`; card = `${n} ${more ? "+" : "−"} 1`; won = `One ${more ? "more" : "less"} than ${n} is ${goal}.`; }
      if (kind === "two") { const a = R.int(1, 5), b = R.int(1, 5); two = [a, b]; goal = a + b; text = `Put in ${a} green and ${b} yellow.`; card = `<b class="g">${a}</b> <b class="y">${b}</b>`; won = `${a} green and ${b} yellow makes ${goal}.`; }
      R.id = kind + goal + "," + start + "," + two;
      const all = kind === "out" ? start : two ? goal + 3 : Math.max(goal, start) + 2;
      R.stage.innerHTML = `<div class="jc${all > 9 ? " many" : ""}"><div class="jc-shelf" aria-label="Shelf"></div><div class="jc-jar" aria-label="Jar"><span class="jc-lid"></span><div class="jc-in"></div></div></div><div class="jc-card" aria-hidden="true">${card}</div>`;
      const shelf = R.stage.querySelector(".jc-shelf"), jar = R.stage.querySelector(".jc-jar"), inn = R.stage.querySelector(".jc-in");
      const n = () => inn.children.length, right = () => n() === goal && (!two || inn.querySelectorAll(".yl").length === two[1]);
      const move = (el, toJar) => {
        if (R.over) return;
        (toJar ? inn : shelf).appendChild(el);
        el.setAttribute("aria-label", toJar ? "Pickle in the jar" : "Pickle on the shelf");
        BP.tone(330 + n() * 40, 0.12, { type: "triangle" }); BP.say(String(two ? inn.querySelectorAll(el.classList.contains("yl") ? ".yl" : ".gr").length : n()));
        R.settle(right, lid, 1900); // the child stopped at the right number: that is the answer
      };
      for (let k = 0; k < all; k++) {
        const b = document.createElement("button"); b.type = "button"; b.className = "pkl"; const y = two && k >= two[0] + 2; if (two) b.classList.add(y ? "yl" : "gr"); b.innerHTML = BP.pk(y ? { c: "#F0CF6B", d: "#C9A24E" } : { c: ["#A9C79A", "#B9D0A0", "#9FC0A2"][two ? 0 : k % 3] });
        const inJar = k < start; (inJar ? inn : shelf).appendChild(b); b.setAttribute("aria-label", inJar ? "Pickle in the jar" : "Pickle on the shelf");
        BP.piece(b, { spots: ".jc-jar, .jc-shelf", can: () => !R.over, tap: el => { move(el, el.parentNode !== inn); return true; }, drop: s => { const to = s === jar; if (to !== (b.parentNode === inn)) move(b, to); } });
      }
      R.msg(text);
      const lid = () => {
        const d = n() - goal;
        if (right()) { R.stage.querySelector(".jc-lid").classList.add("on"); R.win(won); }
        else if (two) R.oops("Count the green ones, then the yellow ones.");
        else R.oops(`That's ${n()}. ${d > 0 ? "Take " + d + " out." : "It needs " + -d + " more."}`);
      };
      R.button("Lid on", lid, "butter");
      R.helper(() => { if (two) { [".gr", ".yl"].forEach((c, j) => { const have = () => inn.querySelectorAll(c).length; while (have() < two[j]) move(shelf.querySelector(c), true); while (have() > two[j]) move(inn.querySelector(c), false); }); } while (n() < goal) move(shelf.lastChild, true); while (n() > goal) move(inn.lastChild, false); R.msg(`That's ${goal}. Put the lid on!`); });
    }
  });
})();
