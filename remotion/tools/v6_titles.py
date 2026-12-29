#!/usr/bin/env python3
"""V6, the bold version (after the client's Mumbai conference promo): every caption of V5 set as a title lockup.

    python3 tools/v6_titles.py [faces.json]

Reads src/v5/edit.json (the pictures, the words and the frame each is read at: none of it changes here), sets each caption in
one of the reference's title designs (DESIGN), measures it with the real fonts, and puts it where it covers no face
(faces.json: {frame: [[x0, y0, x1, y1, score], ...]} on 1920x1080, kept as tools/v6_faces.json). Writes src/v6/edit.json.
"""
import json
import math
import sys
from functools import lru_cache
from pathlib import Path

import uharfbuzz as hb
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parent.parent
FONTS = ROOT / 'public' / 'fonts'
V5 = json.loads((ROOT / 'src' / 'v5' / 'edit.json').read_text())
FACES = {int(k): v for k, v in json.loads(Path(sys.argv[1] if len(sys.argv) > 1 else ROOT / 'tools' / 'v6_faces.json').read_text()).items()}

# family -> file. `cap` is the capital's height in the em; scripts are measured by their x-height and ascenders
FILES = {'Anton': 'Anton', 'Bebas': 'BebasNeue', 'Black': 'ArchivoBlack', 'Barlow': 'BarlowCondensed-500', 'Copper': 'PinyonScript',
         'Mono': 'Sacramento', 'League': 'LeagueGothic', 'Mont': 'Montserrat-900'}

W, H = 1920, 1080
WHITE, CREAM, YEL, RED, ORANGE, CYAN, PINK, GOLD = '#FFFFFF', '#FFFAEC', '#F5A21B', '#F0243A', '#F4533A', '#46C0F2', 'pink', '#E9B949'


@lru_cache(None)
def font(fam):
    f = TTFont(FONTS / f'{FILES[fam]}.woff2')
    f.flavor = None
    p = Path('/tmp') / f'_v6_{FILES[fam]}.ttf'
    f.save(p)
    hf = hb.Font(hb.Face(hb.Blob.from_file_path(str(p))))
    upm = f['head'].unitsPerEm
    asc, desc = f['hhea'].ascent / upm, -f['hhea'].descent / upm
    cap = f['OS/2'].sCapHeight / upm
    return hf, upm, asc, desc, cap


@lru_cache(None)
def shape(fam, text):
    """each letter's place in the word, in ems, kerned"""
    hf, upm, *_ = font(fam)
    buf = hb.Buffer()
    buf.add_str(text)
    buf.guess_segment_properties()
    hb.shape(hf, buf, {'kern': True, 'liga': False})
    x, xs = 0, []
    for p in buf.glyph_positions:
        xs.append((x + p.x_offset) / upm)
        x += p.x_advance
    return xs, x / upm


def cap(fam):
    return font(fam)[4]


# ------------------------------------------------------------------ lines and lockups
def line(words, fam, h, color=WHITE, track=0.0, space=None, **o):
    """one line: `h` is the height of its capitals in px; words are V5's {t, f}"""
    size = h / cap(fam)
    if space is None:
        space = {'Mono': 0.26, 'Copper': 0.26, 'Black': 0.28, 'Mont': 0.26}.get(fam, 0.22) + track
    out, x = [], 0.0
    for i, w in enumerate(words):
        t = w['t']
        if fam in ('Mono', 'Copper'):
            t = nice(t, first=i == 0 and o.get('open', True))
        xs, adv = shape(fam, t)
        wid = (adv + track * (len(t) - 1)) * size
        out.append(dict(t=t, f=w['f'], x=x, w=wid, g=[round((a + track * k) * size, 1) for k, a in enumerate(xs)], c=w.get('c', color),
                        **({'hl': True} if w.get('hl') else {})))
        x += wid + space * size
    o.pop('open', None)
    return dict(font=fam, size=size, h=h, w=x - space * size, words=out, **o)


PROPER = {'NAGALAND': 'Nagaland', 'GOD': 'God', "GOD'S": "God's", 'HOLY': 'Holy', 'SPIRIT': 'Spirit', 'PASTOR': 'Pastor', 'HIS': 'His', 'KOHIMA': 'Kohima'}


