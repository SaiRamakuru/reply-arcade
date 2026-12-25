module.exports = () => g => {
  const R = g.R;
  if (R.i < 4) { for (let k = 0; k < 4 && !R.over; k++) { g.click(g.$$(".opt")[R.sol() - 1]); g.advance(5000); } return; }
  for (let k = 0; k < 2 && !R.over; k++) { g.click(g.$(`.ls-d[data-a="${R.sol()}"]`)); g.advance(1500); }
};
