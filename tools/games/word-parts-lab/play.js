module.exports = ({ opt }) => g => { const s = g.R.sol; if (Array.isArray(s)) s.forEach((p, q) => g.click(g.$(`.wp-g [data-p="${p}"][data-q="${q}"]`))); else opt(g, s); };
