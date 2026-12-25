module.exports = () => g => { g.R.sol().forEach(v => g.click(g.$(`.cn[data-v="${v}"] rect`))); g.press("Ring the bell"); };
