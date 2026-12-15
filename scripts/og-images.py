#!/usr/bin/env python3
"""Generate crisp 1200x630 OpenGraph PNG cards under og/ for taskdesk.dev.

Run: python3 scripts/og-images.py
Requires: /usr/bin/google-chrome (or chromium) and Pillow (optional optimize).
"""
import base64
import os
import pathlib
import subprocess
import tempfile

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "og"
OUT.mkdir(exist_ok=True)

CARDS = [
    ("home", "Open-source · Self-hosted · MIT", "Background AI agents that work until done", "Run Claude Code, OpenAI Codex, Gemini and local models on your own server. Web, desktop, iPhone and Android apps."),
    ("download", "macOS · Windows · Linux · iPhone · Android", "Download Taskdesk", "Install the desktop and phone apps, or set up your own private Linux server in 15 minutes with one command."),
    ("bots", "Standing Agents · Level 0 to 3", "Taskdesk Bots", "Hire standing background agents on a schedule with a shell gate, a budget, and approval cards only when needed."),
    ("compare", "7 Sourced Comparisons", "Compare Taskdesk", "Taskdesk vs Devin, Codex cloud, Claude Code on the web, Cursor background agents, Manus, Conductor and OpenClaw."),
    ("docs", "Documentation · Markdown & llms-full.txt", "Taskdesk Docs", "Self-hosting, security model, shared memory, inbox, messengers, password vaults, webhooks and connector gateway."),
    ("faq", "Frequently Asked Questions", "Taskdesk FAQ", "What Taskdesk is, what it costs, supported models, self-hosting requirements, security model and privacy."),
    ("mobile", "iPhone (App Store) · Android · Desktop", "Run AI agents from your phone", "Approve decisions, answer questions and review diffs from anywhere while agents keep working on your server."),
    ("security", "Self-Hosted · Zero-Knowledge Vault", "Taskdesk Security Model", "One Linux user per person, connector gateway for logins and 2FA, private mesh network, and zero telemetry."),
    ("stats", "Taskdesk Builds Taskdesk", "Live Repository Numbers", "Pull requests merged, automated releases shipped, contributors and open good first issues on GitHub."),
    ("careers", "Fully Remote · Worldwide · Open Source", "Careers at Taskdesk", "Open engineering and developer advocacy roles with transparent pay ranges and full remote flexibility."),
    ("changelog", "Release History · RSS Feed", "Taskdesk Changelog", "Every release across the Taskdesk server, web app, desktop apps, and iPhone and Android clients."),
]


def chrome_bin():
    for p in ("/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"):
        if os.path.exists(p):
            return p
    raise SystemExit("Chrome/Chromium binary not found")


def render_card(chrome, icon_b64, font_b64, slug, pill, title, subtitle):
    html = f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<style>
  @font-face {{
    font-family: "Geist";
    src: url("data:font/woff2;base64,{font_b64}") format("woff2");
    font-weight: 100 900;
    font-style: normal;
  }}
  * {{ box-sizing: border-box; margin: 0; padding: 0; }}
  html, body {{
    width: 1200px; height: 630px; overflow: hidden;
    font-family: "Geist", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    background:
      radial-gradient(60% 70% at 88% 15%, rgba(255, 255, 255, 0.08), transparent 65%),
      linear-gradient(145deg, #141210 0%, #1c1917 55%, #11100e 100%);
    color: #fafaf8;
    position: relative;
  }}
  .grid {{
    position: absolute; inset: 0;
    background-image:
      linear-gradient(to right, rgba(250,250,248,0.045) 1px, transparent 1px),
      linear-gradient(to bottom, rgba(250,250,248,0.045) 1px, transparent 1px);
    background-size: 48px 48px;
  }}
  .wrap {{
    position: relative; z-index: 2;
    display: flex; flex-direction: column; justify-content: space-between;
    height: 100%; padding: 56px 72px;
  }}
  .top {{ display: flex; align-items: center; justify-content: space-between; }}
  .brand {{ display: flex; align-items: center; gap: 16px; }}
  .brand img {{ width: 44px; height: 44px; border-radius: 10px; }}
  .brand span {{ font-size: 28px; font-weight: 600; letter-spacing: -0.02em; color: #fafaf8; }}
  .pill {{
    display: inline-flex; align-items: center; gap: 10px;
    padding: 8px 18px; border-radius: 999px;
    background: rgba(250,250,248,0.08);
    border: 1px solid rgba(250,250,248,0.16);
    font-size: 16px; font-weight: 500; color: #e7e5e4;
  }}
  .dot {{ width: 8px; height: 8px; border-radius: 50%; background: #4ade80; }}
  .copy {{ display: flex; flex-direction: column; gap: 22px; max-width: 1020px; }}
  h1 {{
    font-size: 60px; font-weight: 650; line-height: 1.08; letter-spacing: -0.03em;
    color: #fafaf8;
  }}
  p {{
    font-size: 25px; line-height: 1.44; color: #a8a29e;
    max-width: 920px;
  }}
  .foot {{
    display: flex; align-items: center; justify-content: space-between;
    padding-top: 22px; border-top: 1px solid rgba(250,250,248,0.12);
    font-size: 18px; color: #a8a29e; font-weight: 500;
  }}
  .foot strong {{ color: #fafaf8; font-weight: 600; }}
</style>
</head>
<body>
  <div class="grid"></div>
  <div class="wrap">
    <div class="top">
      <div class="brand">
        <img src="data:image/png;base64,{icon_b64}" alt="">
        <span>Taskdesk</span>
      </div>
      <div class="pill"><span class="dot"></span>{pill}</div>
    </div>
    <div class="copy">
      <h1>{title}</h1>
      <p>{subtitle}</p>
    </div>
    <div class="foot">
      <strong>taskdesk.dev</strong>
      <span>Claude Code · Codex · Gemini · OpenRouter · Local Models</span>
    </div>
  </div>
</body>
</html>"""
    with tempfile.NamedTemporaryFile("w", suffix=".html", delete=False, encoding="utf-8") as f:
        f.write(html)
        tmp = f.name
    out_png = OUT / f"{slug}.png"
    try:
        subprocess.check_call([
            chrome, "--headless=new", "--disable-gpu", "--no-sandbox",
            "--hide-scrollbars", "--window-size=1200,630", "--force-device-scale-factor=1",
            f"--screenshot={out_png}", f"file://{tmp}",
        ], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    finally:
        os.unlink(tmp)
    try:
        from PIL import Image
        im = Image.open(out_png)
        im.save(out_png, optimize=True)
    except Exception:
        pass


def main():
    chrome = chrome_bin()
    icon_b64 = base64.b64encode((ROOT / "icon.png").read_bytes()).decode()
    font_b64 = base64.b64encode((ROOT / "fonts/geist.woff2").read_bytes()).decode()
    for slug, pill, title, subtitle in CARDS:
        render_card(chrome, icon_b64, font_b64, slug, pill, title, subtitle)
    print(f"og-images: generated {len(CARDS)} cards in og/")


if __name__ == "__main__":
    main()
