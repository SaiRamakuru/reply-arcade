const src = require("fs").readFileSync(__dirname + "/../../../games/spell-the-specimen/game.js", "utf8");
module.exports = ({ seq }) => ["Fill every spot first.", "Try the rest again.", "None of those are in the right spot yet.", "Say the word slowly.", "There it is.", "Tap Check.", "1 letter is in the right spot.", ...seq(2, 7).map(n => `${n} letters are in the right spot.`),
  ...[...src.matchAll(/\["([a-z]+)", "[a-z]+", "([^"]+)", "([^"]+)"\]/g)].flatMap(m => [m[1], m[2], m[3]])];
