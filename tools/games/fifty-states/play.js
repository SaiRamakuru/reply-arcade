module.exports = () => g => {
  let n = 0; while (!g.R.over && n++ < 24) { const s = g.R.sol(); if (s.go) { g.click(g.$(`.kfs-t[data-s="${s.go}"]`)); g.advance(1500); } else if (s.ask) g.click(g.$(`.kfs-s[data-s="${s.ask}"]`)); else if (s.id) { g.click(g.$(`.kfs-p[data-p="${s.id}"]`)); g.click(g.$(`.kfs-s[data-s="${s.id}"]`)); } else g.advance(3000); }
};
