# The support chat's knowledge: the app repository's public docs cut into small pieces, written to help-index.json
# on the site (https://dreamshift.dev/help-index.json). The help Worker (help/) fetches it and searches it per question.
#
# Three channels, like the app's updates (the app's docs/RELEASING.md, "Update channels"): the docs of the newest
# stable release tag are the base, every piece labelled "stable". Pieces that read differently in the newest beta tag
# (only while that beta is newer than the stable release) follow, labelled "beta", and pieces that read differently on
# master, labelled "edge". So the chat answers for stable first and still knows what beta and edge change.
#
#   python3 scripts/help-index.py <master checkout> <out file> \
#       [--stable <checkout> --stable-tag vX.Y.Z --stable-date YYYY-MM-DD] [--beta <checkout> --beta-tag … --beta-date …]
#
# Without --stable (the tags could not be read) it indexes master alone, without channel labels, as before.
import argparse, json, pathlib, re, subprocess

REPO = 'https://github.com/dreamshiftdev/dreamshift/blob/'
# Notes for the people who build Dreamshift, not for the people who use it.
SKIP = {'RELEASING.md', 'onboarding-research.md', 'server-parity.md', 'session-reattach.md', 'ui.md'}
# Sections of skipped files the chat should still know: what the update channels are.
KEEP_SECTIONS = {'RELEASING.md': {'Update channels'}}
MAX = 1800  # characters per piece


def slug(h):
    return re.sub(r'[^a-z0-9 -]', '', h.lower()).strip().replace(' ', '-')


def pieces(app, ref):
    """Every piece of one checkout's docs: {doc, head, url, text, key}; key identifies it across channels."""
    app = pathlib.Path(app)
    files = [app / 'README.md', app / 'SETUP.md'] + sorted(p for p in (app / 'docs').glob('*.md') if p.name not in SKIP)
    files += [app / 'docs' / n for n in KEEP_SECTIONS]
    chunks = []
    for f in files:
        if not f.is_file():
            continue
        rel = f.relative_to(app).as_posix()
        only = KEEP_SECTIONS.get(f.name) if f.name in SKIP else None
        title, path, buf, anchor = rel, [], [], ''
        in_code = False

        def flush():
            text = re.sub(r'</?(picture|source|img|br|p|div|a)\b[^>]*>', '', '\n'.join(buf))
            text = re.sub(r'\n{3,}', '\n\n', text).strip()
            buf.clear()
            if len(text) < 40 or (only is not None and (not path or path[0] not in only)):
                return
            # Long sections go in several pieces, cut at paragraph ends.
            parts, cur = [], ''
            for para in re.split(r'\n\s*\n', text):
                if cur and len(cur) + len(para) > MAX:
                    parts.append(cur)
                    cur = ''
                cur = (cur + '\n\n' + para).strip()
            if cur:
                parts.append(cur)
            for p in parts:
                head = ' › '.join(path)
                chunks.append({'doc': title, 'head': head, 'url': f'{REPO}{ref}/{rel}' + (('#' + anchor) if anchor else ''),
                               'text': p[:MAX * 2], 'key': f'{rel}|{head}|{p}'})

        for line in f.read_text().splitlines():
            if line.startswith('```'):
                in_code = not in_code
            m = None if in_code else re.match(r'^(#{1,4})\s+(.*)', line)
            if m:
                flush()
                level, head = len(m.group(1)), m.group(2).strip()
                if level == 1:
                    title, path = head, []
                else:
                    path = path[: level - 2] + [head]
                anchor = slug(head) if level > 1 else ''
                continue
            buf.append(line)
        flush()
    return chunks


def head_commit(app):
    r = subprocess.run(['git', '-C', str(app), 'log', '-1', '--format=%h %cs'], capture_output=True, text=True)
    parts = r.stdout.split()
    return (parts + ['', ''])[:2]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('edge', help='checkout of the app repository at master')
    ap.add_argument('out')
    for ch in ('stable', 'beta'):
        ap.add_argument(f'--{ch}')
        ap.add_argument(f'--{ch}-tag')
        ap.add_argument(f'--{ch}-date')
    a = ap.parse_args()
    out = pathlib.Path(a.out)

    if not a.stable:
        chunks = [{k: v for k, v in c.items() if k != 'key'} for c in pieces(a.edge, 'master')]
        out.write_text(json.dumps({'v': 1, 'chunks': chunks}, ensure_ascii=False, separators=(',', ':')))
        print(f'help-index: {len(chunks)} pieces from master (no channels), {out.stat().st_size // 1024} KB')
        return

    commit, cdate = head_commit(a.edge)
    channels = {'stable': {'tag': a.stable_tag, 'date': a.stable_date},
                'beta': {'tag': a.beta_tag, 'date': a.beta_date} if a.beta else None,
                'edge': {'commit': commit, 'date': cdate}}
    chunks, seen = [], set()
    for ch, app, ref in (('stable', a.stable, a.stable_tag), ('beta', a.beta, a.beta_tag), ('edge', a.edge, 'master')):
        if not app:
            continue
        added = 0
        for c in pieces(app, ref):
            if c['key'] in seen:
                continue  # the same text is already in an earlier channel
            seen.add(c.pop('key'))
            c['ch'] = ch
            chunks.append(c)
            added += 1
        print(f'help-index: {ch}: {added} pieces')
    out.write_text(json.dumps({'v': 2, 'channels': channels, 'chunks': chunks}, ensure_ascii=False, separators=(',', ':')))
    print(f'help-index: {len(chunks)} pieces, {out.stat().st_size // 1024} KB')


if __name__ == '__main__':
    main()