def nice(t, first=False):
    if t in PROPER:
        return PROPER[t]
    t = t.lower()
    return t[0].upper() + t[1:] if first else t


def stack(lines, gaps, align='c'):
    """lines one under another -> (lines with x, y of their capitals' top; box)"""
    bw = max(l['w'] for l in lines)
    y = 0
    for i, l in enumerate(lines):
        if i:
            y += gaps[i - 1] if isinstance(gaps, (list, tuple)) else gaps
        l['x'] = {'l': 0, 'c': (bw - l['w']) / 2, 'r': bw - l['w']}[l.get('al', align)] + l.get('dx', 0)
        l['y'] = y
        y += l['h']
    return lines, bw, y


def split(words, n):
    """a long run of words cut into n lines of like length"""
    if n == 1 or len(words) < n:
        return [words]
    best = None
    L = [len(w['t']) + 1 for w in words]
    for k in range(1, len(words)):
        a, b = words[:k], (words[k:] if n == 2 else None)
        if n == 2:
            m = max(sum(L[:k]), sum(L[k:]))
            if best is None or m < best[0]:
                best = (m, [a, b])
        else:
            for j in range(k + 1, len(words)):
                m = max(sum(L[:k]), sum(L[k:j]), sum(L[j:]))
                if best is None or m < best[0]:
                    best = (m, [words[:k], words[k:j], words[j:]])
    return best[1]


def chars(words):
    return sum(len(w['t']) for w in words) + len(words) - 1


def fit(words, fam, h, maxw, **o):
    """the line at height h, or as tall as the width allows"""
    l = line(words, fam, h, **o)
    return l if l['w'] <= maxw else line(words, fam, h * maxw / l['w'], **o)


