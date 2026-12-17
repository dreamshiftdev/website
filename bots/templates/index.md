---
title: Bot Templates — Ready-Made Standing Agents | Dreamshift
source: https://dreamshift.dev/bots/templates/
---

> Ready-made Dreamshift Bots: each one is a bot.md you can read, copy and change, with its schedule, its level and what it reports.

Bot templates

# Bot templates: copy the bot.md, change a few lines.

Each template is a standing job: its bot.md, when it wakes up, how much it does alone and what it tells you. Hire it in Dreamshift as it is, or change it until it fits.

Templates

## Two ready, four on the way

### Security & Updates

Dependencies current, security alerts closed within a day

Does alone Judge new alerts, open small fix pull requests, group the weekly updates, fix what breaks Asks you A reachable critical alert, a leaked secret. Merging stays with you at level 1
Level 1 Weekdays 9:00 Ready
See the template

### Production Bug Fixer

New errors get a root cause and a fix

Does alone Group new errors, find the commit that caused them, open a fix with a test Asks you Anything that touches customer data. Merging stays with you at level 1
Level 1 Every 3 hours Ready
See the template

### Release Notes Writer

Every release ships with notes people read

Does alone Read what merged since the last tag, write the notes and the changelog as a pull request Asks you Before anything is published
Level 1 On each new tag Coming soon

### Issue & PR Triage

Every outside issue answered within a day

Does alone Label, reproduce, ask for missing details, close duplicates, review small pull requests Asks you Closing anything as won’t fix
Level 1 Every 3 hours Coming soon

### Daily App Tester

Uses your app like a real user, every morning

Does alone Sign up, walk the main flows on staging, file issues with screenshots and steps Asks you Nothing: it only watches and files
Level 0 Weekdays 8:00 Coming soon

### Inbox Triage

Inbox at zero by nine

Does alone Sort and label, draft replies in your voice, archive the noise Asks you Anything sent in your name
Level 1 3 times a day Coming soon

A template is a starting point. In Dreamshift you can also hire a Bot from a single sentence: it drafts its own bot.md and asks you to confirm.

What is in a template

## Four parts, all plain text

### bot.md

The job as an outcome, where things are, each wake-up step by step, what it never does and how it reports.

### Schedule and gate

A cron time and a small shell check in front of it. Nothing new means no model call.

### Level

0 watch, 1 propose, 2 merge on green, 3 deploy. Start low. A hook blocks merges below level 2 and deploys below level 3.

### What it reports

Nothing on quiet days, one line for routine work, one card when it needs you.

What Bots are
