module.exports = () => g => {
  if (g.R.i === 4) { g.R.sol.forEach(([m, d]) => { for (let k = 0; k < m; k++) g.click(g.$(`[data-d="${d}"]`)); }); g.press("Walk"); g.advance(9000); return; }
  g.R.sol.forEach(p => { g.click(g.$(`.tg[data-c="${p[0]}"][data-r="${p[1]}"]`)); g.advance(200); }); g.advance(6000);
};
