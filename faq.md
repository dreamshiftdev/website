---
title: Dreamshift FAQ: open-source background AI agents on your own server
source: https://dreamshift.dev/faq.html
---

> Answers about Dreamshift: what it is, what it costs, which agents and models it runs (Claude Code, Codex and more), setup, security and privacy.

FAQ

# Questions about Dreamshift. Short answers.

What it is, what it costs, which agents it runs, and how it keeps your accounts safe.

## Basics

What is Dreamshift? Dreamshift is an open-source app that runs AI agents (Claude Code, OpenAI Codex, Google Antigravity, OpenRouter or local models) in the background on your own computer or your own server. Each chat works until it is done. When only you can decide, it sends you one card with options to your computer, your phone or WhatsApp.

Is Dreamshift free? Yes. Dreamshift is free and open source under the MIT license. You pay your model provider as usual (for example your Claude or ChatGPT subscription) and, if you use one, your cloud provider for the server (about $24 to $48 a month).

Is Dreamshift the same as Talkdesk or Taskade? No. Dreamshift (dreamshift.dev, formerly Taskdesk) is a separate, open-source project for running AI agents on your own server. It is not related to Talkdesk, Taskade or other products with similar names.

Who is Dreamshift for? Founders, small teams, developers, agencies, freelancers and operators who want to hand whole jobs to AI agents: code, inbox, websites, accounts and recurring work.

Who builds Dreamshift? Janik Sauerbier and Tim Gutberlet. They met studying at the University of Mannheim and in 2024 founded InsurMagic, a bootstrapped SaaS for insurance brokers in Germany. Running it with a small team and many AI agents is where Dreamshift comes from. Read the story: https://dreamshift.dev/team.html <!-- private-scan: allow founders name themselves on the public team page, public company -->

## Agents and models

Which AI agents and models does Dreamshift support? Claude Code, OpenAI Codex, Google Antigravity, models through OpenRouter, and local models. You can pick a different engine per chat. Dreamshift uses the logins and subscriptions you already have.

How is Dreamshift different from running Claude Code or Codex in a terminal? An agent in a terminal stops often ("should I continue?"), needs you to watch it and ends when you close the laptop. Dreamshift runs each chat as a real agent in the background. After every stop it decides: go on, answer the agent itself, or ask you. You get only the real decisions, as cards.

What are Bots? A Bot is a standing agent for work that never ends, such as "main stays green" or "no lead goes cold". It has a schedule, a memory, a budget and a level of trust (watch, propose, merge, deploy). It wakes up on its own and tells you only what is new. More about Bots

How does Dreamshift compare with Devin, Codex cloud or Cursor background agents? Dreamshift runs on your own machine, with any engine and your own logins and tools. Hosted agents run in the vendor's cloud. Side-by-side tables with sources: .

## Setup

Do I need a server? No. The desktop app for Mac and Linux runs Dreamshift on your computer. A server lets agents keep working while your computer sleeps. Ubuntu 24.04 with 4 vCPU and 8 GB RAM is a good start, at Hetzner, DigitalOcean, Vultr, AWS, Google Cloud or your own machine.

How do I install Dreamshift? Download the desktop app and follow the welcome tour, about 15 minutes. On a fresh Ubuntu server, one command as root installs it: curl -fsSL https://dreamshift.dev/install.sh | sudo bash . Step by step: Setup guide .

Which devices can I use? macOS, Windows and Linux desktop apps, iPhone and iPad (App Store), Android (coming soon to Google Play), and any browser. You can also talk to your agent on WhatsApp, Telegram, Slack, Discord or email. Downloads

## Security and privacy

How do agents sign in to websites without seeing my passwords? The agent asks for a login by site name. Dreamshift types the secret into the page itself, only on that site, after your approval with your face or fingerprint if the vault asks for it. It works with Dreamshift's own vaults, 1Password, Bitwarden and KeePass. Security

Is the Dreamshift server on the public internet? No. The app and its API are never public. The server runs its own private network (WireGuard, coordinated by Headscale), and only devices that joined with a one-time code reach it.

Does Dreamshift send my data to you? No. The apps talk only to the Dreamshift you pair them with. We receive none of your chats, messages or files, and the apps contain no analytics or tracking. Privacy

Is it safe to let agents act with my accounts? Agents run with full access to what you give them, and a web page or an email can try to trick them. Dreamshift keeps secrets away from the agent and asks you before payments, but start with accounts you can afford to lose. Security model

Another question? Ask in GitHub Discussions or read the docs .
