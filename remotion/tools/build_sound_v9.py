#!/usr/bin/env python3
"""The soundtrack of New Voice 4 made better (client, 2 Jan 2027, of the worshipful / Naga one: "Not good, the previous was
better. Can you improve on that? Make it 10 times better"). The same music, voice and words; what was weak in it is mended:

  phones    the quiet parts of the piece are nearly all "side": on a single speaker they lost 6 dB. The middle is filled
  tone      the piece has next to nothing under 60 Hz and over 4 kHz: weight and air are given back
  shape     it opened louder than its middle and then stayed level for two minutes. Now it starts small, is full at "the
            vision is the nations", falls to the quiet strings for the Bible School, grows to "the power of the Holy
            Spirit", goes out for the prophetic word, and is biggest at the end (SHAPE)
  voice     the music makes room only where words live (300 Hz to 4.5 kHz), so that it stays big under the reading
  choir     in the music's own key (D minor), and a choir that follows its chords in the full parts
  ending    only the piece itself (client, of a choir and an orchestra tuned to it: "that ending sound so bad, sounds
            unnatural"). From "Today we are witnessing" it runs 1.3 % faster, like a tape, and its bars are ordered so that
            its home chord, B flat, comes on the name (MUSIC); there it stops and rings in a hall, or (END=soft) plays on
  effects   film-trailer recordings licensed on the client's Envato plan (tools/sound_v9_sources.json) in place of the small
            web copies; three sizes only: a few big moments, deep words, touches

    python3 tools/build_sound_v9.py      # public/v9/soundtrack.m4a; stems in out/sound_v9
"""
import os
import subprocess
from pathlib import Path

import numpy as np
from scipy.ndimage import maximum_filter1d, uniform_filter1d
from scipy.signal import butter, fftconvolve, resample_poly, sosfiltfilt

import build_sound_v7 as A
from build_sound_v7 import BEAT, FPS, HIT2, LOGO, MAP, N, ROOT, SHIFT, SR, T2, amp, db, env100, filt, limit, load, loudness

LIB, OUT = ROOT / 'public' / 'v9', ROOT / 'out' / ('sound_v9' + os.environ.get('TAG', ''))
A.B.OUT = OUT
BAR = 4 * BEAT
TARGET, CEIL = -14.0, -1.5

# ------------------------------------------------------------------ the music: (film from, piece from), cut at bar lines
Q0 = 110.23                                    # "the vision is the nations" has landed: back 28 bars, to the quiet strings
Q1 = Q0 + 16 * BAR                             # "the power of the Holy Spirit": on 16 bars, in full voice again
END = os.environ.get('END', 'hall')
FAST = 80 / 79                                 # 20 bars in the 19.75 there are between "Today" and the name
BAR2, BEAT2 = BAR / FAST, BEAT / FAST
AGAIN = T2 + 8 * BAR2                           # "to thousands of lives": its second bar again (B flat after G minor, as the first time)
MUSIC = [(0.0, 12 * BAR - SHIFT, 1), (Q0, 127.05 - 28 * BAR, 1), (Q1, Q1 - SHIFT, 1), (T2, HIT2, FAST), (AGAIN, HIT2 + BAR, FAST)]
if END == 'hall':                              # two bars of its last rise once more, and it is still in full voice at the name
    MUSIC.append((T2 + 18 * BAR2, HIT2 + 9 * BAR, FAST))
FADES, RING = [0, 0.06, 0.06, 0.02, 0.03, 0.03], [1.6, 0.06, 0.5, 0.05, 0.05, 0]
# how loud the music is meant to be under the voice, dB (the voice is at about -18.5)
SHAPE = [(0, -26), (14, -25), (32, -24.5), (45, -24), (66, -23.5), (84, -22.5), (110, -21.8), (114, -26), (140, -25), (154, -23.8),
         (160, -22.3), (195, -22.2), (204.4, -22.2), (228, -21.8), (240, -21.5), (258, -21), (270, -20)]


