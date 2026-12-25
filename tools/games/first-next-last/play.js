module.exports = () => g => { g.R.sol.forEach((k, i) => { g.click(g.$(`.fn[data-k="${k}"]`)); g.click(g.$(`.fs[data-s="${i}"] rect`)); }); g.advance(9000); };
