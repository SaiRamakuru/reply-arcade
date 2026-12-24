const finger = require("../../test/finger.js");
module.exports = () => g => { finger(g); g.advance(500); g.$$(".nt-g button").slice(0, g.R.sol).forEach(g.click); g.press("Done"); };
