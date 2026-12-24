module.exports = () => g => {
  for (let k = 0; k < 9 && !g.R.over; k++) {
    const s = g.R.sol(); if (!s) return;
    if (g.R.i === 4) { g.click(s[0]); g.click(s[1].querySelector("rect")); } else { g.click(g.$(`.it[data-j="${s[0]}"]`)); g.click(g.$(`.pl[data-p="${s[1]}"] rect`)); g.advance(3600); }
  }
};
