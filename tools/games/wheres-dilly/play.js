module.exports = () => g => { const me = g.$("#dilly"); g.R.sol.slice().forEach(k => { if (me) g.click(me); g.click(g.$(`.wd[data-k="${k}"]`)); g.advance(2600); }); };
