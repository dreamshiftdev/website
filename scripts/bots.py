#!/usr/bin/env python3
"""Draws the Bots' heads into film/bots-data.js (dirs.flat) and the help bubble's face into site.js.

Flat heads: one solid circle in the Bot's colour, two white capsule eyes painted on the head as if it were a sphere
(they look a little to the side), the tool badge bottom right, the working dot top left. No ring, no outline, no mouth.
The classes are the ones the pages animate: eo (eyes open, blink), ec (eyes closed), zz (asleep), live and halo
(working), act (the tool badge), hd (the head, grey when asleep). Run: python3 scripts/bots.py
"""
import json, math, re, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
DATA = ROOT / 'film' / 'bots-data.js'
SITE = ROOT / 'site.js'

# id: (colour, tool glyph on a 24 grid, stroked)
LOOK = {
    'bookkeeper': ('#23a26a', '<path d="M7 3H17V21L14.5 19.5L12 21L9.5 19.5L7 21Z"/><path d="M10 8H14M10 12H14"/>'),
    'release': ('#3b8deb', '<circle cx="7" cy="5.5" r="2.2"/><circle cx="7" cy="18.5" r="2.2"/><circle cx="17" cy="8" r="2.2"/><path d="M7 7.7V16.3M17 10.2C17 14 9 13 7.6 16.6"/>'),
    'social': ('#d9579b', '<path d="M5 5H19A2 2 0 0 1 21 7V15A2 2 0 0 1 19 17H10L5 21V17A2 2 0 0 1 3 15V7A2 2 0 0 1 5 5Z"/>'),
    'errors': ('#e0524d', '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.3 15.3L20 20M10.5 7.5V11M10.5 13.6V13.7"/>'),
    'inbox': ('#e5801e', '<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M4.5 8L12 13.5L19.5 8"/>'),
    'recruiter': ('#7f9a2b', '<circle cx="12" cy="8.5" r="3.5"/><path d="M5.5 20C6.5 15.5 17.5 15.5 18.5 20"/>'),
    'support': ('#14a39a', '<path d="M4 8.5V7A2 2 0 0 1 6 5H18A2 2 0 0 1 20 7V8.5A3.5 3.5 0 0 0 20 15.5V17A2 2 0 0 1 18 19H6A2 2 0 0 1 4 17V15.5A3.5 3.5 0 0 0 4 8.5Z"/><path d="M14 8V16" stroke-dasharray="2 2"/>'),
    'security': ('#5865e0', '<path d="M12 3L19 5.5V11C19 15.5 16 19 12 21C8 19 5 15.5 5 11V5.5Z"/><path d="M9 12L11 14L15 10"/>'),
    'seo': ('#c98a12', '<path d="M5 19V14M12 19V9M19 19V4"/>'),
    'sales': ('#8b7bef', '<path d="M3.5 11.2L20.5 3.5L14.5 20.5L11.2 13Z"/><path d="M11.2 13L20.5 3.5"/>'),
    'travel': ('#0e9fbd', '<rect x="4" y="7.5" width="16" height="12" rx="2.5"/><path d="M9 7.5V5H15V7.5M9 7.5V19.5M15 7.5V19.5"/>'),
    'assistant': ('#78716c', '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18H13"/>'),
}
CX, CY, R = 90, 94, 58
K = R / 15  # the drawing was made on a 42 grid with a head of radius 15 at (21, 22)
def at(x, y): return round(CX + (x - 21) * K, 2), round(CY + (y - 22) * K, 2)

# Each Bot's own look when awake: gaze (yaw, pitch, roll), split between the eyes, eye width and height (shares of the
# radius), how open. Asleep they all close the same way.
EXPR = {
    'bookkeeper': ((26, -18, 0), 15, .25, .42, 1),        # reading its receipt
    'release': ((-24, 16, 6), 15.5, .25, .5, 1),          # looking up at the pipeline
    'inbox': ((20, 16, -4), 15.5, .25, .5, .68),          # content: inbox at zero
    'support': ((2, 6, 0), 18, .31, .54, 1),              # listening, eyes on you
    'errors': ((30, 2, 0), 15, .27, .3, 1),               # narrowed, watching
    'social': ((-24, 4, 0), 17, .29, .54, 1),             # wide-eyed at a new comment
    'sales': ((28, 20, -8), 15.5, .25, .5, 1),            # looking ahead
    'assistant': ((-14, -10, 0), 16, .26, .5, .62),       # calm, lids half down
    'recruiter': ((14, 8, 0), 16, .27, .5, 1),
    'security': ((-6, 4, 0), 18, .28, .44, 1),
    'seo': ((4, 24, 0), 15.5, .25, .5, 1),
    'travel': ((-20, 20, 6), 15.5, .25, .5, 1),           # dreaming of the trip
}

