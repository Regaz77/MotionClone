#!/usr/bin/env python3
"""V7: the bold version carried over to the new reading (Envato VoiceGen, the client's own voice "Indian 5", 2 Jan 2027).

Nothing is added to or taken out of the picture: every cut, caption and word of src/v6/edit.json moves with the word it
belongs to. Reads tools/v7_words.json (the recording's own word times), puts a breath after some sentences (PAUSE), and writes

    src/v7/edit.json        V6's data on the new frames
    src/v7/FilmV7.tsx       V6's component reading that data (generated: change FilmV6.tsx, not this)
    tools/v7_map.json       {"len", "pieces": [[take from, take to, film second], ...], "old", "new": frame map, V6 to V7}
"""
import difflib
import json
import re
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
FPS = 30000 / 1001
V6 = json.loads((ROOT / 'src/v6/edit.json').read_text())
LATE = 0.12                                    # the voice starts this much after the times Envato gives (measured at 71 captions)
W = [[w, a + LATE, b + LATE] for w, a, b in json.loads((ROOT / 'tools/v7_words.json').read_text())]
_i = next(i for i, w in enumerate(W) if w[0] == 'Hundreds')
W[_i - 1][2], W[_i][1] = 177.06, 177.28         # measured: Envato puts the end of "schools" inside "Hundreds", and the breath cut it: Hun-dreds (the client)
LEAD = 0.8                                     # the opening clip writes its own first words: the voice waits for them
OPEN = 118                                     # the opening clip stands until "rising" has been said
SECOND = 'Today, we'                           # the music's second rise comes in here
LOGO_BEATS = 79                                # the church's name lands this many beats of the music after SECOND, about 2 s after the last word

# seconds of breath put in after a word: (words to find, how long)
PAUSE = [
    ('blessing the nations.', .35), ('two thousand and two.', .3), ('Nagaland, India.', .45),
    ('much greater.', .35), ('Faith Harvest Church.', .4), ('came.', .3), ('arose.', .35), ('had ordained.', .55),
    ('to resound.', .25), ('were released.', .35), ('growing movement.', .2), ('began to open.', .5),
    ('India, Nepal and Myanmar.', .35), ('boundaries.', .3), ('is the nations.', .4), ('harvest of souls.', .3),
    ("God's Kingdom.", .5), ('minister to the nations.', .3), ('touched and transformed.', .25), ('leadership schools.', .3),
    ('far from over.', .6), ('intended to do.', .7),
    ('that vision.', .35), ('river of grace.', .3), ('to the nations. A', .0), ('of lives.', .35), ('people, to thousands.', .2),
    ('of churches.', .2), ('fields of the nations.', .45), ('Harvest Church. This', .0), ("God's faithfulness.", .45),
    ('is flowing.', .3), ('is ready.', .3), ('our field.', .6), ('God is good.', .5),
]


def key(t):
    return re.sub(r'[^a-z0-9]', '', t.lower())


def find(words, after=0):
    k = [key(x) for x in words.split()]
    for i in range(after, len(W) - len(k) + 1):
        if [key(w[0]) for w in W[i:i + len(k)]] == k:
            return i, i + len(k) - 1
    raise SystemExit('not in the reading: ' + words)


def quiet(a, b):
    """the quietest moment of the recording between two seconds: the word times run a little early"""
    import subprocess
    global _X
    if '_X' not in globals():
        r = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(ROOT / 'public/v7/voice_raw.mp3'), '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True, check=True)
        _X = np.convolve(np.frombuffer(r.stdout, np.float32).astype(float) ** 2, np.ones(480) / 480, 'same')
    i = int(a * 16000)
    return (i + int(_X[i:int(b * 16000)].argmin())) / 16000


def lay():
    """the reading cut at its breaths: [take from, take to, film second], and each word's second in the film"""
    add, at = {}, 0
    for p, s in PAUSE:
        a, b = find(p, at)
        at = a + 1
        if s:
            add[b] = s
    pieces, t, off, a = [], [], LEAD, 0.0
    for i, w in enumerate(W):
        t.append(w[1] + off)
        if i in add and i + 1 < len(W):
            cut = quiet(w[2] - .17, W[i + 1][1] + .02)
            pieces.append([a, cut, a + off])
            a, off = cut, off + add[i]
    pieces.append([a, None, a + off])
    return pieces, t, W[-1][2] + off


NUM = {'2002': 'two thousand and two', '20': 'twenty', '3,000': 'three thousand'}


# clips with footage to spare after the frame they ended on in V6 (looked at: no other scene comes in)
SPARE = {0, 9, 31, 57, 58, 102, 109, 110}


