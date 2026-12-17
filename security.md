---
title: Security: what Dreamshift protects, and what it does not | Dreamshift
source: https://dreamshift.dev/security.html
---

> Your agents act as you. How Dreamshift keeps that safe: no telemetry, a private server, secrets typed by Dreamshift and never seen by the agent.

Security

# Your agents act as you. Here is how Dreamshift keeps that safe.

- Runs on your own machine

- No telemetry, no analytics

- No Dreamshift cloud in between

- Open source, MIT

The one rule first

## Give it only what you would give an agent

!

### Agents run with full access

They read and change files and run commands without asking. A web page or an email can try to trick them. Dreamshift keeps your secrets away from them, but it cannot stop an agent from misusing what it can reach.

Start with accounts you can afford to lose.

Secrets

## Dreamshift types the secret, the agent never sees it

1 · The agent

### Asks for a login

It names the site, never the password.

login_fill · site: stripe.com

→

2 · You

### Approve, if the vault asks

Face or fingerprint, on your phone or computer.

Approve stripe.com · this chat

→

3 · Dreamshift

### Types it into the page

Only on the item's own site, checked right before it types.

Signed in · secret not in the chat

Free vaults Fill without asking
On-request vaults Your approval each time, per chat and site
Cards One approval, one payment
Passkeys Stay on your phone

Works with Dreamshift's own vaults, 1Password, Bitwarden and KeePass.

Who can reach it

## Only your devices

### Your server

The app is never on the public internet. Only devices that joined its private network reach it.

### Join codes

One device, 30 minutes. Only you or the server's admin can make one.

### Your team

Each person gets their own Linux user. Nobody's agents read another's files.

### Incognito chats

A sealed box: empty home, no connectors, nothing about you.

Ports and the app on your computer

- Public on the server: SSH (22/tcp) and the private network's own ports (443/tcp, 3478/udp, 41642/udp). Never the app.

- The network runs on your server (WireGuard, coordinated by Headscale). No Dreamshift service or account sits in between.

- On your computer, the app listens on 127.0.0.1 only and checks every request, so web pages cannot call it.

Your phone and your computer

## A hacked server cannot fake your approval

### Computer guard

The server runs nothing on your computer without your face or fingerprint. Approvals are signed by your device's secure chip and run out after at most 24 hours.

### Protected accounts

Private Google and Microsoft sign-ins live only on your phone. A chat gets them after your approval, and every call is logged there.

Built in

## Safe defaults, nothing to switch on

### A locked-down server

Firewall and automatic security updates from the first minute.

### Setup data stays private

Only root can read the server's cloud setup data. The setup token works once.

### Dashboards forgotten

Sign-ins to Stripe, Cloudflare and other admin sites are wiped when the agent's turn ends.

### Approvals end with the chat

Archive or delete a chat and its open approvals close.

### Careful with updates

No dependency younger than 3 days, every version pinned.

### Signed apps

Mac and Windows apps are signed, Linux packages come from a signed repository.

Your data

## What leaves, and when

### Goes out

- Your model provider (Claude, Codex, OpenRouter, ...)

- The services your connectors use

- GitHub, for updates

- Push notifications, sealed: the relay sees only “A chat needs you”

- Masked bug reports when Dreamshift itself fails

### Never

- Telemetry or analytics

- Your chats, messages or files

- Anything through a Dreamshift cloud

What a bug report holds

- Versions, the error and the technical steps (tool names, failed steps).

- Never what you or the agent wrote, and no screenshots.

- Keys, emails, phone numbers, IPs, names and host names are masked.

- At most 3 a night, as a public GitHub issue (or privately without a GitHub login).

- Turn it off: Settings › Care › Report problems in Dreamshift.

The full security model

Report a security problem
