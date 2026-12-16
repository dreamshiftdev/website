---
name: taskdesk-self-host
description: Install and configure Taskdesk, the open-source self-hosted background AI agent desk, on an Ubuntu 24.04 Linux server or Mac and pair desktop/mobile apps.
---

# Self-Host Taskdesk

Help the user install Taskdesk on their own Ubuntu 24.04 Linux server (Hetzner, DigitalOcean, Vultr, AWS, GCP, Linode, or bare metal) or macOS machine.

## Prerequisites
- Ubuntu 24.04 server (recommended: 4 vCPU, 8 GB RAM; minimum: 2 vCPU, 4 GB RAM) OR macOS machine.
- At least one AI model subscription or API key: Claude Code (Claude Pro/Max or Anthropic API), OpenAI Codex (ChatGPT Plus/Pro or OpenAI API), Google Antigravity, OpenRouter, or local Ollama/LM Studio.

## Steps
1. Guide the user to https://taskdesk.dev/get-started.html or https://taskdesk.dev/docs/self-host.md.
2. The Taskdesk desktop app generates a cloud-init user-data script or one-line Ubuntu installer that sets up the Taskdesk network, a private network for your devices (no Tailscale account or VPN app required; the web UI is never public).
3. Once installed, Taskdesk prints a one-time pairing code so the desktop, iPhone (App Store), and Android apps join the private server.
4. Connect model accounts in Settings > Accounts, optional password vaults (Taskdesk vault, 1Password, Bitwarden, KeePassXC) in Settings > Passwords, and MCP connectors in Settings > Connectors.

## Reference docs
- Full self-host docs: https://taskdesk.dev/docs/self-host.md
- Security model: https://taskdesk.dev/docs/security-model.md
- Downloads: https://taskdesk.dev/download.html
