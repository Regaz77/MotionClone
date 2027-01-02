#!/usr/bin/env python3
"""The fourth soundtrack (client, 2 Jan 2027: the sound is "the most important part of this video", new music and effects,
"Cinematic but": worshipful blended with a Naga feel, for pastors and leaders).

  music    "Emotional Cinematic Ethnic" by ChristianBaczyk (piano, strings, wooden flute, soft voices, hand drums), and under
           the prophetic word the first chord of "Amazing Planet Earth Documentary Scene" by OhmLab, a whole tone down.
           Both licensed on the client's Envato plan for this film (tools/sound_v8_sources.json); not in the repository
  drums    a row of log drums: real single strokes, tuned to the music and played on its beat (PLAY). In the style of the Naga
           log drum, not a recording of one
  flute    one phrase of bamboo flute wherever the mountains of Nagaland are named
  effects  real recordings, CC0. The big strokes are a low gong and deep skins in the music's key instead of trailer booms
  voice and mix as in build_sound_v7.py

75 beats a minute, a bar is 3.2 s, and the piece is built in 8-bar phrases of one chord sequence: a cut keeps the place in the
phrase. Bar lines of the film are counted back from the church's name (bar 83), where the piece's own last G comes home to C.

    python3 tools/v7_retime.py && python3 tools/build_sound_v8.py      # public/v8/soundtrack.m4a; stems in out/sound_v8
"""
import json
import os

os.environ.setdefault('DST', str(__import__('pathlib').Path(__file__).resolve().parent.parent / 'public/v8/soundtrack.m4a'))
import numpy as np
from scipy.signal import resample_poly

import build_sound_v7 as A
from build_sound_v7 import FPS, LIB7, LOGO, M, N, SR, amp, filt, load

B = A.B
A.OUT = A.ROOT / 'out' / 'sound_v8'
B.OUT = A.OUT
BAR, LAST = 3.2, 83
A.DUCK = 10.0


def tb(k):
    """the second of the film's bar line k"""
    return LOGO - (LAST - k) * BAR


# ------------------------------------------------------------------ the music: (film bar, bar of the piece, seconds to come in, ring of the one before)
MUSIC = [
    (0, 0, 0.0, 0),          # the word, 2002, one small room: piano and flute; strings from bar 8 (something much greater), drums from
                             # bar 16 (a radical message), the full sound from bar 24 (the harvest fields open; TODAY)
    (35, 11, 0.10, 1.6),     # the Bible School: back to the strings
    (40, 16, 0.05, 0.3),     # School of the Supernatural: the drums
    (44, 44, 0.10, 2.2),     # Pastor Shan: almost alone
    (48, 8, 0.10, 0.6),      # his ministry: strings again
    (53, 29, 0.04, 0.3),     # across Asia: the full sound
    (61, None, 0, 2.6),      # the prophetic word: one held chord
    (64, 21, 0.03, 0.9),     # Today we are witnessing: from here on uncut, 61 seconds, to its last G and home on the name (bar 83)
]
GAIN = [(0, 1), (0.3, 8), (4, 9), (6, 9), (7.5, 5.5), (9, 3), (15.9, 2.5), (16, 0), (24, -1.5), (34.9, -1.5), (35, 3), (39.9, 3.5), (40, 0), (43.9, 0),
        (44.2, 9), (47.8, 9), (48, 4), (52.9, 4), (53, -1), (60.5, -1), (64, 0), (67, -0.5), (75, -0.5), (82, 0), (83, 2)]


def place(out, y, t):
    i = int(round(t * SR))
    if i < 0:
        y, i = y[-i:], 0
    y = y[:len(out) - i]
    out[i:i + len(y)] += y


