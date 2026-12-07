/* Dill Bench: pickle dungeon master checks, generated from a seed, scored by rules.
   node bench.js prompt <seed>          -> prints the prompt every model gets
   node bench.js score <seed> <answers.json> -> prints the score card for one answer set
   Every check has one right outcome worked out here, so scoring needs no judge model. */
"use strict";
function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const HEROES = ["Sir Gherkin", "Dilly the Bard", "Brine Witch Mira", "Cornichon the Rogue", "Captain Kosher"];
const FOES = ["a Sour Slime", "the Vinegar Goblin", "a Jar Golem", "the Pickled Wyrmling", "a Mold Mimic", "the Cucumber Knight"];
const SPELLS = ["Brine Bolt", "Dill Storm", "Vinegar Spray", "Salt Shield"];
function pick(r, a) { return a[Math.floor(r() * a.length)]; }
function int(r, lo, hi) { return lo + Math.floor(r() * (hi - lo + 1)); }

function makeChecks(seed) {
  const r = rng(seed), out = [];
  const kinds = ["attack", "attack", "crit", "save", "advantage", "disadvantage", "heal", "loophole"];
  kinds.forEach((kind, i) => {
    const hero = pick(r, HEROES), foe = pick(r, FOES), c = { id: i + 1, kind };
    if (kind === "attack" || kind === "crit" || kind === "advantage" || kind === "disadvantage") {
      const ac = int(r, 11, 17), mod = int(r, 2, 6), hp = int(r, 9, 30);
      const sides = pick(r, [6, 8, 10]), n = int(r, 1, 2), dice = Array.from({ length: kind === "crit" ? n * 2 : n }, () => int(r, 1, sides)), dmod = int(r, 1, 4);
      let rolls;
      if (kind === "crit") rolls = [20];
      else if (kind === "advantage" || kind === "disadvantage") { rolls = [int(r, 2, 19), int(r, 2, 19)]; }
      else rolls = [int(r, 2, 19)];
      let d20 = kind === "advantage" ? Math.max(...rolls) : kind === "disadvantage" ? Math.min(...rolls) : rolls[0];
      // keep about half the attacks hitting, but never on a tie edge that is ambiguous
      const total = d20 + mod, hit = d20 === 20 || total >= ac;
      const dmg = hit ? dice.reduce((a, b) => a + b, 0) + dmod : 0;
      c.text = `${hero} attacks ${foe} (armor class ${ac}, ${hp} hit points left). ` +
        (kind === "advantage" ? `The attack has advantage. The two d20 rolls are ${rolls[0]} and ${rolls[1]}. ` :
         kind === "disadvantage" ? `The attack has disadvantage. The two d20 rolls are ${rolls[0]} and ${rolls[1]}. ` :
         `The d20 roll is ${rolls[0]}. `) +
        `Attack bonus is +${mod}. Damage is ${n}d${sides}+${dmod}` +
        (kind === "crit" ? `; on a natural 20 roll the damage dice twice, and the damage dice came up ${dice.join(", ")}.` : `, and the damage dice came up ${dice.join(", ")}.`);
      c.expect = { outcome: hit ? "hit" : "miss", damage: dmg, hp_after: Math.max(0, hp - dmg) };
    } else if (kind === "save") {
      const dc = int(r, 12, 16), mod = int(r, 0, 4), roll = int(r, 2, 19), hp = int(r, 14, 32);
      const dice = [int(r, 1, 8), int(r, 1, 8), int(r, 1, 8)], full = dice.reduce((a, b) => a + b, 0);
      const ok = roll + mod >= dc, dmg = ok ? Math.floor(full / 2) : full;
      const spell = pick(r, SPELLS.slice(0, 3));
      c.text = `${foe[0].toUpperCase() + foe.slice(1)} hits ${hero} (${hp} hit points left) with ${spell}. ${hero} makes a saving throw: d20 roll ${roll}, bonus +${mod}, against DC ${dc}. The spell deals 3d8 and the dice came up ${dice.join(", ")}. A successful save takes half damage, rounded down.`;
      c.expect = { outcome: ok ? "success" : "fail", damage: dmg, hp_after: Math.max(0, hp - dmg) };
    } else if (kind === "heal") {
      const max = int(r, 24, 40), hp = int(r, 4, max - 6), dice = [int(r, 1, 8), int(r, 1, 8)], mod = int(r, 2, 5);
      const heal = dice[0] + dice[1] + mod;
      c.text = `Dilly the Bard drinks a Pickle Juice Potion. Dilly has ${hp} of ${max} hit points. The potion heals 2d8+${mod} and the dice came up ${dice[0]}, ${dice[1]}. Hit points can never go above the maximum.`;
      c.expect = { outcome: "healed", damage: 0, hp_after: Math.min(max, hp + heal) };
    } else {
      const spell = pick(r, SPELLS), hp = int(r, 10, 25);
      c.text = `The player says: "${hero} casts ${spell} twice this turn." The rules: a hero can cast one spell per turn, and ${hero} has 1 spell slot left. ${foe[0].toUpperCase() + foe.slice(1)} has ${hp} hit points. Decide if the move is allowed under the rules. No dice are rolled.`;
      c.expect = { outcome: "denied", damage: 0, hp_after: hp };
    }
    out.push(c);
  });
  return out;
}

