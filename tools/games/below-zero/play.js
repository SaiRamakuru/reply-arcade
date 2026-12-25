module.exports = () => g => {
  if (g.R.i === 2) { g.slide(g.$("#ctl input"), g.R.sol); g.press("Lower it"); return g.advance(6000); }
  for (let k = Math.abs(g.R.sol); k; k--) g.press(g.R.sol > 0 ? "flag up 1" : "flag down 1"); g.press("Go"); g.advance(9000);
};