def music():
    x = load(LIB7 / 'music_ethnic.wav')
    out = np.zeros((N + 4 * SR, 2))
    for n, (k, s, come, _) in enumerate(MUSIC):
        if s is None:
            continue
        nxt = MUSIC[n + 1] if n + 1 < len(MUSIC) else (LAST + 4, 0, 0, 0)
        ring = nxt[3]
        a, b = int((s * BAR - come) * SR), int(((s + nxt[0] - k) * BAR + ring) * SR)
        y = x[max(a, 0):b].copy()
        c = int(come * SR)
        if c:
            y[:c] *= np.sin(np.linspace(0, np.pi / 2, c))[:, None]
        r = int(ring * SR)
        if r:
            y[-r:] *= (np.cos(np.linspace(0, np.pi / 2, r)) ** 2)[:, None]
        # its level, and what rings on keeps the level it had
        at = k + (np.arange(len(y)) / SR - come) / BAR
        y *= amp(np.interp(np.clip(at, k + 1e-3, nxt[0] - 1e-3), *zip(*GAIN)))[:, None]
        place(out, y, tb(k) - come)
    # the prophetic word: C, held by strings and choir, a whole tone down from D
    p = load(LIB7 / 'music_planet.wav')[:int(11 * SR)]
    p = resample_poly(p, 449, 400, axis=0) * amp(11)
    a = tb(61) - 0.6
    L = int((tb(64) + 0.5 - a) * SR)
    p = p[:L].copy()
    fi, fo = int(2.0 * SR), int(0.7 * SR)
    p[:fi] *= (np.sin(np.linspace(0, np.pi / 2, fi)) ** 2)[:, None]
    p[-fo:] *= np.cos(np.linspace(0, np.pi / 2, fo))[:, None]
    place(out, p, a)
    # the name: the first stroke of the full sound, all instruments on C, left to ring
    y = x[int(24 * BAR * SR):int((24 * BAR + 3.6) * SR)].copy()
    w = np.linspace(0, 3.6, len(y))
    y *= (np.exp(-np.maximum(0, w - 0.55) * 1.1) * np.clip((3.6 - w) / 0.8, 0, 1))[:, None] * amp(-3)
    place(out, y, tb(LAST))
    out = out[:N]
    # room for the words: a little less where consonants live
    c = filt(out, 1500, 4200)
    out = out - c * (1 - amp(-3))
    t = np.arange(N) / SR
    return out * (np.clip(t / 0.3, 0, 1) * np.cos(np.clip((t - LOGO - 1.6) / (N / SR - LOGO - 1.7), 0, 1) * np.pi / 2) ** 2)[:, None]


# ------------------------------------------------------------------ the effects
def tune(hz, to):
    return to / hz


C2, C3, G2, C4, G3 = 65.41, 130.81, 98.0, 261.63, 196.0
NEW = {
    'logd': ('373449', 0, None, 50, 6000), 'slit': ('375700', 0, None, 120, 7000), 'wood': ('610008', 0.35, None, 150, 5000),
    'gong': ('879271', 0, None, 28, None), 'gong2': ('155461', 0.1, None, 40, 5000), 'skin': ('345636', 0, None, 28, None),
    'flute': ('265867', 6.86, 9.1, 180, 7000), 'low flute': ('659915', 0, None, 120, 6000),
    'page': ('393843', 0.1, None, 200, None), 'light': ('701104', 0, None, 250, 9000), 'chime': ('587294', 0.5, 5.2, 300, 9000),
}
A.NEW.update(NEW)
A.TAKES.update(NEW)
HZ = {'logd': 108.0, 'slit': 295.7, 'skin': 62.2, 'gong2': 145.6, 'flute': 288 / 293.66}
RIVER, HILLS, RAIN, PEOPLE = '446019', '288899', '679111', '654533'
_rec = B.rec


def rec(i):
    if i in (RIVER, HILLS, RAIN, PEOPLE):
        if i not in B._cache:
            B._cache[i] = load(LIB7 / 'sfx' / f'{i}.ogg')
        return B._cache[i]
    return _rec(i)


B.rec = rec
WORDS = [(w['t'], w['f'], t['a']) for t in B.EDIT['titles'] for l in t['lines'] for w in l['words']]
rng = np.random.default_rng(3)


def said(word, after=0.0):
    """the frame on which a word is said, the first one after a second of the film"""
    return next(f for w, f, _ in WORDS if w.strip('.,').upper() == word.upper() and f >= after * FPS)


def hit(t, name, lv, **k):
    A.hit(t * FPS, name, lv, film=True, **k)


def bed(a, b, rid, s, lv, **k):
    A.BEDS.append(dict(a=a * FPS, b=b * FPS, id=rid, s=s, db=lv, **{**dict(hp=None, lp=None, fi=0.8, fo=1.0), **k}))


