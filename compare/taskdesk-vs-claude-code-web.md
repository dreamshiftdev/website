---
title: Taskdesk vs Claude Code on the web | Taskdesk
source: https://taskdesk.dev/compare/taskdesk-vs-claude-code-web.html
---

> Taskdesk vs Claude Code on the web: where sessions run, plans, self-hosted environments, and how Taskdesk runs Claude Code on your own server.

Compare / Claude Code on the web

# Taskdesk vs Claude Code on the web

Claude Code on the web runs Claude Code sessions on Anthropic's infrastructure, started from the browser, the Claude apps or the terminal. Taskdesk runs Claude Code too, through the Claude Agent SDK with your own Claude account, but on your server and with more engines to pick from.

Facts about Claude Code on the web are as of December 2026, from its official site and docs (sources below). Prices change; check the source before you decide.

| | Taskdesk | Claude Code on the web |

| What it is | Background agents with your own tools, logins and connectors. An orchestrator answers routine stops and brings you only real decisions, as cards with buttons. T | Claude Code sessions that run in the cloud and keep running after you close your laptop. 1 |

| Where the agent runs | Your own Linux server (recommended) or your Mac. Agents keep working while your computer sleeps when they run on a server. T | An isolated VM managed by Anthropic, or your organization's self-hosted environment. 1 |

| Models | Claude Code, OpenAI Codex, Google Antigravity, OpenRouter, Ollama, LM Studio or any Anthropic-compatible endpoint, per task. When one runs out of quota, the task moves to the next. T | Claude models. 1 |

| Price | Free. You bring your own model account (a subscription, an API key or a local model) and pay for the server: from about $24 a month, about $48 for the recommended 4 vCPU and 8 GB. T | Part of Pro, Max, Ultra and Team plans (and some Enterprise seats); counts toward your plan's usage, no separate VM charge. Pro is $20 a month ($17 billed yearly), Max from $100 a month. 1 3 |

| Self-hosting | Yes, that is the only way it runs. There is no hosted Taskdesk service. T | Self-hosted environments are in public beta on Team and Enterprise. Sessions then run on your hosts, while the control plane and the conversation stay with Anthropic. 2 |

| Open source | Yes, MIT license. T | Claude Code is proprietary; use is subject to Anthropic's Commercial Terms. 4 |

| Where you follow along | Web app, desktop apps (macOS, Windows, Linux), iPhone (App Store), Android, and chat on WhatsApp, Telegram, Slack, Discord or email. T | Browser, the Claude mobile and desktop apps, and the terminal. 1 |

| Beyond code | A browser with your saved sign-ins, logins and payment cards from your password manager (approved by you per use), SMS codes, mail and calendar, MCP connectors, schedules and long-running Bots. T | Focused on code. Cloning repositories and creating pull requests in Anthropic-hosted environments require GitHub. 1 |

## Where Claude Code on the web is better

- Nothing to set up on Pro or Max: sessions start from claude.ai/code.
- Each session runs in an isolated VM; git credentials stay outside the sandbox behind a proxy.
- First-party: the newest Claude Code features arrive there first, and you can move a session between the web and your terminal.

## What Taskdesk asks of you

- You run the server yourself: install, updates and backups are yours.
- Agents run with bypass permissions as their own Linux user, not in a fresh sandbox per task. They act with your real accounts, so read the security page first.

## When to pick which

Pick Claude Code on the web when you use Claude only, your code is on GitHub, and you want a managed sandbox per session with nothing to operate.

Pick Taskdesk when you want Claude Code plus other engines that take over when one runs out of quota, your own CLAUDE.md files, skills and MCP servers on your own machine, and agents that also handle sign-ins, mail and payments.

## Questions

### What does Taskdesk cost?

Taskdesk itself is free and open source under the MIT license. You bring your own model account and run it on your own server: from about $24 a month, about $48 for the recommended 4 vCPU and 8 GB, depending on the provider.

### What does it take to try Taskdesk?

An Ubuntu 24.04 server and about 15 minutes, most of it waiting: paste the setup into the new machine's user data, then join it from the desktop or phone app with the code it prints. The welcome tour connects your model account. Nothing about your Claude Code on the web setup has to change.

## Sources

- Claude Code docs: use Claude Code in the cloud

- Claude Code docs: self-hosted environments

- Claude pricing

- anthropics/claude-code license

T: the Taskdesk column is from the Taskdesk README on GitHub.

Checked 2026-12-08. Something wrong or out of date? Open an issue and we'll fix it.
