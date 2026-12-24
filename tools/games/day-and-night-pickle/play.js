module.exports = ({ opt }) => g => {
  for (let k = g.R.sol; k > 0; k--) { g.press("Turn"); g.advance(900); }
  g.press("Done"); if (g.R.i === 3) opt(g, g.R.sol);
};
