# Baby Pickle

28 small, calm science and math games for kids 4 to 12. It is its own app, separate from Pickle Arcade.

- **No server, no accounts, no ads.** Page opens are counted with GoatCounter (`app/count.js`: the page's address only, nothing about the child). Plain web pages. Each child's progress stays on the device.
- **Works offline.** After the first visit every game is saved on the device, and the app can be added to a home screen.
- **Three ages:** Sprout (4 to 6), Gherkin (7 to 9), Dill (10 to 12).
- **Same layout as Pickle Arcade, calm colors.** `app/look.css` uses the arcade's own class names and sizes with Baby Pickle's muted colors. Inside a game the letters stay rounded.
- **Up to six children on one phone.** `app/family.js` keeps a nickname, a pickle, stars, finished sets, last game and days played for each. A grown-up adds, changes and deletes them behind the check. Nothing is sent anywhere.
- **Play time.** A grown-up says who is playing, how old and how many minutes (`app/setup.js`). `app/journey.js` picks the games in the order of `tools/path.txt`, counts only time inside a game, lets the child finish the round, then the pickle rests. Anyone can still pick any game from All games.
- **Always free, no ads.** The page rules (CSP) block anything from outside, so no ad can load.
- **One way out,** to Pickle Arcade, and it sits behind a grown-up check.

## Where things are
| Folder | What |
|---|---|
| `games/<name>/game.js` | One file per game |
| `app/` | Shared pieces: play kit, sound, child profiles, grown-up check, styles. `more.js` is written by the build |
| `games/index.html`, `stars/index.html` | All games and My stars, also written by the build |
| `tools/build.py` | The list of games. Writes every page, the install file, the offline worker and the icons |
| `tools/scene.py` | The pickle patch: the drawing on Home and at the foot of every page |
| `tools/path.txt` | The order of the journey for each age |
| `tools/games/<name>/` | Words, drawing, spoken lines and test for each newer game |
| `tools/art.py` | The drawing for each tile, and the app icon |

## The voice
Every spoken line is recorded ahead of time and ships with the app, so it sounds the same on every phone and works offline. The app never uses the phone's own robot voice.
- The voice is Kokoro `af_heart` (Apache 2.0, free to use in an app), made on a computer. Nothing is sent anywhere.
- `app/voice.js` holds lines many games share. `games/<name>/voice.js` holds that game's own. They load after the game, so a tap still lands straight in it.
- The offline worker saves the games first (about 2 MB), then the voice quietly in the background: only for the ages of the children on the device (19 to 31 MB an age). Another game's voice is saved when it is opened.
- `tools/voice/`: `heard.json` + `lines.js` make `lines.json` (every line), `record.py` records, transcribes and packs them, `retry.py` tries other readings of unclear ones, `fixes.json` keeps the readings that worked.
- **New or changed words need a new recording.** `node tools/test/listen.js <game> 20 1` fails if a game says something with no recording.

## Change something
1. Edit a game. To add one, read `NEW-GAMES.md`: it needs no change to a shared file.
2. Run `python3 tools/build.py` (add `--icons` if the icon changed; needs `cairosvg`).
3. Test: `npm install --no-save jsdom`, then `node tools/test/play-all.js all 3` (plays every game through its buttons) and `node tools/test/check-app.js` (links, offline list, child profiles, grown-up check), `node tools/test/voice.js` (quick taps, sound button, late files) and `tools/test/listen.js` for each game.

## Fonts
Press Start 2P, Atkinson Hyperlegible and JetBrains Mono ship in `app/fonts/`. All three are under the SIL Open Font License 1.1 (https://openfontlicense.org).

## Host it
Any plain web host works. Publish the repo root as it is, with no build step, and use `404.html` as the error page.
It lives at https://baby.pickle-arcade.com on DigitalOcean App Platform. Every push to `main` goes live by itself, so unfinished work stays on a branch.
