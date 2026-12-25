module.exports = ({ opt }) => g => {
  if (typeof g.R.sol === "string") { opt(g, g.R.sol); return g.advance(2000); }
  for (const v of "abc") { g.click(g.$(`.pot[data-v="${v}"] rect`)); g.R.sol.filter(q => q[2] === v).forEach(([r, c]) => g.click(g.$(`.tl[data-r="${r}"][data-c="${c}"] rect`))); } g.press("Check");
};
