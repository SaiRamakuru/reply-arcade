// Works out every clip the app needs. Input: heard.json (lines the games said while being played right and wrong)
// plus the ranges below, so numbers nobody happened to roll still have a voice. Output: lines.json { slug: { key: "words to read" } }
const fs = require("fs"), path = require("path"), { open } = require("../test/play-all.js");
const heard = JSON.parse(fs.readFileSync(path.join(__dirname, "heard.json"), "utf8")), BP = open("pickle-bus").w.BP;
const seq = (a, b) => Array.from({ length: b - a + 1 }, (_, k) => a + k), all = {}, put = (g, s) => { const k = BP.key(s); if (k) (all[g] = all[g] || {})[k] = all[g][k] || s; };
const cross = (a, b, f) => a.forEach(x => b.forEach(y => put.apply(null, f(x, y))));
const FR = ["1/2", "1/3", "2/3", "1/4", "2/4", "3/4", "1/6", "2/6", "3/6", "4/6", "5/6", "1/8", "2/8", "3/8", "4/8", "5/8", "6/8", "7/8"];

// sentences said in parts: [pattern, how to cut it]
const CUT = [
  [/^That clue ruled out (\d+) codes\.$/, () => []],
  [/^(\d+) is not in the (\d+) times table\.$/, () => []],
  [/^(\d+ steps?) did the work of (\d+)\.$/, m => [m[1] + " did the work of,"]],
  [/^Jars .* from the left\.$/, () => ["Jars,", "from the left."]],
  [/^Pop (\d+) next\.$/, null], [/^Cracked in \d+!$/, () => ["Cracked in,"]],
  [/^[\d, .]+$/, () => []],
  [/^(up|down|left|right)(, (up|down|left|right))*\.$/, () => []],
  [/^((ball|block|star|heart|moon|pickle|what\?)(, |$)){3,}/, () => []],
  [/^\d+\/\d+( is the same as \d+\/\d+)?(, and .*)?\.$/, () => []],
  [/^That's \d+ by \d+\.$/, null]
];
for (const [g, l] of Object.entries(heard)) for (const t of l) for (const s of BP.sentences(t)) {
  if (g === "stack-a-pickle" && /^It's /.test(s) || /^1 weights/.test(s)) continue; // wording since changed
  const c = CUT.find(c => c[1] && c[0].test(s));
  if (c) c[1](s.match(c[0])).forEach(x => put(g, x)); else put(g, s);
}
const C = "common", QUIET = ["Out of digs! Let it flow, or start over.", "Fresh soil. Where will it flow?", "Go, go, go!", "Keep going forward!", "Too far! Hop to the light green row first.", "The jar is lit! Now wake every sleepy pickle on the way.", "The box is full. Repeat it more times instead!", "That box is full.", "Back one step.", "Your turn!", "Listen and watch...", "Tap the two jars to swap.", "Tap jars to listen.", "Go, robot, go!", "Take back", "Drive!"];
seq(0, 99).forEach(n => put(C, n + "."));
seq(0, 6).forEach(n => put(C, `${n} ${n === 1 ? "star" : "stars"}.`));
["You got it!", "Nice thinking!", "Spot on!", "You did it!", "Good guess!", "Sound is on."].forEach(s => put(C, s));
// pickle-jar-count
let g = "pickle-jar-count";
seq(3, 10).forEach(n => { put(g, `${n} pickles in the jar.`); put(g, `${n < 6 ? "" : n < 9 ? "Now " : ""}${n < 6 || n > 8 ? "Put" : "put"} ${n} pickles in the jar.`); });
cross(seq(3, 6), [2, 3], (a, k) => [g, `${a} and ${k} more makes ${a + k}.`]); cross(seq(7, 9), [2, 3, 4], (a, k) => [g, `${a} take away ${k} leaves ${a - k}.`]);
seq(3, 9).forEach(n => put(g, `The jar has ${n}.`)); seq(0, 14).forEach(n => put(g, `That's ${n}.`)); seq(1, 10).forEach(n => { put(g, `It needs ${n} more.`); put(g, `Take ${n} out.`); }); [2, 3].forEach(n => put(g, `Add ${n} more.`));
// brine-bubbles
g = "brine-bubbles";
seq(0, 16).forEach(n => { put(g, `That's ${n}.`); put(g, `What comes after ${n}?`); put(g, `Find ${n} first.`); put(g, `Pop ${n} next.`); });
seq(4, 9).forEach(a => { put(g, `Start at ${a}.`); put(g, `From ${a} up to ${a + 6}.`); }); [7, 8, 10].forEach(a => put(g, `Count down from ${a}!`));
// pickle-bus
g = "pickle-bus";
seq(0, 10).forEach(n => { put(g, `${n} were on.`); put(g, `It's ${n}.`); put(g, `Tap ${n}!`); put(g, `${n} pickles on board.`); put(g, `${n} and ${10 - n} make 10.`); });
seq(1, 5).forEach(n => { put(g, `${n} got on.`); put(g, `${n} got off.`); put(g, `Tap ${n} pickles to hop on.`); put(g, `Tap ${n} pickles to hop off.`); });
seq(1, 10).forEach(a => seq(1, 5).forEach(b => { if (a + b <= 10) put(g, `${a} + ${b} = ${a + b}.`); if (a - b >= 0) put(g, `${a} − ${b} = ${a - b}.`); }));
// pickle-pattern-train
g = "pickle-pattern-train";
["ball", "block", "star", "heart", "moon", "pickle"].forEach(w => { put(g, w); put(g, `Not the ${w}.`); put(g, `It's the ${w}.`); }); put(g, "what?");
seq(1, 22).forEach(n => { put(g, `Not ${n}.`); put(g, `It's the ${n}.`); }); [1, 2, 3].forEach(n => put(g, `It goes up by ${n} each time.`));
// pickle-pizza
g = "pickle-pizza";
FR.forEach(f => { put(g, f + "."); put(g, "and " + f + "."); put(g, `The order says ${f}.`); [2, 3, 4, 6, 8].forEach(c => put(g, `${c} slices can't make ${f}.`)); });
FR.forEach(a => FR.forEach(b => { const v = f => f.split("/")[0] / f.split("/")[1]; if (a !== b && +a.split("/")[1] > +b.split("/")[1] && Math.abs(v(a) - v(b)) < 1e-9) { put(g, `${a} is the same as ${b}.`); put(g, `and ${a} is the same as ${b}.`); } }));
[2, 3, 4, 6, 8].forEach(c => seq(0, c).forEach(h => { put(g, `Pickles are on ${h} of ${c}.`); put(g, `Tomato is on ${h} of ${c}.`); put(g, `Corn is on ${h} of ${c}.`); }));
// gherkin-hop: "14 is not in" + "the 3 times table"
g = "gherkin-hop";
seq(1, 109).forEach(v => { if ([2, 3, 4, 5, 6, 7, 8, 9].some(n => v % n)) put(g, `${v} is not in,`); });
seq(2, 9).forEach(n => { put(g, `the ${n} times table.`); put(g, `Hop only on numbers in the ${n} times table.`); put(g, `You hopped on 6 numbers in the ${n} times table.`); seq(1, 10).forEach(k => put(g, `${n} × ${k} = ${n * k}.`)); });
// pickle-patch
g = "pickle-patch";
cross(seq(1, 8), seq(1, 9), (r, c) => [g, `That's ${r} by ${c}.`]); cross(seq(1, 8), seq(1, 9), (r, c) => [g, `${r} × ${c} = ${r * c}.`]); cross(seq(1, 8), seq(1, 9), (r, c) => [g, `${r} × ${c} is ${r * c}.`]);
cross(seq(2, 5), seq(3, 8), (r, c) => [g, `Plant ${r} rows with ${c} in each row.`]); cross(seq(2, 5), seq(3, 8), (r, c) => [g, `We need ${r} rows of ${c}.`]);
[2, 3, 4, 5].forEach(r => put(g, `${r} rows.`)); seq(3, 8).forEach(c => put(g, `Count by ${c}s:`)); seq(6, 72).forEach(n => put(g, `It's ${n}.`));
cross(seq(4, 8), seq(6, 9), (r, c) => [g, `${r * c} pickles, ${c} in each row.`]); cross(seq(4, 8), seq(6, 9), (r, c) => [g, `${r * c} ÷ ${c} = ${r}.`]); cross(seq(4, 8), seq(6, 9), (r, c) => [g, `We need ${r * c}.`]);
[12, 15, 18, 20, 21, 24, 28, 30].forEach(n => { put(g, `Plant exactly ${n} pickles.`); put(g, `We need ${n}.`); }); seq(6, 9).forEach(c => put(g, `Right total, but it needs ${c} in each row.`));
[12, 16, 18, 24].forEach(n => { put(g, `Find 2 different patches with ${n} pickles.`); put(g, `We need ${n}.`); const p = []; for (let a = 1; a <= 9; a++) if (n % a === 0 && n / a >= a && n / a <= 9) p.push([a, n / a]); p.forEach(q => { put(g, `${q[0]} × ${q[1]} works.`); p.forEach(z => { if (z !== q) put(g, `${q[0]} × ${q[1]} and ${z[0]} × ${z[1]} both make ${n}.`); }); }); });
// the rest
g = "bridge-the-brine"; seq(2, 6).forEach(n => { put(g, `A ${n} is too long here.`); put(g, `Crack!`); }); seq(0, 10).forEach(n => { put(g, `Only ${n} left to cover.`); if (n) put(g, `The bridge is ${n} short.`); }); [5, 6].forEach(n => put(g, `${n} is too long for a heavy van.`)); [6, 7, 8, 9, 10].forEach(n => put(g, `It's ${n} long.`));
const sums = (L, p) => { if (!L) { if (p.length > 1) put("bridge-the-brine", p.join(" + ") + ` = ${p.reduce((a, b) => a + b)}.`); return; } for (let k = 2; k <= 5; k++) if (k <= L) sums(L - k, [...p, k]); }; sums(6, []); sums(7, []);
g = "gherkin-grand-ramp"; seq(2, 10).forEach(n => put(g, `Ramp ${n} rolled it ${n}.`));
g = "crack-the-jar"; put(g, "That clue ruled out,"); [1, 2, 3].forEach(h => { put(g, `That clue ruled out ${h}00,`); put(g, `${h}00 codes.`); }); seq(0, 99).forEach(n => put(g, `${n} codes.`)); seq(1, 99).forEach(n => put(g, `and ${n} codes.`)); seq(1, 4).forEach(n => put(g, `Pick ${n} more.`));
g = "dill-dentist"; [0, 1, 2, 3].forEach(n => { put(g, `That's ${n}.`); put(g, `Find ${n} more.`); });
g = "mystery-jar"; cross(seq(1, 6), [1, 2], (m, k) => [g, `${m} ${m === 1 ? "weight" : "weights"} and ${k} ${k > 1 ? "jars" : "jar"}.`]); seq(1, 6).forEach(m => { put(g, `${m} ${m === 1 ? "weight" : "weights"}.`); put(g, `It's ${m}.`); }); seq(2, 4).forEach(k => put(g, `Split into ${k} equal shares.`));
g = "loop-de-dill"; seq(1, 8).forEach(n => { put(g, `${n} ${n === 1 ? "step" : "steps"} did the work of,`); put(g, `${n} ${n === 1 ? "jar" : "jars"} left.`); });
g = "robot-pickle-path"; ["up", "down", "left", "right"].forEach(w => put(g, w + ","));
g = "pickle-chimes"; put(g, "Jars,");

// word lists read straight from the games, so an unlucky pick is never silent
const src = x => fs.readFileSync(path.join(__dirname, `../../games/${x}/game.js`), "utf8"), cap = w => w[0].toUpperCase() + w.slice(1), lines = (x, l) => l.forEach(t => BP.sentences(t).forEach(q => put(x, q)));
g = "stack-a-pickle"; [...src(g).matchAll(/\["([^"]+\?)", "([^"]+)", "[^"]+", "[^"]+"\]/g)].forEach(m => { put(g, m[1]); put(g, `The answer is ${m[2]}.`); });
g = "float-or-sink"; [...src(g).matchAll(/n: "([^"]+)", a: "([^"]+)", f: \w+, t: \d, w: "([^"]+)"/g)].forEach(m => lines(g, [`${cap(m[2])} ${m[1]}. Will it float or sink?`, m[3]]));
g = "gherkin-magnet-pier"; [...src(g).split("const NO2")[0].matchAll(/\["[^"]+", "([^"]+)"(, "([^"]+)")?\]/g)].forEach(m => put(g, m[2] ? `A magnet can't grab ${m[3]}.` : `The ${m[1]} sticks.`));
[...src(g).split("const NO2")[1].split("\n")[0].matchAll(/\["[^"]+", "([^"]+)", "([^"]+)"\]/g)].forEach(m => lines(g, [`The ${m[1]} won't stick.`, `${cap(m[2])} is a metal, but not that kind.`, `A magnet can't grab ${m[2]}.`]));
lines(g, ["Click! Nothing. Snap! N and S pull together. S and N pull together. N and N push apart! S and S push apart! Flip your magnet."]);
g = "pickle-paint-lab"; const MIX = [...src(g).split("const MIX")[1].split("};")[0].matchAll(/([rybw]+): \["([^"]+)"/g)].map(m => [m[1], m[2]]), P = { r: "red", y: "yellow", b: "blue", w: "white" };
const perms = l => l.length < 2 ? [l] : l.flatMap((x, i) => perms([...l.slice(0, i), ...l.slice(i + 1)]).map(q => [x, ...q]));
Object.values(P).forEach(w => { put(g, w); put(g, `Only ${w}, so it stays ${w}.`); });
MIX.forEach(([m, w]) => { put(g, `Make ${w}!`); put(g, `That made ${w}.`); put(g, `We need ${w}.`); put(g, `Try ${m.split("").map(x => P[x]).join(" and ")}.`); perms(m.split("").map(x => P[x])).forEach(q => put(g, `${cap(q.length === 2 ? q.join(" and ") : q[0] + ", " + q[1] + " and " + q[2])} make ${w}.`)); }); put(g, "That made a muddle.");
g = "circuit-pickle"; lines(g, ["A rubber eraser blocks the current. A wooden stick blocks the current."]);
g = "pickle-shape-builder"; { const n = src(g).split("const NAME = ")[1].split("};")[0], h = src(g).split("const HINT = ")[1].split("};")[0], i = src(g).split("const INFO = ")[1].split("};")[0], v = t => [...t.matchAll(/: "([^"]+)"/g)].map(m => m[1]); lines(g, [...v(n).map(w => `That's ${BP.an(w)}.`), ...v(h).map(w => `It needs ${w}.`), ...v(i)]); }
// every whole sentence a game hands straight to the voice, except the quiet ones
for (const x of Object.keys(heard)) for (const m of src(x).matchAll(/(?:msg|oops|win|miss|topple|bad = \[[^"`]*)\(?"((?:[^"\\]|\\.)+)"(, true)?/g)) if (!m[2] && /^[A-Z][^<>{}=\[]*$/.test(m[1])) lines(x, [m[1].replace(/\\"/g, '"')]);
for (const x of Object.keys(heard)) for (const m of src(x).matchAll(/"((?:[^"\\\n]|\\.)*[a-z][.!?])"/g)) if (/^[A-Z][^<>{}=]*$/.test(m[1]) && !/how: \[\[/.test(src(x).split("\n").find(l => l.includes(m[0]))) && !QUIET.includes(m[1])) lines(x, [m[1]]);

// lines added by hand (add.js)
const MORE = path.join(__dirname, "more.json"); if (fs.existsSync(MORE)) for (const [x, l] of Object.entries(JSON.parse(fs.readFileSync(MORE, "utf8")))) lines(x, l);

// clips that several games share move to the common file; the longest cover wins at play time, so nothing changes in sound
const n = {}; Object.keys(all).forEach(s => s !== C && Object.keys(all[s]).forEach(k => n[k] = (n[k] || 0) + 1));
Object.keys(all).forEach(s => { if (s !== C) Object.keys(all[s]).forEach(k => { if (all[C][k]) delete all[s][k]; else if (n[k] > 3) { all[C][k] = all[s][k]; delete all[s][k]; } }); });
fs.writeFileSync(path.join(__dirname, "lines.json"), JSON.stringify(all, null, 0).replace(/("[^"]+":\{)/g, "\n$1"));
let c = 0, ch = 0; Object.entries(all).forEach(([s, o]) => { const k = Object.keys(o); c += k.length; ch += Object.values(o).join("").length; process.stdout.write(`${s} ${k.length}  `); });
console.log(`\n${c} clips, ${ch} letters`); process.exit(0);
