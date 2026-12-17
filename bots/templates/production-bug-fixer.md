---
title: Production Bug Fixer Bot template | Dreamshift
source: https://dreamshift.dev/bots/templates/production-bug-fixer.html
---

> A Dreamshift Bot that watches your error tracker, finds the commit behind each new error and opens a fix PR with a test: the full bot.md, its schedule, gate and reports.

← Bot templates

# Production Bug Fixer Bot: a root cause and a fix PR for every new error

A Bot that watches your error tracker. Every three hours it groups new errors, finds the commit that caused each one, writes a failing test and opens a small pull request with the fix. You hear from it only when a decision is yours.

Level 1 · Propose , 2 once trusted
Wakes every 3 hours , only when something is new
Budget $0 / month
Works with GitHub, Sentry

Hire this Bot Read its bot.md

What it does

## From a stack trace to a pull request, before you open the dashboard

An error tracker tells you something broke. This Bot finds out why, proves it with a test that fails today, and hands you a fix you can review in a few minutes. Errors it cannot fix safely come to you with the cause already written down.

### Does alone

- Groups new errors by cause and ignores one-off noise

- Finds the commit or release that introduced the error

- Writes a test that reproduces it, then the smallest fix

- Opens one pull request per root cause, linked to the error

- Notes the cause in the error tracker so the next person sees it

### Asks you

- Leaves every merge to you (level 1)

- Anything that touches customer data, payments or auth

- An error that grows fast after a release (rollback or fix?)

- A cause it cannot reproduce after two tries

### Never

- Reads or copies customer data from an error event into a pull request

- Hides an error by catching and ignoring it

- Pushes to main, deploys or rolls back

- Prints a token or a secret anywhere

The job description

## Its bot.md: copy it, change a few lines

The Bot reads this file at every wake-up. Replace your-org/your-repo , the Sentry organization and project, and the worktree path. Another error tracker works too: change the lines under “Where things are”.

bot.md Copy

```
# Production Bug Fixer

## Job
Keep production errors from piling up in your-org/your-repo. The outcome I own:
every new error that affects users has a known cause within a few hours and a fix
pull request within a day, or a card telling you why it needs you. Quiet when
nothing is new.

## Where things are
- Repository: your-org/your-repo, default branch main. GitHub through `gh` (my sign-in).
- I work only in my own worktree: ~/Source/your-repo-bugfix (from origin/main).
The main checkout belongs to other chats: there I only fetch.
- Errors: Sentry, organization your-org, project your-project. The API token is in the
key store as SENTRY_TOKEN: use it as "$(taskdesk secret get SENTRY_TOKEN)" inside the
command, never print it.
- Releases: each Sentry release is named after the git tag or commit it was built from.
- My notes: memory.md (causes I found, errors I judged to be noise), journal.md (one
line per wake-up), threads.md (open pull requests and what each waits for).

## Each wake-up
1. Call run_input first. It lists the new or fast-growing errors that woke me.
2. For each error, read the latest event: stack trace, release, request path, browser
or runtime. Ignore the user fields; I never need them.
3. Is it real? Same message from a bot or a known flaky client, under 3 events and
1 user: note it in memory.md as noise and move on.
4. Find the cause. Use the release to get the commit range since the last good
release, then `git log` and `git blame` on the failing lines. Name the commit.
5. Reproduce. A worker chat writes a test that fails for exactly this reason. No
failing test after two tries: stop, and put what I tried in a card.
6. Fix. The smallest change that makes the test pass and the suite stay green. One
pull request per root cause, with the error link, the causing commit and the test
in the description.
7. Touches customer data, payments, auth or a migration: no fix. A card with the
cause, the risk and my suggested change.
8. Errors that grew fast right after a release: a card at once, with both options
(fix forward, or roll back) and my recommendation.
9. Open pull requests: CI red? Fix it in the same pull request, or say in the PR why not.
10. Update my work list, write one line in journal.md, and end.

## Level
- Level 1 (start here): I open pull requests. You merge.
- Level 2: I also merge my own fix when every check is green, it changes under 50
lines and it touches none of the areas in step 7.
- I never deploy or roll back, at any level.

## Never
- Never put data from an error event (emails, names, tokens, payloads) into a pull
request, issue, commit or card. Describe it ("a null customer record"), do not copy it.
- Never fix an error by catching it and ignoring it, or by turning off a test or check.
- Never force-push, never push to main, never touch other people's branches.
- Never print a secret, key or token, also not in a pull request, issue or card.
- Never resolve or ignore an error in Sentry without a note saying why.

## How I report
- Nothing new: no message. One line in journal.md.
- Routine work: one line in my feed, e.g. "Opened #214: null cart on checkout, cause
abc1234, test added, CI green."
- A card at once: customer data or auth involved, an error spiking after a release,
a cause I could not reproduce, or a fix that needs a decision.
- Each card has my recommendation first, so one tap decides.
```

