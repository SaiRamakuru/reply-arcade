module.exports = () => g => { const s = g.R.sol; if (s.month) { g.slide(g.$("#ctl input"), s.month); return g.press("Eclipse!"); } g.click(g.$(`.sl[data-k="${s.slot}"]`)); g.press("Check"); };