def sides(x):
    """more of it in the middle, and the low end wholly there"""
    m, s = x.mean(1), (x[:, 0] - x[:, 1]) / 2
    # what only the sides carry, put in the middle a little later (22 ms), where it does not cancel
    fill = np.roll(filt(s[:, None], 120, None)[:, 0], int(0.022 * SR))
    e = lambda y: uniform_filter1d(y ** 2, size=int(1.5 * SR)) + 1e-12
    need = np.clip(np.sqrt(e(s) / (e(m) + e(s))) * 1.1 - 0.35, 0, 0.75)
    m = m + fill * need
    s = filt(s[:, None], 140, None)[:, 0] * 0.8
    return np.stack([m + s, m - s], 1)


def shelf(x, f, g, high):
    y = sosfiltfilt(butter(1, f, 'high' if high else 'low', fs=SR, output='sos'), x, axis=0)
    return x + y * (amp(g) - 1)


def music():
    x = load(A.LIB7 / 'music_we_will_get_it.mp3')
    out = np.zeros((N + SR, 2))
    tape = resample_poly(x, 79, 80, axis=0)
    for i, (t, s, fast) in enumerate(MUSIC):
        src, s = (tape, s / FAST) if fast != 1 else (x, s)
        end = MUSIC[i + 1][0] + RING[i] if i + 1 < len(MUSIC) else N / SR
        pre = FADES[i] / 2
        y = src[int(round((s - pre) * SR)):int(round((s + end - t) * SR))].copy()
        k = max(1, int(FADES[i] * SR))
        y[:k] *= np.sin(np.linspace(0, np.pi / 2, k))[:, None]
        k = int(RING[i] * SR)
        if k:
            y[-k:] *= np.cos(np.linspace(0, np.pi / 2, k))[:, None]
        at = max(0, int(round((t - pre) * SR)))
        out[at:at + len(y)] += y[:len(out) - at]
    out = sides(out[:N])
    return shelf(shelf(out, 110, 5.5, False), 4500, 9, True)


# ------------------------------------------------------------------ the recordings: name -> (file, low cut, high cut)
R = {**{f'boom{i}': (f'boom{i}', 24, 9000) for i in range(1, 9)}, 'bighit': ('bighit', 28, None), 'imp1': ('imp1', 28, 12000),
     'imp2': ('imp2', 28, 11000), 'imp3': ('imp3', 28, 9000), 'lowex': ('lowex', 24, None), 'taiko': ('taiko', 28, None), 'smack': ('smack', 28, 9000),
     'riser': ('riser', 50, 11000), 'airy': ('airy', 60, None), 'choir': ('choir', 90, None),
     'wh11': ('wh11', 60, None), 'imp1x': ('imp1', 28, None), 'imp3x': ('imp3', 60, None), 'smackx': ('smack', 60, None),
     'bighitx': ('bighit', 50, None),                     # the same, with more of what a telephone can play
     **{f'wh{i}': (f'wh{i}', 55, 9000) for i in (1, 2, 3, 4, 6, 7, 8, 9, 10)}}
LEAD = {'imp1': 0.095, 'imp3': 0.065, 'imp1x': 0.095, 'imp3x': 0.065}            # how long before their top these two strike
OLD = ('thunder1', 'thunder2', 'drum')
_c, HITS, BEDS = {}, [], []


def take(name):
    if name not in _c:
        if name in OLD:
            _c[name] = A.take(name)
        else:
            f, lo, hi = R[name]
            x = filt(load(LIB / 'env' / f'{f}.wav'), lo, hi)
            if name.endswith('x'):
                x = x + (amp(13) - 1) * filt(x, 300, 7000)
            if name.startswith(('boom', 'bighit', 'lowex', 'taiko', 'smack')):       # from its stroke on
                v = np.abs(x).max(1)
                x = x[max(0, int(np.argmax(v > 0.25 * v.max())) - int(0.004 * SR)):]
            if name == 'riser':
                x = x[:int(6.66 * SR)]
            k = int(0.004 * SR)
            x[:k] *= np.linspace(0, 1, k)[:, None]
            k = int((0.05 if name == 'riser' else 0.3) * SR)
            x[-k:] *= (np.cos(np.linspace(0, np.pi / 2, k)) ** 2)[:, None]
            _c[name] = x
    return _c[name]


