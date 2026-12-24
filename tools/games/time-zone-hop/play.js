module.exports = () => g => {
  const s = g.R.sol; if (s.tap) { s.tap.forEach(n => g.click(g.$(`.tz-c[data-c="${n}"]`))); return g.press("Call them"); }
  if (s.press) { g.slide(g.$("#ctl input"), s.h); return g.press(s.press); }
  for (let k = 0; k < 2 && !g.R.over; k++) { const q = g.R.sol; g.press("East ▶"); g.press("◀ West"); g.press("East ▶"); g.slide(g.$("#ctl input"), q.set); if (q.day !== null) while (!g.$(".tz-d").getAttribute("aria-label").includes(["Monday", "Tuesday", "Wednesday"][q.day])) g.click(g.$(".tz-d")); g.press("Check"); }
};