def eyes(gaze, split, w, h, openness):
    """Two capsules painted on the head as a sphere, turned by gaze (yaw, pitch, roll in degrees)."""
    yawd, pitchd, rolld = gaze
    p = math.radians(pitchd); cr, sr = math.cos(math.radians(rolld)), math.sin(math.radians(rolld))
    roll = lambda x, y: (x * cr - y * sr, x * sr + y * cr)
    W, H = w * R, h * R; o = H * openness
    out = ''
    for side in (-1, 1):
        yaw = math.radians(yawd + side * split)
        ox, oy = roll(R * math.sin(yaw) * math.cos(p), -R * math.sin(p))
        T = roll(math.cos(yaw), 0); D = roll(math.sin(yaw) * math.sin(p), math.cos(p))
        m = ','.join(f'{v:.3f}' for v in (T[0], T[1], D[0], D[1])) + f',{CX + ox:.2f},{CY + oy:.2f}'
        out += f'<rect x="{-W/2:.2f}" y="{H/2 - o:.2f}" width="{W:.2f}" height="{o:.2f}" rx="{min(W, o)/2:.2f}" fill="#fff" transform="matrix({m})"/>'
    return out

def head(colour, glyph, expr):
    lx, ly = at(8, 9); bx, by = at(36.5, 36.5); gx, gy = at(30.5, 30.5)
    return ('<svg viewBox="0 0 200 200" aria-hidden="true">'
            f'<circle cx="{CX}" cy="{CY}" r="{R}" fill="{colour}" class="hd"/>'
            f'<g class="eo">{eyes(*expr)}</g>'
            f'<g class="ec">{eyes((8, -8, -3), 16, .25, .5, .32)}</g>'
            f'<circle cx="{lx}" cy="{ly}" r="15" class="halo" fill="none" stroke="#4ade80" stroke-width="3"/>'
            f'<circle cx="{lx}" cy="{ly}" r="15" class="live kb" stroke-width="9" paint-order="stroke"/>'
            '<g class="zz"><path d="M150 46h11l-11 11h11 M165 31h8l-8 8h8" class="sl" fill="none" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></g>'
            f'<g class="act"><circle cx="{bx}" cy="{by}" r="{9.6 * K:.2f}" class="fp kb" stroke-width="{2.6 * K:.2f}" paint-order="stroke"/>'
            f'<g transform="translate({gx} {gy}) scale({.5 * K:.4f})" class="sk" fill="none" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">{glyph}</g></g>'
            '</svg>')

src = DATA.read_text()
data = json.loads(src[src.index('{'):src.rindex('}') + 1])
faces = {}
for b in data['bots']:
    colour, glyph = LOOK[b['id']]
    b['color'] = colour
    faces[b['id']] = head(colour, glyph, EXPR[b['id']])
data['dirs'] = {'flat': faces}
DATA.write_text('// The Bots and their flat heads. Generated by scripts/bots.py, do not edit by hand.\n'
                f'window.BOTDATA = {json.dumps(data, ensure_ascii=False, separators=(",", ":"))};\n')

# The help bubble shows the support Bot's head on every page (site.js has no bots-data.js): centred on the head.
face = faces['support'].replace('viewBox="0 0 200 200"', 'viewBox="14 14 152 152"')
site, n = re.subn(r"^  var FACE = '.*';$", lambda m: f"  var FACE = '{face}';", SITE.read_text(), count=1, flags=re.M)
assert n == 1, 'site.js: the FACE line is gone'
SITE.write_text(site)
print(f'{len(faces)} heads written')
