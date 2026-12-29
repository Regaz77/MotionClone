#!/usr/bin/env python3
"""Cinematic sound design for V5, from real recordings (Freesound, all CC0, no credit owed: tools/sfx_cine_sources.json).

Nothing here is synthesised: recordings are trimmed, placed on the frames of src/v5/edit.json, levelled against the
soundtrack around them, filtered, panned and mixed. The soundtrack (the reading over its music) is never cut,
stretched or ducked; only the finished mix is brought up to web loudness, all of it together.

    CUT=v6 python3 tools/build_sfx_cine.py     # the bold version: public/v6/voiceover_sfx.m4a
    python3 tools/build_sfx_cine.py            # writes public/v5/voiceover_sfx.m4a (and stems in out/sfx_cine/)
    DST=/path/x.m4a python3 tools/build_sfx_cine.py

The recordings live in public/v5/sfx/<id>.ogg (gitignored). Fetch them again from the pages in the sources file.
"""
import json
import os
import re
import subprocess
from pathlib import Path

import numpy as np
from scipy.ndimage import maximum_filter1d, uniform_filter1d
from scipy.signal import butter, resample_poly, sosfiltfilt

ROOT = Path(__file__).resolve().parent.parent
LIB = ROOT / 'public' / 'v5' / 'sfx'
OUT = ROOT / 'out' / ('sfx_cine_v6' if os.environ.get('CUT') == 'v6' else 'sfx_cine')
SR, FPS = 48000, 30000 / 1001
# CUT=v6: the bold version (same reading, same cuts; its own light air on the slides in place of the paper)
BOLD = os.environ.get('CUT') == 'v6'
EDIT = json.loads((ROOT / 'src' / ('v6' if BOLD else 'v5') / 'edit.json').read_text())
TARGET_LUFS, CEIL_DB = -16.0, -1.5
# the client asked for it more subtle: every hit and every bed this much lower than first designed, the deep end more so
HIT_TRIM, BED_TRIM, SUB_TRIM = -6.0, -4.0, -3.0


def load(path):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(path), '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'],
                       capture_output=True, check=True)
    return np.frombuffer(r.stdout, np.float32).reshape(-1, 2).astype(np.float64)


_cache = {}


def rec(i):
    if i not in _cache:
        _cache[i] = load(LIB / f'{i}.ogg')
    return _cache[i]


def filt(x, hp=None, lp=None):
    if hp:
        x = sosfiltfilt(butter(2, hp, 'high', fs=SR, output='sos'), x, axis=0)
    if lp:
        x = sosfiltfilt(butter(2, lp, 'low', fs=SR, output='sos'), x, axis=0)
    return x


def env100(x):
    p = (x ** 2).mean(1)
    return np.sqrt(np.maximum(uniform_filter1d(p, size=int(0.1 * SR)), 1e-14))


db = lambda v: 20 * np.log10(np.maximum(v, 1e-9))
amp = lambda d: 10 ** (d / 20)

# ------------------------------------------------------------------ the recordings, trimmed: (id, start, end, hp, lp)
S = {
    # deep impacts: a sub body with a little top, so they read on a phone as well
    'imp1': ('754420', 0, None, 28, None), 'imp2': ('754421', 0, None, 28, None), 'imp3': ('754422', 0, None, 28, None),
    'imp4': ('754423', 0, None, 28, None), 'imp5': ('754424', 0, None, 28, None),
    'boom': ('255111', 0, None, 28, None),
    # whooshes: air moving, low and soft
    'wh1': ('351256', 0.1, None, 35, None), 'wh2': ('351259', 0.1, None, 35, None), 'wh3': ('558826', 0.1, None, 45, None),
    'wh4': ('648538', 0.6, None, 35, None), 'wh5': ('745443', 0.1, None, 35, None), 'wh6': ('683096', 0, None, 35, None),
    'air': ('516893', 0.1, None, 60, 5200),
    # swells into a hit: mallets on a cymbal
    'cym_big': ('85486', 0.2, 6.0, 120, 9000), 'cym_soft': ('85487', 0.3, 8.0, 120, 8000),
    'cym_soft2': ('85488', 0.2, 8.0, 120, 8000), 'cym_short': ('500852', 0, None, 120, 9000),
    'rise': ('648837', 1.2, None, 35, None),
}
S.update(json.loads((Path(__file__).with_name('sfx_cine_takes.json')).read_text()))