def hit(t, name, lv, align='onset', rate=1.0, pan=0.0, head=None, fade=None):
    """lv: how loud its loudest tenth of a second is, dB"""
    HITS.append((t, name, lv - (0 if name == 'choir' else 1.5), align, rate, pan, head, fade))


def bed(a, b, rid, start, lv, **k):
    BEDS.append(dict(a=a, b=b, id=rid, s=start, db=lv, **{**dict(hp=None, lp=None, fi=1.0, fo=1.2), **k}))


WORDS = [(w['t'].strip('.,').upper(), (w['f']) / FPS) for t in A.B.EDIT['titles'] for l in t['lines'] for w in l['words']]


def said(word, near):
    """when a word is said, the one nearest to a time of the film"""
    t = min((t for w, t in WORDS if w == word), key=lambda t: abs(t - near))
    assert abs(t - near) < 4, (word, near, t)
    return t


def big(t, lv=-14.0, body='imp1', boom='boom2', rise=3.0, rate=1.0):
    """one of the few great moments: a rise that stops on it, the blow (its own breath leads into it), a boom under it"""
    if rise:
        hit(t - 0.03, 'riser', lv - 8, 'end', head=rise)
    hit(t, body, lv, 'peak', rate, head=1.7)
    hit(t, 'bighit', lv - 3)
    hit(t, boom, lv - 1)


def deep(t, lv=-18.0, boom='boom4'):
    """a word with weight: a boom and one great drum"""
    hit(t, boom, lv)
    hit(t, 'taiko', lv - 3)


def touch(t, lv=-23.0, boom='boom6'):
    hit(t, boom, lv)


def move(t, name='wh3', lv=-22.0, pan=0.0, rate=1.0):
    hit(t, name, lv, 'peak', rate, pan)


def roll(t, lv, beats=2):
    """the drums run up to a stroke"""
    n = beats * 4
    for i in range(n):
        hit(t - (n - i) * BEAT / 4, 'drum', lv - 13 * (1 - i / n) ** 0.8, rate=0.86 + 0.05 * (i % 2), pan=0.25 * (-1) ** i, fade=0.25)


