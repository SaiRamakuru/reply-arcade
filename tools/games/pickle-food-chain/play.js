module.exports = () => g => {
  if (g.R.i === 4) { g.R.sol.forEach(([k, v]) => g.click(g.$(`.pk1[data-k="${k}"][data-v="${v}"]`))); return g.press("See what happens"); }
  if (g.R.i === 2) return g.R.sol().forEach(l => g.click(g.$(`.lk[data-l="${l}"]`)));
  g.R.sol.forEach(l => l.split(">").forEach(n => g.click(g.$(`.tk[data-n="${n}"]`))));
};
