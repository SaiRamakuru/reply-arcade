const src = require("fs").readFileSync(__dirname + "/../../../games/big-letter-trail/game.js", "utf8");
// a letter alone is read as its name: "a" would come out as "uh"
module.exports = ({ BP }) => {
  const out = ["Slide back to the pickle.", "Good line!", "Now the next one.", "Watch the pickle go."];
  for (const [, ch, word, fact, own] of src.matchAll(/(\w): \["([^"]+)", "([^"]+)"(?:, "([^"]+)")?\]/g)) {
    out.push(`Trace the capital ${ch}.|Trace the capital ${ch.toUpperCase()}.`, own ? "x comes at the end of fox.|X comes at the end of fox." : `${ch} is for ${word}.|${ch.toUpperCase()} is for ${word}.`, fact, `Which one starts with ${ch}?|Which one starts with ${ch.toUpperCase()}?`, `That's ${BP.an(word)}.`);
  }
  return out;
};
