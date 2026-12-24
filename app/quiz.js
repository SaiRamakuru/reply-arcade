/* Baby Pickle quiz room: the one quiz in the app (Brainy Brine). A game hands it a plain list of questions and its drawings.
   BP.quiz({ key, title, how, room: "lab" | "attic", items, people, art })
   item: { q, a: [right, wrong, wrong], no: [why not the first wrong, why not the second], why, kind: "who" | "how" | "new", until: "2027-12", pic, jar }
     no     can be left out when every wrong answer is a name in `people`: { "Mary Anning": "Mary Anning dug up fossils by the sea." }
     until  the last month a new question is asked. After that it is skipped by itself.
     pic    a name in `art` ([what you see first, what the answer adds], each in a 240 x 140 box) or in BP.pics
     jar    a name in BP.pics, or a drawing in a 64 x 64 box: what goes on the shelf
   Every live question comes up once before any comes back, with at most two new ones in a set of five. */
(function () {
  "use strict";
  const BP = window.BP, N = BP.NAVY, J = 'stroke-linejoin="round" stroke-linecap="round"';
  /* small drawing words, so the lists of drawings stay short */
  const p = (d, f, w, s) => `<path d="${d}" fill="${f || "none"}" stroke="${s || N}" stroke-width="${w === undefined ? 3 : w}" ${J}/>`;
  const c = (x, y, r, f, w) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f || "#fff"}" stroke="${N}" stroke-width="${w === undefined ? 3 : w}"/>`;
  const e = (x, y, a, b, f, w, t) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f || "#fff"}" stroke="${N}" stroke-width="${w === undefined ? 3 : w}"${t ? ` transform="rotate(${t} ${x} ${y})"` : ""}/>`;
  const r = (x, y, w, h, q, f, z) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}" fill="${f || "#fff"}" stroke="${N}" stroke-width="${z === undefined ? 3 : z}"/>`;
  const t = (s, x, y, z, f) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${z || 16}" font-weight="800" fill="${f || N}">${s}</text>`;
  const fill = f => `<rect width="240" height="140" fill="${f}"/>`;
  const flat = (d, f, o) => `<path d="${d}" fill="${f}"${o ? ` opacity="${o}"` : ""}/>`;
  const dash = (d, s, w) => `<path d="${d}" fill="none" stroke="${s || N}" stroke-width="${w || 3}" stroke-dasharray="1 8" stroke-linecap="round"/>`;
  const at = (n, x, y, z, turn) => BP.picAt(n, x, y, z, turn);
  const sky = fill("#E3F0F7"), night = fill("#4F6B88") + [[18, 20], [52, 44], [84, 14], [128, 30], [166, 12], [206, 40], [226, 90], [30, 96], [112, 118], [186, 122], [70, 78], [150, 70]].map(q => `<circle cx="${q[0]}" cy="${q[1]}" r="1.8" fill="#F6E9B8"/>`).join("");
  const land = (y, f) => `<path d="M-4 ${y}h248v${150 - y}H-4z" fill="${f || "#A9C79A"}" stroke="${N}" stroke-width="3"/>`;
  const sea = (y, f) => `<path d="M-4 ${y}q15-8 31 0t31 0 31 0 31 0 31 0 31 0 31 0 31 0v${150 - y}H-4z" fill="${f || "#A8CFE8"}" stroke="${N}" stroke-width="3"/>`;
  const earth = (x, y, q) => c(x, y, q, "#A8CFE8") + `<g transform="translate(${x} ${y}) scale(${q / 30})">` + flat("M-20-14q10-10 18-6 6 6-2 12-4 10-10 6-8-2-6-12zM6 0q10-6 16 2 0 12-12 18-8-8-4-20zM-14 14q6-2 8 4-2 6-6 4z", "#A9C79A") + `</g>` + c(x, y, q, "none");
  BP.draw = { p, c, e, r, t, fill, flat, dash, at, sky, night, land, sea, earth, N };

  const month = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`; };
  function deal(items, key, n) {
    const now = month(), live = items.filter(q => !q.until || q.until >= now), S = Math.max(1, Math.floor(live.length / 5)), lap = Math.floor((n - 1) / S), s = (n - 1) % S;
    let h = lap * 7919 + 17; for (const x of key) h = (h * 31 + x.charCodeAt(0)) >>> 0;
    const rnd = BP.rng(h), kind = k => BP.shuffle(live.filter(q => q.kind === k), rnd), who = kind("who"), how = kind("how"), fresh = kind("new");
    const old = [who, how].flatMap(l => l.map((q, k) => [(k + .5) / l.length, q])).sort((a, b) => a[0] - b[0]).map(x => x[1]); // people and stories take turns
    const news = i => fresh.filter((q, k) => k % S === i).slice(0, 2); let from = 0; for (let i = 0; i < s; i++) from += 5 - news(i).length;
    const mine = news(s), set = Array.from({ length: 5 - mine.length }, (_, k) => old[(from + k) % old.length]);
    if (mine[0]) set.splice(1, 0, mine[0]); if (mine[1]) set.splice(3, 0, mine[1]);
    return set;
  }

  /* the two rooms. on: how many jars are full, x: the middle of each */
  const X = [38, 104, 170, 236, 302];
  const small = (j, x, y, z) => (/^</.test(j) ? `<g transform="translate(${x - z / 2} ${y - z / 2}) scale(${z / 64})">${j}</g>` : BP.picAt(j, x, y, z));
  const ROOM = {
    lab: {
      back: `<rect width="340" height="232" fill="#EADFCB"/><path d="M0 200h340v32H0z" fill="#C9A98A"/><path d="M0 200h340" stroke="${N}" stroke-width="3.5"/><path d="M0 66h340v9H0z" fill="#C9A98A" stroke="${N}" stroke-width="3"/>`,
      spot: x => p(`M${x - 19} 18h38v39q0 8-8 8h-22q-8 0-8-8z`, "#F7FBFD"), top: x => r(x - 15, 9, 30, 10, 3, "#CCBFDD"),
      full: (x, j) => flat(`M${x - 17.5} 32h35v25q0 6.500-6.500 6.500h-22q-6.500 0-6.500-6.500z`, "#CFE3C4") + small(j, x, 42, 32), frame: "#FFFDF8"
    },
    attic: {
      back: `<rect width="340" height="232" fill="#8C9DB5"/><path d="M0 200h340v32H0z" fill="#A98C74"/><path d="M0 200h340" stroke="${N}" stroke-width="3.5"/><path d="M0-3h340v12H0z" fill="#A98C74" stroke="${N}" stroke-width="3"/>`,
      spot: x => p(`M${x} 9v9`) + p(`M${x - 18} 26h36l-4 40h-28z`, "#6F839D"), top: x => p(`M${x - 11} 26q0-9 11-9t11 9z`, "#C9A98A") + p(`M${x - 17} 66h34`, "none", 5),
      full: (x, j) => `<circle cx="${x}" cy="46" r="31" fill="#F6DE8D" opacity=".32"/>` + p(`M${x - 18} 26h36l-4 40h-28z`, "#FBF0C4") + small(j, x, 47, 29), frame: "#FFFDF8"
    }
  };

  BP.quiz = function (o) {
    const room = ROOM[o.room], art = o.art || {}, say = q => `${q.q} ${q.now.join(". ")}.`, note = (q, k) => (q.no ? q.no[k] : o.people[q.a[k + 1]]);
    /* every line the game can say, for tools/voice */
    BP.quizLines = () => [...new Set(o.items.flatMap(q => [q.q, ...q.a.map(a => a + "."), note(q, 0), note(q, 1), q.why]))];
    BP.quizDeal = n => deal(o.items, o.key, n);
    BP.run({
      key: o.key, title: o.title, per: 5, grace: 1, how: o.how,
      css: `.opts.qz { gap: 8px; } .opts.qz .opt { padding: 6px 4px; min-height: 58px; line-height: 1.16; font-size: 17px; border-radius: 16px; } .opts.qz.mid .opt { font-size: 16px; } .opts.qz.tiny .opt { font-size: 14.5px; }
        .qz-r { cursor: pointer; } @media (prefers-reduced-motion: no-preference) { .qz-in { animation: qzIn 1s ease-out both; } .qz-drop { animation: qzDrop .9s ease-out both; } .qz-off { animation: qzOff 1s ease-in both; } }
        .qz-off { opacity: 0; } @keyframes qzIn { from { opacity: 0; } } @keyframes qzDrop { from { opacity: 0; transform: translateY(-12px); } } @keyframes qzOff { from { opacity: 1; } to { opacity: 0; transform: translateX(60px); } }`,
      round(R) {
        const set = deal(o.items, o.key, R.n), q = set[R.i], pic = art[q.pic] || ["", BP.pic(q.pic).replace("<svg", '<svg x="65" y="15" width="110" height="110"')], hide = R.level > 1; // later trips: the picture stays under its cloth until the answer
        const cloth = `<g id="qz-c"><path d="M-2-2h244v144q-14-8-30-2-16 6-31 0t-31 0-31 0-31 0-31 0-31 0-28 0z" fill="#CCBFDD" stroke="${N}" stroke-width="3"/>${p("M30 0v128M62 0v132M94 0v128M126 0v132M158 0v128M190 0v132M218 0v128", "none", 3, "#B5A6CB")}${t("?", 120, 88, 58, "#fff")}</g>`;
        const svg = R.svg(340, 232, room.back + X.map(x => room.spot(x) + room.top(x)).join("") + X.map((x, k) => `<g id="qz-j${k}">${k < R.i ? room.full(x, set[k].jar) + room.top(x) : ""}</g>`).join("") +
          `<defs><clipPath id="qz-f"><rect width="240" height="140" rx="7"/></clipPath></defs><g transform="translate(90 82)"><rect x="-6" y="-6" width="252" height="152" rx="12" fill="#C9A98A" stroke="${N}" stroke-width="3.5"/><g clip-path="url(#qz-f)"><rect width="240" height="140" fill="${room.frame}"/>${pic[0]}<g id="qz-a"></g>${hide ? cloth : ""}</g><rect width="240" height="140" rx="7" fill="none" stroke="${N}" stroke-width="3"/></g>` +
          BP.pkAt(41, 220, 76) + `<g class="qz-r" role="button" tabindex="0" aria-label="Hear the question again"><rect x="12" y="80" width="60" height="58" fill="transparent"/><path d="M20 84h44q8 0 8 8v24q0 8-8 8H47l-6 11-5-11H20q-8 0-8-8V92q0-8 8-8z" fill="#fff" stroke="${N}" stroke-width="3" stroke-linejoin="round"/><path d="M27 99h7l9-7v24l-9-7h-7z" fill="#A8CFE8" stroke="${N}" stroke-width="2.6" stroke-linejoin="round"/><path d="M49 98q4 6 0 12M55 94q7 10 0 20" fill="none" stroke="${N}" stroke-width="2.6" stroke-linecap="round"/></g>`);
        const opts = R.mix(q.a.map((a, k) => ({ v: k, html: BP.esc(a), label: a }))), one = { now: opts.map(x => x.label), q: q.q }, read = () => BP.say(say(one));
        R.msg(q.q, true); read();
        const again = svg.querySelector(".qz-r"), ask = () => { if (!R.over) { R.msg(q.q, true); read(); } }; again.addEventListener("click", ask); again.addEventListener("keydown", x => { if (x.key === "Enter" || x.key === " ") { x.preventDefault(); ask(); } });
        const word = Math.max(...q.a.flatMap(a => a.split(" ").map(w => w.length))), right = () => {
          svg.querySelector("#qz-a").innerHTML = `<g class="qz-in">${pic[1]}</g>`; const cl = svg.querySelector("#qz-c"); if (cl) cl.classList.add("qz-off");
          svg.querySelector("#qz-j" + R.i).innerHTML = `<g class="qz-drop">${room.full(X[R.i], q.jar)}</g>${room.top(X[R.i])}`;
          R.win(q.why, { star: R.level < 3 || !R.misses });
        };
        R.choices(opts, (v, b) => { if (!v) { b.classList.add("yes"); return right(); } b.disabled = true; b.classList.add("no"); R.oops(note(q, v - 1)); R.later(() => { if (!R.over) R.msg(q.q, true); }, 8000); }, "qz" + (word > 11 ? " tiny" : word > 9 ? " mid" : ""));
        R.helper(() => { R.ctl.querySelectorAll(".opt").forEach((b, k) => { if (opts[k].v) { b.disabled = true; b.classList.add("no"); } }); });
        R.sol = q.a[0];
      }
    });
  };
})();