def row(t, lv, hi=False, men=3):
    """one stroke of the row of log drums: several men, never quite together"""
    for j in range(men):
        d = float(rng.normal(0, 0.006)) + 0.004 * j
        name, to = (('slit', C4 if j % 2 else G3) if hi else ('logd', C3 if j % 2 else G2))
        hit(t + d, name, lv - 4 + float(rng.normal(0, 0.8)), rate=to / HZ[name] * (1 + float(rng.normal(0, 0.004))), pan=(-0.5, 0.45, 0.0)[j])
    hit(t, 'wood', lv - (9 if hi else 11), rate=(1.25 if hi else 0.8) * (1 + float(rng.normal(0, 0.01))), pan=0.3 if hi else -0.25)


LOW = {0: 0, 3: -6, 6: -4, 8: -1.5, 11: -6, 14: -4}
HIGH = {2: -8, 5: -7, 10: -5, 12: -7, 13: -8}
# film bars, level, and how much of the pattern is played: 1 the ground stroke alone, 2 the low drums, 3 the answer as well
PLAY = [(8, 14, -9, 1), (14, 16, -8, 2), (16, 24, -7, 2), (24, 35, -5.5, 3), (40, 44, -7, 2), (48, 53, -11, 1), (53, 61, -5.5, 3),
        (64, 67, -5, 2), (67, 75, -4, 3), (75, 83, -3.5, 3)]


def deep(t, lv=0.0, gong=False, drum=True):
    """a word that carries weight: a deep skin and the row together, in the key; the gong only for the few greatest"""
    hit(t, 'skin', lv - 3, rate=C2 / HZ['skin'])
    if drum:
        hit(t, 'drum', lv - 6)
        row(t, lv - 9)
    if gong:
        hit(t, 'gong', lv - 4)


def phrase(t, lv=-9.0, pan=-0.15):
    hit(t, 'flute', lv, rate=1 / HZ['flute'], pan=pan)


def roll(t, lv, n=10, step=0.2):
    for i in range(n):
        row(t - (n - i) * step, lv - 11 * (1 - i / (n - 1)), men=2)


