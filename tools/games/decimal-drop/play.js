module.exports = ({ opt }) => g => {
  const go = () => { g.slide(g.$("input"), g.R.sol()); g.press("Drop"); g.advance(3500); };
  go(); if (g.R.i > 1) go(); if (g.R.i === 3) opt(g, g.R.top);
};