def lay(kind, P, B, Q, s, o):
    """the lockup of one caption: P the words before the big ones, B the big ones, Q the words after. s scales it all"""
    ac = o.get('c', ORANGE)
    al = o.get('al', 'c')
    n = o.get('n', 1 if chars(B) <= 15 else 2)
    mw = o.get('mw', 1560) * s
    deco = []
    if kind == 'hero':                     # PS. SHAN KIKON: cream, slanted, GUEST SPEAKER in gold across its top
        big = [fit(b, 'Anton', 190 * s, mw, color=CREAM, slant=-9, anim='rise') for b in split(B, n)]
        m = min(b['h'] for b in big)
        big = [line([dict(t=w['t'], f=w['f']) for w in b], 'Anton', m, color=CREAM, slant=-9, anim='rise') for b in split(B, n)]
        ls = ([line(p, 'Black', 29 * s, color=GOLD, track=0.24, space=0.62, anim='fade') for p in split(P, o.get('pn', 2 if chars(P) > 30 else 1))] if P else []) + big
        gaps = [16 * s] * (len(ls) - len(big) - 1) + ([24 * s] if P else []) + [20 * s] * (len(big) - 1)
        if Q:
            ls.append(line(Q, 'Black', 27 * s, color=GOLD, track=0.24, space=0.62, anim='fade'))
            gaps.append(24 * s)
    elif kind == 'duo':                    # TWO SPECIAL GATHERING: pink into salmon, then white, one height
        h = 118 * s
        ls = [line(p, 'Bebas', o.get('ph', 62) * s, color=PINK, anim='drop') for p in split(P, o.get('pn', 2 if chars(P) > 26 else 1))] if P else []
        big = split(B, n)
        k = min(fit(b, 'Bebas', o.get('bh', 168) * s, mw)['h'] for b in big)
        ls += [line(b, 'Bebas', k, color=WHITE if (i or P or n == 1) else PINK, anim='drop') for i, b in enumerate(big)]
        gaps = 20 * s
    elif kind == 'stack':                  # MUMBAI PASTOR'S CONFERENCE: heavy, tight, drawn in outline first
        big = split(B, n)
        k = min(fit(b, 'Mont', o.get('bh', 128) * s, mw)['h'] for b in big)
        ls = [line(p, 'League', 50 * s, color=YEL, track=0.01, anim='type') for p in split(P, o.get('pn', 2 if chars(P) > 44 else 1))] if P else []
        np = len(ls)
        for i, b in enumerate(big):
            ls.append(line(b, 'Mont', k, color=WHITE, track=-0.02, anim='outline'))
        gaps = [14 * s] * max(0, np - 1) + ([22 * s] if np else []) + [15 * s] * (len(big) - 1)
        if Q:
            ls.append(line(Q, 'Barlow', 46 * s, color=WHITE, track=0.02, anim='type'))
            gaps.append(22 * s)
    elif kind == 'bar':                    # JAN 21 / THURSDAY: a heavy word out of a blur, thin spaced capitals on a bar
        big = split(B, n)
        k = min(fit(b, 'Mont', o.get('bh', 150) * s, mw)['h'] for b in big)
        ls, gaps = [], []
        if P:
            ls += [line(p, 'Barlow', 42 * s, color=WHITE, track=0.12, anim='fade') for p in split(P, o.get('pn', 2 if chars(P) > 34 else 1))]
            gaps += [14 * s] * (len(ls) - 1) + [24 * s]
        ls += [line(b, 'Mont', k, color=WHITE, track=-0.03, anim='blur') for b in big]
        gaps += [16 * s] * (len(big) - 1)
        if Q:
            q = line(Q, 'Barlow', 40 * s, color=WHITE, track=0.2, space=0.62, anim='fade', bar=dict(c=ac, px=30 * s, py=17 * s))
            ls.append(q)
            gaps.append(42 * s)
    elif kind == 'skew':                   # FAMILY BLESSING CONFERENCE: types on in orange, a magenta sweep leaves it white
        big = split(B, n)
        k = min(fit(b, 'Anton', o.get('bh', 178) * s, mw)['h'] for b in big)
        ls = [line(p, 'League', 60 * s, color=YEL, track=0.015, anim='type') for p in split(P, o.get('pn', 2 if chars(P) > 36 else 1))] if P else []
        np = len(ls)
        for i, b in enumerate(big):
            ls.append(line(b, 'Anton', k, color=WHITE, anim='sweep') if not (i and o.get('hollow')) else line(b, 'Anton', k, color=WHITE, anim='type', hollow=True))
        gaps = [14 * s] * max(0, np - 1) + ([22 * s] if np else []) + [20 * s] * (len(big) - 1)
        if Q:
            ls.append(line(Q, 'League', 56 * s, color=YEL, track=0.015, anim='type'))
            gaps.append(22 * s)
        o = dict(rot=-6, skx=-6, **o)
    elif kind == 'wide':                   # JAN 22: wide and black, white then orange
        big = split(B, n)
        k = min(fit(b, 'Black', o.get('bh', 132) * s, mw)['h'] for b in big)
        cut = o.get('cut', 1 if len(B) > 1 else 0)          # how many of its words, from the end, take the colour
        for w in B[len(B) - cut:] if cut else ([] if len(B) > 1 else B):
            w['c'] = ac
        ls = [line(p, 'League', 52 * s, color=WHITE, track=0.03, anim='type') for p in split(P, o.get('pn', 2 if chars(P) > 40 else 1))] if P else []
        np = len(ls)
        ls += [line(b, 'Black', k, color=WHITE, track=-0.025, anim='flip') for b in big]
        gaps = [14 * s] * max(0, np - 1) + ([22 * s] if np else []) + [16 * s] * (len(big) - 1)
        if Q:
            ls.append(line(Q, 'League', 52 * s, color=WHITE, track=0.03, anim='type'))
            gaps.append(22 * s)
    elif kind == 'script':                 # Worship / THANGA / SELVAM: a pen line over tall white and red
        big = split(B, n)
        k = min(fit(b, 'Anton', o.get('bh', 164) * s, mw)['h'] for b in big)
        ls = [line(p, 'Mono', 66 * s, color=WHITE, anim='write', open=i == 0) for i, p in enumerate(split(P, o.get('pn', 2 if chars(P) > 24 else 1)))]
        np = len(ls)
        ls += [line(b, 'Anton', k, color=ac if (i == len(big) - 1 and (len(big) > 1 or o.get('hot'))) else WHITE, anim='mix') for i, b in enumerate(big)]
        gaps = [38 * s] * (np - 1) + [40 * s] + [20 * s] * (len(big) - 1)
        if Q:
            ls.append(line(Q, 'Mono', 60 * s, color=WHITE, anim='write', open=False))
            gaps.append(34 * s)
    elif kind == 'copper':                 # Worship / SHELLY REDDY: copperplate over a heavy white
        big = split(B, n)
        k = min(fit(b, 'Mont', o.get('bh', 150) * s, mw)['h'] for b in big)
        ls = [line(p, 'Copper', 74 * s, color=WHITE, anim='write', open=i == 0) for i, p in enumerate(split(P, o.get('pn', 2 if chars(P) > 24 else 1)))]
        np = len(ls)
        ls += [line(b, 'Mont', k, color=WHITE, track=-0.03, anim='up') for b in big]
        gaps = [34 * s] * (np - 1) + [44 * s] + [16 * s] * (len(big) - 1)
    elif kind == 'line':                   # REGISTER NOW: tall and tight over a red strip
        big = split(B, n)
        k = min(fit(b, 'Anton', o.get('bh', 190) * s, mw)['h'] for b in big)
        ls, gaps = [], []
        if P:
            ls += [line(p, 'League', 54 * s, color=WHITE, track=0.02, anim='type') for p in split(P, o.get('pn', 2 if chars(P) > 40 else 1))]
            gaps += [14 * s] * (len(ls) - 1) + [22 * s]
        ls += [line(b, 'Anton', k, color=WHITE, track=-0.01, anim='mix') for b in big]
        gaps += [18 * s] * (len(big) - 1)
        if Q:
            ls.append(line(Q, 'Black', 30 * s, color=WHITE, track=0.04, space=0.42, anim='fade', bar=dict(c=ac, px=22 * s, py=15 * s)))
            gaps.append(38 * s)
    elif kind == 'iso':                    # PS. AKUMTILA KIKON: laid on a slope
        big = split(B, n)
        k = min(fit(b, 'Anton', o.get('bh', 176) * s, mw)['h'] for b in big)
        ls = [line(p, 'Anton', 52 * s, color=WHITE, track=0.03, anim='slide') for p in split(P, 1)] if P else []
        ls += [line(b, 'Anton', k, color=WHITE, anim='slide') for b in big]
        gaps = 20 * s
        d = o.get('dir', 1)
        o = dict(rot=-11 * d, skx=-24 * d, **o)
    elif kind == 'ring':                   # 2 DAYS: thin double rings, blue into violet into magenta, open on the right
        big = split(B, 1)
        k = fit(B, 'Bebas', o.get('bh', 230) * s, mw)['h']
        ls, gaps = [], []
        if P:
            ls += [line(p, 'Bebas', 54 * s, color=WHITE, track=0.03, anim='drop') for p in split(P, o.get('pn', 2 if chars(P) > 24 else 1))]
            gaps += [14 * s] * (len(ls) - 1) + [20 * s]
        ls += [line(B, 'Bebas', k, color=WHITE, anim='drop')]
        if Q:
            qs = split(Q, o.get('qn', 1))
            ls += [line(q, 'Bebas', 54 * s, color=WHITE, track=0.03, anim='drop') for q in qs]
            gaps += [(48 if any(',' in w['t'] for w in B) else 20) * s] + [14 * s] * (len(qs) - 1)
        deco = ['ring']
    elif kind == 'burst':                  # MUMBAI / GET READY: rises from behind the skyline, red rays behind it
        ls = [line(p, 'League', 62 * s, color=WHITE, track=0.03, anim='type') for p in split(P, 1)] if P else []
        ls += [line(b, 'Black', o.get('bh', 176) * s, color=WHITE, track=-0.02, anim='rise') for b in split(B, n)]
        gaps = 26 * s
        if Q:
            ls.append(line(Q, 'Black', 34 * s, color=WHITE, track=0.05, space=0.5, anim='fade', bar=dict(c=RED, px=26 * s, py=16 * s)))
            gaps = [26 * s] * (len(ls) - 2) + [46 * s]
    else:
        raise KeyError(kind)
    ls, bw, bh = stack(ls, gaps, al)
    return ls, bw, bh, o, deco


