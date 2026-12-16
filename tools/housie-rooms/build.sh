#!/bin/sh
# Build pickle-housie/index.html (solo + rooms + Pickle TV house pickles) into a reply-arcade clone.
# Usage: build.sh /home/claude/reply-arcade   (uses the Pickle picks kit in /mnt/project-files/pickle-picks, overlaying this folder's games/)
set -e
REPO="$1"; HERE=$(cd "$(dirname "$0")" && pwd); KIT=/tmp/housie-kit
rm -rf /tmp/housie-kit && cp -r /mnt/project-files/pickle-picks /tmp/housie-kit && rm -rf /tmp/housie-kit/__pycache__
cp "$HERE/games/pickle-housie.html" "$HERE/games/pickle-housie.css" /tmp/housie-kit/games/
cat "$HERE/games/pickle-cast.js" "$HERE/games/pickle-housie.js" "$HERE/games/pickle-housie-rooms.js" > /tmp/housie-kit/games/pickle-housie.js
cd /tmp/housie-kit && python3 - <<'PY'
p = "games_meta.py"; s = open(p, encoding="utf-8").read()
old = '"faq": [("Is it really live?"'
assert old in s
s = s.replace(old, '"faq": [("Can I play with friends?", "Yes. Tap Make a room, share the link or the 4-letter code, and up to 50 players join one game. Everyone gets their own ticket, the calls are the same for all, and the first good claim takes each prize. The host can also invite house pickles from Pickle TV into the game, and if you play alone with none invited, all 8 join you."), ("Is it really live?"', 1)
s = s.replace("Three house pickles play too", "Three house pickles from Pickle TV (Dilly, Ravi and Hallie) play too", 1)
open(p, "w", encoding="utf-8").write(s)
PY
python3 build.py "$REPO" pickle-housie
