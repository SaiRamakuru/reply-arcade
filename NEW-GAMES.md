# Adding a game to Baby Pickle

A new game is two folders. You don't edit any shared file, so many games can be made at the same time.

```
games/<slug>/game.js              the game (ships)
games/<slug>/voice.js             its recorded lines (made by record.py, ships)
tools/games/<slug>/game.json      its name, age and words for the cards
tools/games/<slug>/art.svg        its drawing: only the inside of a 120 x 72 svg, no <svg> tag
tools/games/<slug>/play.js        the test that plays it
tools/games/<slug>/lines.json     every line it can say
tools/games/<slug>/fixes.json     optional: other readings for lines that came out unclear
```

`<slug>` must be the name already in `tools/path.txt`. That file is the order of the journey: 30 names an age, five to a jar. Names with no game yet are skipped, so a game drops into its place on the path by itself. If a planned game changes name, change it there.

Then run `python3 tools/build.py`. It writes the game's page, its cards on Home, All games and My stars, "Play another", the journey and the offline list. Never edit those by hand: `*.html`, `app/more.js`, `app/path.js`, `sw.js`. When two branches both built, take either side and run it again.

## game.json
```json
{ "age": "sprout", "key": "blt", "title": "Big Letter Trail", "skill": "Writing capitals",
  "about": "Trace a capital, then meet its science word. For ages 4 to 6.",
  "line": "Trace a letter and meet its science word.", "verb": "Trace", "kind": "letters" }
```
- `age`: sprout (4 to 6), gherkin (7 to 9), dill (10 to 12). `key`: 3 to 5 letters nobody else uses. Stars are saved under it, so never change it later.
- `line`: one line on the card, about 45 letters. `verb`: one word for its button.
- `kind`: numbers, science, building, puzzles, letters, maps or trivia. A new kind shows up in "Help me pick" once a game has it.

## game.js
```js
(function () {
  "use strict";
  const BP = window.BP;
  BP.run({
    key: "blt", title: "Big Letter Trail", per: 4, grace: 2,          // 3 to 6 rounds, misses allowed for a star
    how: [["✏️", "First step."], ["👆", "Second step."], ["🐜", "Third step."]],
    css: `.blt { ... }`,
    round(R) { R.msg("Trace the A."); const svg = R.svg(340, 300, "..."); ... R.win("A is for ant."); }
  });
})();
```
What a round gets:
- `R.i` round (from 0), `R.per`, `R.n` set number, `R.level` 1, 2 or 3: how hard to make it. It climbs after clean rounds and eases after misses.
- `R.rnd()`, `R.int(a, b)`, `R.pick(list)`, `R.mix(list)`: use only these for chance. The kit rolls again when a puzzle comes up that this child just had. `R.setRnd` is the same for all rounds of one set.
- `R.msg(text)` shows and says a line. `R.svg(w, h, inner)` puts a drawing in `R.stage`. `R.ctl` is the space for buttons under it.
- `R.choices([{ v, html, label }], (v, button) => {})` big answers. `R.button(label, fn, "butter")` one button.
- `R.oops("Why it's not that.")` a miss, always with the reason. `R.helper(fn)`: after three misses the child can tap Show me.
- `R.win("One short line that teaches.")` ends the round. The next puzzle starts by itself after the line is read. A big Next is there for a child who can't wait. Stars, the path and play time are all handled for you.
- `R.loop((dt, t) => {})`, `R.later(fn, ms)`, `R.clean(fn)`: they stop by themselves when the round ends. Don't use bare timers.
- `BP.piece(el, { spots: ".slot", drop(spot, el) {}, fits(spot, el) {}, tap(el) {}, can() {} })` something to drag, or tap and then tap a spot. It grows and makes a sound when picked, and snaps to a spot nearby. `BP.sfx.tap/pop/no/good()`, `BP.tone()`, `BP.pk({ face, c })` a pickle, `BP.pkAt(x, y, h)` one inside an svg, `BP.an(word)`.
- `R.sol`: set it to the answer, for the test.


## The shared pattern: a game that never stops
Every game follows this. Arya's first play test is where it comes from.
- **It carries on by itself.** Never wait for a Next, a Check or a Done. When the answer can be seen, use `R.settle(isRight, done, ms)`: it calls `done` once the child has stopped at the right answer for `ms`. A button may stay for a child who likes to press.
- **Puzzles are made, not listed.** Build each one from `R.rnd` and check that it can be solved before you show it. Set `R.id` to the plain facts of the puzzle ("add 3 4"), so the kit can tell a repeat: it won't show one of the last 160 again while there is another. When the things must be picked from a list, use `R.deal(name, list, idOf)`: it goes through the whole list before anything comes back. Aim for 100 or more different puzzles. `node tools/test/variety.js <slug>` counts them.
- **It is one trip.** Keep the same bus, train or patient queue in `R.trip`, an object that lives on from round to round. Give the old scene a way out: set `R.leave = () => { start it; return ms; }`, and let the new scene come in from the other side. About a second each way. Skip it when `R.calm` is true (reduced motion).
- **Fingers rub and drag.** Rubbing counts the distance the finger moves, never taps. Anything to place can be dragged, with a near drop good enough.
- **A pick shows.** The picked thing grows, makes a sound and says its name. Big pictures, two or three at a time for ages 4 to 6, that differ in shape and not only in color.
- **The screen stays still.** One phone screen, no scrolling, nothing under the game and no other games on the page. The kit does this; don't add links or cards of your own.