def fit_clips(shots):
    """a clip that gets more time than it has footage of its own scene: first its cuts are evened out, then what is left is
    given to the picture after it, and the clip itself is held at most a little slower. Never faster"""
    old = V6['shots']
    dur = lambda l, i: l[i]['b'] - l[i]['a']
    a = next(i for i, s in enumerate(old) if 'sots' in s.get('src', ''))      # the Supernatural School, one clip in parts
    b = max(i for i, s in enumerate(old) if 'sots' in s.get('src', ''))
    k = (shots[b]['b'] - shots[a]['a']) / (old[b]['b'] - old[a]['a'])
    for i in range(a, b):
        shots[i]['b'] = shots[i + 1]['a'] = round(shots[a]['a'] + k * (old[i]['b'] - old[a]['a']))
    i = 137                                                                   # two laying-on-of-hands clips in a row
    k = (shots[i + 1]['b'] - shots[i]['a']) / (old[i + 1]['b'] - old[i]['a'])
    shots[i]['b'] = shots[i + 1]['a'] = round(shots[i]['a'] + k * dur(old, i))
    for i, s in enumerate(shots[:-1]):
        if s['k'] not in ('vid', 'old') or i in SPARE or dur(shots, i) <= dur(old, i):
            continue
        most, nxt = int(dur(old, i) * 1.12), shots[i + 1]
        if dur(shots, i) > most and (nxt['k'] in ('img', 'prints') or dur(shots, i + 1) < dur(old, i + 1)):
            s['b'] = nxt['a'] = max(s['a'] + most, s['b'] - 24)
        if dur(shots, i) > dur(old, i):  # what is left over
            s['rate'] = round((dur(old, i) - 0.5) / dur(shots, i), 4)


def opening(E, t):
    """the client's Dzukou opening (2 Jan 2027: \"Replace the opening, put words\"): their clip without writing, its 90 frames
    spread over OPEN with in-between frames (public/v7/opening.mp4), and the first words of the reading set in its middle"""
    import sys
    sys.argv = sys.argv[:1]
    sys.path.insert(0, str(ROOT / 'tools'))
    from v6_titles import WHITE, YEL, line, stack
    a = E['shots'][0]
    a.update(src='v7/opening.mp4', start=0)
    w = [dict(t=x[0].upper(), f=round(s * FPS)) for x, s in zip(W[:6], t[:6])]
    ls, bw, bh = stack([line(w[:3], 'League', 62, color=WHITE, track=0.03, anim='type'),
                        line(w[3:5], 'Anton', 158, color=WHITE, track=-0.005, anim='mix'),
                        line(w[5:], 'Anton', 104, color=YEL, track=0.14, anim='rise')], [28, 32])
    for l in ls:
        l['top'] = line_top(l)
    x, y = 960, 540 + 24                       # the middle (the client); the cross stands beside the small line, clear of it
    E['titles'].insert(0, dict(a=w[0]['f'], out=OPEN + 3, k='open', x=x, y=y, w=bw, h=bh, s=1.0, hit=w[3]['f'],
                               box=[x - bw / 2, y - bh / 2, x + bw / 2, y + bh / 2], lines=ls))


def line_top(l):
    """where the browser must put the line's box for its capitals to stand at y (as tools/v6_titles.py does)"""
    from v6_titles import font
    _, _, asc, desc, cap = font(l['font'])
    return round(l['y'] - ((1 - (asc + desc)) / 2 + asc - cap) * l['size'], 1)


def straight(titles):
    """the client, 2 Jan 2027: \"Keep all the words straight\". No caption slopes and no letter leans; the ones low in the
    picture stand on the same line as every other low caption"""
    for t in titles:
        if t.pop('rot', 0):
            if t['y'] > 740:
                t['y'] = 1006 - t['h'] / 2
            if t['x'] < 640:
                t['x'] = 84 + t['w'] / 2
        t.pop('skx', 0)
        for l in t['lines']:
            l.pop('slant', 0)


