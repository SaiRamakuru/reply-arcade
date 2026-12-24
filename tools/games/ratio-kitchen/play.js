module.exports = () => g => { g.$$("#ctl input").forEach(e => g.slide(e, g.R.sol[e.getAttribute("aria-label") === "Water" ? 0 : 1])); g.press("Taste"); g.advance(1500); };
