const finger = require("../../test/finger.js");
module.exports = ({ opt }) => g => { finger(g); g.advance(500); if (g.R.sol) opt(g, g.R.sol); };
