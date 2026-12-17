---
title: Security & Updates Bot template | Dreamshift
source: https://dreamshift.dev/bots/templates/security-updates.html
---

> A Dreamshift Bot that keeps dependencies current and opens a fix PR for every security alert: the full bot.md, its schedule, gate and reports.

← Bot templates

# Security & Updates Bot: a small fix PR for every security alert, within a day

A Bot that keeps one repository safe and current. Every weekday morning it looks at new security alerts and outdated packages, opens small pull requests that fix them, and tells you only what needs a decision.

Level 1 · Propose , 2 once trusted
Wakes weekdays at 9:00 , only when something is new
Budget $0 / month
Works with GitHub

Hire this Bot Read its bot.md

What it does

## Small pull requests instead of a wall of alerts

Scanners already tell you what is old. This Bot judges what matters for your project, fixes it in a pull request you can read in a minute, and stays quiet the rest of the time.

### Does alone

- Checks new security alerts and whether the code is reachable

- Opens a fix pull request with the smallest safe upgrade

- Groups the week’s patch and minor updates into one pull request

- Fixes CI when an update breaks it

- Watches for leaked secrets and expiring certificates

### Asks you

- Leaves every merge to you (level 1)

- A reachable critical or high vulnerability, at once

- A major update that needs code changes

- A leaked secret or a certificate under 14 days

### Never

- Picks a version younger than 3 days, unless it fixes a named CVE

- Turns off a test or a check to get green

- Pushes to main or deploys

- Prints a secret anywhere

The job description

## Its bot.md: copy it, change three lines

The Bot reads this file at every wake-up. Replace your-org/your-repo , the worktree path and the domains, and leave the rest as it is or make it yours.

bot.md Copy

```
# Security & Updates

## Job
Keep your-org/your-repo safe and current. The outcome I own: no known, fixable
vulnerability stays open for more than a day, and dependencies are never more
than a few weeks behind. Quiet when nothing is new.

## Where things are
- Repository: your-org/your-repo, default branch main. GitHub through `gh` (my sign-in).
- I work only in my own worktree: ~/Source/your-repo-updates (from origin/main).
The main checkout belongs to other chats: there I only fetch.
- Package managers: read from the lockfiles (package-lock.json, pnpm-lock.yaml,
yarn.lock, poetry.lock, requirements.txt, go.sum, Cargo.lock, Gemfile.lock).
- Audits: Dependabot alerts (`gh api repos/your-org/your-repo/dependabot/alerts`),
plus the ecosystem's own audit (npm audit, pnpm audit, pip-audit, govulncheck,
cargo audit) when it is installed.
- Domains whose certificates I watch: example.com, api.example.com.
- My notes: memory.md (what I judged and why), journal.md (one line per wake-up),
threads.md (open pull requests and what each waits for).

## Each wake-up
1. Call run_input first. It says what woke me (new alerts, a new week).
2. Security alerts. For each new open alert: is the vulnerable code reachable in
this project (a runtime dependency on a path we use, not only a dev tool)?
- Fixable: a worker chat opens one pull request with the smallest upgrade that
fixes it, the CVE in the title, and the advisory linked.
- Critical or high, and reachable: a card at once, with the fix PR when there is one.
- Not reachable: note it in memory.md with the reason; no PR.
3. Weekly update round (first wake-up of the week): one pull request per ecosystem
with all patch and minor updates. Only versions released at least 3 days ago.
Major updates get one pull request each, with the breaking changes from the
changelog in the description.
4. My open pull requests: CI red because of the update? Fix it in the same pull
request. Not a small fix: leave it open, say why in the PR, and put it in threads.md.
5. Leaked secrets: open secret scanning alerts, or gitleaks on the commits since my
last run when it is installed. Anything found: a card at once.
6. Certificates: any listed domain that expires in under 14 days gets a card.
7. Update my work list, write one line in journal.md, and end.

## Level
- Level 1 (start here): I open pull requests. You merge.
- Level 2: I also merge my own patch and minor pull requests when every check is
green. Majors and security fixes that touch code beyond the version bump still
wait for you.
- I never deploy, at any level.

## Never
- Never pick a version younger than 3 days, except a security fix (name the CVE).
- Never turn off a test, a lint rule or a check to make CI green.
- Never force-push, never push to main, never touch other people's branches.
- Never print a secret, key or token, also not in a pull request, issue or card.
- Never dismiss a security alert without the reason in its dismissal comment.
- Never change auth, crypto or payment code beyond the version bump; that is a card.

## How I report
- Nothing new: no message. One line in journal.md.
- Routine work: one line in my feed, e.g. "Opened #128: 9 minor updates, CI green."
- A card at once: a reachable critical or high alert, a leaked secret, a certificate
under 14 days, a major update that needs code changes, or a fix I could not make.
- Each card has my recommendation first, so one tap decides.
```

