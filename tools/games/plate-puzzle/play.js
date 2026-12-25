module.exports = () => g => {
  const R = g.R, s = R.sol, i = g.$$("#ctl input");
  if (s.slide !== undefined) { g.slide(i[0], s.slide); g.slide(i[1], 0); return g.press("Check the fit"); }
  if (s.move) return s.move.forEach(([a, b]) => { g.click(g.$(a)); g.click(g.$(b)); });
  if (s.set !== undefined) { g.slide(i[0], s.set); g.press("Let time pass"); for (let k = 0; k < 90 && !R.over; k++) g.advance(100); return; }
  for (let k = 0; k < 4 && !R.over; k++) { g.click(g.$(`[data-m="${s.need()}"]`)); for (let t = 0; t < 70 && !R.over; t++) g.advance(100); }
};
