---
title: Bots: AI agents with a job, a schedule and a budget | Dreamshift
source: https://dreamshift.dev/bots.html
---

> A Bot is an AI agent with a job, a schedule, a budget and a level. It wakes up on its own, works to the end and tells you only what is new.

Bots

# Hire a Bot for work that never ends.

A chat ends when it is done. A Bot owns an outcome: books closed by the 5th, main stays green, no lead goes cold. It wakes up on its own, works to the end and tells you only what is new.

Hire your first Bot One night of a Bot

Chat or Bot

## Chat or Bot?

Use a chat for one thing: you write it, it gets done, you archive it. Hire a Bot for something that has to stay true every day. It is the same agent with the same tools, plus a schedule, a memory and a level of trust.

C
### Chat

“Upgrade the database to Postgres 17”

- 10:02 You write it.

- 10:40 It tests the upgrade on a copy and asks where the new database should run.

- 10:41 You pick EU, one tap.

- 11:15 Done, with a summary and next steps.

- You archive it. It is over.

### Bot

Release engineer · “Main stays green”

- 09:00 Wakes up and looks at CI, Sentry and open pull requests.

- 09:01 A flaky test. It starts a worker chat that fixes it.

- 09:24 Checks are green: it merges, as its level allows.

- 09:25 Writes one line in its journal. Nothing for you.

- ↻ tomorrow 09:00 and every day after.

One night

## What a Bot did last night

What a Release engineer at level 2 does while nobody is watching, and the one thing it leaves for you.

- 23:00 Wakes up, nothing new A small script checks first. Nothing changed, so it goes back to sleep. cost: no model call

- 02:14 A new error on checkout Sentry reports 41 failed payments. It finds the commit that caused them.

- 02:16 Starts a worker A normal chat in its own worktree: fix, test, open pull request #412 .

- 02:31 Merges on green Level 2 lets it merge when every check passes. It does.

- 02:32 Stops at its level Deploying is level 3. So it does not deploy. It writes you one card instead.

- 07:30 You wake up to one card Not a log, not twelve questions. One decision with its recommendation.

Release engineer 02:32 · Needs you 1 decision
Fixed the checkout error overnight. Deploy now?
41 payments failed between 01:58 and 02:14. The fix is merged in #412, all 214 tests pass. The deploy takes 4 minutes, no migration.

- 1 Deploy now recommended
- 2 Wait, I'll look first
- 3 Raise its level to Deploy

The card on your phone. Anything that pays also needs your fingerprint or face.

Hire

## Example Bots

Each is one job description, a few connectors, a level and a budget. Write any job down and it becomes a Bot. The numbers on each card are made up to show a typical week.

All
Money
Engineering
Customers
Growth
You and your team

### Bookkeeper

Books closed by the 5th, every receipt matched

Does alone Match receipts, categorize, reconcile payouts, chase missing invoices Asks you Anything it cannot match, a payment
Matched 142 transactions, chased 3 vendors, asked about 1 charge
Level 2 $40 / month

### Release engineer

Main stays green, new errors triaged within a day

Does alone Fix flaky tests, triage Sentry, open and merge pull requests on green Asks you A risky migration, every deploy
Merged 11 PRs, fixed 3 flaky tests, rolled back 1 deploy at 2:14
Level 2 $20 / month

### Error watch

Knows before your users do

Does alone Group new errors, find the commit that caused them, open a fix Asks you Anything that touches customer data
Caught 3 new errors, fixed 2, one waits for your OK
Level 1 $0 / month

### Security watch

Nothing exposed overnight

Does alone Check open ports, dependencies, certificates and leaked keys every night Asks you A restart, a key rotation
212 checks passed, renewed 1 certificate, flagged 1 old package
Level 1 $0 / month

### Support

First reply within the hour, around the clock

Does alone Answer tickets with the replies you approved in its bot.md, look up orders, refund up to $50 Asks you New kinds of replies, larger refunds, legal threats
Closed 88 tickets, refunded 6 orders, wrote 2 help articles
Level 2 $150 / month

### Inbox triage

Inbox at zero by nine

Does alone Sort, label and archive, draft replies in your voice, unsubscribe Asks you Anything sent in your name the first time
Sorted 312 mails, drafted 14 replies, 3 wait for you
Level 1 $0 / month

### Sales follow-up