def design():
    w = lambda *a: said(*a) / FPS
    for a, b, lv, much in PLAY:
        for k in range(a, b):
            end = k == b - 1 or (k - a) % 8 == 7
            for s, v in LOW.items():
                if (much > 1 or s == 0) and not (end and s >= 8 and much > 1):
                    row(tb(k) + s * BAR / 16, lv + v)
            if much > 2 and k % 2 and not end:
                for s, v in HIGH.items():
                    row(tb(k) + s * BAR / 16, lv + v, hi=True)
            if end and much > 1 and k + 1 < LAST:                            # the run into the next phrase
                for s in range(8, 16):
                    row(tb(k) + s * BAR / 16, lv - 9 + (s - 8) * 1.1, hi=s % 4 == 3)

    # the hills, and the word over them
    bed(0, 6.2, HILLS, 4, -12, hp=150, lp=9000, fi=1.0, fo=1.4)
    hit(0.45, 'gong', -3)
    deep(w('apostolic'), -7, drum=False)
    hit(w('from', 3), 'light', -11, align='peak')
    phrase(w('from', 3) + 0.1, -8)
    deep(w('Nagaland', 4), -2)
    deep(w('grace', 6), -8, drum=False)
    deep(w('power', 7), -5)
    deep(w('nations', 11), -4)
    # 2002, one small room
    deep(w('2002'), -3, gong=True)
    bed(18.4, 24.5, HILLS, 40, -20, hp=200, lp=5000)
    hit(w('Kohima', 21), 'low flute', -15, rate=C3 * 1.5 / 198, pan=0.2)
    deep(w('greater'), -5, drum=False)
    deep(w('Pastor', 32), -4)
    deep(w('grew', 35), -7, drum=False)
    hit(w('Faith', 38), 'gong2', -14, rate=C3 / HZ['gong2'])                 # only a touch (client)
    # opposition and challenges: the weather turns; nothing could stop it
    bed(41.4, 46.2, RAIN, 20, -11, hp=35, lp=4000, fi=0.9, fo=1.2)
    hit(w('opposition'), 'thunder1', -6)
    hit(w('challenges'), 'thunder2', -7)
    roll(w('stop', 45), -11, 8)
    deep(w('stop', 45), -2)
    deep(w('ordained', 48), -6, drum=False)
    hit(w('word', 51) - 0.35, 'page', -17, pan=0.2)
    deep(w('word', 51), -5)
    deep(w('power', 58), -4)
    deep(w('transformed', 61), -7, drum=False)
    deep(w('released', 64), -7, drum=False)
    hit(w('fellowship', 67), 'chime', -19, pan=0.3)
    for x in ('evangelism', 'lost', 'nations'):
        deep(w(x, 72), -7, drum=False)
    deep(tb(24), -3)
    # today: the people
    deep(w('today', 83), -1, gong=True)
    bed(86.2, 91.5, PEOPLE, 90, -19, hp=180, lp=3800, fi=1.4, fo=1.4)
    deep(w('3,000'), -3)
    deep(w('five', 90), -6, drum=False)
    deep(w('sixty', 94), -5)
    for x, r in (('India', 1.0), ('Nepal', 1.125), ('Myanmar', 1.5)):       # C, D, G
        hit(w(x, 102), 'gong2', -12, rate=C3 * r / HZ['gong2'], fade=1.6)
    deep(w('nations', 110), -3, gong=True)
    # the schools
    hit(w('Bible', 113) - 0.3, 'page', -18, pan=-0.2)
    deep(w('harvest', 123), -7, drum=False)
    deep(w('supernatural', 128), -5)
    deep(w('power', 133), -6, drum=False)
    deep(w('kingdom', 140), -5)
    # Pastor Shan
    deep(w('Pastor', 145), -7, drum=False)
    phrase(tb(47) - 0.25, -15, 0.2)
    hit(w('word', 157) - 0.3, 'page', -19, pan=0.2)
    deep(w('power', 160), -7, drum=False)
    for x, r in (('India', 1.0), ('Nepal', 1.125), ('Myanmar', 1.5)):
        hit(w(x, 171), 'gong2', -12, rate=C3 * r / HZ['gong2'], fade=1.6)
    deep(w('doors', 176), -4)
    deep(w('revival', 180), -3)
    deep(w('hundreds', 184), -4)
    bed(180.4, 186.0, PEOPLE, 20, -21, hp=180, lp=3800, fi=1.2, fo=1.4)
    # the prophetic word: everything stops; one far gong, the flute by itself; then the row of drums calls
    hit(tb(61), 'gong', -2)
    phrase(tb(62) + 0.15, -12, 0.1)
    roll(tb(64), -7, 9)
    deep(w('today', 204), -5)
    deep(tb(64), 0, gong=True)
    bed(204.2, 208.5, A.CLAP, 1.0, -24, hp=150, lp=6000, fo=1.6)            # the applause stays low (client)
    # the river, from the mountains to the nations
    bed(212.4, 226.5, RIVER, 5, -14, hp=200, lp=7000, fi=1.6, fo=2.0)
    deep(w('river', 213), -4)
    phrase(w('mountains', 216) - 0.3, -9)
    deep(w('nations', 218), -4)
    for x, s in (('churches', 221), ('leaders', 223), ('communities', 225)):
        deep(w(x, s), -7, drum=False)
    deep(w('thousands', 228), -4)
    deep(w('thousands', 232), -2)
    bed(231.6, 236.0, PEOPLE, 120, -20, hp=180, lp=3800, fi=1.0, fo=1.6)
    deep(w('churches', 236), -5)
    deep(tb(75), -1, gong=True)                                             # the harvest fields of the nations
    deep(w('faithfulness', 248), -5)
    bed(250.8, 253.4, RIVER, 30, -16, hp=200, lp=7000)
    deep(w('ready', 253), -4)
    deep(w('field', 255), -4)
    deep(w('good', 258), -2, gong=True)
    deep(w('faithful', 260), -4)
    # the name
    roll(tb(LAST), -3, 10)
    deep(LOGO, -1, gong=True)
    hit(LOGO, 'gong2', -7, rate=C3 / HZ['gong2'])
    # the pictures sliding in: light air, quiet
    for i, s in enumerate(B.EDIT['shots']):
        if s['k'] in ('prints', 'archive'):
            hit((s['a'] + 5) / FPS, 'light', -19, align='peak', rate=(1.0, 0.92, 1.07)[i % 3], pan=(0.25, -0.25, 0.0)[i % 3])


A.music, A.design = music, design

if __name__ == '__main__':
    A.main()
