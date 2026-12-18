---
title: Dreamshift builds Dreamshift: live numbers | Dreamshift
source: https://dreamshift.dev/stats.html
---

> Dreamshift is built with Dreamshift. Live numbers from the public GitHub repository: pull requests merged, releases shipped by the release workflow, contributors and open good first issues.

Built in the open

# Dreamshift builds Dreamshift. Here are the numbers.

We build Dreamshift with Dreamshift. Agents write the first draft of our changes in Dreamshift chats, people review them, and Bots run the release train and the public repository. Everything below comes from the public GitHub repository and updates every hour.

See the repository Meet the Bots

Pull requests merged, last 7 days 916
Median time from opened to merged 13 min
Releases published by the release workflow 50%

Live numbers

## Straight from GitHub. Updated every hour.

Public data only, counted when this site is built. As of Dec 10, 20:00 UTC .

130.9

### Pull requests a day

Merged on average over the last 7 days. Every change to Dreamshift goes through a pull request.

914

### Commits on main

In the last 30 days, on the default branch.

10

### Releases

5 stable, 5 beta , in the last 30 days. 5 of 10 were published by the release workflow, not by hand.

62

### Desktop builds

Builds of the desktop app for Mac, Windows and Linux, in the last 30 days.

916

### Pull requests, all time

Merged since the repository went public on Dec 3, 2026 .

14

### Contributors

People with at least one commit on main. Bots are not counted.

57

### Open pull requests

Waiting for checks or review right now.

15

### Good first issues

Open right now. Pick one .

### Pull requests merged per day

UTC days. The last bar is today so far.

- 0 Dec 3
- 48 Dec 4
- 60 Dec 5
- 116 Dec 6
- 151 Dec 7
- 242 Dec 8
- 168 Dec 9
- 131 Dec 10

### Latest releases

Betas go out every night, stable on Mondays and Thursdays. Read the changelog .

| Version | Channel | Published | Published by |

| v0.4.0-beta.1 | Beta | Dec 10, 18:31 UTC | A maintainer |
| v0.3.2 | Stable | Dec 9, 15:38 UTC | Release workflow |
| v0.3.2-beta.2 | Beta | Dec 9, 15:35 UTC | Release workflow |
| v0.3.2-beta.1 | Beta | Dec 9, 01:25 UTC | Release workflow |
| v0.3.1 | Stable | Dec 8, 23:54 UTC | Release workflow |
| v0.3.1-beta.2 | Beta | Dec 8, 23:02 UTC | Release workflow |
| v0.3.1-beta.1 | Beta | Dec 8, 10:36 UTC | A maintainer |
| v0.3.0 | Stable | Dec 7, 10:16 UTC | A maintainer |

How it works

## Agents write it. Bots ship it. People decide.

The same Dreamshift you can install runs our own work. Here is who does what.

### Agents write the first draft

A change starts as a Dreamshift chat, often typed on a phone. Claude Code or Codex works in its own copy of the repository, runs the tests and opens a pull request.

### People review and decide

Maintainers review the pull requests and decide what goes in. Nothing reaches main without passing the tests, the secret scan and the private data scan.

### Release engineer

A Bot that keeps main green: it looks at failing checks and new errors, starts a chat that fixes them and merges on green, as its level allows.

### OSS manager

The Bot that runs the public repository. It drives the release train: a beta every night, stable twice a week once a beta has held for 72 hours with no open regression.

### Social manager

A Bot that turns what shipped into posts for our social accounts, so a new release does not go out unnoticed.

### The release workflow

GitHub Actions builds and publishes the releases the train asks for. The releases it publishes show “Release workflow” in the table above.

How Bots work

About these numbers

## What we count, and what we don’t.

Every number comes from the public GitHub API of dreamshiftdev/dreamshift . You can check each one yourself on GitHub. Windows end at the start of the current hour, in UTC.

We do not show how many pull requests an agent wrote. Our agents open pull requests with the account of the person who started the chat, so GitHub cannot tell the two apart, and we would rather leave a number out than guess it.

The data is fetched when this site is built, not by your browser. Your visit sends nothing to GitHub.

## Build with the Bots that build Dreamshift.

Install Dreamshift on your own server or computer in about 15 minutes. Or start with a good first issue.

Get started See the repository
