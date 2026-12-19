# Play Pickle Arcade in Claude 🥒

Get into a pickle in two minutes, without leaving your chat.

**Connector URL:** `https://qkvxzcrpgxivuvzptwzq.supabase.co/functions/v1/pickle-arcade-mcp`

No sign-in, no key, free. Read-only: it can't change anything on the site.

## Add it to Claude
1. On claude.ai (web), open Settings, then Connectors.
2. Choose **Add custom connector**.
3. Name: `Pickle Arcade`. URL: the connector URL above. Leave the advanced/OAuth fields empty.
4. Save, then turn it on in a chat (the tools menu under the message box).
5. Ask: **"Give me today's Pickle drop."**

Connectors added on the web also show up in the Claude phone apps.

## Add it to ChatGPT
Settings, Apps & Connectors, Advanced, turn on Developer mode, then Create. Paste the same URL and pick **No authentication**.

## What you can play
- **Emoji Movie Night**: name the movie from its emoji. Cinemas: Hollywood, Hindi, Telugu, Tamil, Kannada. 5 points, each hint takes 1 off.
- **Fandom Trivia**: one question per show per drop, 82 shows.
- **Real or Fake**: two headlines, one is real. Pick it.

Same drops as pickle-arcade.com, at 11:30 AM and 8:30 PM US Eastern. Earlier drops work as practice.

Try:
- "Play Emoji Movie Night, Telugu."
- "Real or fake time."
- "Fandom Trivia, Breaking Bad."
- "Show me today's Hot Pickle leaderboard."

Chat scores are for fun. Pickle Points and leaderboard spots are earned on https://pickle-arcade.com.

## Tools
| Tool | What it does |
|---|---|
| `list_games` | Games, cinemas, shows, latest drop, time to the next drop |
| `get_drop` | The puzzle for a drop (never the answer) |
| `get_hint` | Emoji Movie Night hints 1 to 4 |
| `check_answer` | Checks and scores the answer on the server, returns a share line |
| `leaderboard` | Hot Pickle or one game's board for a game day (real players only) |

## How it works
- Supabase Edge Function `pickle-arcade-mcp` in project `qkvxzcrpgxivuvzptwzq`, deployed with JWT check off (public, read-only).
- MCP over streamable HTTP, stateless JSON responses.
- Reads puzzles from the live site pages (`/emoji-movie-night/`, `/fandom-trivia/`, `/real-or-fake/`), cached 30 minutes, so new movies, shows and headlines show up on their own.
- The drop clock and picks are a straight port of `drops.js`, tested to match the site for 2,000 drops.
- Answers are checked on the server; `get_drop` never returns them. Future drops are refused.
- Leaderboards read the `scores` table and `hot_pickle` with the public key. No Pickle Points through the MCP.

## Redeploy
Deploy `index.ts` as Edge Function `pickle-arcade-mcp` with `verify_jwt` off. Local test: `node test/flow.mjs` (copies `index.ts` and reads puzzles from a repo checkout).

Pickle Arcade is an unofficial fan game. Not affiliated with any studio, show or publisher.
