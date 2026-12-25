module.exports = () => g => { for (const k of g.R.sol) { g.click(g.$(`.org[data-o="${k}"]`)); g.advance(300); } if (!g.R.over) g.advance(4000); };
