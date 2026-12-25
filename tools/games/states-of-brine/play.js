module.exports = () => g => { const b = ["Check", "It melts here", "It boils here"].find(t => g.btn(t)); for (const v of g.R.sol()) { g.slide(g.$("#ctl input"), v); g.advance(2600); g.press(b); } };
