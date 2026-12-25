// strokes on the sand with a real pointer, then the water slider, then Check
module.exports = () => g => {
  const R = g.R, s = R.sol, r = s.cv.getBoundingClientRect(), z = (r.width || 340) / 340, ev = (t, p) => { const a = s.at(p[0], p[1]); s.cv.dispatchEvent(new g.w.MouseEvent(t, { bubbles: true, clientX: r.left + a[0] * z, clientY: r.top + (a[1] + .5) * z })); };
  s.moves.forEach(([t, u0, v0, u1, v1, sec]) => { g.press(t); ev("pointerdown", [u0, v0]); const n = Math.ceil(sec / .1); for (let k = 1; k <= n; k++) { ev("pointermove", [u0 + (u1 - u0) * k / n, v0 + (v1 - v0) * k / n]); g.advance(100); } ev("pointerup", [u1, v1]); g.advance(50); });
  if (s.level) g.slide(s.inp, s.level); g.press("Check"); for (let k = 0; k < 40 && !R.over; k++) g.advance(100);
};
