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
- `R.i` round (from 0), `R.per`, `R.n` set number, `R.level` 1, 2 or 3 (which trip round the path; make 2 and 3 harder).
- `R.rnd()`, `R.int(a, b)`, `R.pick(list)`, `R.mix(list)`: use only these for chance, so everyone gets the same daily set. `R.setRnd` is the same for all rounds of one set.
- `R.msg(text)` shows and says a line. `R.svg(w, h, inner)` puts a drawing in `R.stage`. `R.ctl` is the space for buttons under it.
- `R.choices([{ v, html, label }], (v, button) => {})` big answers. `R.button(label, fn, "butter")` one button.
- `R.oops("Why it's not that.")` a miss, always with the reason. `R.helper(fn)`: after three misses the child can tap Show me.
- `R.win("One short line that teaches.")` ends the round. Stars, Next, the path and play time are all handled for you.
- `R.loop((dt, t) => {})`, `R.later(fn, ms)`, `R.clean(fn)`: they stop by themselves when the round ends. Don't use bare timers.
- `BP.piece(el, { spots: ".slot", drop(spot, el) {} })` something to drag, or tap and then tap a spot. `BP.sfx.tap/pop/no/good()`, `BP.tone()`, `BP.pk({ face, c })` a pickle, `BP.pkAt(x, y, h)` one inside an svg, `BP.an(word)`.
- `R.sol`: set it to the answer, for the test.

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
node tools/test/listen.js <slug> 20 1
node tools/test/check-app.js
node tools/test/voice.js
```
And look at it at 390 x 664 and on a computer screen.

Work on a branch of this repo named `games/<batch>`. Don't push to `main`: once the app is live, `main` is what children see.