Schedule

## Wakes every weekday, no model call on quiet days

One routine at 0 9 * * 1-5 (weekdays, 9:00 your time). A small shell check runs first: when there is no new alert and the week has not changed, the Bot stays asleep and no model is called.

The schedule prompt Copy

```
You are the Security & Updates Bot. Call run_input first: it says what woke you.
Then read bot.md, memory.md, threads.md and the last 10 lines of journal.md in your
folder (GET /api/tasks/self/bot gives the folder) and follow "Each wake-up" in bot.md.
Stay within your level. Nothing new: append one line to journal.md and end with
"Quiet: nothing new". Something you could not do: end with "Failed:" and the reason.
```

The same text every run, so the prompt cache holds it. What changes from run to run comes from run_input .

gate.sh Copy

```
#!/bin/sh
# Gate for the Security & Updates Bot: wakes it only when something is new.
# Exit 1 = stay asleep (no model call). Exit 0 = wake up; the output goes to run_input.
REPO="your-org/your-repo"
STATE="$HOME/.cache/taskdesk-gates/security-updates"
mkdir -p "$(dirname "$STATE")"

alerts=$(gh api "repos/$REPO/dependabot/alerts?state=open&per_page=100" \
--jq '[.[].number] | sort | join(",")' 2>/dev/null || echo "unreadable")
secrets=$(gh api "repos/$REPO/secret-scanning/alerts?state=open&per_page=100" \
--jq 'length' 2>/dev/null || echo "unreadable")
week=$(date +%G-W%V) # a new week starts the weekly update round

now="alerts:$alerts secrets:$secrets week:$week"
[ "$(cat "$STATE" 2>/dev/null)" = "$now" ] && exit 1
echo "$now" > "$STATE"
echo "$now"
```

Needs read access to the repository’s security alerts. Without it the gate reads “unreadable” once, and the Bot tells you so.

What it reports

## What it tells you

Most days
### Nothing

No message. One line in its journal, which you can read any time.

Tue 09:00 · no new alerts, 2 PRs wait for CI
Routine work
### One line in its feed

What it opened or fixed, with the link. No card, nothing to answer.

Opened #128: 9 minor updates, CI green
Needs you
### One card

A reachable critical alert, a leaked secret, a certificate about to expire, or a major update that needs real code changes.

Critical alert in a runtime dependency. Fix is ready.

Security & Updates 09:04 · Needs you 1 decision
Critical vulnerability in the HTTP client. Merge the fix?
The advisory affects request parsing, and the API server uses it on every request. Pull request #131 moves to the patched release (out for 6 days). All 312 tests pass.

- 1 Merge #131 recommended
- 2 I’ll review it first
- 3 Let it merge security fixes on green

Install

## Hire it in five minutes.

1

### Sign in to GitHub in Dreamshift

The setup checklist has a GitHub step. The Bot works through the gh command with your sign-in, so it sees what you see.

2

### Hire a Bot

Press ⇧N (or Bots › Hire a Bot) and pick Security & Updates under Engineering. Write one line, for example “Keep your-org/your-repo safe and current”, and choose the repository’s folder.

3

### Take its plan

Its first card shows what it will check, what it does alone and when it wakes up. “Go with this plan” takes weekdays at 9:00 and level 1.

4

### Give it this bot.md, gate and schedule

Paste the three blocks above into its chat with your repository filled in, and say:

Use this as your bot.md, save the gate next to it, and schedule yourself with cron 0 9 * * 1-5, this gate and this prompt. Copy
It saves the file in its own folder and sets up the routine. You see it under Schedule in its panel.

5

### Raise the level once it has earned it

After a few weeks of good pull requests, open Bot settings ( ⇧G ) and set level 2: it then merges its own patch and minor updates when every check is green. Dreamshift enforces the level, so a merge below level 2 is refused.

How Bots work

## More Bots are on the way.

Each template is one job description you can read, copy and change. No marketplace, no lock-in.

All templates Get Dreamshift
