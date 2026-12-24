module.exports = ({ opt }) => g => { if (g.R.i === 4) opt(g, g.R.sol[0]); for (const s of g.R.sol()) g.press(s); };
