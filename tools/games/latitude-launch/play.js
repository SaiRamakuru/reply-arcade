module.exports = ({ opt }) => g => {
  if (g.R.i === 3) { g.click(g.$(`.ll-p[data-k="${g.R.sol()}"]`)); opt(g, g.R.sol()); return; }
  const [a, b] = g.R.fly.idx(), s = g.$$("#ctl input"); if (g.R.i === 0) g.slide(s[0], a); else if (g.R.i === 4) g.slide(s[0], b); else { g.slide(s[0], a); g.slide(s[1], b); }
  g.press("Land here"); g.advance(900); if (g.R.i === 4) opt(g, g.R.sol());
};