def hull(ls, bw, bh, o, deco, s):
    """the lockup's box about its own middle, once turned and slanted; and one box for each line, for the faces"""
    r, k = math.radians(o.get('rot', 0)), math.tan(math.radians(o.get('skx', 0)))
    boxes = []
    for l in ls:
        up = {'Mono': 0.55, 'Copper': 0.35}.get(l['font'], 0) * l['h']
        dn = {'Mono': 0.35, 'Copper': 0.3}.get(l['font'], 0) * l['h']
        px, py = (l['bar']['px'], l['bar']['py']) if l.get('bar') else (0, 0)
        c = []
        for x in (l['x'] - px, l['x'] + l['w'] + px):
            for y in (l['y'] - up - py, l['y'] + l['h'] + dn + py):
                x1, y1 = x - bw / 2, y - bh / 2
                x1 += y1 * k
                c.append((x1 * math.cos(r) - y1 * math.sin(r), x1 * math.sin(r) + y1 * math.cos(r)))
        boxes.append([min(p[0] for p in c), min(p[1] for p in c), max(p[0] for p in c), max(p[1] for p in c)])
    return boxes


# ------------------------------------------------------------------ the designs, by hand: caption -> design
# at: where it would like to sit (lo low, c middle, hi high, l / r a side; several = in that order). s: its largest scale.
# xy: its middle set by hand, for pictures whose people are too small for the face finder (a stage seen from the hall, a
# choir, a class photograph): there the words stand on the floor, the dark or the empty ground, never on the people.
D = {
    0: ('burst', dict(art='hills', at='burst')),
    1: ('copper', dict(at='l', c=YEL)),
    2: ('bar', dict(at='lo c', big='POWER', c=ORANGE)),
    3: ('duo', dict(at='l lo')),
    4: ('wide', dict(at='globe', c=CYAN, cut=1, mw=690)),
    5: ('ring', dict(at='globe', ringat='globe')),
    6: ('line', dict(at='lo', c=RED, s=0.86)),
    7: ('skew', dict(at='lo', big='ONE SMALL ROOM', bh=140, s=0.86)),
    8: ('burst', dict(art='city', at='burst', big='KOHIMA', bh=196)),
    9: ('duo', dict(at='lo')),
    10: ('skew', dict(at='lo l r', c=YEL)),
    11: ('hero', dict(at='l lo r')),
    12: ('script', dict(at='l r lo', c=RED, hot=1)),
    13: ('stack', dict(at='lo l', n=2)),
    14: ('bar', dict(at='lo c', c=RED, bh=138)),
    15: ('bar', dict(at='lo c', c=RED, bh=138)),
    16: ('hero', dict(at='lo c l r')),
    17: ('stack', dict(at='r', al='r', n=2, bh=120, pn=2, mw=860)),
    18: ('line', dict(at='lo c', c=RED, bh=170)),
    19: ('skew', dict(at='lo r l')),
    20: ('duo', dict(at='lo l r')),
    21: ('wide', dict(at='c lo hi', c=PINK)),
    22: ('script', dict(at='lo l r', c=RED, hot=1)),
    23: ('iso', dict(at='c lo l r')),
    24: ('script', dict(at='lo', c=RED, hot=1, s=0.9)),
    25: ('script', dict(at='r', xy=(1330, 856), c=RED)),
    26: ('script', dict(at='l', xy=(590, 856), c=RED)),
    27: ('wide', dict(at='hi c lo', c=YEL, n=2)),
    28: ('ring', dict(at='c lo')),
    29: ('line', dict(at='lo', c=RED)),
    30: ('ring', dict(at='r', xy=(1384, 560), qn=1)),
    31: ('stack', dict(at='lo c', n=1)),
    32: ('duo', dict(at='lo c')),
    33: ('stack', dict(at='c lo', n=2, bh=140)),
    34: ('hero', dict(at='lo c', n=2, bh=150)),
    35: ('skew', dict(at='lo c', n=2, bh=150)),
    36: ('duo', dict(at='lo c l r', n=1)),
    37: ('wide', dict(at='c lo l r', c=CYAN, n=2)),
    38: ('stack', dict(at='l', al='l', n=2, mw=850)),
    39: ('bar', dict(at='lo c', pn=2)),
    40: ('bar', dict(at='lo c', c=ORANGE, bh=110)),
    41: ('skew', dict(at='lo', n=1, s=0.74)),
    42: ('stack', dict(at='lo c', n=2)),
    43: ('duo', dict(at='lo c', n=1)),
    44: ('line', dict(at='hi c lo', c=RED)),
    45: ('copper', dict(at='lo c l r')),
    46: ('hero', dict(at='lo c hi')),
    47: ('wide', dict(at='lo c', c=ORANGE)),
    48: ('hero', dict(at='l r lo')),
    49: ('copper', dict(at='lo l r')),
    50: ('stack', dict(at='lo l r', n=1)),
    51: ('script', dict(at='l r lo', c=RED)),
    52: ('bar', dict(at='l r lo', pn=2, mw=880)),
    53: ('skew', dict(at='l r lo', bh=140)),
    54: ('hero', dict(at='lo l r')),
    55: ('iso', dict(at='c lo r l')),
    56: ('iso', dict(at='c lo l r', dir=-1)),
    57: ('duo', dict(at='lo l r')),
    58: ('script', dict(at='lo l r', c=RED, hot=1)),
    59: ('wide', dict(at='lo c', c=CYAN, n=1)),
    60: ('ring', dict(at='lo', xy=(960, 790), s=0.84)),
    61: ('stack', dict(at='lo c l r', n=2)),
    62: ('skew', dict(at='lo c l r', n=1)),
    63: ('duo', dict(at='c lo l r', n=2)),
    64: ('line', dict(at='lo c', c=RED, bh=180)),
    65: ('wide', dict(at='lo c', c=ORANGE, n=2)),
    66: ('duo', dict(at='lo hi l r', n=1)),
    67: ('skew', dict(at='c lo l r', hollow=1)),
    68: ('ring', dict(at='c lo l r', bh=200)),
    69: ('hero', dict(at='lo c')),
    70: ('copper', dict(at='lo c l r', pn=2)),
    71: ('bar', dict(at='lo c', pn=2)),
    72: ('copper', dict(at='lo c l r', n=1, bh=130)),
    73: ('burst', dict(art='hills', at='burst')),
    75: ('script', dict(at='l r lo', c=RED, hot=1)),
    76: ('bar', dict(at='lo l r', c=ORANGE, bh=130)),
    77: ('bar', dict(at='lo l r', c=ORANGE, bh=130)),
    78: ('hero', dict(at='lo l r c')),
    79: ('line', dict(at='lo c l r', c=RED)),
    80: ('duo', dict(at='lo c')),
    81: ('stack', dict(at='lo c', n=2)),
    82: ('burst', dict(art='hills', at='burst')),
    83: ('wide', dict(at='lo c l r', c=YEL, n=1)),
    84: ('stack', dict(at='lo c', n=2)),
    85: ('line', dict(at='lo c', c=RED)),
    86: ('script', dict(at='l r lo c', c=RED, hot=1)),
    87: ('script', dict(at='r l lo c', c=RED, hot=1)),
    88: ('script', dict(at='l r lo c', c=RED, n=1)),
    89: ('hero', dict(at='c lo', s=1.15, bh=230)),
    90: ('copper', dict(at='lo c l r')),
    91: ('skew', dict(at='lo c')),
}


