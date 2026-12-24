const src = require("fs").readFileSync(__dirname + "/../../../games/contour-climb/game.js", "utf8"), body = src.slice(src.indexOf("function summit"));
module.exports = () => [...body.matchAll(/"([A-Z][^"<]+[.?!])"/g)].map(m => m[1]).filter(t => !/^Side view/.test(t));
