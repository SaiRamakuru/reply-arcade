module.exports = () => g => {
  const s = g.R.sol;
  if (s.tap) { for (let k = 0; k < 2 && !g.R.over; k++) g.click(g.$(`.dg-l[data-id="${g.R.sol.tap}"]`)); return; }
  if (s.k !== undefined) { for (let k = 0; k < 6 && !g.R.over; k++) g.click(g.$(`.dg-k[data-k="${g.R.sol.k}"]`)); return; }
  if (s.say) { for (let k = 0; k < 3 && !g.R.over; k++) g.click(g.$$(".opt")[{ y: 0, n: 1, "?": 2 }[g.R.sol.say]]); return; }
  if (s.order) { for (let k = 0; k < 5; k++) { const j = s.order().indexOf(k); if (j !== k) { g.click(g.$(`.dg-k[data-k="${j}"]`)); g.click(g.$(`.dg-k[data-k="${k}"]`)); } } return g.press("The key is fair"); }
  g.click(g.$(`[data-g="${s.step[0]}"]`)); g.slide(g.$("#ctl input"), s.step[1]); g.press("Use it");
};
