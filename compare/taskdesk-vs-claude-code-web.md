---
title: Taskdesk vs Claude Code on the web | Taskdesk
source: https://taskdesk.dev/compare/taskdesk-vs-claude-code-web.html
---

> Taskdesk vs Claude Code on the web: where sessions run, plans, self-hosted environments, and how Taskdesk runs Claude Code on your own server.

Compare / Claude Code on the web

# Taskdesk vs Claude Code on the web

Claude Code on the web runs Claude Code sessions on Anthropic's infrastructure, started from the browser, the Claude apps or the terminal. Taskdesk runs Claude Code too, through the Claude Agent SDK with your own Claude account, but on your own computer or server and with more engines to pick from.

Facts about Claude Code on the web are as of December 2026, from its official site and docs (sources below). Prices change; check the source before you decide.

| | Taskdesk | Claude Code on the web |

| What it is | Background agents with your own tools, logins and connectors. An orchestrator answers routine stops and brings you only real decisions, as cards with buttons. T | Claude Code sessions that run in the cloud and keep running after you close your laptop. 1 |

| Where the agent runs | Your own computer (the desktop app on a Mac or Linux) or your own Linux server. On a server, agents keep working while your computer sleeps. T | An isolated VM managed by Anthropic, or your organization's self-hosted environment. 1 |

| Models | Claude Code, OpenAI Codex, Google Antigravity, OpenRouter, Ollama, LM Studio or any Anthropic-compatible endpoint, per chat. When one runs out of quota, the chat moves to the next. T | Claude models. 1 |

| Price | Free. You bring your own model account (a subscription, an API key or a local model). A server is optional: from about $24 a month, about $48 for the recommended 4 vCPU and 8 GB. T | Part of Pro, Max, Ultra and Team plans (and some Enterprise seats); counts toward your plan's usage, no separate VM charge. Pro is $20 a month ($17 billed yearly), Max from $100 a month. 1 3 |

| Self-hosting | Yes: it runs on your own computer or a server you own. T | Self-hosted environments are in public beta on Team and Enterprise. Sessions then run on your hosts, while the control plane and the conversation stay with Anthropic. 2 |

| Open source | Yes, MIT license. T | Claude Code is proprietary; use is subject to Anthropic's Commercial Terms. 4 |

| Where you follow along | Web app, desktop apps (macOS, Windows, Linux), iPhone and iPad (App Store), Android (coming to Google Play), and chat on WhatsApp, Telegram, Slack, Discord or email. T | Browser, the Claude mobile and desktop apps, the terminal and cloud scheduled tasks. 1 |

| Beyond code | A browser with your saved sign-ins, logins and payment cards from Taskdesk's own password vaults or your password manager (approved by you per use), SMS codes, mail and calendar, the Inbox, which drafts replies to your Gmail and Slack messages, MCP connectors, schedules and long-running Bots. T | Focused on code, with scheduled cloud runs. Cloning repositories in Anthropic-hosted environments and creating pull requests require GitHub; other git hosts only as an uploaded bundle that cannot push back. 1 |

## Where Claude Code on the web is better

- Nothing to set up on Pro or Max: sessions start from claude.ai/code.
- Each session runs in an isolated VM; git credentials stay outside the sandbox behind a proxy.
- First-party: the newest Claude Code features arrive there first, and you can move a session between the web and your terminal.

## What Taskdesk asks of you

- You run Taskdesk yourself, on your computer or your own server. It updates itself, but the machine and its backups are yours.
- Agents run with bypass permissions as your user (on a shared server, each person's own Linux user), not in a fresh sandbox per chat. They act with your real accounts, so read the security page first.

## When to pick which

Pick Claude Code on the web when you use Claude only, your code is on GitHub, and you want a managed sandbox per session with nothing to operate.

Pick Taskdesk when you want Claude Code plus other engines that take over when one runs out of quota, your own CLAUDE.md files, skills and MCP servers on your own machine, and agents that also handle sign-ins, mail and payments.

## Questions

### What does Taskdesk cost?

Taskdesk itself is free and open source under the MIT license. You bring your own model account. It runs on your Mac or Linux computer at no extra cost; a server, for agents that keep working while your computer sleeps, costs from about $24 a month, about $48 for the recommended 4 vCPU and 8 GB, depending on the provider.

### What does it take to try Taskdesk?

On a Mac or Linux computer, download the desktop app: its welcome tour installs what Taskdesk needs and connects your model account. For a server, an Ubuntu 24.04 machine and about 15 minutes, most of it waiting: the desktop app walks you through it at your hosting provider, then joins it. Nothing about your Claude Code on the web setup has to change.

## Sources

- Claude Code docs: use Claude Code in the cloud

- Claude Code docs: self-hosted environments

- Claude pricing

- anthropics/claude-code license

T: the Taskdesk column is from the Taskdesk README on GitHub.

Checked 2026-12-15. Something wrong or out of date? Open an issue and we'll fix it.
