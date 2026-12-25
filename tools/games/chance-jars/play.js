module.exports = () => g => {
  const s = g.R.sol;
  if (g.R.i === 0) { g.slide(g.$("#ctl input"), s); for (let k = 0; k < 4; k++) { g.press("Draw 10"); g.advance(2500); } return; }
  if (g.R.i === 2) { g.$$("#ctl input").forEach((e, k) => g.slide(e, s[k])); g.press("Test it"); return g.advance(3500); }
  g.click(g.$(`.jr[data-k="${s}"] rect`)); g.advance(4000);
};
