# Dill Bench runner

How a new run is added to the dashboard at /dill-bench/. Every step is $0: free OpenRouter models only, and Claude's side is answered in a Claude session, not through the paid API.

1. Pick the seed: today's date as YYYYMMDD (for example 20261210).
2. Make the two prompts: `node bench.js prompt <seed> 1` and `node bench.js prompt <seed> 2`.
3. Send each prompt to the free models through the OpenRouter bridge (compare_models, temperature 0.3, max_tokens 4000). Only models whose id ends in `:free`.
4. Save each answer as `raw/<seed>/<key>.p1.txt` / `.p2.txt` (key from MODELS in add-run.js). A model that errors (busy, 429) gets `<key>.p1.err`.
5. Claude answers the same two prompts in the session, saved as `raw/<seed>/claude.p1.txt` / `.p2.txt`. Answer before running `node bench.js expect`.
6. `node add-run.js <seed> raw/<seed> <YYYY-MM-DD>` updates `dill-bench/runs.json`. Commit and push.

To track a new free model, add it to MODELS in add-run.js.
