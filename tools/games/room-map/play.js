module.exports = () => g => {
  const s = g.R.sol, i = g.R.i;
  if (i === 0) { g.slide(g.$("#ctl input"), 90); s.want.forEach(id => { g.click(g.$(`.rm[data-id="${id}"]`)); g.advance(300); }); }
  else if (i === 1) s.forEach(q => { g.click(g.$(`.rm-p[data-id="${q.id}"]`)); g.click(g.$(`.rm-s[data-k="${q.k}"]`)); g.advance(200); });
  else { s.want.forEach(k => { if (s.mark) g.click(g.$(".rm-p")); g.click(g.$(`.${s.mark ? "rm-s" : "rm-b"}[data-k="${k}"]`)); g.advance(2000); }); g.advance(800); }
};
