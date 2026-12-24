module.exports = () => g => {
  const s = g.R.sol, i = g.R.i, ev = (el, svg, t, x, y) => { const r = svg.getBoundingClientRect(), z = (r.width || 340) / 340; el.dispatchEvent(new g.w.MouseEvent(t, { bubbles: true, cancelable: true, clientX: r.left + x * z, clientY: r.top + y * z })); };
  if (i === 0) { ev(g.$(".cc-t"), g.$("svg.scene"), "click", s.x + 10, s.y + 8); g.press("Plant the flag"); }
  if (i === 1) { g.slide(s.inp, s.lo); g.press("Go"); g.advance(300); g.slide(s.inp, s.hi); g.press("Go"); }
  if (i === 2) { ev(s.pad, s.svg, "pointerdown", s.plan[0][0] + 10, s.plan[0][1] + 8); s.plan.forEach(p => { ev(s.pad, s.svg, "pointermove", p[0] + 10, p[1] + 8); g.advance(20); }); ev(s.pad, s.svg, "pointerup", 0, 0); }
  if (i === 3) { s.lv.forEach((l, k) => { const [x, y] = s.at(k, l), el = g.$(`.cl[data-k="${k}"]`); ev(el, s.svg, "pointerdown", x, y); ev(el, s.svg, "pointerup", x, y); }); g.press("Check"); }
  if (i === 4) { g.click(g.$(`.opt[data-k="${s}"]`)); g.advance(2000); }
};
