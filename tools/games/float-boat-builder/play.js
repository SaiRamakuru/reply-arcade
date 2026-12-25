module.exports = () => g => {
  const { even, plan } = g.R.sol;
  if (even) { const L = plan.map((b, k) => [k, b]), l = L.filter(q => q[1] < g.$$(".bay").length / 2), r = L.filter(q => q[1] >= g.$$(".bay").length / 2); let a = 0, b = 0; const m = k => +g.$(`.fb [data-j="${k}"]`).getAttribute("aria-label").slice(4), w = l.length ? 1 : 1;
    while (l.length || r.length) { const from = (a <= b && l.length) || !r.length ? l : r, [k, s] = from.shift(), x = m(k) * w; if (from === l) a += x; else b += x; g.click(g.$(`.fb [data-j="${k}"]`)); g.click(g.$(`.bay[data-b="${s}"]`)); g.advance(200); }
    g.press("Set sail"); g.advance(500);
  } else { g.slide(g.$("#iw"), plan[0]); g.slide(g.$("#id"), plan[1]); g.advance(400); g.press("Load"); g.advance(16000); }
};
