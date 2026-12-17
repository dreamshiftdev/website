---
name: taskdesk-bot-setup
description: Set up a standing Dreamshift Bot with bot.md, a cron schedule, a zero-cost shell gate (gate.sh), and a scoped autonomy level (0 watch to 3 deploy).
---

# Hire a Standing Dreamshift Bot

Help the user create a standing background Bot in Dreamshift from a template or a one-sentence description.

## Core components
1. `bot.md`: Plain-text job description defining Job, Where things are, Each wake-up, Level, Never, and How I report.
2. `gate.sh`: Lightweight shell check that runs before waking the LLM. Exits 1 when nothing changed ($0 spent); exits 0 with a summary passed into `run_input` when work exists.
3. Autonomy level:
   - Level 0 (Watch): read-only checks and issue filing.
   - Level 1 (Propose): opens PRs or drafts replies; human approves via decision cards.
   - Level 2 (Merge on green): merges routine low-risk PRs after CI passes.
   - Level 3 (Deploy): full release/deploy within explicit guardrails.

## Ready-to-copy templates
- Bot templates gallery: https://dreamshift.dev/bots/templates/
- Security & Updates: https://dreamshift.dev/bots/templates/security-updates.html
- Production Bug Fixer: https://dreamshift.dev/bots/templates/production-bug-fixer.html
