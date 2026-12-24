module.exports = () => g => { g.R.sol.forEach(k => { g.click(g.$(`.bk[data-k="${k}"]`)); g.click(g.$(".tw rect")); g.advance(400); }); g.press("Hop up"); g.advance(5000); };