def design():
    W, F = said, lambda f: A.M(f) / FPS
    # the hills, a voice far away, NAGALAND
    bed(0, 6.2, A.WIND, 20, -36, hp=90, lp=7000)
    bed(2, 6.2, A.BIRDS, 62, -42, hp=1500)
    hit(0.15, 'boom6', -21)
    hit(0.3, 'choir', -25, fade=None)
    move(3.5, 'airy', -24)
    big(W('NAGALAND', 5), -16, 'imp1', 'boom2', 2.4)
    touch(W('GRACE', 7), -24)
    deep(W('SPIRIT', 9), -20)
    move(11.2, 'wh7', -20)
    deep(W('NATIONS', 12), -18, 'boom7')
    big(W('2002', 15), -15.5, 'imp2', 'boom1', 2.2)
    move(W('ONE', 19) - 0.3, 'wh2', -24, -0.2)
    touch(W('ONE', 19), -24)
    touch(W('NAGALAND', 23.5), -25, 'boom3')
    touch(W('GREATER', 31), -21, 'boom4')
    # the pastor's name; the church's name only touched (client)
    big(W('KIKON', 34), -16, 'imp1', 'boom5', 2.0)
    touch(W('FAITH', 39), -27)
    # opposition: weather, and then the turn
    hit(W('OPPOSITION', 42), 'thunder1', -19)
    hit(W('CHALLENGES', 44), 'thunder2', -19)
    big(W('NOTHING', 46), -14.5, 'imp2', 'boom2', 2.6)
    touch(W('ORDAINED', 48.5), -22)
    deep(W('WORD', 52), -19)
    touch(W('GRACE', 55.5), -23, 'boom3')
    deep(W('POWER', 59), -18.5, 'boom7')
    touch(W('TRANSFORMED', 62), -23)
    deep(W('RELEASED', 65.5), -20)
    move(W('GROWING', 70), 'wh4', -25, 0.2)
    touch(W('NATIONS', 77), -22, 'boom4')
    move(W('BEYOND', 80), 'wh9', -24, -0.2)
    # TODAY; the thousands; the family
    roll(W('TODAY', 83.5), -20, 2)
    big(W('TODAY', 83.5), -13.5, 'imp2', 'boom1', 4.0)
    bed(86.0, 91.5, A.CROWD, 24, -39, hp=160, lp=3800, fi=1.6, fo=1.4)
    deep(W('3,000', 87.5), -16.5, 'boom2')
    touch(W('FIVE', 91), -21)
    deep(W('SIXTY', 95), -18)
    for w, t, r in (('INDIA', 102.5, 1.06), ('NEPAL', 103.3, 1.0), ('MYANMAR', 104.3, 0.94)):
        hit(W(w, t), 'taiko', -19, rate=r)
    move(105.2, 'wh3', -22, -0.2)
    big(W('NATIONS', 111.5), -14, 'imp3', 'boom5', 3.0)
    # the schools: room to breathe
    touch(W('SCHOOL', 116), -25)
    touch(W('HARVEST', 125), -24, 'boom4')
    move(126.8, 'wh10', -25, 0.2)
    touch(W('SUPERNATURAL', 129.5), -22, 'boom3')
    touch(W('RELEASED', 133), -24)
    touch(W('KINGDOM', 142), -22, 'boom4')
    deep(W('KIKON', 147.5), -19)
    touch(W('ANOINTED', 149), -24)
    touch(W('NATIONS', 153.5), -22)
    touch(W('GRACE', 159), -23)
    # the power of the Holy Spirit: the whole orchestra is back
    roll(Q1, -20, 3)
    hit(Q1 - 0.02, 'riser', -22, 'end', head=5.0)
    deep(Q1, -17, 'boom1')
    big(W('SPIRIT', 162), -15, 'imp1', 'boom2', 0)
    touch(W('DELIVERANCES', 164), -22)
    deep(W('TRANSFORMED', 170.5), -20)
    for w, t, r in (('INDIA', 172, 1.06), ('NEPAL', 172.8, 1.0), ('MYANMAR', 173.6, 0.94)):
        hit(W(w, t), 'taiko', -19, rate=r)
    deep(W('DOORS', 178), -19, 'boom7')
    big(W('REVIVAL', 181), -14.5, 'imp2', 'boom1', 2.5)
    bed(180.8, 185.0, A.CROWD, 50, -38, hp=160, lp=3800)
    deep(W('HUNDREDS', 185), -18)
    touch(W('STRENGTHENED', 190.5), -22)
    move(195.5, 'wh7', -22)
    # a prophetic word: everything stands still; one choir. Then TODAY
    hit(197.9, 'choir', -23.5)
    hit(T2 - 0.03, 'riser', -17, 'end', head=6.5)
    hit(T2, 'imp2', -14.5, 'peak', head=1.9)
    hit(T2, 'bighit', -16)
    hit(T2, 'boom2', -14)
    hit(T2 + 0.02, 'lowex', -18)
    bed(T2 - 0.3, T2 + 5, A.CLAP, 1.0, -43, hp=150, lp=6000, fo=1.6)      # the applause stays low (client)
    touch(W('SMALL', 211), -23)
    bed(211.5, 217.5, A.STREAM, 30, -37, hp=200, lp=6500, fi=1.4, fo=1.6)
    move(W('RIVER', 214) - 0.5, 'airy', -22)
    big(W('RIVER', 214), -15.5, 'imp1', 'boom5', 2.0)
    hit(W('RIVER', 214), 'choir', -25, rate=FAST)
    deep(W('NATIONS', 219.5), -17, 'boom7')
    for w, t, lv in (('CHURCHES', 222, -21), ('LEADERS', 224, -20), ('COMMUNITIES', 225.5, -19)):
        deep(W(w, t), lv)
    touch(W('GOSPEL', 228), -20)
    roll(AGAIN, -18, 2)
    big(W('THOUSANDS', 229.5), -13.5, 'imp2', 'boom1', 3.0)
    deep(W('THOUSANDS', 233.5), -17)
    touch(W('CHURCHES', 237.5), -21)
    deep(W('NAGALAND', 239.8), -18, 'boom4')
    big(W('NATIONS', 243), -14, 'imp3', 'boom5', 2.5)
    touch(W('FAITH', 246), -25)
    deep(W('FAITHFULNESS', 249.5), -18)
    for w, t, lv in (('FLOWING', 252, -19), ('READY', 254, -17.5), ('FIELD', 256.5, -16)):
        deep(W(w, t), lv, 'boom7')
    roll(W('GOD', 258.2), -20, 2)
    big(W('GOD', 258.2), -14.5, 'imp1', 'boom2', 2.5)
    deep(W('FAITHFUL', 261), -18)
    # his promises; the music climbs; slow great drums, each a little more, and the last of them on the name
    for n, lv in ((8, -23), (6, -22), (4, -21), (3, -20), (2, -19), (1, -18)):
        hit(LOGO - n * BEAT2, 'taiko', lv, rate=(1.0, 1.03)[n % 2], pan=(0.1, -0.1)[n % 2])
    # the logo draws itself: air rushes into it, all of it stops for a tenth of a second, and the blow falls on the cut
    hit(LOGO - 0.10, 'riser', -14.5, 'end', head=4.6)
    hit(LOGO - 0.10, 'wh8', -15, 'end')
    hit(LOGO - 0.16, 'wh11', -15, 'peak')
    hit(LOGO, 'imp1x', -10.5, 'peak', head=0.06)
    hit(LOGO, 'imp3x', -13, 'peak', head=0.06)
    hit(LOGO, 'bighitx', -15)
    hit(LOGO + 0.004, 'smackx', -15)
    hit(LOGO, 'boom2', -17)
    hit(LOGO + 0.55, 'airy', -21, 'peak')              # and the air goes out again
    # great drums on the music's own bar lines
    # lay: 0 a heartbeat, 1 two strokes a bar, 2 with the smaller drums, 3 all of them
    k0 = -int(T2 / BAR)
    for a, b, l0, l1, lay in ((14.5, 32, -29, -26, 0), (45.5, 66, -24, -22.5, 1), (66, 83, -22, -21, 1), (83.4, Q0, -20.5, -20, 2),
                              (127, 143, -29, -27, 0), (143, Q1 - 1, -26, -22, 1), (Q1, 195.5, -20, -20, 2),
                              (T2 + 0.5, AGAIN - 0.1, -19.5, -19, 2), (AGAIN - 0.1, LOGO - 7, -18.5, -18, 3)):
        bar, beat = (BAR, BEAT) if a < T2 else (BAR2, BEAT2)
        bars = [k for k in range(k0, 30) if a <= T2 + k * bar < b]
        for n, k in enumerate(bars):
            t, lv = T2 + k * bar, l0 + (l1 - l0) * n / max(1, len(bars) - 1)
            r = (1.0, 0.97, 1.03, 0.98)[k % 4]
            hit(t, 'taiko', lv, rate=r)
            if lay == 0:
                hit(t + 0.5 * beat, 'taiko', lv - 6, rate=1.05 * r)
                continue
            hit(t + 2 * beat, 'taiko', lv - 4, rate=1.12 * r, pan=-0.15)
            if k % 4 == 0:                             # a phrase begins: the widest drum
                hit(t, 'smack', lv - 2)
            if k % 4 == 3 and n < len(bars) - 1:       # and a small run leads into the next
                for q, d, p in ((2.75, -9, -0.3), (3, -8, 0.3), (3.25, -7, -0.3), (3.5, -5.5, 0.3), (3.75, -4.5, 0)):
                    hit(t + q * beat, 'drum', lv + d, rate=0.84, pan=p, fade=0.4)
                continue
            if lay >= 2:
                for q, d, p in ((1.5, -9, 0.2), (3, -7, -0.2), (3.5, -6, 0.2)):
                    hit(t + q * beat, 'drum', lv + d, rate=0.88, pan=p, fade=0.5)
            if lay >= 3:
                for q, d, p in ((0.5, -10, 0.35), (1, -8, -0.35), (2.5, -9, 0.35), (3.25, -10, -0.35), (3.75, -8, 0.35)):
                    hit(t + q * beat, 'drum', lv + d, rate=0.95, pan=p, fade=0.4)
    # the pictures sliding in: soft air
    for i, s in enumerate(A.B.EDIT['shots']):
        if s['k'] in ('prints', 'archive') or (s.get('tr') == 'flash' and s['a'] > 150):
            hit((s['a'] + (5 if s['k'] != 'img' else 0)) / FPS, ('wh4', 'wh6', 'wh9')[i % 3], -30, 'peak', (1.0, 0.94, 1.08)[i % 3],
                (0.25, -0.25, 0.0)[i % 3])