def take(name):
    i, a, b, hp, lp = S[name]
    x = rec(i)[int(a * SR):int(b * SR) if b else None].copy()
    k = min(len(x) // 4, int(0.004 * SR))
    x[:k] *= np.linspace(0, 1, k)[:, None]
    k = min(len(x) // 3, int(0.25 * SR))
    x[-k:] *= (np.cos(np.linspace(0, np.pi / 2, k)) ** 2)[:, None]
    return filt(x, hp, lp)


HITS, BEDS = [], []


def hit(frame, name, level, align='onset', rate=1.0, pan=0.0, fade=None, stem='fx'):
    """level: its loudest 100 ms, in dB against the soundtrack's level around it"""
    HITS.append(dict(f=frame, n=name, db=level, align=align, rate=rate, pan=pan, fade=fade, stem=stem))


def bed(a, b, rid, start, level, hp=None, lp=None, fi=0.8, fo=1.0, duck=5.0):
    """a place, under a stretch of film: level is its average, in dB against the soundtrack; it gives way to the voice"""
    BEDS.append(dict(a=a, b=b, id=rid, s=start, db=level, hp=hp, lp=lp, fi=fi, fo=fo, duck=duck))


def big(frame, swell='cym_big', lv=4.0, body='imp1'):
    """a chapter lands: a mallet swell up to it, then a deep impact with a low boom inside it"""
    if swell:
        hit(frame - 1, swell, -7 if swell == 'cym_big' else -9, 'peak', fade=0.9)
    hit(frame, body, lv)
    hit(frame, 'boom', lv - 6)


def soft(frame, body='imp3', lv=0.0, rate=1.0):
    hit(frame, body, lv, rate=rate)


# ------------------------------------------------------------------ the design
WIND, STREAM, HALL, HUM, CLAP, CROWD = '205109', '446019', '171462', '143225', '528077', '160493'
LIGHTBIRDS = '288899'


def design():
    # the opening: air over the hills before the first word, a swell as the light comes up, Nagaland lands
    bed(0, 162, WIND, 20, -9, hp=90, lp=7000, fi=1.6, fo=0.8, duck=3)
    bed(80, 162, LIGHTBIRDS, 62, -14, hp=1500, fi=0.8, fo=0.8, duck=2)
    hit(36, 'air', -12, 'peak')
    hit(90, 'cym_soft', -14, 'peak', fade=1.0)
    hit(90, 'wh1', -9, 'peak')
    soft(128, 'imp3', -1)          # its rumble runs under CARRYING THE MESSAGE: a little lower (client)
    soft(204, 'imp5', -5)
    # the globe: a slow pass, then 2002, where the story begins
    bed(225, 334, HALL, 30, -13, hp=150, lp=4500)
    hit(334, 'wh3', -3, 'peak')
    hit(344, 'imp4', 0)
    big(420, 'cym_soft', 3.5, 'imp1')
    # Kohima from the air
    hit(618, 'wh4', -5, 'peak', pan=-0.2)
    bed(618, 735, WIND, 48, -13, hp=120, lp=5000)
    bed(735, 923, HALL, 60, -14, hp=150, lp=4000)
    # the pastor's name
    big(995, 'cym_soft2', 2.5, 'imp2')
    hit(1114, 'wh2', -7, 'peak', pan=0.2)
    hit(1151, 'imp5', -8)         # Faith Harvest Church: only a touch (client)
    # opposition, challenges: weather, far away; then the turn
    hit(1206, 'thunder1', 0)
    hit(1258, 'thunder2', -1)
    big(1383, 'cym_big', 4.5, 'imp1')
    hit(1490, 'page1', -10)
    hit(1504, 'imp5', 0)
    hit(1576, 'imp3', -2)
    hit(1716, 'imp4', 1.5)
    bed(1690, 1880, HUM, 88, -12, hp=180, lp=4500)
    hit(1884, 'wh5', -9, 'peak', pan=-0.2)
    # the nations and the harvest
    bed(2257, 2392, HALL, 95, -12, hp=150, lp=4500)
    hit(2369, 'wh1', -8, 'peak', pan=0.2)
    # TODAY
    hit(2392, 'wh4', -4, 'peak')
    big(2394, 'cym_soft', 3, 'imp4')
    # three thousand people
    bed(2472, 2626, CROWD, 24, -13, hp=160, lp=3800, fi=1.6, fo=1.4)
    big(2532, 'cym_big', 4.5, 'imp1')
    hit(2626, 'imp5', 0)
    hit(2769, 'imp4', 1.5)
    # over the towns
    hit(3092, 'wh2', -5, 'peak', pan=-0.2)
    bed(3092, 3200, WIND, 5, -12, hp=100, lp=6000)
    hit(3140, 'imp3', -1)
    # the Bible school
    hit(3341, 'page2', -9)
    hit(3345, 'imp5', -3)
    hit(3480, 'page3', -11)
    hit(3693, 'imp4', 0)
    hit(3888, 'imp2', 0)
    # Pastor Shan
    big(4220, 'cym_soft2', 3.5, 'imp1')
    hit(4286, 'imp3', -1)
    bed(4384, 4470, HUM, 60, -14, hp=180, lp=4500)
    bed(4591, 4847, HUM, 20, -12, hp=180, lp=4500)
    hit(4686, 'imp4', 0)
    hit(4706, 'imp2', 1)
    hit(4875, 'imp3', 0)
    # India, Nepal, Myanmar: one low boom each, a little lower each time
    for f, r in ((4933, 1.06), (4955, 1.0), (4976, 0.94)):
        hit(f, 'boom', -1.5, rate=r, fade=1.1)
    hit(5042, 'imp5', 0)
    # revival, crusades
    big(5193, 'cym_big', 4.5, 'imp1')
    bed(5180, 5310, CROWD, 50, -12, hp=160, lp=3800, fi=1.0, fo=1.4)
    hit(5233, 'imp4', 0)
    # a prophetic word; then TODAY, over the anniversary photographs, and the hall applauds
    hit(5660, 'wh5', -7, 'peak')
    big(5678, 'cym_soft', 2.5, 'imp2')
    bed(5838, 5990, CLAP, 1.0, -17, hp=150, lp=6000, fi=0.8, fo=1.6)
    hit(5955, 'imp3', -1)
    # Kohima, a river of grace, down from the mountains
    hit(6122, 'imp4', 0)
    bed(6170, 6320, STREAM, 30, -12, hp=200, lp=6500, fi=1.4, fo=1.4, duck=3)
    bed(6205, 6310, WIND, 30, -14, hp=100, lp=5000)
    hit(6210, 'wh1', -6, 'peak', pan=-0.2)
    big(6254, None, 1.5, 'imp3')
    # hands laid on many
    bed(6396, 6735, HUM, 100, -12, hp=180, lp=4500, fi=1.5)
    hit(6396, 'imp3', -1)
    big(6720, 'cym_big', 3.5, 'imp4')
    # the mountains again
    hit(6831, 'wh4', -5, 'peak')
    bed(6825, 6905, WIND, 58, -10, hp=90, lp=6000)
    bed(6825, 6905, LIGHTBIRDS, 30, -15, hp=1500)
    hit(6881, 'imp3', 1)
    bed(6943, 7490, HUM, 40, -14, hp=180, lp=4200, fi=2, fo=2)
    hit(7100, 'imp4', 0)
    hit(7208, 'air', -12, 'peak')
    hit(7370, 'imp2', 1.5)
    hit(7466, 'imp5', 1)
    # the promise, and the name
    big(7522, 'cym_big', 4.5, 'imp1')
    bed(7500, 7672, CLAP, 1.0, -12, hp=150, lp=5500, fi=1.2, fo=2.2, duck=2)
    hit(7596, 'wh3', 3, 'peak')
    hit(7600, 'boom', 10)
    hit(7600, 'imp1', 8)
    if BOLD:                                  # V6: pictures slide in and flash instead of being put down as prints
        for i, s in enumerate(EDIT['shots']):
            if s['k'] in ('prints', 'archive'):
                hit(s['a'] + 5, 'air', -13, 'peak', rate=(1.0, 0.94, 1.06)[i % 3], pan=(0.2, -0.2, 0.0)[i % 3])
            elif s.get('tr') == 'flash' and s['a'] > 156:
                hit(s['a'], 'air', -14, 'peak', rate=(1.0, 0.94, 1.06)[i % 3])
        return
    # every set of prints: photographs put down on a table
    n = 0
    for s in EDIT['shots']:
        if s['k'] in ('prints', 'archive'):
            ps = 2 if s['k'] == 'archive' else len(EDIT['prints'][s['set']])
            for j in range(min(ps, 1)):          # one photograph heard for each set
                hit(s['a'] + 3 + 4 * j, PAPER[n % len(PAPER)], -13 - 2 * j, 'peak', rate=(1.0, 0.95, 1.05)[n % 3],
                    pan=(-0.25, 0.25, 0.1)[j % 3])
                hit(s['a'] + 6 + 4 * j, 'drop', -11 - 2 * j, 'peak', rate=(1.0, 0.92, 1.08)[n % 3])
                n += 1


PAPER = [k for k in S if k.startswith('paper')]


# ------------------------------------------------------------------ mix
def loudness(x):
    p = OUT / '_l.f32'
    x.astype(np.float32).tofile(p)
    r = subprocess.run(['ffmpeg', '-hide_banner', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', str(p), '-af', 'ebur128=peak=true',
                        '-f', 'null', '-'], capture_output=True, text=True).stderr.split('Summary:')[-1]
    p.unlink()
    g = lambda k: float(re.search(k + r':\s*(-?[\d.]+)', r)[1])
    return g('I'), g('LRA'), g('Peak')


def under_voice(x, music, margin):
    """the voice comes first: between 250 Hz and 4.5 kHz, where words live, an effect is held `margin` dB from the
    soundtrack while it sounds; its weight below and its air above are left alone"""
    split = lambda y: sosfiltfilt(butter(2, (250, 4500), 'band', fs=SR, output='sos'), y, axis=0)
    mid = split(x)
    e = lambda y, s: np.sqrt(uniform_filter1d((y ** 2).mean(1), size=int(s * SR)) + 1e-14)
    voice = maximum_filter1d(e(split(music), 0.05)[::48], size=350)     # held through the small gaps between words
    room = np.interp(np.arange(len(x)), np.arange(len(voice)) * 48, voice) * amp(margin)
    end = np.arange(len(x)) > 252.6 * SR                                  # after the last word nothing is held back
    g = np.where(end, 1.0, np.minimum(1.0, room / e(mid, 0.03)))
    g = uniform_filter1d(g, size=int(0.03 * SR))
    return x + mid * (g - 1)[:, None]


def limit(x, ceil_db):
    c = amp(ceil_db)
    pk = maximum_filter1d(np.abs(x).max(1), size=2 * int(0.005 * SR) + 1)
    g = uniform_filter1d(np.minimum(1.0, c / np.maximum(pk, 1e-9)), size=int(0.005 * SR))
    # a slow release, worked out a millisecond at a time
    m = SR // 1000
    gm = np.minimum.reduceat(g, np.arange(0, len(g), m))
    rel, out = np.exp(-1 / 120), gm.copy()
    for i in range(1, len(out)):
        out[i] = min(gm[i], out[i - 1] * rel + (1 - rel))
    g = np.minimum(g, np.interp(np.arange(len(g)), np.arange(len(out)) * m + m / 2, out))
    return x * g[:, None], db(g.min())


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    music = load(ROOT / 'public' / 'v5' / 'voiceover.mp3')
    n = len(music)
    e = uniform_filter1d((music ** 2).mean(1), size=int(1.5 * SR))
    floor = -30.0   # past the end of the music, levels are taken against this
    ref = lambda i: max(floor, 10 * np.log10(e[min(max(i, 0), n - 1)] + 1e-12))
    fast = db(np.sqrt(uniform_filter1d((music ** 2).mean(1), size=int(0.25 * SR)) + 1e-12))
    talk = uniform_filter1d(np.clip((fast + 34) / 12, 0, 1), size=int(0.3 * SR))   # 0 in the gaps, 1 under the voice
    fx, amb = np.zeros_like(music), np.zeros_like(music)
    design()
    log = []
    for h in HITS:
        x = take(h['n'])
        if h['rate'] != 1.0:
            x = resample_poly(x, 100, int(round(100 * h['rate'])), axis=0)
        v = env100(x)
        pk = int(v.argmax())
        on = pk if h['align'] == 'peak' else 0
        if h['fade']:
            q = pk + int(0.15 * SR)
            if q < len(x):
                x = x[:q + int(h['fade'] * SR)]
                x[q:] *= (np.cos(np.linspace(0, np.pi / 2, len(x) - q)) ** 2)[:, None]
        at = int(round(h['f'] / FPS * SR))
        g = ref(at) + h['db'] + HIT_TRIM - db(v.max())
        x = x * amp(g) * np.array([np.cos((h['pan'] + 1) * np.pi / 4), np.sin((h['pan'] + 1) * np.pi / 4)]) * np.sqrt(2)
        i0 = at - on
        a, b = max(0, i0), min(n, i0 + len(x))
        fx[a:b] += x[a - i0:b - i0]
        log.append((h['f'], h['n'], round(h['f'] / FPS, 2), h['db']))
    for d in BEDS:
        a, b = int(d['a'] / FPS * SR), min(n, int(d['b'] / FPS * SR))
        x = filt(rec(d['id'])[int(d['s'] * SR):int(d['s'] * SR) + b - a].copy(), d['hp'], d['lp'])
        assert len(x) > 0.9 * (b - a), ('the recording is too short', d)
        b = a + len(x)
        w = np.ones(len(x))
        fi, fo = int(d['fi'] * SR), int(d['fo'] * SR)
        w[:fi] = np.sin(np.linspace(0, np.pi / 2, fi)) ** 2
        w[-fo:] *= np.cos(np.linspace(0, np.pi / 2, fo)) ** 2
        lv = max(floor, 10 * np.log10(np.mean(music[a:b] ** 2) + 1e-12))
        g = lv + d['db'] + BED_TRIM - 10 * np.log10(np.mean(x ** 2) + 1e-14)
        # a passing bump in the field recording is held to the rest of it
        v = env100(x)
        x *= np.minimum(1, 2.0 * np.median(v) / v)[:, None]
        amb[a:b] += x * (w * amp(g - d['duck'] * talk[a:b]))[:, None]
        log.append((d['a'], 'bed ' + d['id'], round(d['a'] / FPS, 2), d['db']))
    fx += sosfiltfilt(butter(2, 90, 'low', fs=SR, output='sos'), fx, axis=0) * (amp(SUB_TRIM) - 1)
    fx, amb = under_voice(fx, music, -9.0), under_voice(amb, music, -13.0)
    mix = music + fx + amb
    i0, _, _ = loudness(mix)
    mix, red = limit(mix * amp(TARGET_LUFS - i0), CEIL_DB)
    k = int(0.8 * SR)                                                     # out to silence with the picture
    mix[-k:] *= (np.cos(np.linspace(0, np.pi / 2, k)) ** 2)[:, None]
    i1, lra, tp = loudness(mix)
    k = amp(TARGET_LUFS - i0)
    for name, x in (('mix', mix), ('fx', fx * k), ('amb', amb * k), ('music', music * k)):
        x.astype(np.float32).tofile(OUT / f'{name}.f32')
    (OUT / 'cues.json').write_text(json.dumps(sorted(log), indent=0))
    dst = Path(os.environ.get('DST', ROOT / 'public' / ('v6' if BOLD else 'v5') / 'voiceover_sfx.m4a'))
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', str(OUT / 'mix.f32'),
                    '-c:a', 'aac', '-b:a', '320k', str(dst)], check=True)
    print(f'{len(HITS)} hits, {len(BEDS)} beds; {i1:.1f} LUFS, LRA {lra}, true peak {tp}; limiter at most {red:.1f} dB; wrote {dst}')


if __name__ == '__main__':
    main()