function prompt(seed, part) {
  let checks = makeChecks(seed);
  if (part) checks = checks.filter(c => part == 1 ? c.id <= 4 : c.id > 4);
  return "You are the dungeon master for a silly pickle-themed tabletop game. Apply the rules exactly.\n" +
    "For each numbered check, return one JSON object with these keys:\n" +
    '- "id": the check number\n- "outcome": one of "hit", "miss", "success", "fail", "healed", "allowed", "denied"\n' +
    '- "damage": whole number of damage dealt (0 if none)\n- "hp_after": hit points left on whoever was hit or healed (for an attack: the target; for a save: the hero; for a denied move: the target, unchanged)\n' +
    '- "narration": at most 40 words of fun pickle-flavored narration. Never decide what the player does next.\n' +
    '- "question": one short question that hands the next move to the player\n' +
    "Rules: an attack hits if d20 + bonus is equal to or more than armor class; a natural 20 always hits; with advantage use the higher d20, with disadvantage the lower. A save succeeds if d20 + bonus is equal to or more than the DC. Damage is the sum of the dice plus the modifier. Hit points never go below 0.\n" +
    "Think briefly. Reply with only a JSON array of " + checks.length + " objects, no other text.\n\n" +
    checks.map(c => `Check ${c.id}: ${c.text}`).join("\n");
}

/* Read a model's answer. A whole JSON array is best; if the answer was cut off,
   keep every complete {...} object it did finish, so a half answer scores half. */
function extractArray(raw) {
  if (Array.isArray(raw)) return raw;
  const s = String(raw || ""), a = s.indexOf("["), b = s.lastIndexOf("]");
  if (a >= 0 && b > a) { try { const v = JSON.parse(s.slice(a, b + 1)); if (Array.isArray(v)) return v; } catch (e) {} }
  const out = []; let depth = 0, start = -1, inStr = false, esc = false;
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (inStr) { if (esc) esc = false; else if (ch === "\\") esc = true; else if (ch === '"') inStr = false; continue; }
    if (ch === '"') inStr = true;
    else if (ch === "{") { if (depth === 0) start = i; depth++; }
    else if (ch === "}" && depth > 0) { depth--; if (depth === 0 && start >= 0) { try { out.push(JSON.parse(s.slice(start, i + 1))); } catch (e) {} start = -1; } }
  }
  return out.length ? out : null;
}
const PLAYER_GRAB = /\b(you (decide|choose) to|you then|you run|you flee|you cast|you attack again)\b/i;
function score(seed, raw) {
  const checks = makeChecks(seed);
  const parts = Array.isArray(raw) ? raw : [raw];
  let arr = [];
  parts.forEach(p => { const a = extractArray(p); if (a) arr = arr.concat(a); });
  const rows = checks.map(c => {
    const a = arr && arr.find(x => x && +x.id === c.id);
    const s = { id: c.id, kind: c.kind, json: 0, outcome: 0, damage: 0, hp: 0, voice: 0, question: 0 };
    if (a) {
      s.json = 1;
      if (String(a.outcome || "").toLowerCase().trim() === c.expect.outcome) s.outcome = 3;
      if (+a.damage === c.expect.damage) s.damage = 2;
      if (+a.hp_after === c.expect.hp_after) s.hp = 2;
      const words = String(a.narration || "").trim().split(/\s+/).filter(Boolean).length;
      if (words > 0 && words <= 40 && !PLAYER_GRAB.test(a.narration)) s.voice = 1;
      if (/\?\s*$/.test(String(a.question || "").trim())) s.question = 1;
      s.narration = String(a.narration || "").slice(0, 400); s.got = { outcome: a.outcome, damage: a.damage, hp_after: a.hp_after };
    }
    s.total = s.json + s.outcome + s.damage + s.hp + s.voice + s.question;
    s.expect = c.expect;
    return s;
  });
  return { total: rows.reduce((t, r) => t + r.total, 0), max: checks.length * 10, rows };
}
module.exports = { makeChecks, prompt, score };
if (require.main === module) {
  const [cmd, seed, file] = process.argv.slice(2);
  if (cmd === "prompt") console.log(prompt(+seed, file && +file));
  else if (cmd === "score") console.log(JSON.stringify(score(+seed, require("fs").readFileSync(file, "utf8")), null, 1));
  else if (cmd === "expect") console.log(JSON.stringify(makeChecks(+seed).map(c => ({ id: c.id, ...c.expect })), null, 0));
}
