---
title: Get started with Dreamshift: the app, your server, your model | Dreamshift
source: https://dreamshift.dev/get-started.html
---

> Download the app, set up your own server from it, connect your model. About 15 minutes.

Get started

# Up and running in about 15 minutes.

- 1 Download the app

- 2 Set up your server

- 3 Connect your model

Free and open source, MIT · No Dreamshift account · Your data stays with you

1 Download the app

The desktop app for Windows , Mac or Linux , and the phone app .

Step 2

## Set up your server

Your agents run on a server of your own, so they keep working while your laptop sleeps. The app walks you through it, no SSH needed.

- ### In the app, pick Self-hosted Then Set one up now and your provider. The app copies the setup for you and opens the provider's page. On Windows: Set up a new server on the start page.

- ### Create the machine, paste the setup System Ubuntu 24.04

- Size 4 vCPU, 8 GB RAM · at least 2 vCPU, 4 GB

- Cost about $24 to $48 a month

Tap ⓘ next to your provider for step-by-step help.

DigitalOcean
Hetzner
AWS
Google Cloud
Vultr
Akamai
Scaleway
OVHcloud
IONOS
UpCloud
Lightsail
Other

- ### Wait about 10 minutes The app shows each step live and joins your computer when the server is ready. You are its admin. For your phone: once your computer is in, open Settings › Dreamshift network › Add a phone there and scan that code with the phone app.

DigitalOcean × - Image Ubuntu 24.04 , size s-4vcpu-8gb
- Advanced options › Add initialization scripts : paste the setup
- Add your SSH key and select Create Droplet
Open DigitalOcean ↗ Their guide ↗

Hetzner × - Your project › Add server
- Image Ubuntu 24.04 , type CX33
- Cloud config : paste the setup, then Create & Buy now
Open Hetzner ↗ Their guide ↗

AWS EC2 × - Launch instance , image Ubuntu Server 24.04 , type t3.large
- Advanced details › User data : paste the setup
- Security group: Open 22/tcp, 443/tcp, 3478/udp and 41642/udp.
Open AWS EC2 ↗ Their guide ↗ Firewall ↗

Google Cloud × - Machine type e2-standard-4 , boot disk Ubuntu 24.04
- Advanced › Management › Metadata : key user-data , value the setup
- VPC firewall: Open 22/tcp, 443/tcp, 3478/udp and 41642/udp.
Open Google Cloud ↗ Firewall ↗

Vultr × - Cloud Compute , image Ubuntu 24.04 , 4 vCPU / 8 GB
- Cloud-init user data : paste the setup
- Select Deploy
Open Vultr ↗ Their guide ↗

Akamai (Linode) × - Image Ubuntu 24.04 , plan Linode 8 GB
- Add User Data : paste the setup
- Select Create Linode
Open Akamai (Linode) ↗ Their guide ↗

Scaleway × - Create Instance , image Ubuntu 24.04 , 4 vCPU / 8 GB
- Advanced settings › Cloud-init : paste the setup
- Select Create Instance
Open Scaleway ↗

OVHcloud × - Public Cloud › Create an instance , image Ubuntu 24.04
- Post-installation script : paste the setup
- Select Create
Open OVHcloud ↗ Their guide ↗

IONOS Cloud × - Add a server with an Ubuntu 24.04 volume
- The volume › Cloud-Init user data : paste the setup
- Provision the changes
Open IONOS Cloud ↗ Their guide ↗

UpCloud × - Deploy server , Ubuntu 24.04 , 4 vCPU / 8 GB
- Initialization script : paste the line from the app's Script tab
- Select Deploy
Open UpCloud ↗

AWS Lightsail × - Create instance , OS Only › Ubuntu 24.04
- Add launch script : paste the line from the app's Script tab
- Plan with 8 GB, then Create instance
Open AWS Lightsail ↗ Their guide ↗

Another provider × - Pick Ubuntu 24.04 with 4 vCPU and 8 GB RAM
- Paste the setup into any field called user data or cloud-init
- No such field (Hostinger, Contabo): open the server's browser terminal and paste the line from the app's Script tab
- A firewall in front of the machine: Open 22/tcp, 443/tcp, 3478/udp and 41642/udp.

You already have a server
On a fresh Ubuntu 24.04 machine, run this over SSH. It ends with a join code for the desktop app on your computer. Your phone gets its own code there afterwards: Settings › Dreamshift network › Add a phone.

curl -fsSL https://dreamshift.dev/install.sh | sudo bash Copy
Read the script first · Every step by hand · Saves you time? Star it on GitHub

Adding more devices later
In the app: Settings › Places › Dreamshift network. Each join code works for one device for 30 minutes. On the server, sudo taskdesk-join makes a new one.

Dreamshift Cloud Coming soon Rent a server from us and skip this step.

Step 3

## Connect your model

The welcome tour asks a few questions, then you sign in to your model on the provider's page.

- Claude Code

- OpenAI Codex

- Google Antigravity

- OpenRouter

- A local model

### Then a setup chat does the rest

An agent goes through a short checklist with you. Skip anything and come back later.

- GitHub, if you write software

- Your password manager

- The phone app

- The server's security

With a server

## A server that looks after itself

### Private by default

Only your own devices reach it. Firewall and security updates from the start.

### Updates itself

New versions install when no chat is working.

### Chats survive restarts

Running agents keep going through updates.

### Room for a team

Add people later, each with their own chats and logins.

### A real browser

Chrome with your sign-ins, live from your phone.

### Your computer too

Chats can run on your laptop when the server is busy.

Questions

## Before you start

What does it cost? Dreamshift is free. You pay your cloud provider for the server (about $24 to $48 a month) and your model provider as usual, for example your Claude subscription.

Why a server? Agents work through the night and while your laptop is closed. You answer them from your computer or your phone.

Is the server on the internet? The app and its API are not. The server runs its own private network (WireGuard, coordinated by Headscale on the server), and only devices that joined with a code reach it. No Dreamshift service sits in between. More on security

Already on Tailscale? You do not need it: the server brings its own network. A server set up on a tailnet before moves to the Dreamshift network with one command. How

Can I do it all by hand? Yes: SETUP.md has every step, and the deploy guide explains what the installer does.
