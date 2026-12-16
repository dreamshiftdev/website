#!/usr/bin/env python3
"""SEO and AEO audit of taskdesk.dev static output (stdlib only). Exits 1 on any problem.

Run: python3 scripts/seo-audit.py
"""
import json
import pathlib
import re
import sys
from collections import defaultdict
from html.parser import HTMLParser

ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = "https://taskdesk.dev"
SKIP_FILES = {"404.html", "deploy.html", "careers-working-student.html"}


class Page(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.d = defaultdict(list)
        self.cur = None
        self.buf = ""
        self.ld = []
        self.ldbuf = None

    def handle_starttag(self, t, a):
        a = dict(a)
        if t == "meta" and (a.get("name") or a.get("property")):
            self.d["meta:" + (a.get("name") or a.get("property"))].append(a.get("content") or "")
        if t == "link" and a.get("rel") == "canonical":
            self.d["canonical"].append(a.get("href"))
        if t in ("title", "h1"):
            self.cur, self.buf = t, ""
        if t == "img" and (a.get("alt") is None or a.get("alt").strip() == "") and a.get("aria-hidden") != "true":
            self.d["img_no_alt"].append(a.get("src"))
        if t == "link" and a.get("rel") == "alternate" and a.get("type") == "text/markdown":
            self.d["md_alt"].append(a.get("href") or "")
        if t == "script" and a.get("type") == "application/ld+json":
            self.ldbuf = ""

    def handle_endtag(self, t):
        if t == self.cur:
            self.d[t].append(re.sub(r"\s+", " ", self.buf).strip())
            self.cur = None
        if t == "script" and self.ldbuf is not None:
            self.ld.append(self.ldbuf)
            self.ldbuf = None

    def handle_data(self, x):
        if self.ldbuf is not None:
            self.ldbuf += x
        elif self.cur:
            self.buf += x


def main():
    problems = []
    sitemap = (ROOT / "sitemap.xml").read_text(encoding="utf-8")
    listed = set(re.findall(r"<loc>([^<]+)</loc>", sitemap))
    seen_titles = defaultdict(list)

    for f in sorted(ROOT.rglob("*.html")):
        rel = str(f.relative_to(ROOT))
        if rel.startswith(("film/", "help/", ".")) or rel in SKIP_FILES:
            continue
        p = Page()
        p.feed(f.read_text(encoding="utf-8"))
        d = p.d
        if any("noindex" in r for r in d["meta:robots"]):
            continue
        title = (d["title"] or [""])[0]
        desc = (d["meta:description"] or [""])[0]
        if not 22 <= len(title) <= 78:
            problems.append(f"{rel}: title length {len(title)}: {title!r}")
        if not 65 <= len(desc) <= 190:
            problems.append(f"{rel}: description length {len(desc)}")
        if len(d["h1"]) != 1:
            problems.append(f"{rel}: {len(d['h1'])} H1 tags")
        if len(d["canonical"]) != 1:
            problems.append(f"{rel}: canonical {d['canonical']}")
        elif d["canonical"][0] not in listed:
            problems.append(f"{rel}: canonical {d['canonical'][0]} not in sitemap.xml")
        for m in ("og:title", "og:description", "og:image", "og:url", "twitter:card"):
            if not d["meta:" + m]:
                problems.append(f"{rel}: missing {m}")
        if d["img_no_alt"]:
            problems.append(f"{rel}: images missing alt: {d['img_no_alt'][:3]}")
        for md_href in d["md_alt"]:
            if not md_href.startswith(SITE + "/"):
                problems.append(f"{rel}: unexpected markdown alternate {md_href!r}")
            else:
                md_fp = ROOT / md_href[len(SITE) + 1:]
                if not md_fp.is_file() or not md_fp.read_text(encoding="utf-8").strip():
                    problems.append(f"{rel}: missing or empty markdown mirror {md_fp.relative_to(ROOT)}")
        if (rel.startswith(("docs/", "compare/", "bots/templates/")) and rel != "docs/index.html") or rel == "brand.html":
            if not d["md_alt"]:
                problems.append(f"{rel}: missing <link rel=\"alternate\" type=\"text/markdown\">")
        if not p.ld:
            problems.append(f"{rel}: missing JSON-LD")
        for blk in p.ld:
            try:
                json.loads(blk)
            except Exception as e:
                problems.append(f"{rel}: invalid JSON-LD ({e})")
        seen_titles[title].append(rel)

    for t, files in seen_titles.items():
        if len(files) > 1:
            problems.append(f"duplicate title {t!r} in {files}")

    for req_file in ("robots.txt", "sitemap.xml", "llms.txt", "llms-full.txt",
                     ".well-known/agent-skills/index.json", ".well-known/api-catalog",
                     "changelog/feed.xml"):
        fp = ROOT / req_file
        if not fp.is_file() or not fp.read_text(encoding="utf-8").strip():
            problems.append(f"missing or empty {req_file}")

    fav = ROOT / "favicon.ico"
    if not fav.is_file() or fav.stat().st_size == 0:
        problems.append("missing or empty favicon.ico")

    site_js = (ROOT / "site.js").read_text(encoding="utf-8")
    if "fetch('stars.json'" in site_js or 'fetch("stars.json"' in site_js:
        problems.append("site.js uses bare relative fetch('stars.json') which 404s on subdirectories")

    llms_txt = (ROOT / "llms.txt").read_text(encoding="utf-8")
    for u in sorted(listed):
        if u not in llms_txt:
            problems.append(f"llms.txt missing sitemap URL {u}")

    robots = (ROOT / "robots.txt").read_text(encoding="utf-8")
    if "Content-Signal:" not in robots or "Sitemap:" not in robots:
        problems.append("robots.txt missing Content-Signal or Sitemap")

    for p in problems:
        print("-", p)
    print(f"seo-audit: {len(listed)} sitemap URLs, {len(problems)} problem(s)")
    return 1 if problems else 0


if __name__ == "__main__":
    sys.exit(main())
