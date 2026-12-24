module.exports = () => g => { for (const c of g.R.sol) g.click(g.$$(".sp-t button").find(b => !b.disabled && b.textContent === c)); g.press("Check"); };
