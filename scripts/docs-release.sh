#!/usr/bin/env bash
# Builds the docs of the newest stable release tag, and of the newest beta tag when it is newer than the stable one,
# from the app repository, into the site folder (docs/, docs/beta/, sitemap.xml, llms.txt, llms-full.txt), and the
# support chat's help-index.json from stable, beta and edge (master; scripts/help-index.py).
# Run by the deploy workflow; it fails on any problem, and the workflow then ships the committed copy of docs/ and a
# help index of master alone.
#   scripts/docs-release.sh <this repository's checkout> <the site folder being built> <a checkout of the app's master>
# Needs gh (GH_TOKEN), jq, git, python3 with venv. APP_REPO defaults to dreamshiftdev/dreamshift.
set -euo pipefail
site="$1"; out="$2"; master="$3"
repo="${APP_REPO:-dreamshiftdev/dreamshift}"
tmp="${RUNNER_TEMP:-$(mktemp -d)}"

list="$(gh release list -R "$repo" -L 100 --json tagName,isPrerelease,publishedAt)"
# The newest published release whose tag matches, as "tag date publishedAt".
pick() { echo "$list" | jq -r --arg re "$1" --argjson pre "$2" '[.[] | select(.isPrerelease == $pre and (.tagName | test($re)))] | sort_by(.publishedAt) | last // empty | "\(.tagName) \(.publishedAt[0:10]) \(.publishedAt)"'; }
read -r stable sdate sat <<< "$(pick '^v[0-9]+\.[0-9]+\.[0-9]+$' false)"
beta=""; read -r beta bdate bat <<< "$(pick '^v[0-9]+\.[0-9]+\.[0-9]+-beta\.[0-9]+$' true)" || true
test -n "$stable"

fetch() { # tag, folder: only the docs of that tag
  git clone -q --depth 1 --filter=blob:none --sparse --branch "$1" "https://github.com/$repo" "$2"
  git -C "$2" sparse-checkout set docs kit/docs
}
rm -rf "$tmp/app-stable" "$tmp/app-beta" "$tmp/docs-out"; mkdir "$tmp/docs-out"
fetch "$stable" "$tmp/app-stable"
args=(--app "$tmp/app-stable" --version "$stable" --date "$sdate" --out "$tmp/docs-out")
help=(--stable "$tmp/app-stable" --stable-tag "$stable" --stable-date "$sdate")
used="$stable"
if [ -n "$beta" ] && [[ "$bat" > "$sat" ]]; then # an ISO time compares as text
  fetch "$beta" "$tmp/app-beta"
  args+=(--beta-app "$tmp/app-beta" --beta-version "$beta" --beta-date "$bdate")
  help+=(--beta "$tmp/app-beta" --beta-tag "$beta" --beta-date "$bdate")
  used="$stable and $beta"
fi
python3 -m venv "$tmp/venv"
"$tmp/venv/bin/pip" install -q markdown==3.11.4
"$tmp/venv/bin/python" "$site/scripts/docs.py" "${args[@]}"
rm -rf "$out/docs"
cp -r "$tmp/docs-out/docs" "$out/docs"
cp "$tmp/docs-out/sitemap.xml" "$tmp/docs-out/llms.txt" "$tmp/docs-out/llms-full.txt" "$out/"
python3 "$site/scripts/help-index.py" "$master" "$out/help-index.json" "${help[@]}"
echo "Docs built from $used." | tee -a "${GITHUB_STEP_SUMMARY:-/dev/null}"
