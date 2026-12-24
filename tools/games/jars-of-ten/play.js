module.exports = ({ opt }) => g => {
  if (g.R.i === 0) { for (let k = 0; k < g.R.need; k++) g.click(g.$(".fill rect")); return opt(g, g.R.sol); }
  g.R.sol.forEach((n, k) => { for (let j = 0; j < n; j++) g.click(g.$(`.ld[data-k="${k}"] rect`)); }); g.press("Drive off"); g.advance(900);
};
