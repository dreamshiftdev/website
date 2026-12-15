# taskdesk.dev

The website of [Taskdesk](https://github.com/taskdeskdev/taskdesk): plain HTML, CSS and JavaScript, no build step.

Open `index.html` through any static server (`python3 -m http.server`) to try a change.

A push to `main` deploys to GitHub Pages (`.github/workflows/deploy.yml`). The site also serves a few files that live in
the app repository and are pulled in at deploy time: `/install.sh` (its `scripts/bootstrap.sh`), `/linux/` (its
`deploy/linux`) and `/rpm/` (the dnf repodata of the newest desktop release). A scheduled run every 10 minutes picks up
changes there.

`film/` holds the animations of the home page and the launch film. MIT licensed, like the app.

## Docs, sitemap and llms.txt

The docs follow the app's releases. `docs/` is built by `scripts/docs.py` from the newest stable release tag
(`vX.Y.Z`) of the app repository, and `docs/beta/` (noindex, canonical link to the stable page) from the newest beta tag
(`vX.Y.Z-beta.N`) when a beta is newer than the stable release. The deploy does this itself on every run
(`scripts/docs-release.sh`, run by `deploy.yml`), so a new beta or release changes the docs within 10 minutes; nothing
to run or merge here. The committed `docs/` is only the fallback for a run where GitHub does not answer. Only the core
pages in `docs-published.txt` go out; the rest of the app's `docs/` stays on GitHub. The same run writes `sitemap.xml`,
`llms.txt` and `llms-full.txt`. To try a change locally: `python3 scripts/docs.py --app <checkout at a release tag>
--version vX.Y.Z --date YYYY-MM-DD` (needs `pip install markdown`; add `--beta-app/--beta-version/--beta-date` for the
beta copy, `--out <folder>` to build elsewhere). To refresh the fallback copy, run it with the newest stable tag and
commit the result.

## Changelog

`changelog/` (page and RSS feed `changelog/feed.xml`) is built from the app repository's GitHub releases by
`scripts/changelog.py`. The deploy workflow builds it again on every run (the 10-minute schedule included), so the live
page follows a new release without a commit; the committed copy is the fallback. Run `python3 scripts/changelog.py` to
refresh it here. Lines in release notes that look private are left out and reported, never published.

## Comparison pages

`compare/` (Taskdesk vs Devin, Codex cloud, Claude Code on the web, Cursor background agents, Manus, Conductor) is built
by `scripts/compare.py` from the data at its top; every claim about another product carries a source link and the date
it was checked. After a change: `python3 scripts/compare.py`, then `scripts/docs.py` (it lists the pages in
`sitemap.xml` and `llms.txt`).
