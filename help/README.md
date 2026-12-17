# Support chat (help.taskdesk.dev)

The help bubble on dreamshift.dev (`site.js`, "Help bubble") is a small support chat. This folder is its backend: a
Cloudflare Worker that answers from Dreamshift's public docs with a small Claude model (Haiku), streamed.

How it works:

1. At deploy time `scripts/help-index.py` (run by `scripts/docs-release.sh`) cuts the app repository's `README.md`,
   `SETUP.md`, `docs/*.md` (without the notes for maintainers) and the "Update channels" section of `docs/RELEASING.md`
   into pieces of up to ~1800 characters with their heading and GitHub link, and the site serves them as
   `/help-index.json` (`.github/workflows/deploy.yml`). The base is the newest stable release tag (every piece labelled
   `stable`); pieces that read differently in the newest beta tag (while it is newer than stable) follow as `beta`, and
   pieces that read differently on master as `edge`. The index also says where each channel is (`channels`). So the
   chat knows a release or a beta within 10 minutes, assumes stable, and still knows what beta and edge change.
2. The Worker (`src/index.js`) keeps that index in memory (10 min), finds the 8 best pieces for the question (BM25 over
   the last two questions) and sends them, each with its channel, and one line on where each channel is with the
   conversation to Claude. The system prompt tells it to assume stable and when to answer for beta or edge. The system prompt stays the same for
   everyone (prompt cache); the pieces go with the newest question.
3. The answer streams back as NDJSON lines: `{sources}`, then `{t}` text pieces, then `{done}` or `{error}`.

API: `POST /v1/chat` `{messages: [{role: "user"|"assistant", content}]}` (last 12 turns, 2000 characters per
question); `GET /v1` `{service, paused}`. Only the website may call it (Origin check, CORS: `https://dreamshift.dev`, and `https://taskdesk.dev` until it redirects).

Limits: 6 questions per minute and 60 per day per network address, 3000 per day in total (a hard cap on the day's
cost). Counters only, in D1, keyed by a salted hash that changes every day, deleted after two days (daily cron).

Privacy: no request logs (observability off), questions and answers are stored nowhere; the conversation lives in the
visitor's tab (`sessionStorage`). "Email a person" opens a `mailto:` with the chat. `privacy.html#support-chat` says
this; change both together.

## Deploy

```bash
cd help
pnpm install
npx wrangler d1 migrations apply taskdesk-help --remote
npx wrangler deploy
```

Secrets (`npx wrangler secret put <NAME>`): `ANTHROPIC_API_KEY`, `SALT` (random). `PAUSED = "1"` in `wrangler.toml`
answers 503 and the bubble falls back to email. The Worker is served on its own custom domain `help.taskdesk.dev`.

Tests: `node --test test.mjs` (the Worker against an in-memory D1, a fixed index and a fake model).
