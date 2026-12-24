module.exports = ({ opt }) => g => {
  const i = g.R.i;
  if (i === 0) { const [l, w, h] = g.R.dims; for (let k = 0; k < l; k++) g.press("+ Cube"); for (let k = 1; k < w; k++) g.press("+ Row"); for (let k = 1; k < h; k++) g.press("+ Layer"); }
  if (i === 2) { const s = g.R.sol; g.$$("#ctl input").forEach(e => g.slide(e, s[+e.dataset.k])); return g.press("Check"); }
  if (i === 3) { g.press(g.R.n % 2 ? "Cut down" : "Cut across"); opt(g, g.R.sol); }
  opt(g, g.R.sol); g.advance(4000);
};