No lead goes cold

Does alone Research the company, draft the first mail, send approved sequences, book the call, update the CRM Asks you A new sequence, discounts, contracts
Followed up 23 leads, booked 5 calls, cleaned 140 duplicates
Level 2 $30 / month

### Social manager

Four posts a week, no comment unanswered

Does alone Draft posts from your notes, schedule the approved calendar, draft replies to comments Asks you A new campaign, anything off-brand
Scheduled 4 posts, drafted 37 replies, flagged 1 angry customer
Level 2 $25 / month

### Store manager

Stock, campaigns and ads in good shape

Does alone Reorder alerts, the weekly newsletter, pause ads that burn money Asks you More ad budget, price changes
Paused 2 ad sets, sent the newsletter, warned about 1 low product
Level 2 $200 / month

### Recruiter

Every applicant hears back within two days

Does alone Screen applications against the role, schedule interviews, send your approved status updates Asks you Offers and rejections after interviews
Screened 64 applications, scheduled 9 interviews, nudged 2 managers
Level 1 $0 / month

### Personal assistant

Your day in one WhatsApp

Does alone Defend your calendar, move meetings, prepare each one, remind you Asks you Anything that costs money
Moved 6 meetings, prepared 11 briefs, kept Friday free
Level 2 $0 / month

### Travel planner

Trips booked, plans kept

Does alone Find flights and hotels for what is in your calendar, check in, watch for delays Asks you Every booking, with your fingerprint or face
Planned 2 trips, checked in 3 flights, rebooked 1 delay
Level 2 $2,000 / month

The budget is company spend the Bot may use (domains, ads, refunds), never your model use. Logos are trademarks of their owners.

Bot templates with the full bot.md to copy

Level of trust

## Start low, raise the level once it has earned it

Every Bot starts low. Pick a level and see what the Release engineer does alone and what it still asks you.

0 Watch It looks and tells you
1 Propose Drafts and pull requests
2 Merge Merges when checks are green
3 Deploy It may ship

Release engineer Level 2 · Merge
Does alone Asks you

For code, Dreamshift enforces the level: a hook blocks pull request merges below level 2 and deploy or publish commands below level 3, whatever the prompt says. For other jobs the level is a rule in the Bot's instructions: 0 only reports, 1 drafts for your OK, 2 also finishes its own work, 3 may also publish. Messages to other people wait for your OK at every level, unless its bot.md holds a standing approval. Payments always wait for your fingerprint or face.

Budget and team

## Budget and team

### Budget

Dollars a month for real company spend. Within what is left it may start a payment, and the card still asks for your fingerprint or face. Above it, it asks first. Only you can raise the budget: a request from the Bot is a card you approve.

Support · budget December

Spent $38 of $100

Refund, order #1043 $24.00
Refund, order #1051 $14.00
Refund of $80 for order #1066 is above what is left. It waits on a card for you.

### Team

On a shared server a Bot has a manager and a team. They write in its thread like a group chat, and its questions go to whoever you choose.

Sales follow-up 3 people

A S J Manager: you · Questions go to: the team
S Sam Skip the leads from the fair, I call them myself.

Sales follow-up Done. 14 fair leads are marked for Sam, the other 9 get their first mail at 9:00.

Under the hood

## A job description in one file.

bot.md

```
# Bookkeeper
Outcome: books closed by the 5th, every receipt matched.

## Wakes up
Every weekday at 08:00, and when a new invoice arrives.

## Does alone
- Match receipts to bank transactions
- Chase vendors for missing invoices (one reminder a week)

## Asks first
- Any payment, anything it cannot match

Level 2 · Budget $40 / month · Manager: you
```

### You and the Bot both edit it

You write the job in plain words. The Bot proposes changes to it on a card, like “also match PayPal”, and you decide.

### Wake-ups that cost nothing when quiet

A schedule with a small check in front. Nothing new means no model call.

### Workers for the real work

It starts normal chats in their own worktree. They report back, and you can open any of them.

### One chat, like a colleague

“Why did you skip the flaky test?” It keeps a journal and its open threads, and starts fresh each day.

The full concept on GitHub

## Hire your first Bot tonight.

Tell Dreamshift the job in one sentence. It writes the bot.md, you set the level and the budget, and tomorrow it wakes up on its own.

Get started Read the code