def captions():
    """V5's captions, but for two places where Nagaland is read so quickly before the next line that it was never seen:
    there the river's line runs on into its own strip, TO THE NATIONS, and the mountains' line stays till the picture turns"""
    ts = {i: json.loads(json.dumps(t)) for i, t in enumerate(V5['titles'])}
    ts[73]['rows'].append(dict(ts[74]['rows'][0], words=[w for r in ts[74]['rows'] for w in r['words']]))
    ts[73]['out'] = ts.pop(74)['out']
    ts[82]['out'] = ts[83]['a'] = 6901
    for r in ts[83]['rows']:
        for w in r['words']:
            w['f'] = max(w['f'], 6903)
    return ts


# ------------------------------------------------------------------ the cuts
# how the picture comes in at a shot: cut, flash (bright and out of focus), push (l / r / u, blurred along), zoom, dip (out of black)
CUTS = {1: 'flash', 2: 'pushl', 3: 'cut', 4: 'cut', 5: 'cut', 6: 'cut', 7: 'zoom', 8: 'dip', 9: 'flash', 10: 'pushl', 11: 'pushl', 12: 'pushl',
        13: 'flash', 18: 'zoom', 19: 'flash', 20: 'dip', 21: 'cut', 22: 'flash', 23: 'cut', 24: 'zoom', 44: 'flash', 57: 'flash', 58: 'zoom',
        77: 'flash', 79: 'zoom', 101: 'flash', 114: 'flash', 117: 'dip', 122: 'flash', 136: 'flash', 138: 'cut', 139: 'zoom', 141: 'zoom'}


