---
title: Taskdesk vs Cursor background agents | Taskdesk
source: https://taskdesk.dev/compare/taskdesk-vs-cursor-background-agents.html
---

> Taskdesk vs Cursor background agents (now cloud agents): cloud VMs, models, plans and self-hosted machines, next to self-hosted Taskdesk.

Compare / Cursor background agents

# Taskdesk vs Cursor background agents

Cursor's background agents are now called cloud agents. They run in isolated cloud VMs and you start them from the desktop app, cursor.com/agents, Slack, GitHub, Linear or the API. Cursor's docs now live under the Grok Build name at docs.grok.com. Taskdesk runs agents on your own server instead.

Facts about Cursor cloud agents are as of December 2026, from its official site and docs (sources below). Prices change; check the source before you decide.

| | Taskdesk | Cursor cloud agents |

| What it is | Background agents with your own tools, logins and connectors. An orchestrator answers routine stops and brings you only real decisions, as cards with buttons. T | Agents with the same fundamentals as Cursor's editor agents, running in the cloud with full development environments. Formerly called Background Agents. 1 |

| Where the agent runs | Your own Linux server (recommended) or your Mac. Agents keep working while your computer sleeps when they run on a server. T | Isolated VMs managed by Grok Build (Cursor). 1 |

| Models | Claude Code, OpenAI Codex, Google Antigravity, OpenRouter, Ollama, LM Studio or any Anthropic-compatible endpoint, per task. When one runs out of quota, the task moves to the next. T | A curated selection of models, with a choice of context window for some. 1 |

| Price | Free. You bring your own model account (a subscription, an API key or a local model) and pay for the server: from about $24 a month, about $48 for the recommended 4 vCPU and 8 GB. T | Billed at the selected model's rate against your plan. Needs Premium or higher, Teams or Enterprise; seats are Premium $30, Super $100 or Ultra $200 per user a month. Free and Plus do not include them. 1 2 |

| Self-hosting | Yes, that is the only way it runs. There is no hosted Taskdesk service. T | Self-Hosted Machines move tool execution to your machine; the agent loop, inference and planning stay with Grok Build. 3 |

| Open source | Yes, MIT license. T | A commercial product; no open-source license is listed. 2 |

| Where you follow along | Web app, desktop apps (macOS, Windows, Linux), iPhone (App Store), Android, and chat on WhatsApp, Telegram, Slack, Discord or email. T | Desktop app, cursor.com/agents, iOS, Android (web app), Slack, GitHub and Bitbucket comments, Linear and an API. 1 |

| Beyond code | A browser with your saved sign-ins, logins and payment cards from your password manager (approved by you per use), SMS codes, mail and calendar, MCP connectors, schedules and long-running Bots. T | Focused on code, with GitHub, GitLab, Bitbucket Cloud and Azure DevOps. 1 |

## Where Cursor cloud agents are better

- Tight fit with Cursor's editor: the same agent, rules and hooks, handed to the cloud.
- Many ways to start an agent: Slack, GitHub and Bitbucket comments, Linear, the API.
- Managed VMs with snapshots, network allowlists and private connectivity, and support for four git hosts.

## What Taskdesk asks of you

- You run the server yourself: install, updates and backups are yours.
- Agents run with bypass permissions as their own Linux user, not in a fresh sandbox per task. They act with your real accounts, so read the security page first.

## When to pick which

Pick Cursor cloud agents when your team already works in Cursor and wants the same agents running in managed VMs, started from Slack, Linear or a pull request comment.

Pick Taskdesk when you want to own where the agent loop runs, use the model subscriptions you already have across several engines, and have agents that also work outside the repository.

## Questions

### What does Taskdesk cost?

Taskdesk itself is free and open source under the MIT license. You bring your own model account and run it on your own server: from about $24 a month, about $48 for the recommended 4 vCPU and 8 GB, depending on the provider.

### What does it take to try Taskdesk?

An Ubuntu 24.04 server and about 15 minutes, most of it waiting: paste the setup into the new machine's user data, then join it from the desktop or phone app with the code it prints. The welcome tour connects your model account. Nothing about your Cursor cloud agents setup has to change.

## Sources

- Cursor docs: cloud agents (now at docs.grok.com)

- Grok Build docs: team pricing

- Grok Build docs: self-hosted machines

T: the Taskdesk column is from the Taskdesk README on GitHub.

Checked 2026-12-08. Something wrong or out of date? Open an issue and we'll fix it.
