module.exports = ({ opt }) => g => {
  const s = g.R.sol, i = g.$$("#ctl input");
  if (s.peel) { g.slide(i[0], 100); g.slide(i[1], 100); g.press("No gaps left"); return g.click(g.$(`.mf-z[data-z="${g.R.sol.zone}"]`)); }
  if (s.slide !== undefined) { g.slide(i[0], s.slide); return g.press(s.tap); }
  if (s.n) { g.slide(i[0], s.n); g.press("Pour them in"); return g.advance(9000); }
  if (s.pick) { s.all.forEach(id => g.click(g.$(`.mf-c[data-id="${id}"]`))); g.advance(2000); return opt(g, s.pick); }
  for (let k = 0; k < 4 && !g.R.over; k++) { const m = g.R.sol.map; g.click(g.$(".mf-j")); g.click(g.$(`.mf-m[data-m="${m}"]`)); }
};
