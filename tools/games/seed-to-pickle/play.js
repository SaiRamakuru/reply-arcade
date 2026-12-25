module.exports = () => g => {
  const i = g.R.i;
  if (i === 1) { for (let k = 0; k < 20 && !g.R.over; k++) { const n = g.R.sol(); if (n !== null) g.click(g.$(`.fl[data-k="${n}"]`)); g.advance(2600); } return; }
  if (i === 4) { for (let k = 0; k < 6; k++) g.click(g.R.sol()); return; }
  for (let k = 0; k < 8; k++) { const s = g.R.sol()[0]; if (!s) break; g.click(g.$(`.cd[data-id="${s[0]}"]`)); g.click(g.$(`.sl[data-s="${s[1]}"]`)); }
  g.click(g.$(".gr")); g.advance(9000);
};
