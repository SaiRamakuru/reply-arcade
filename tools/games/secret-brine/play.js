module.exports = () => g => {
  const s = g.R.sol, to = k => { for (let n = 0; n < 30 && s.k !== k; n++) g.press((k - s.k + 26) % 26 <= 13 ? "Turn left" : "Turn right"); };
  if (s.keyw) { for (const c of new Set(s.keyw)) { to(c.charCodeAt(0) - 65); g.press("Unlock"); } return; }
  to(s.key); if (g.R.i === 1) s.lock.forEach(c => g.click(g.$$(".sb-t button").find(b => !b.disabled && b.textContent === c))); else g.press(g.R.i ? "Try it" : "Unlock");
};
