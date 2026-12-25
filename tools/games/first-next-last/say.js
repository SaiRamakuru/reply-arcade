// every order of every job is acted out here, so each funny ending has its line
const perms = a => a.length < 2 ? [a] : a.flatMap((x, k) => perms([...a.slice(0, k), ...a.slice(k + 1)]).map(p => [x, ...p]));
module.exports = ({ BP }) => { const { JOBS, FILMS } = BP.fnl, low = s => s[0].toLowerCase() + s.slice(1), out = ["First.", "Next.", "Last.", "What comes first?", "Something is out of order.", "That picture is from another story.", "Wait. That goes backwards.", "Here's the order."];
  for (const f of FILMS) out.push(f.hi, f.win);
  for (const j of Object.values(JOBS)) { out.push(j.hi, j.win, ...Object.values(j.say)); for (const n in j.by) for (const p of perms(j.by[n])) { const s = { n: +n }; for (const a of p) { const why = j.act(s, a); if (why) { out.push(why); break; } } } }
  return out; };