def cuts():
    """stills slide or push in turn; moving pictures cut straight; frames (prints) bring their own movement"""
    turn, shots = 0, json.loads(json.dumps(V5['shots']))
    order = ['pushl', 'zoom', 'pushu', 'flash', 'pushr', 'zoom']
    for i, s in enumerate(shots):
        if i in CUTS:
            t = CUTS[i]
        elif i == 0 or s['k'] in ('prints', 'archive') or shots[i - 1]['k'] in ('prints', 'archive') and s['k'] != 'img':
            t = 'cut'
        elif s['k'] in ('vid', 'old') and shots[i - 1]['k'] in ('vid', 'old'):
            t = 'cut'
        else:
            t = order[turn % len(order)]
            turn += 1
        s['tr'] = t
    return shots


def parts(t, o):
    """V5's rows -> (before, big, after)"""
    P, B, Q = [], [], []
    ws = [dict(t=w['t'], f=w['f'], big=r['s'] == 'b', **({'hl': True, 'c': YEL} if w.get('hl') else {})) for r in t['rows'] for w in r['words']]
    if o.get('big'):
        names = o['big'].split()
        k = next(i for i in range(len(ws)) if [w['t'] for w in ws[i:i + len(names)]] == names)
        for i, w in enumerate(ws):
            w['big'] = k <= i < k + len(names)
    if not any(w['big'] for w in ws):
        for w in ws[1:] if len(ws) > 1 else ws:
            w['big'] = True
    k0 = next(i for i, w in enumerate(ws) if w['big'])
    for i, w in enumerate(ws):
        (B if w['big'] else P if i < k0 else Q).append(w)
    for w in ws:
        w.pop('big')
    return P, B, Q


