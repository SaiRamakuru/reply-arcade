# Baby Pickle

28 small, calm science and math games for kids 4 to 12. It is its own app, separate from Pickle Arcade.

- **No server, no accounts, no ads, no tracking.** Plain web pages. Stars stay on the device.
- **Works offline.** After the first visit every game is saved on the device, and the app can be added to a home screen.
- **Three ages:** Sprout (4 to 6), Gherkin (7 to 9), Dill (10 to 12).
- **One way out,** to Pickle Arcade, and it sits behind a grown-up check.

## Where things are
| Folder | What |
|---|---|
| `games/<name>/game.js` | One file per game |
| `app/` | Shared pieces: play kit, sound, grown-up check, styles |
| `tools/build.py` | The list of games. Writes every page, the install file, the offline worker and the icons |
| `tools/art.py` | The drawing for each tile, and the app icon |

## Change something
1. Edit a game, or the list in `tools/build.py`. A new game also needs a drawing in `tools/art.py`.
2. Run `python3 tools/build.py` (add `--icons` if the icon changed; needs `cairosvg`).
3. Test: `npm install --no-save jsdom`, then `node tools/test/play-all.js all 3` (plays every game through its buttons) and `node tools/test/check-app.js` (links, offline list, grown-up check).

## Host it
Any plain web host works. Publish the repo root as it is, with no build step, and use `404.html` as the error page.
Once the address is chosen, set `SITE` in `tools/build.py` and build again. That fills in the search and share tags.
