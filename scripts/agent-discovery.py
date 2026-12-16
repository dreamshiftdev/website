#!/usr/bin/env python3
"""Generate agent discovery files under .well-known/ and static .md mirrors for non-doc HTML pages.

Outputs:
- .well-known/agent-skills/index.json (Agent Skills Discovery RFC 0.2.0)
- .well-known/agent-skills/taskdesk-self-host/SKILL.md
- .well-known/agent-skills/taskdesk-bot-setup/SKILL.md
- .well-known/api-catalog (RFC 9727 linkset)
- Static .md mirrors for primary HTML pages (index.md, faq.md, compare/*.md, bots/templates/*.md, etc.)
  and injects <link rel="alternate" type="text/markdown" href="..."> into each HTML page's <head>.

Run: python3 scripts/agent-discovery.py
"""
import hashlib
import html
import json
import pathlib
import re

SITE = "https://taskdesk.dev"
ROOT = pathlib.Path(__file__).resolve().parent.parent
WK = ROOT / ".well-known"

SELF_HOST_SKILL = """---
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
"""

BOT_SETUP_SKILL = """---
name: taskdesk-bot-setup
description: Set up a standing Taskdesk Bot with bot.md, a cron schedule, a zero-cost shell gate (gate.sh), and a scoped autonomy level (0 watch to 3 deploy).
---

# Hire a Standing Taskdesk Bot

Help the user create a standing background Bot in Taskdesk from a template or a one-sentence description.

## Core components
1. `bot.md`: Plain-text job description defining Job, Where things are, Each wake-up, Level, Never, and How I report.
2. `gate.sh`: Lightweight shell check that runs before waking the LLM. Exits 1 when nothing changed ($0 spent); exits 0 with a summary passed into `run_input` when work exists.
3. Autonomy level:
   - Level 0 (Watch): read-only checks and issue filing.
   - Level 1 (Propose): opens PRs or drafts replies; human approves via decision cards.
   - Level 2 (Merge on green): merges routine low-risk PRs after CI passes.
   - Level 3 (Deploy): full release/deploy within explicit guardrails.

## Ready-to-copy templates
- Bot templates gallery: https://taskdesk.dev/bots/templates/
- Security & Updates: https://taskdesk.dev/bots/templates/security-updates.html
- Production Bug Fixer: https://taskdesk.dev/bots/templates/production-bug-fixer.html
"""


def write_well_known():
    skills = [
        ("taskdesk-self-host",
         "Install and configure Taskdesk, the open-source self-hosted background AI agent desk, on an Ubuntu 24.04 Linux server or Mac.",
         SELF_HOST_SKILL),
        ("taskdesk-bot-setup",
         "Set up a standing Taskdesk Bot with bot.md, a cron schedule, a zero-cost shell gate, and a scoped autonomy level.",
         BOT_SETUP_SKILL),
    ]
    entries = []
    for name, desc, body in skills:
        out = WK / "agent-skills" / name / "SKILL.md"
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(body.strip() + "\n", encoding="utf-8")
        entries.append({
            "name": name,
            "type": "skill-md",
            "description": desc,
            "url": f"{SITE}/.well-known/agent-skills/{name}/SKILL.md",
            "digest": "sha256:" + hashlib.sha256((body.strip() + "\n").encode()).hexdigest(),
        })
    idx = {"$schema": "https://schemas.agentskills.io/discovery/0.2.0/schema.json", "skills": entries}
    (WK / "agent-skills" / "index.json").write_text(json.dumps(idx, indent=2) + "\n", encoding="utf-8")

    catalog = {
        "linkset": [
            {
                "anchor": f"{SITE}/",
                "describedby": [
                    {"href": f"{SITE}/llms.txt", "type": "text/plain", "title": "Taskdesk index for AI agents"},
                    {"href": f"{SITE}/llms-full.txt", "type": "text/plain", "title": "Taskdesk full documentation for AI agents"},
                ],
                "service-doc": [
                    {"href": f"{SITE}/docs/", "type": "text/html", "title": "Taskdesk Documentation"},
                    {"href": f"{SITE}/faq.html", "type": "text/html", "title": "Taskdesk FAQ"},
                    {"href": f"{SITE}/compare/", "type": "text/html", "title": "Compare Taskdesk"},
                ],
            },
            {
                "anchor": f"{SITE}/changelog/",
                "alternate": [{"href": f"{SITE}/changelog/feed.xml", "type": "application/rss+xml", "title": "Taskdesk Releases RSS"}],
            },
        ]
    }
    (WK / "api-catalog").write_text(json.dumps(catalog, indent=2) + "\n", encoding="utf-8")
    return len(entries)


