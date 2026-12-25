module.exports = () => g => {
  if (g.R.grow) { g.click(g.$(`.cb[data-k="${g.R.sol - 1}"]`)); return g.press("Done"); }
  g.R.sol.forEach((r, j) => { r.c.forEach((c, k) => { if (Math.abs(c.x - r.x - k * 40) > 1) g.click(g.$(`.cb[data-j="${j}"][data-k="${k}"]`)); }); while (r.c.length < r.len) g.click(g.$(".bx rect")); });
  g.press("Done"); g.advance(9000); if (g.R.want !== undefined) g.click(g.$(`.wh[data-j="${g.R.want}"] rect`));
};
