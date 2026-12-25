module.exports = ({ opt }) => g => {
  let d = g.R.sol(), k = 0;
  if (g.R.want) { g.R.go(d); return opt(g, g.R.want); }
  while (d >= 60) { g.press("+1 hour"); d -= 60; } while (d > 0 && k++ < 20) { g.press("+5 min"); d -= 5; } g.press("Done");
};
