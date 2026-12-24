/* Where's Dilly? (Sprout, ages 4 to 6): hear a place word, find Dilly there or put Dilly there. Left and right are as the child sees them.
   Eight scenes, each with a thing to be on or under and a wide thing to be behind. Any of eight things to be in can stand in any scene, and every picture also comes the other way round. */
(function () {
  "use strict";
  const BP = window.BP, N = BP.NAVY, J = `stroke="${N}" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round"`, T = "#C9A98A";
  const p = (d, f, w) => `<path d="${d}" fill="${f || "none"}" ${w ? J.replace("3.4", w) : J}/>`, r = (x, y, w, h, q, f) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}" fill="${f}" ${J}/>`, soft = (d, c, w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  /* Each scene: n: [a thing with room on it and under it, a wide thing to hide behind]. a: where Dilly stands on the first. b: and behind the second. */
  const S = {
    kitchen: { n: ["table", "plant"], a: 148, b: 170, bg: `<path d="M0 0h340v186H0z" fill="#FBEFD9"/>` + soft("M0 40h340M0 84h340M0 128h340M44 0v186M108 0v186M172 0v186M236 0v186M300 0v186", "#F3E1C1", 3) + r(196, 18, 104, 84, 6, "#DCEBF5") + p("M248 18v84M196 60h104", 0, 3) + p("M188 104h120", 0, 6) + `<path d="M0 186h340v118H0z" fill="#E9D3BC"/>` + p("M0 186h340", 0, 3) + soft("M20 262h70M212 290h60M150 200h40", "#DCC1A4", 4),
      A: p("M36 158v74M140 158v74", 0, 9) + p("M36 158v74M140 158v74", 0, 3.4).replace(N, T) + r(18, 148, 140, 13, 5, T) + r(118, 126, 20, 22, 4, "#A8CFE8") + p("M138 131q9 0 9 6t-9 6", 0, 3) + BP.picAt("apple", 42, 135, 27),
      C: p("M250 210Q196 214 212 176q-8-26 20-22 18-14 36 0 28-4 20 22 16 38-38 34z", "#A9C79A") + p("M250 208v-34M250 196l-18-14M250 190l18-12", 0, 2.6) + p("M226 200h48l-6 34h-36z", "#D9776C") },
    garden: { n: ["bench", "bush"], a: 162, b: 166, bg: `<path d="M0 0h340v200H0z" fill="#DCEBF5"/>` + BP.picAt("sun", 34, 34, 46) + `<path d="M0 150q90-46 180-12t160-10v80H0z" fill="#C9DDBB"/>` + [178, 206, 234, 262, 290, 318].map(x => p(`M${x} 176V112l9-9 9 9v64z`, "#FBF7EE", 2.6)).join("") + p("M170 130h170M170 156h170", 0, 2.6) + `<path d="M0 176h340v128H0z" fill="#B7D0A6"/>` + soft("M24 262l4-9 4 9M196 292l4-9 4 9M302 252l4-9 4 9M60 288l4-9 4 9", "#7FA372", 3),
      A: p("M34 172v60M142 172v60M34 162v-50M142 162v-50", 0, 8) + p("M34 172v60M142 172v60M34 162v-50M142 162v-50", 0, 3).replace(N, T) + r(22, 112, 132, 13, 5, "#E2C7AB") + r(22, 134, 132, 13, 5, "#E2C7AB") + r(16, 162, 144, 13, 5, T),
      C: p("M206 232Q190 206 212 194q-4-26 22-26 8-16 28-6 24-6 26 20 24 12 6 50z", "#8DB87A") + [[228, 196], [262, 186], [280, 212], [244, 216]].map(q => `<circle cx="${q[0]}" cy="${q[1]}" r="5" fill="#F2B8A0" stroke="${N}" stroke-width="2.4"/>`).join("") },
    playroom: { n: ["bed", "ball"], a: 160, b: 173, bg: `<path d="M0 0h340v186H0z" fill="#E9E3F1"/>` + soft("M34 0v186M102 0v186M170 0v186M238 0v186M306 0v186", "#DDD4E9", 9) + r(200, 22, 62, 52, 4, "#FBF7EE") + BP.picAt("rocket", 231, 48, 38) + r(280, 38, 44, 40, 4, "#FBF7EE") + BP.picAt("moon", 302, 58, 28) + `<path d="M0 186h340v118H0z" fill="#E5D2B3"/>` + p("M0 186h340", 0, 3) + `<ellipse cx="180" cy="262" rx="150" ry="34" fill="#CFE2EE"/>`,
      A: p("M16 232V112M160 232v-72", 0, 9) + p("M16 232V112M160 232v-72", 0, 3.4).replace(N, T) + r(20, 144, 36, 18, 8, "#fff") + p("M16 160h144v20H16z", "#A8CFE8") + p("M58 160h102v26q-13 8-26 0-13 8-26 0-13 8-25 0-13 8-25 0z", "#CCBFDD"),
      C: `<circle cx="250" cy="194" r="39" fill="#F2B8A0" ${J}/>` + p("M213 184q38 18 74 0M250 155q-20 38 0 78", 0, 3) + `<circle cx="250" cy="194" r="39" fill="none" ${J}/>` },
    beach: { n: ["dock", "sandcastle"], a: 150, b: 179, bg: `<path d="M0 0h340v130H0z" fill="#E6F1F8"/>` + BP.picAt("sun", 306, 32, 44) + p("M180 62q12-14 24 0h20q-2 13-14 13h-36q-10-2-8-11 6-6 14-2z", "#fff", 0.1).replace(`stroke-width="0.1"`, `stroke-width="0"`) + `<path d="M0 112h340v90H0z" fill="#A8CFE8"/><path d="M0 184q80-14 170-4t170-8v132H0z" fill="#F3E3C2"/>` + soft("M190 128h34M262 144h40M176 156h28", "#DCEBF5", 4) + BP.picAt("boat", 218, 106, 40) + soft("M24 280h22M196 288h18M310 262h14", "#DCC79E", 4),
      A: p("M30 160v74M138 160v74", 0, 11) + p("M30 160v74M138 160v74", 0, 5).replace(N, T) + p("M-6 150h162v13H-6z", "#D9BC9B") + p("M24 151v11M56 151v11M88 151v11M120 151v11", 0, 2.4),
      C: p("M210 232v-46h16v-8h8v8h8v-22h16v22h8v-8h8v8h16v46z", "#E7C98F") + p("M240 232v-16q10-12 20 0v16z", T, 3) + p("M250 164v-20l16 6-16 7", "#D9776C", 3) + p("M210 192h32M258 192h32", 0, 2.4) },
    forest: { n: ["bridge", "mushroom"], a: 153, b: 164, bg: `<path d="M0 0h340v190H0z" fill="#DDEBE0"/>` + BP.picAt("forest", 60, 74, 96) + BP.picAt("forest", 210, 70, 84) + BP.picAt("tree", 300, 84, 100) + `<path d="M0 176q90-30 180-6t160-8v142H0z" fill="#B7D0A6"/>` + soft("M-10 210q50-12 100 6t90 60 70 40", "#A8CFE8", 44) + soft("M30 210h26M110 224h20", "#DCEBF5", 4),
      A: p("M18 210q4-46 72-46t72 46", 0, 15) + p("M18 210q4-46 72-46t72 46", 0, 8).replace(N, T) + p("M20 192v-52M54 168v-42M126 168v-42M160 192v-52M18 144q30-22 72-22t72 22", 0, 6) + p("M20 192v-52M54 168v-42M126 168v-42M160 192v-52M18 144q30-22 72-22t72 22", 0, 2).replace(N, "#E2C7AB"),
      C: p("M234 234q6-24 2-44h28q-4 20 2 44z", "#FBF3E3") + p("M204 194q2-46 46-46t46 46q-46 12-92 0z", "#D9776C") + [[228, 176, 7], [252, 164, 8], [276, 180, 6]].map(q => `<circle cx="${q[0]}" cy="${q[1]}" r="${q[2]}" fill="#fff"/>`).join("") },
    park: { n: ["slide", "rock"], a: 128, b: 178, bg: `<path d="M0 0h340v200H0z" fill="#DCEBF5"/>` + BP.picAt("cloud", 236, 50, 60) + `<path d="M0 156q90-40 180-10t160-12v80H0z" fill="#C9DDBB"/><path d="M0 184h340v120H0z" fill="#CFDDA9"/>` + BP.picAt("tree", 308, 128, 84) + soft("M200 280l4-9 4 9M300 262l4-9 4 9M30 276l4-9 4 9", "#7FA372", 3),
      A: p("M44 232V128M44 152h-20M44 176h-20M44 200h-20M24 232V128", 0, 6) + p("M112 128Q132 134 140 180t26 48h14", 0, 15) + p("M112 128Q132 134 140 180t26 48h14", 0, 8).replace(N, "#A8CFE8") + p("M112 134v98", 0, 6) + r(18, 126, 100, 12, 5, "#F2B8A0") + p("M22 126v-30h22M112 126v-26", 0, 4),
      C: p("M206 234q-8-34 12-50 14-24 40-14 28 0 34 32 8 14 2 32z", "#9FB3C2") + p("M236 184l12 20-10 14M266 178l-4 20", 0, 3) },
    farm: { n: ["cart", "haystack"], a: 160, b: 166, bg: `<path d="M0 0h340v190H0z" fill="#F6EAD9"/>` + BP.picAt("sun", 300, 40, 44) + `<path d="M0 150q90-34 180-8t160-10v80H0z" fill="#E9D79B"/><path d="M0 182h340v122H0z" fill="#D6BC97"/>` + p("M60 146V92l34-26 34 26v54z", "#D9776C", 3) + p("M82 146v-32h24v32M82 114l24 32M106 114l-24 32", "#fff", 2.6) + soft("M204 284h40M20 272h40M300 260h26", "#BC9C72", 4),
      A: r(14, 160, 146, 16, 4, "#A8CFE8") + p("M160 168h20", 0, 6) + p("M36 176v34M144 176v34", 0, 6) + [36, 144].map(x => `<circle cx="${x}" cy="214" r="20" fill="#fff" ${J}/><circle cx="${x}" cy="214" r="4" fill="${N}"/>` + p(`M${x - 18} 214h36M${x} 196v36`, 0, 2.6)).join(""),
      C: p("M206 234q-6-40 16-60 26-20 54 0 24 22 18 60z", "#F0D58A") + soft("M224 190l10 10M250 174l4 12M272 194l-8 10M228 218l10-6M262 220l12-4M246 204l8 4", "#C9A24E", 4) },
    school: { n: ["desk", "board"], a: 158, b: 166, bg: `<path d="M0 0h340v186H0z" fill="#E3EDDC"/>` + r(120, 18, 100, 62, 4, "#A8CFE8") + p("M170 18v62M120 49h100", 0, 3) + BP.picAt("clock", 296, 46, 48) + BP.picAt("rainbow", 40, 52, 50) + `<path d="M0 186h340v118H0z" fill="#DEC7A4"/>` + p("M0 186h340", 0, 3) + soft("M20 262h70M210 288h60M150 206h40", "#CDB48E", 4),
      A: p("M32 170v62M148 170v62", 0, 8) + p("M32 170v62M148 170v62", 0, 3).replace(N, "#D9BC9B") + r(20, 158, 140, 15, 4, "#D9BC9B") + r(26, 138, 30, 20, 3, "#D9776C") + r(30, 126, 24, 12, 3, "#F6DE8D") + p("M136 158v-20M144 158v-24", 0, 4),
      C: p("M220 172l-12 62M280 172l12 62", 0, 7) + r(206, 160, 88, 56, 4, "#5F7F78") + p("M222 202V182l6 10 6-10v20", 0, 3.4).replace(N, "#fff") + `<circle cx="264" cy="190" r="11" fill="none" stroke="#fff" stroke-width="3.4"/>` }
  };
  /* things to be in: the back of each, then its front, so Dilly stands between the two */
  const IN = {
    "pot": [p("M102 258h52v14h-52z", "#5B7488"), p("M98 264q-10-1-10 8M158 264q10-1 10 8", 0, 4) + p("M100 262h56v25q0 9-9 9h-38q-9 0-9-9z", "#9FB3C2")],
    "flower pot": [p("M104 256h48v14h-48z", "#8A6048"), p("M98 256h60v12H98zM103 268h50l-6 28h-38z", "#E09A7C")],
    "toy box": [p("M100 254h56v14h-56z", "#8D6F9C"), r(96, 262, 64, 34, 5, "#F6DE8D") + BP.picAt("star", 128, 279, 24)],
    "pail": [p("M102 256h52v14h-52z", "#6E9DBC"), p("M100 262h56l-7 34h-42z", "#A8CFE8") + p("M103 274q25 7 50 0", 0, 2.6)],
    basket: [p("M96 266Q128 206 160 266", 0, 9) + p("M96 266Q128 206 160 266", 0, 4).replace(N, T) + p("M100 256h56v14h-56z", "#8A6048"), p("M94 262h68l-9 34h-50z", T) + p("M98 274h60M102 286h52M114 262l4 34M142 262l-4 34M128 262v34", 0, 2.4)],
    box: [p("M98 262l12-14h36l12 14z", "#A8835F"), p("M98 262l-14 12M158 262l14 12", 0, 4) + r(98, 262, 60, 34, 2, "#D9BC94") + p("M120 262v10h16v-10", "#EAD9B8", 2.6)],
    hat: [`<ellipse cx="128" cy="262" rx="38" ry="8" fill="#5B7488" ${J}/>`, p("M90 262q38 14 76 0 2 6-8 8l-4 26h-52l-4-26q-10-2-8-8z", "#CCBFDD") + p("M99 276q29 8 58 0", 0, 5).replace(N, "#D9776C")],
    cup: [`<ellipse cx="126" cy="260" rx="30" ry="7" fill="#EAF4F8" ${J}/>`, p("M155 268q18-2 16 12-2 10-20 8", 0, 5) + p("M96 260q30 13 60 0l-4 30q-2 6-8 6h-36q-6 0-8-6z", "#F6DE8D") + p("M112 280q14 8 28 0", 0, 3)]
  };
  // where Dilly stands (feet) and where the ring sits
  const at = (s, k) => ({ on: [90, S[s].a, 90, S[s].a - 23], under: [90, 232, 90, 208], over: [90, 88, 90, 58], in: [128, 275, 128, 254], bl: [66, 296, 66, 273], br: [186, 296, 186, 273], next: [186, 296, 186, 273], behind: [250, S[s].b, 250, S[s].b - 33], front: [250, 268, 250, 246], cl: [184, 234, 184, 210], cr: [314, 234, 314, 210], btw: [184, 234, 184, 210] })[k];
  const say = (n, k) => { const [a, b, c] = n; return ({ on: `On the ${a}.`, under: `Under the ${a}.`, over: `Over the ${a}.`, in: `In the ${b}.`, bl: `To the left of the ${b}.`, br: `To the right of the ${b}.`, next: `Next to the ${b}.`, behind: `Behind the ${c}.`, front: `In front of the ${c}.`, cl: `To the left of the ${c}.`, cr: `To the right of the ${c}.`, btw: `Between the ${a} and the ${c}.` })[k]; };
  // which places can be tapped, and which are asked for
  const RD = [{ show: ["on", "under", "in", "over"], ask: ["on", "under", "in"] }, { show: ["behind", "front", "btw", "in"], ask: ["behind", "front", "btw"] }, { put: 1, show: ["over", "next", "btw", "under"], ask: ["over", "next", "btw"] }, { put: 1, show: ["bl", "br", "cl", "cr"], ask: ["bl", "br", "cl", "cr"] }];
  BP.run({
    key: "pwd", title: "Where's Dilly?", per: 4, grace: 3,
    how: [["👂", "Listen. The voice says where Dilly is."], ["🥒", "Tap that place and see if Dilly pops up."], ["✋", "Sometimes you put Dilly there yourself."]],
    css: `.wd-d { cursor: grab; } .wd .rg { transform-box: fill-box; transform-origin: center; transition: transform .2s; } .wd:active .rg, .wd.on .rg { transform: scale(1.25); }`,
    round(R) {
      const n0 = R.n, s = Object.keys(S)[(n0 * 3 + R.i * 2 + (n0 >> 3)) % 8], c = S[s], bn = Object.keys(IN)[(n0 * 5 + R.i * 3 + (n0 >> 2)) % 8], flip = (n0 + R.i + (n0 >> 3)) % 2, name = [c.n[0], bn, c.n[1]], swap = { bl: "br", br: "bl", cl: "cr", cr: "cl" }, F = x => (flip ? 340 - x : x);
      // the words for a place, seen from where the child sits: in a picture turned round, left and right change places
      const say2 = k => say(name, flip && swap[k] ? swap[k] : k), low = q => q[0].toLowerCase() + q.slice(1), rd = RD[R.i], more = R.level > 1, put = rd.put, show = more && R.i < 3 ? [...new Set([...rd.show, "on", "under", "in", "front", "behind"])] : rd.show;
      const asks = R.mix(rd.ask).slice(0, 3); if (more) asks.push(R.pick(R.i < 3 ? show.filter(k => !asks.includes(k) && (put ? ["over", "next", "btw"] : ["over"]).indexOf(k) < 0 && (put ? k === "in" : 1)) : rd.ask.filter(k => !asks.includes(k))));
      let n = 0, busy = false, show2 = false; const dilly = (k, face, dy) => { const [x1, y] = at(s, k), x = x1, h = k === "over" ? 36 : k === "in" || k === "under" ? 46 : 50, up = y + (dy || 0); return (k === "over" ? p(`M${x} ${up - 34}q5-6 0-12`, 0, 2.4) + `<ellipse cx="${x}" cy="${up - 62}" rx="14" ry="16" fill="#D9776C" ${J}/>` : "") + BP.pkAt(x, up, h, { face: face || "smile" }); };
      const L = ks => ks.map(k => `<g data-l="${k}"></g>`).join("");
      const svg = R.svg(340, 304, `<g ${flip ? 'transform="translate(340 0) scale(-1 1)"' : ""}>` + c.bg + L(["over", "behind"]) + (c.n[0] === "bed" || c.n[0] === "bridge" || c.n[0] === "cart" ? L(["under"]) + c.A : c.A + L(["under"])) + L(["on"]) + c.C + L(["cl", "cr", "btw", "front"]) + IN[bn][0] + L(["in"]) + IN[bn][1] + L(["bl", "br", "next"]) + `</g><g id="ar"></g>` +
        show.map(k => { const q = at(s, k); return `<g class="wd" data-k="${k}" tabindex="0" role="button" aria-label="${say2(k)}"><circle cx="${F(q[2])}" cy="${q[3]}" r="31" fill="transparent"/><circle class="rg" cx="${F(q[2])}" cy="${q[3]}" r="24" fill="#fff" fill-opacity="${R.level > 2 ? 0 : .5}" stroke="${N}" stroke-opacity="${R.level > 2 ? 0 : 1}" stroke-width="3" stroke-dasharray="2 7" stroke-linecap="round"/></g>`; }).join("") +
        (put ? `<ellipse cx="${F(312)}" cy="292" rx="26" ry="8" fill="#F2B8A0" stroke="${N}" stroke-width="3"/><g class="wd-d" id="dilly" tabindex="0" role="button" aria-label="Dilly"><rect x="${F(312) - 28}" y="238" width="56" height="64" fill="transparent"/>${BP.pkAt(F(312), 293, 50)}</g>` : ""));
      const spot = k => svg.querySelector(`[data-l="${k}"]`), me = svg.querySelector("#dilly"), ask = () => `${put ? "Put Dilly here." : "Find Dilly."} ${say2(asks[n])}`, ring = (k, on) => { svg.querySelector(`.wd[data-k="${k}"] .rg`).style.opacity = on ? "" : 0; };
      function pop(k, face, then) { let t = 0; ring(k, false); if (me) me.style.display = "none"; R.loop(dt => { t = Math.min(1, t + dt * 3.2); spot(k).innerHTML = dilly(k, face, (1 - t) * (1 - t) * 14); if (t >= 1) { then(); return false; } }); }
      const away = k => { spot(k).innerHTML = ""; ring(k, true); if (me) me.style.display = ""; busy = false; };
      function arrow(k) { // the way to go from the thing it's beside
        const [x0, , , y] = at(s, k), x = F(x0), from = F(k[0] === "b" ? 128 : 250), d = Math.sign(x - from), y2 = k[0] === "b" ? 240 : 168; svg.querySelector("#ar").innerHTML = `<path d="M${from - d * 14} ${y2}h${d * 52}m${-d * 13}-11l${d * 13} 11 ${-d * 13} 11" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/><path d="M${from - d * 14} ${y2}h${d * 52}m${-d * 13}-11l${d * 13} 11 ${-d * 13} 11" fill="none" stroke="${N}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
      }
      const next = () => { svg.querySelector("#ar").innerHTML = ""; if (R.i === 3 && n === 0 && R.level === 1) arrow(asks[0]); R.msg(ask()); };
      function go(k) {
        if (busy || R.over) return; busy = true; const want = asks[n];
        if (k !== want) {
          if (put) pop(k, "wow", () => {}); else ring(k, false); R.oops(`${say2(k)} Not there. ${ask()}`); if (R.i === 3) arrow(want); R.later(() => away(k), 1500); return;
        }
        BP.tone(480 + n * 90, .16, { type: "triangle" }); svg.querySelector("#ar").innerHTML = "";
        pop(k, "smile", () => {
          n++; if (n === asks.length) return R.later(() => R.win(["On is on top. Under is down below.", "Behind is at the back. In front is closer to you.", "Between means one thing on each side.", "Left is one side. Right is the other side."][R.i]), 350);
          R.msg(put ? "That's the spot!" : "There's Dilly!"); R.later(() => { away(k); next(); if (show2) R.later(() => go(asks[n]), 1400); }, 1500);
        });
      }
      svg.querySelectorAll(".wd").forEach(el => { if (!put) el.addEventListener("click", () => go(el.dataset.k)); el.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(el.dataset.k); } }); });
      if (put) BP.piece(me, { spots: ".wd", can: () => !R.over && !busy, drop: q => go(q.dataset.k) });
      next(); R.button("Say it again", () => { if (!busy) BP.say(ask()); }, "quiet"); R.helper(() => { show2 = true; const f = () => { if (busy) R.later(f, 400); else go(asks[n]); }; f(); }); // Show me finds all that are left
      R.sol = asks;
    }
  });
})();