def hall(x):
    """what a large hall gives back: dense, darker as it fades, 5 s"""
    g = np.random.default_rng(11)
    n = int(3.6 * SR)
    t = np.arange(n) / SR
    ir = sum(filt(g.standard_normal((n, 2)), lo, hi) * np.exp(-6.9 * t / rt)[:, None]
             for lo, hi, rt in ((70, 300, 5.4), (300, 1500, 5.0), (1500, 5000, 3.0)))
    ir *= np.clip((t - 0.018) / 0.05, 0, 1)[:, None]
    ir /= np.sqrt((ir ** 2).sum(0))
    return np.stack([fftconvolve(x[:, c], ir[:, c])[:len(x)] for c in (0, 1)], 1)


def chorus(mus):
    """the choir that follows the music: for every bar the root whose fifth is strongest in it, sung on that fifth"""
    c = load(LIB / 'env' / 'fifth.wav')
    out = np.zeros((N + 4 * SR, 2))
    x = mus.mean(1)
    ref = resample_poly(x, 1, 4)
    for a, b, lv in ((92, Q0 - 1, -33), (Q1, 194, -32), (AGAIN, 244, -32)):
        for k in range(-60, 30):
            t = T2 + k * (BAR if a < T2 else BAR2)
            if not a <= t + 0.1 < b:
                continue
            y = ref[int(t * SR / 4):int((t + BAR) * SR / 4)]
            X, f = np.abs(np.fft.rfft(y * np.hanning(len(y)))), np.fft.rfftfreq(len(y), 4 / SR)
            m = (f > 60) & (f < 1500)
            p = np.zeros(12)
            np.add.at(p, np.round(12 * np.log2(f[m] / 440) + 9).astype(int) % 12, X[m])
            r = int(np.argmax([p[i] + 0.8 * p[(i + 7) % 12] + 0.5 * max(p[(i + 3) % 12], p[(i + 4) % 12]) for i in range(12)]))
            s = r if r <= 6 else r - 12
            q = 2 ** (s / 12) * (1 if a < T2 else FAST)
            n = int((BAR + 0.5) * SR)
            g = c[int(3.2 * SR):int(3.2 * SR) + int(n * q) + 8]
            at = np.arange(n) * q
            g = np.stack([np.interp(at, np.arange(len(g)), g[:, j]) for j in (0, 1)], 1)
            e = np.minimum(1, np.minimum(np.arange(n), np.arange(n)[::-1]) / (0.5 * SR))
            g *= (np.sin(e * np.pi / 2) * amp(lv - 10 * np.log10(np.mean(g ** 2))))[:, None]
            i = int((t - 0.2) * SR)
            out[i:i + n] += g[:len(out) - i]
    return out[:N]