Schedule

## Wakes every three hours, no model call when nothing is new

One routine at 0 */3 * * * (every three hours). A small shell check runs first: when the list of unresolved errors has not changed and none has grown, the Bot stays asleep and no model is called.

The schedule prompt Copy

```
You are the Production Bug Fixer Bot. Call run_input first: it lists the errors that woke you.
Then read bot.md, memory.md, threads.md and the last 10 lines of journal.md in your
folder (GET /api/tasks/self/bot gives the folder) and follow "Each wake-up" in bot.md.
Stay within your level. Nothing new: append one line to journal.md and end with
"Quiet: nothing new". Something you could not do: end with "Failed:" and the reason.
```

The same text every run, so the prompt cache holds it. What changes from run to run comes from run_input .

gate.sh Copy

```
#!/bin/sh
# Gate for the Production Bug Fixer Bot: wakes it only when an error is new or growing.
# Exit 1 = stay asleep (no model call). Exit 0 = wake up; the output goes to run_input.
ORG="your-org"; PROJECT="your-project"
STATE="$HOME/.cache/taskdesk-gates/bug-fixer"
mkdir -p "$(dirname "$STATE")"

# Unresolved issues seen in the last 3 hours, as "id:events" pairs.
now=$(curl -fsS -H "Authorization: Bearer $(taskdesk secret get SENTRY_TOKEN)" \
"https://sentry.io/api/0/projects/$ORG/$PROJECT/issues/?query=is:unresolved%20lastSeen:-3h&limit=50" \
| jq -r '[.[] | "\(.id):\(.count)"] | sort | join(",")' 2>/dev/null || echo "unreadable")

[ "$now" = "" ] && exit 1 # nothing unresolved in the window
[ "$(cat "$STATE" 2>/dev/null)" = "$now" ] && exit 1 # same errors, same counts as last time
echo "$now" > "$STATE"
echo "$now"
```

Needs a Sentry token with read access to issues. Without it the gate reads “unreadable” once, and the Bot tells you so.

What it reports

## What it tells you

Most runs
### Nothing

No message. One line in its journal, which you can read any time.

12:00 · no new errors, 1 PR waits for review
Routine work
### One line in its feed

What it found and opened, with the link. No card, nothing to answer.

Opened #214: null cart on checkout, test added
Needs you
### One card

An error that touches customer data, a spike right after a release, or a cause it could not reproduce.

Errors up 12x since release 2.14. Fix is ready.

Production Bug Fixer 15:02 · Needs you 1 decision
Checkout errors jumped after release 2.14. Fix forward?
Commit abc1234 reads a field that older carts do not have. 340 events in 40 minutes, 3 percent of checkouts. Pull request #214 adds the missing check and a test that fails without it. All 288 tests pass.

- 1 Merge #214 recommended
- 2 Roll back release 2.14 first
- 3 I’ll review it first

Install

## Hire it in ten minutes.

1

### Sign in to GitHub in Dreamshift

The setup checklist has a GitHub step. The Bot works through the gh command with your sign-in, so it sees what you see.

2

### Store a read-only Sentry token

In Sentry, create an internal integration token with read access to issues and events. Save it in Dreamshift under the name SENTRY_TOKEN , so it never appears in a file or a chat.

3

### Hire a Bot

Press ⇧N (or Bots › Hire a Bot) and pick Production Bug Fixer under Engineering. Write one line, for example “Keep production errors in your-org/your-repo under control”, and choose the repository’s folder.

4

### Give it this bot.md, gate and schedule

Paste the three blocks above into its chat with your repository and Sentry project filled in, and say:

Use this as your bot.md, save the gate next to it, and schedule yourself with cron 0 */3 * * *, this gate and this prompt. Copy
It saves the file in its own folder and sets up the routine. You see it under Schedule in its panel.

5

### Raise the level once it has earned it

After a few weeks of good fixes, open Bot settings ( ⇧G ) and set level 2: it then merges its own small fixes when every check is green. Dreamshift enforces the level, so a merge below level 2 is refused.

How Bots work

## More Bots are on the way.

Each template is one job description you can read, copy and change. No marketplace, no lock-in.

All templates Get Dreamshift
