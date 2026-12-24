module.exports = () => g => {
  const s = g.R.sol;
  if (g.R.i < 3) g.click(g.$$(".opt")[s - 1]);
  else if (g.R.i === 3) { const [n, d] = s(); for (let k = 0; k < n; k++) { g.click(g.$(`[data-d="${d}"]`)); g.advance(2000); } }
  else g.click(g.$$(".opt")[s]);
  g.advance(6000);
};