def lay(hits, fx, sing):
    done = {}
    for at, name, lv, align, rate, pan, head, fade in hits:
        if (name, rate) not in done:
            x = take(name)
            if rate != 1.0:
                x = resample_poly(x, 100, int(round(100 * rate)), axis=0)
            v = env100(x)
            done[name, rate] = x, int(v.argmax()), v.max()
        x, pk, top = done[name, rate]
        if align == 'peak':                            # the stroke itself, not the middle of its loudest tenth
            w = np.abs(x).max(1)
            z = max(0, pk - int(.12 * SR))
            pk = z + int(w[z:pk + int(.05 * SR)].argmax()) - int(LEAD.get(name, 0) * SR)
        off = {'onset': 0, 'peak': pk, 'end': len(x)}[align]
        if head and off > head * SR:                   # only the last seconds of what leads up to it
            d = off - int(head * SR)
            x = x[d:].copy()
            off -= d
            q = min(off, int(0.7 * head * SR))
            x[:q] *= (np.linspace(0, 1, q) ** 1.5)[:, None]
        if fade:
            q = int(fade * SR)
            x = x[:q].copy()
            x[-q // 2:] *= np.cos(np.linspace(0, np.pi / 2, len(x[-q // 2:])))[:, None]
        x = x * amp(lv - db(top)) * np.array([np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)]) * np.sqrt(2)
        i = int(round(at * SR)) - off
        a, b = max(0, i), min(N, i + len(x))
        (sing if name == 'choir' else fx)[a:b] += x[a - i:b - i]


