// for play.js: follows a tracing path with a pretend finger, through real pointer events
module.exports = (g, svg) => {
  const s = svg || g.$("#stage svg"), W = +s.getAttribute("viewBox").split(" ")[2], b = s.getBoundingClientRect(), k = (b.width || W) / W;
  const fire = (t, p) => { const e = new g.w.MouseEvent(t, { bubbles: true, cancelable: true, clientX: b.left + p[0] * k, clientY: b.top + p[1] * k }); s.dispatchEvent(e); };
  for (const stroke of g.R.finger()) { fire("pointerdown", stroke[0]); stroke.forEach(p => fire("pointermove", p)); fire("pointerup", stroke[stroke.length - 1]); }
};
