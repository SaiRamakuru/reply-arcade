module.exports = ({ opt }) => g => {
  const s = g.R.sol; if (s.pick) { opt(g, s.pick); return g.advance(5000); }
  if (s.soak !== undefined) { g.slide(g.$("#ctl input"), s.soak); g.press("Soak it"); return g.advance(5000); }
  g.slide(g.$("#ctl input"), s.salt); for (let k = 0; k < 40 && !g.R.over; k++) { g.advance(700); g.press("Check"); }
};
