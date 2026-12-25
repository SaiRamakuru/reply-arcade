module.exports = () => g => {
  let s, k = 0; while (!g.R.over && (s = g.R.sol()) && k++ < 14) { g.click(g.$(`.hf[data-key="${s[1]}"]`)); g.click(g.$(`.hole[data-id="${s[0]}"]`)); }
  g.advance(1300); if (!g.R.over) { g.click(g.$(".pf")); g.click(g.$(".land path")); }
};
