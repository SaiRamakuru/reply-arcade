module.exports = () => g => {
  const s = g.R.sol, dye = l => { l.forEach((c, k) => { g.click(g.$(`.ff-c[data-k="${k}"]`)); g.click(g.$(`.ff-p[data-c="${c}"]`)); }); g.press("Check it"); };
  if (g.R.i < 2) { g.slide(g.$("#ctl input"), s.parts); dye(s.dye); } else if (g.R.i === 2) { g.$$("#ctl input").forEach((e, k) => g.slide(e, s[k])); g.press("Check it"); } else if (g.R.i === 3) dye(s.dye);
  else for (const id of s()) { g.click(g.$(`.ff-f[data-f="${id}"]`)); g.click(g.$(`.ff-h[data-h="${id}"] circle`)); }
};