def main():
    pieces, t, end = lay()
    words = [w for c in V6['titles'] for l in c['lines'] for w in l['words']]
    old = sorted(words, key=lambda w: w['f'])
    words = [w for c in V6['titles'] for w in sorted((w for l in c['lines'] for w in l['words']), key=lambda w: w['f'])]
    fk, own = [], []
    for i, w in enumerate(words):
        for x in NUM.get(w['t'], w['t']).split():
            fk.append(key(x)), own.append(i)
    vk = [key(w[0]) for w in W]
    got = {}
    for a, b, n in difflib.SequenceMatcher(None, fk, vk, autojunk=False).get_matching_blocks():
        for k in range(n):
            got.setdefault(own[a + k], t[b + k] * FPS)
    miss = [(i, words[i]['t']) for i in range(len(words)) if i not in got]
    # the map: every read word carries its old frame to its new one; the ends are fixed
    L0, LOGO0 = V6['len'], 7600
    logo = round((t[find(SECOND)[0]] + LOGO_BEATS * 60 / 76.98) * FPS)
    pts = [(0, 0.0), (90, float(OPEN))] + [(words[i]['f'], got[i]) for i in sorted(got) if words[i]['f'] > 92]
    pts += [(LOGO0, logo), (L0, logo + L0 - LOGO0)]
    pts.sort()
    keep = []
    for o, n in pts:
        if not keep or (o > keep[-1][0] and n > keep[-1][1]):
            keep.append((o, n))
    ox, nx = zip(*keep)

    def M(f):
        if f <= 0:
            return 0
        for (a, x), (b, y) in zip(keep, keep[1:]):
            if f <= b:
                return round(x + (y - x) * (f - a) / (b - a))
        return round(nx[-1] + f - ox[-1])

    E = json.loads(json.dumps(V6))
    E['len'] = M(L0)
    for s in E['shots']:
        s['a'], s['b'] = M(s['a']), M(s['b'])
    fit_clips(E['shots'])
    E['shots'][-2]['b'] = E['shots'][-1]['a'] = E['len'] - (L0 - V6['shots'][-1]['a'])   # the name comes up inside this clip
    for s, n in zip(E['shots'], E['shots'][1:]):     # the last picture before the church's name must not flash by
        if s is E['shots'][139] and n['b'] - n['a'] < 16 and s['b'] - s['a'] > 50:
            s['b'] = n['a'] = n['b'] - 16
    i = 0
    for c0, c in zip(V6['titles'], E['titles']):
        seq = sorted((w for l in c['lines'] for w in l['words']), key=lambda w: w['f'])
        for w in seq:
            w['f'] = round(got[i]) if i in got else M(w['f'])
            i += 1
        first = min(w['f'] for w in seq)
        f0 = min(w['f'] for l in c0['lines'] for w in l['words'])
        c['a'] = first - (f0 - c0['a'])
        c['out'] = max(M(c0['out']), max(w['f'] for w in seq) + 16)
        c['hit'] = M(c0['hit'])
        for k in ('go',):
            if k in c:
                c[k] = M(c0[k])
        if 'panel' in c:
            c['panel'] = [M(x) for x in c0['panel']]
    for a0, b0, a, b in zip(V6['titles'], V6['titles'][1:], E['titles'], E['titles'][1:]):   # no more overlap than V6 had
        a['out'] = min(a['out'], b['a'] + max(0, a0['out'] - b0['a']))
    straight(E['titles'])
    opening(E, t)
    E['prints']['grace'][0]['view'] = [320 / 1500, 388 / 1000, 960 / 1500]     # the client: too much headspace, zoom in and bring it up
    (ROOT / 'src/v7').mkdir(exist_ok=True)
    (ROOT / 'src/v7/edit.json').write_text(json.dumps(E))
    src = (ROOT / 'src/v6/FilmV6.tsx').read_text()
    src = re.sub(r"(const LIGHT[^=]*= \[)(.*?)(\n\];)", lambda m: m[1] + re.sub(r'\n  \[(\d+),', lambda k: f'\n  [{M(int(k[1]))},', m[2]) + m[3], src, flags=re.S)
    src = src.replace('FilmV6', 'FilmV7').replace('V6_LEN', 'V7_LEN').replace("'v6/voiceover_sfx.m4a'", "'v7/soundtrack.m4a'")
    src = src.replace("from './fonts'", "from '../v6/fonts'")
    (ROOT / 'src/v7/FilmV7.tsx').write_text('// generated by tools/v7_retime.py from ../v6/FilmV6.tsx: change that file, then run the script again\n' + src)
    (ROOT / 'tools/v7_map.json').write_text(json.dumps(dict(len=E['len'], logo=logo, second=round(t[find(SECOND)[0]], 3), end=round(end, 3),
                                                            pieces=[[round(x, 3) if x is not None else None for x in p] for p in pieces],
                                                            old=ox, new=[round(x, 2) for x in nx])))
    print(f"{len(got)}/{len(words)} words matched, not: {miss}")
    print('length', E['len'], round(E['len'] / FPS, 2), 's; last word', round(end, 2), 'logo', round(logo / FPS, 2), 'second rise', round(t[find(SECOND)[0]], 2), 'rise to logo', round(logo / FPS - t[find(SECOND)[0]], 2))
    return E


if __name__ == '__main__':
    E = main()
    for i, (a, b) in enumerate(zip(V6['shots'], E['shots'])):
        d0, d1 = a['b'] - a['a'], b['b'] - b['a']
        if d1 < 22 or d1 < d0 * .72 or d1 > d0 * 1.3 or (a['k'] in ('vid', 'old') and d1 > d0):
            print(i, a['k'], (a.get('src') or a.get('set') or '').split('/')[-1], a.get('start', ''), 'at', round(b['a'] / FPS, 1), f'{d0}->{d1}')
    for a, b in zip(V6['titles'], E['titles']):
        last = max(w['f'] for l in b['lines'] for w in l['words'])
        if b['out'] - last < 12 or b['out'] - b['a'] < 24:
            print('brief title', ' '.join(w['t'] for l in b['lines'] for w in l['words'])[:40], b['a'], last, b['out'], 'was', a['a'], a['out'])