def spots(at, bx):
    """candidate middles for a lockup whose box about its middle is bx, for each wish in order"""
    w0, h0, w1, h1 = bx
    M, T = 84, 74                                        # safe margins
    cx = {'c': (W - w0 - w1) / 2, 'l': M - w0, 'r': W - M - w1}
    cy = {'lo': H - T - h1, 'c': (H - h0 - h1) / 2, 'hi': T - h0}
    out = []
    for rank, a in enumerate(at.split()):
        if a in ('lo', 'c', 'hi'):
            for fx, px in (('c', 0), ('l', 0.03), ('r', 0.03)):
                out.append((cx[fx], cy[a], rank * 0.05 + px))
        else:
            for dy in (0, -110, 110, -220, 220, -300, 300):
                y = min(max(cy['c'] + dy, cy['hi']), cy['lo'])
                out.append((cx[a], y, rank * 0.05 + abs(dy) / 9000))
    return out


def cost(boxes, x, y, seen):
    """how much of the faces the lines would cover, the larger faces counting most"""
    c = 0.0
    for fs in seen:
        m = 0.0
        for fx0, fy0, fx1, fy1, q in fs:
            fw, fh = fx1 - fx0, fy1 - fy0
            if fw < 34:
                continue
            fx0, fx1, fy0, fy1 = fx0 - 0.08 * fw, fx1 + 0.08 * fw, fy0 - 0.12 * fh, fy1 + 0.10 * fh
            a = 0.0
            for b in boxes:
                w = max(0.0, min(b[2] + x + 8, fx1) - max(b[0] + x - 8, fx0))
                h = max(0.0, min(b[3] + y + 8, fy1) - max(b[1] + y - 8, fy0))
                a += w * h
            m += min(1.0, a / ((fx1 - fx0) * (fy1 - fy0))) * min(1.0, (fw / 95.0) ** 1.6) * q
        c += m
    return c / max(1, len(seen))


