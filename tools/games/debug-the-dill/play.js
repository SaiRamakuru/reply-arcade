const N = { U: "up", L: "left", D: "down", R: "right", W: "water" };
module.exports = () => g => {
  g.press("Run"); g.advance(16000); // look first, then fix
  const { m, k, c } = g.R.sol, gap = g.$(`[data-add="${k}"]`); g.click(gap || g.$(`[data-c="${k}"]`));
  if (!gap && m === "add") g.press("Add before"); if (m === "out") { if (g.btn("Take out")) g.press("Take out"); } else g.press(N[c]);
  g.press("Run"); g.advance(16000);
};
