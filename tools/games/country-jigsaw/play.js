module.exports = () => g => {
  let n = 0; while (!g.R.over && n++ < 12) { const s = g.R.sol(); if (!s) { g.advance(2000); continue; } if (s.p) g.click(g.$(`.kyj-p[data-p="${s.p}"]`)); g.click(g.$(`#sp .kyj-s[data-s="${s.p || s.s}"]`)); }
};
