module.exports = () => g => {
  const turn = d => { g.press("turn " + d); g.advance(700); }, tap = c => g.click(g.$(`.bg-a[data-c="${c}"]`) || g.$(`.bg-g [data-c="${c}"]`));
  if (g.R.i === 0) { for (let n = 0; n < 5 && !g.R.over; n++) { const [a, b] = g.R.sol.next(); g.click(a); g.click(b); } return; }
  if (g.R.i === 1) { g.press("Spin"); for (let n = 0; n < 12 && !g.R.over; n++) { g.advance(2600); const q = g.R.sol(); if (q !== null) { const b = g.$(".bg-b"); if (b) g.click(b); g.click(g.$(`.bg-j[data-j="${q}"]`)); } } return; }
  let k = 0; while (!g.R.over && k++ < 40) { const c = g.R.sol(), seen = () => (g.R.i < 4 ? g.$(`.bg-a[data-c="${c}"]`) : (g.$(`path[data-c="${c}"]`).getAttribute("d") || "").length > 60); let n = 0; while (!seen() && n++ < 9) turn("right"); if (!seen()) turn(c === "an" || c === "oc" || c === "sa" ? "down" : "up"); if (seen()) { tap(c); g.advance(3600); } }
};
