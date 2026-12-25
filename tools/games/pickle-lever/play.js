module.exports = () => g => { const R = g.R; g.slide(g.$("#ctl input"), R.sol); g.press("Let go"); for (let k = 0; k < 60 && !R.over; k++) g.advance(100); };
