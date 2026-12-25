const T = [["apple", "apples"], ["egg", "eggs"], ["star", "stars"], ["fish", "fish"], ["leaf", "leaves"], ["nut", "nuts"], ["pear", "pears"], ["ball", "balls"]], W = "zero one two three four five six seven eight nine".split(" ");
module.exports = ({ seq }) => ["Slide back to the pickle.", "Good line!", "Now the next one.", "Watch the pickle go.", "Zero means none.", "Zero means nothing at all.", "Here they are.", "Tap Done.",
  ...seq(0, 9).map(n => `Trace the number ${n}.`), ...seq(1, 9).map(n => `You counted ${W[n]}!`), ...seq(0, 10).map(n => `That's ${n}.`), ...seq(1, 9).map(n => `Tap ${n} more.`), ...seq(1, 10).map(n => `Take away ${n}.`), ...seq(1, 9).map(n => `Now tap ${n},|Now tap ${n}`),
  ...T.flatMap(([a, b]) => [a, b, `Leave all the ${b} and tap Done.`])];
