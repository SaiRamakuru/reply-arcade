module.exports = () => g => {
  let n = 0; while (!g.R.over && n++ < 20) { const s = g.R.sol(); if (s && s.how === "write") g.click(g.$(`.kcc-w[data-w="${s.id}"]`)); else if (s) { if (n % 2) g.click(g.$(".kcc-f")); g.click(g.$(`.kcc-s[data-c="${s.id}"]`)); } g.advance(3700); }
};