Shared pieces for a family of games (finger tracing, a map board, rule cards) go in `app/<name>.js`. Add `"uses": ["trace"]` to game.json and the page loads it before the game.

## Rules every game keeps
- A tap on the card lands in round 1. No start screen, no timer, no losing, no lives, no countdown.
- It must fit a phone: the picture about 340 wide and at most 340 tall, buttons about 170 tall in all. The app shrinks the picture up to four tenths on short phones, and `getBoundingClientRect()` gives the size on screen, so turn a touch into picture units with `(x - r.left) * 340 / r.width`.
- Things to tap are at least 44 px. Colors come from the list on top of `app/look.css` and `app/baby.css`: muted, never bright. Color is never the only clue.
- Everything drawn is our own. No brand, no known character, nothing that looks like another show's art.
- Nothing is sent or loaded from outside. The page blocks it. Save only with `BP.get` and `BP.set`.
- Always free, no ads, no links out.
- US spelling, ages 4 to 6 can play with sound alone, and every fact is checked.

## play.js
```js
module.exports = ({ opt }) => g => { opt(g, g.R.sol); };   // win one round through the real buttons. See play-all.js for examples
```

## Voice
Every word a game says is recorded ahead of time in the "Warm teacher" voice. `R.msg`, `R.oops` and `R.win` all speak. Lines are cut into sentences, and each sentence is one clip. To list them all, run `node tools/test/listen.js <slug> 60 1 /some/folder`, add any number or word it didn't happen to roll, and save them as `lines.json`: `{ "<BP.key(sentence)>": "Sentence as written." }`. Lines in `common` (numbers 0 to 99, stars, "You got it!") are there already. Then, with the models from the kokoro-onnx and sherpa-onnx GitHub releases:
```
ONLY=<slug> python3 tools/voice/record.py say  <models> <work> 0 1
ONLY=<slug> python3 tools/voice/record.py hear <models> <work> 0 1
ONLY=<slug> python3 tools/voice/record.py pack <work>
```
Read what it heard. Any line heard wrong gets another reading in `fixes.json`. Single letters and letter sounds need a grown-up's ear before they ship.

## Before it is handed over
```
python3 tools/build.py
npm install --no-save jsdom
node tools/test/play-all.js <slug> 20
AUTO=1 node tools/test/play-all.js <slug> 10     never presses Next: the game has to carry on by itself
node tools/test/variety.js <slug>                100 or more different puzzles
MISS=/tmp/miss.json node tools/test/listen.js <slug> 40 1     no line without a recording, at all three levels
node tools/test/check-app.js
node tools/test/worker.js                         the offline worker: new versions show first time, never mixed
node tools/test/voice.js
```
And open `tools/test/touch.html#360,560|<slug>` and `#384,750|<slug>` in a browser: it plays pretend fingers, and checks that nothing scrolls or hides. `#384,750|show|<slug>:1,<slug>:2l3` shows rounds side by side to look at.

Work on a branch of this repo named `games/<batch>`. Don't push to `main`: once the app is live, `main` is what children see.

## The puppy
About one right answer in three, the goldendoodle hops on the Next button. The kit does it: a game does nothing.
A game with a ride of its own can take it along instead: `pup: "ride"` in the settings, then in `R.leave` show it when `R.pup` is true, with `BP.pupAt(x, y, h, "ride")` (only the head, for a window) inside `<g class="peek">`, and add the class `up`. Pickle Bus and Pickle Pattern Train do this. Never show it while a child is counting or choosing, and never beside things to count.

## Pieces games share
- `app/pics.js` (`"uses": ["pics"]`): 82 small drawings. `BP.pic("bee")` is a whole svg, `BP.picAt("bee", x, y, size)` goes inside a scene, `BP.pics` lists the names. Add to it rather than drawing a second bee.
- `app/trace.js` (`"uses": ["trace"]`): `BP.trace(R, {...})` follows a finger along letters, numbers or any path, `BP.letter("a", x, y, s)` draws a plain school letter, `BP.joined("leaf")` joined writing. `tools/test/finger.js` plays it.
- `tools/voice/list.js <slug>` writes `lines.json` from what the game says while played, plus `tools/games/<slug>/say.js`, a list of every line it could say.
- `app/worldmap.js` (`"uses": ["worldmap"]`): the world from Natural Earth. `BP.geo.list` is the 193 UN members `{ id, name, cont, at, cap, capAt }` (cap only for the 81 whose capital the games may ask), `shape(id)` outlines, `cont.af` a whole continent, `BOX.af` its frame. Ways to draw: `region(box, x, y, w, h)`, `world(x, y, w)`, `mercator(x, y, w)`, `globe(lon, lat, r, cx, cy)`; each has `path(shape)` and `xy(lon, lat)`. Phones set to India get India's official outline by themselves. Never ask about borders, or about land that isn't in the list.
- `app/usmap.js` (`"uses": ["usmap"]`): the 50 states, `BP.us.list` `{ id, name, region, cap, at, d }`.
- `tools/maps/` made both from the source files.