def before(fx, sing, t):
    """every sound in its place, and a tenth of a second of nothing before the last blow"""
    lay([h for h in HITS if h[0] < LOGO - 0.005], fx, sing)
    fx *= (1 - 0.97 * np.interp(t, [LOGO - 0.13, LOGO - 0.09, LOGO + 0.3, LOGO + 0.5], [0, 1, 1, 0]))[:, None]
    lay([h for h in HITS if h[0] >= LOGO - 0.005], fx, sing)


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    t = np.arange(N) / SR
    keep = OUT / 'speech.npy'                          # the reading, prepared once
    if not keep.exists() or keep.stat().st_mtime < max(q.stat().st_mtime for q in (Path(A.__file__), ROOT / 'tools' / 'v7_map.json')):
        np.save(keep, A.speech())
    vo = np.load(keep)
    vo = shelf(vo, 5000, 3.0, True)                    # a little more air on the words
    vo *= amp(-16.0 - loudness(vo)[0])
    # where the voice is
    say = db(np.sqrt(uniform_filter1d((vo ** 2).mean(1), size=int(0.08 * SR)) + 1e-12))
    on = maximum_filter1d(np.clip((say[::48] + 42) / 12, 0, 1), size=600)
    on = np.interp(np.arange(N), np.arange(len(on)) * 48, uniform_filter1d(on, size=450))
    mus = music()
    # the shape: a hand on the fader, slow, towards SHAPE; the piece's own near silence stays one
    lev = 10 * np.log10(uniform_filter1d((mus ** 2).mean(1), size=int(7 * SR)) + 1e-9)
    g = np.interp(t, *zip(*SHAPE)) + 5.0 - lev
    g = np.minimum(g, np.interp(t, [0, 190, 196, T2 - .01, T2], [20, 20, np.percentile(g, 50), np.percentile(g, 50), 20]))
    cut = [0, Q0, Q1, T2, N / SR]                      # no gliding across a join where the piece itself changes size
    for a, b in zip(cut, cut[1:]):
        i, j = int(a * SR), int(b * SR)
        g[i:j] = uniform_filter1d(g[i:j], size=int(4 * SR), mode='nearest')
    k = int(0.12 * SR)
    mus *= amp(uniform_filter1d(g, size=k))[:, None]
    cho = chorus(mus)
    # a held breath before the greatest moments
    for at in (said('TODAY', 83.5), said('GOD', 258.2)):
        mus *= (1 - 0.8 * np.interp(t, [at - 0.42, at - 0.3, at - 0.03, at - 0.005], [0, 1, 1, 0]))[:, None]
    mus *= np.clip(t / 0.4, 0, 1)[:, None]
    mus *= amp(np.interp(t, [MAP['end'] - 0.6, MAP['end'] + 0.2, LOGO - 0.4, LOGO - 0.02, LOGO - 0.01], [0, -5, -3.5, -3.5, 0]))[:, None]      # held back, so that the blow is the loudest
    mus *= (1 - 0.97 * np.interp(t, [LOGO - 0.34, LOGO - 0.14, LOGO - 0.03, LOGO - 0.005], [0, 1, 1, 0]))[:, None]
    if END == 'hall':                                  # the chord is struck, held for its beat, and the hall keeps it
        i = int((LOGO - 0.02) * SR)
        x = mus[i:].copy()
        z = np.arange(len(x)) / SR
        x *= (np.clip(z / 0.02, 0, 1) * np.clip((0.02 + BEAT2 - 0.03 - z) / 0.12, 0, 1))[:, None]
        wet = hall(x)
        wet *= amp(-2.0 - 10 * np.log10(np.mean(wet[int(.5 * SR):int(.9 * SR)] ** 2) / np.mean(x[int(.1 * SR):int(.6 * SR)] ** 2)))
        mus[i:] = mus[i:] * np.clip((0.02 + BEAT2 - 0.03 - z) / 0.12, 0, 1)[:, None] + wet
    design()
    fx, amb = np.zeros((N, 2)), np.zeros((N, 2))
    sing = cho
    before(fx, sing, t)
    for d in BEDS:
        a, b = int(d['a'] * SR), min(N, int(d['b'] * SR))
        x = filt(A.B.rec(d['id'])[int(d['s'] * SR):int(d['s'] * SR) + b - a].copy(), d['hp'], d['lp'])
        w = np.ones(len(x))
        fi, fo = int(d['fi'] * SR), int(d['fo'] * SR)
        w[:fi] = np.sin(np.linspace(0, np.pi / 2, fi)) ** 2
        w[-fo:] *= np.cos(np.linspace(0, np.pi / 2, fo)) ** 2
        v = env100(x)
        x *= np.minimum(1, 2.0 * np.median(v) / v)[:, None]
        amb[a:a + len(x)] += x * (w * amp(d['db'] - 10 * np.log10(np.mean(x ** 2) + 1e-14)))[:, None]
    # room for the words, and only where words live: the low end and the air of the music stay
    words = butter(2, (300, 4500), 'band', fs=SR, output='sos')
    np.save(OUT / 'on.npy', on[::48].astype(np.float32))
    room = lambda x, all_, mid: x * amp(-all_ * on)[:, None] - sosfiltfilt(words, x, axis=0) * (amp(-all_ * on) * (1 - amp(-mid * on)))[:, None]
    mus, sing, fx, amb = room(mus, 3.0, 7.5), room(sing, 2.0, 3.0), room(fx, 1.5, 5.0), amb * amp(-4.0 * on)[:, None]
    f = np.cos(np.clip((t - LOGO - 2.3) / (N / SR - LOGO - 2.33), 0, 1) * np.pi / 2)[:, None] ** 1.3      # to silence with the picture
    fx, sing, mus = fx * f, sing * f, mus * f
    mix = vo + mus + sing + fx + amb
    k = amp(TARGET - loudness(mix)[0])
    mix, red = limit(mix * k, CEIL)
    i1, lra, tp = loudness(mix)
    for n, x in (('mix', mix), ('fx', fx * k), ('amb', amb * k), ('music', (mus + sing) * k), ('voice', vo * k), ('choir', sing * k)):
        x.astype(np.float32).tofile(OUT / f'{n}.f32')
    dst = Path(os.environ.get('DST', LIB / 'soundtrack.m4a'))
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', str(OUT / 'mix.f32'),
                    '-c:a', 'aac', '-b:a', '320k', str(dst)], check=True)
    print(f'{len(HITS)} hits, {len(BEDS)} beds; {i1:.1f} LUFS, LRA {lra}, true peak {tp}; limiter at most {red:.1f} dB; {dst}')


if __name__ == '__main__':
    main()