def main():
    titles, report = [], []
    for i, t in captions().items():
        kind, o0 = D[i]
        seen = [v for n, v in FACES.items() if t['a'] <= n < t['out']]
        best = None
        for s in (1.0, 0.92, 0.84, 0.76, 0.68, 0.6, 0.54, 0.48):
            s *= o0.get('s', 1.0)
            P, B, Q = parts(t, o0)
            ls, bw, bh, o, deco = lay(kind, P, B, Q, s, dict(o0))
            boxes = hull(ls, bw, bh, o, deco, s)
            bx = [min(b[0] for b in boxes), min(b[1] for b in boxes), max(b[2] for b in boxes), max(b[3] for b in boxes)]
            if bx[2] - bx[0] > W - 150 or bx[3] - bx[1] > H - 140:
                continue
            at = o0['at']
            if at == 'burst':
                cand = [(960, 402, 0)]
            elif at == 'globe':
                cand = [(470, 540, 0)]
            elif o0.get('xy'):
                cand = [(*o0['xy'], 0)]
            else:
                cand = spots(at, bx)
            for x, y, p in cand:
                c = cost(boxes, x, y, seen) if not at.startswith('burst') and at != 'globe' else 0
                sc = 6.0 * c + 0.9 * (1.0 - s / o0.get('s', 1.0)) + p
                if best is None or sc < best[0] - 1e-9:
                    best = (sc, c, s, x, y, ls, bw, bh, o, deco, bx, boxes)
        sc, c, s, x, y, ls, bw, bh, o, deco, bx, boxes = best
        for l in ls:
            hf, upm, asc, desc, cp = font(l['font'])
            # the top of a one-em line box whose capitals begin at y
            l['top'] = round(l['y'] - ((1 - (asc + desc)) / 2 + asc - cp) * l['size'], 1)
            for k in ('x', 'y', 'w', 'h', 'size'):
                l[k] = round(l[k], 1)
            for w in l['words']:
                w['x'], w['w'] = round(w['x'], 1), round(w['w'], 1)
            if l.get('bar'):
                l['bar'] = {k: (round(v, 1) if not isinstance(v, str) else v) for k, v in l['bar'].items()}
            l.pop('al', None)
            l.pop('dx', None)
        bigf = min(w['f'] for l in ls for w in l['words'] if l['h'] == max(m['h'] for m in ls))
        titles.append(dict(a=t['a'], out=t['out'], k=kind, x=round(x, 1), y=round(y, 1), w=round(bw, 1), h=round(bh, 1), s=round(s, 3), hit=bigf,
                           box=[round(bx[0] + x), round(bx[1] + y), round(bx[2] + x), round(bx[3] + y)], lines=ls,
                           **{k: o[k] for k in ('rot', 'skx', 'art', 'ringat', 'dir') if k in o},
                           **{k: t[k] for k in ('side', 'panel') if t.get('panel')}))
        words = ' '.join(w['t'] for l in ls for w in l['words'])
        report.append(f"{i:3d} {t['a']:5d} {kind:7s} s{s:.2f} face{c:5.2f} box{titles[-1]['box']} {words[:60]}")
    # a last word read just before the next caption stays a moment longer when the two do not share a place
    for t, u in zip(titles, titles[1:]):
        last = max(w['f'] for l in t['lines'] for w in l['words'])
        apart = t['box'][2] + 20 < u['box'][0] or u['box'][2] + 20 < t['box'][0] or t['box'][3] + 10 < u['box'][1] or u['box'][3] + 10 < t['box'][1]
        if t['out'] - last < 18:
            t['out'] += min(18 - (t['out'] - last), 8 if apart else 2)
        # and one that stands where the last one stood waits for it to clear
        u['go'] = u['a'] - 5 if apart else t['out'] - 1
    print('\n'.join(report))
    (ROOT / 'src' / 'v6').mkdir(exist_ok=True)
    (ROOT / 'src' / 'v6' / 'edit.json').write_text(json.dumps(dict(len=V5['len'], shots=cuts(), prints=V5['prints'], titles=titles)))


if __name__ == '__main__':
    main()
