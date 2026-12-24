module.exports = () => g => {
  let s, n = 0; while ((s = g.$(".sd:not(.off)")) && n++ < 400) g.click(s); // brush by tapping sand
  const q = g.R.sol; if (q.tap) q.tap.forEach(t => g.click(g.$(t)));
  if (q.feed) q.feed.forEach(([m, j]) => { g.click(g.$(m)); g.click(g.$(j)); });
};