def html_to_simple_md(raw_html, url):
    m = re.search(r"<main[^>]*>(.*?)</main>", raw_html, re.S | re.I)
    chunk = m.group(1) if m else raw_html
    chunk = re.sub(r"<script.*?</script>|<style.*?</style>|<svg.*?</svg>", "", chunk, flags=re.S | re.I)
    chunk = re.sub(r"<h1[^>]*>(.*?)</h1>", lambda x: "\n# " + strip_tags(x.group(1)) + "\n\n", chunk, flags=re.S | re.I)
    chunk = re.sub(r"<h2[^>]*>(.*?)</h2>", lambda x: "\n## " + strip_tags(x.group(1)) + "\n\n", chunk, flags=re.S | re.I)
    chunk = re.sub(r"<h3[^>]*>(.*?)</h3>", lambda x: "\n### " + strip_tags(x.group(1)) + "\n\n", chunk, flags=re.S | re.I)
    chunk = re.sub(r"<li[^>]*>(.*?)</li>", lambda x: "- " + strip_tags(x.group(1)) + "\n", chunk, flags=re.S | re.I)
    chunk = re.sub(r"<pre[^>]*>(.*?)</pre>", lambda x: "\n```\n" + html.unescape(re.sub(r"<[^>]+>", "", x.group(1))).strip() + "\n```\n\n", chunk, flags=re.S | re.I)
    chunk = re.sub(r"<tr[^>]*>(.*?)</tr>", lambda x: "| " + " | ".join(strip_tags(c) for c in re.findall(r"<t[hd][^>]*>(.*?)</t[hd]>", x.group(1), re.S | re.I)) + " |\n", chunk, flags=re.S | re.I)
    chunk = re.sub(r"<p[^>]*>(.*?)</p>", lambda x: strip_tags(x.group(1)) + "\n\n", chunk, flags=re.S | re.I)
    text = strip_tags(chunk, preserve_newlines=True)
    text = re.sub(r"\n{3,}", "\n\n", text).strip()
    title = strip_tags((re.findall(r"<title>(.*?)</title>", raw_html, re.S | re.I) or ["Taskdesk"])[0])
    m_desc = re.search(r'<meta[^>]+name=["\']description["\'][^>]+content=(["\'])(.*?)\1', raw_html, re.I | re.S)
    desc = html.unescape(m_desc.group(2)) if m_desc else ""
    header = f"---\ntitle: {title}\nsource: {url}\n---\n\n"
    if desc:
        header += f"> {desc}\n\n"
    return header + text + "\n"


def strip_tags(s, preserve_newlines=False):
    s = re.sub(r"<[^>]+>", " ", s)
    s = html.unescape(s)
    if preserve_newlines:
        return "\n".join(re.sub(r"[ \t]+", " ", ln).strip() for ln in s.splitlines())
    return re.sub(r"\s+", " ", s).strip()


def write_md_mirrors():
    targets = [
        "index.html", "faq.html", "bots.html", "download.html", "mobile.html",
        "security.html", "get-started.html", "brand.html", "stats.html", "careers.html",
        "careers-student-software-engineer.html", "careers-software-engineer.html",
        "careers-open-source-developer-advocate.html",
    ]
    for folder in ("compare", "bots/templates"):
        d = ROOT / folder
        if d.is_dir():
            for f in sorted(d.glob("*.html")):
                targets.append(str(f.relative_to(ROOT)))

    count = 0
    for rel in targets:
        p = ROOT / rel
        if not p.is_file():
            continue
        raw = p.read_text(encoding="utf-8")
        if 'name="robots" content="noindex' in raw:
            continue
        md_rel = rel[:-5] + ".md"
        url_path = "" if rel == "index.html" else (rel[:-10] if rel.endswith("/index.html") else rel)
        url = f"{SITE}/{url_path}"
        md_text = html_to_simple_md(raw, url)
        (ROOT / md_rel).write_text(md_text, encoding="utf-8")
        alt_href = f"{SITE}/{md_rel}"
        alt_tag = f'<link rel="alternate" type="text/markdown" href="{alt_href}">'
        if 'type="text/markdown"' not in raw and '<link rel="canonical"' in raw:
            updated = re.sub(r'(<link rel="canonical"[^>]*>)', r'\1\n' + alt_tag, raw, count=1)
            p.write_text(updated, encoding="utf-8")
        count += 1
    return count


def main():
    n_skills = write_well_known()
    n_md = write_md_mirrors()
    print(f"agent-discovery: {n_skills} skills, api-catalog, {n_md} markdown mirrors")


if __name__ == "__main__":
    main()
