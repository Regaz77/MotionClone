#!/usr/bin/env python3
"""The third soundtrack (client, 1 Jan 2027: "Remove audio. Same script, use Indian male cinematic deep voice. And make
sound effects and background music. Cinematic. Powerful"): nothing of the old reading or its music is in it.

  music    "We Will Get It" by Eugenio Mininni (Mixkit Stock Music Free License), cut to the film at bar lines (MUSIC)
  effects  real recordings, all CC0 (tools/sfx_cine_sources.json and tools/sound_v7_sources.json), on the film's frames
  voice    VOICE=/path/reading.wav, already laid out to the film's length; the music and the effects step down under it

    python3 tools/build_sound_v7.py                       # music and effects alone: public/v7/music_sfx.m4a
    VOICE=public/v7/voice.wav python3 tools/build_sound_v7.py     # with the reading: public/v7/soundtrack.m4a
"""
import os
import subprocess
from pathlib import Path

os.environ['CUT'] = 'v6'
import numpy as np
from scipy.ndimage import uniform_filter1d
from scipy.signal import resample_poly

import build_sfx_cine as B
from build_sfx_cine import FPS, ROOT, SR, amp, db, env100, filt, limit, load, loudness, under_voice

LIB7, OUT = ROOT / 'public' / 'v7', ROOT / 'out' / 'sound_v7'
B.OUT = OUT
N = int(round(7708 / FPS * SR))
TARGET, CEIL = -15.0, -1.5

# ------------------------------------------------------------------ the music, cut at bar lines
# 76.98 beats a minute; the piece has two rises with a near silence between them (its 178 to 183.9 s).
# Each join jumps back exactly 32 beats (8 bars) to the same place in the phrase:
#   film   0.0 to 106.4  the quiet opening and the first rise, full by TODAY (79.8)
#   film 106.4 to 195.2  the first rise's last 8 bars again, on to the near silence under "a prophetic word"
#   film 195.2 to 220.1  the second rise comes in on "Today we are witnessing"
#   film 220.1 to the end  the second rise again from its first hit, on to its top, which falls on the church's name
BEAT = 60 / 76.98
JUMP = 32 * BEAT
HIT2 = 183.905                         # the second rise's first hit, in the piece
SHIFT = 5850 / FPS - HIT2              # ... put on the cut to "Today we are witnessing"
MUSIC = [  # (film from, piece from)
    (0.0, JUMP - SHIFT),
    (120.04 + SHIFT - JUMP, 120.04 - JUMP),
    (HIT2 + SHIFT, HIT2),
    (HIT2 + SHIFT + JUMP, HIT2),
]
FADES = [0.0, 0.06, 0.02, 0.02]        # how long each piece takes to come in
RING = [0.06, 0.5, 0.9, 0]             # how long the one before it rings on under it


def music():
    x = load(LIB7 / 'music_we_will_get_it.mp3')
    out = np.zeros((N + SR, 2))
    for i, (t, s) in enumerate(MUSIC):
        end = MUSIC[i + 1][0] + RING[i] if i + 1 < len(MUSIC) else N / SR
        pre = FADES[i] / 2
        a, b = int(round((s - pre) * SR)), int(round((s + end - t) * SR))
        y = x[max(a, 0):b].copy()
        k = max(1, int(FADES[i] * SR))
        y[:k] *= np.sin(np.linspace(0, np.pi / 2, k))[:, None]
        k = int(RING[i] * SR)
        if k:
            y[-k:] *= np.cos(np.linspace(0, np.pi / 2, k))[:, None]
        at = int(round((t - pre) * SR)) if a >= 0 else int(round((t - s) * SR))
        at = max(at, 0)
        out[at:at + len(y)] += y[:len(out) - at]
    out = out[:N]
    t = np.arange(N) / SR
    # the quiet opening is brought forward so that the film starts with weight
    out *= amp(np.interp(t, [0, 12, 32, 46], [7, 5, 2.5, 0]))[:, None]
    # the long middle a little lower, the second rise above it, the last stretch on top
    out *= amp(np.interp(t, [64, 84, 186, 194, 219, 222, 254], [0, -1.5, -1.5, 1, 1, 1.5, 2.5]))[:, None]
    out *= np.clip(t / 0.25, 0, 1)[:, None]
    # after the name has landed, out to silence with the picture
    f = np.clip((t - 254.4) / (N / SR - 254.5), 0, 1)
    return out * (np.cos(f * np.pi / 2) ** 2)[:, None]


# ------------------------------------------------------------------ the effects
NEW = {
    'big': ('189779', 0, None, 26, None), 'bass': ('268084', 0.25, None, 26, None), 'drop': ('428073', 0.25, 3.4, 26, None),
    'down': ('535554', 0, None, 28, None), 'reveal': ('879273', 0, None, 28, None), 'taiko': ('347126', 0, 1.6, 35, None),
    'drum': ('577408', 0, None, 45, None), 'rise3': ('859482', 0, 2.45, 40, None), 'rise10': ('647535', 1.5, 4.6, 60, 9000),
    'swell': ('877966', 0, 2.3, 400, 9000), 'timp': ('578574', 0, 2.9, 50, None),
}
TAKES = {**B.S, **NEW}


def take(name):
    i, a, b, hp, lp = TAKES[name]
    if i not in B._cache:
        B._cache[i] = load((LIB7 / 'sfx' if name in NEW else B.LIB) / f'{i}.ogg')
    x = B._cache[i][int(a * SR):int(b * SR) if b else None].copy()
    k = min(len(x) // 4, int(0.003 * SR))
    x[:k] *= np.linspace(0, 1, k)[:, None]
    k = min(len(x) // 3, int((0.03 if name in ('rise3', 'swell') else 0.25) * SR))
    x[-k:] *= (np.cos(np.linspace(0, np.pi / 2, k)) ** 2)[:, None]
    return filt(x, hp, lp)


HITS, BEDS = [], []


def hit(f, name, level, align='onset', rate=1.0, pan=0.0, fade=None):
    HITS.append((f, name, level, align, rate, pan, fade))


def into(f, name, level, fade=0.15):
    """something that grows and stops on the frame"""
    hit(f, name, level, 'end')


def bed(a, b, rid, start, level, **k):
    BEDS.append(dict(a=a, b=b, id=rid, s=start, db=level, **{**dict(hp=None, lp=None, fi=0.8, fo=1.0), **k}))


def chapter(f, lv=0.0, body='imp1', rise='rise3', drop=True):
    """a chapter lands: a rise that stops on it, a deep impact with a boom inside it, the floor falling away after"""
    if rise:
        into(f - 1, rise, lv - 10)
        into(f - 1, 'swell', lv - 17)
    hit(f, body, lv)
    hit(f, 'big', lv - 3)
    if drop:
        hit(f + 2, 'drop', lv - 8)


def strong(f, body='imp4', lv=-3.0):
    hit(f, body, lv)
    hit(f, 'bass', lv - 5)


def soft(f, body='imp3', lv=-7.0):
    hit(f, body, lv)


def move(f, name='wh2', lv=-8.0, pan=0.0, rate=1.0):
    hit(f, name, lv, 'peak', pan=pan, rate=rate)


WIND, STREAM, HALL, HUM, CLAP, CROWD, BIRDS = B.WIND, B.STREAM, B.HALL, B.HUM, B.CLAP, B.CROWD, B.LIGHTBIRDS


def design():
    # the opening: the hills in the wind, a low call, NAGALAND lands
    bed(0, 162, WIND, 20, -10, hp=90, lp=7000, fi=1.0, fo=0.8)
    bed(60, 162, BIRDS, 62, -16, hp=1500)
    hit(0, 'bass', -4)
    move(90, 'wh1', -6)
    chapter(128, -1, 'imp1')
    soft(204, 'imp5', -7)
    strong(275, 'imp3', -5)                       # THE HOLY SPIRIT
    move(334, 'wh3', -4)                          # the globe
    strong(344, 'imp4', -4)
    chapter(420, 0, 'imp2')                       # 2002
    move(618, 'wh4', -6, -0.2)
    bed(618, 735, WIND, 48, -15, hp=120, lp=5000)
    # the pastor's name
    chapter(995, -1, 'imp2', 'timp')
    move(1114, 'wh2', -8, 0.2)
    soft(1151, 'imp5', -9)                        # Faith Harvest Church: only a touch (client)
    # opposition, challenges: weather; then the turn
    hit(1206, 'thunder1', -2)
    hit(1258, 'thunder2', -2)
    chapter(1383, 1, 'imp1', 'rise10')
    strong(1504, 'imp5', -4)
    soft(1576, 'imp3')
    strong(1716, 'imp4', -3)
    soft(1795, 'imp5')
    move(1884, 'wh5', -9, -0.2)
    soft(2040, 'imp3', -6)
    move(2369, 'wh1', -8, 0.2)
    # TODAY; three thousand people
    chapter(2394, 0.5, 'imp4', 'rise3')
    bed(2472, 2626, CROWD, 24, -17, hp=160, lp=3800, fi=1.6, fo=1.4)
    chapter(2532, 0, 'imp1', 'timp')
    strong(2626, 'imp5', -4)
    strong(2769, 'imp4', -3)
    move(3092, 'wh2', -6, -0.2)
    soft(3140, 'imp3')
    strong(3240, 'imp2', -3)                      # THE NATIONS
    soft(3345, 'imp5', -5)
    move(3541, 'wh6', -10)
    strong(3693, 'imp4', -3)
    strong(3888, 'imp2', -4)
    # Pastor Shan
    chapter(4220, 0, 'imp1', 'rise3')
    soft(4286, 'imp3', -5)
    strong(4686, 'imp4', -4)
    soft(4706, 'imp2', -6)
    soft(4875, 'imp3', -5)
    for f, r in ((4933, 1.06), (4955, 1.0), (4976, 0.94)):     # India, Nepal, Myanmar
        hit(f, 'boom', -4, rate=r, fade=1.1)
    soft(5042, 'imp5')
    chapter(5193, 0, 'imp1', 'timp')              # revival, crusades
    bed(5180, 5310, CROWD, 50, -16, hp=160, lp=3800, fi=1.0, fo=1.4)
    strong(5233, 'imp4', -4)
    # the music goes down to almost nothing; the prophetic word is left alone; then TODAY
    move(5660, 'wh5', -9)
    into(5849, 'rise10', -5)
    into(5849, 'swell', -14)
    hit(5850, 'down', -1)
    hit(5850, 'imp1', 0)
    hit(5852, 'drop', -7)
    bed(5838, 5990, CLAP, 1.0, -22, hp=150, lp=6000, fo=1.6)   # the applause stays low (client)
    strong(6122, 'imp4', -4)
    bed(6170, 6320, STREAM, 30, -15, hp=200, lp=6500, fi=1.4, fo=1.4)
    move(6210, 'wh1', -7, -0.2)
    chapter(6254, -1, 'imp3', 'rise3')            # a river of grace, down from the mountains
    hit(6598, 'boom', -4)
    chapter(6720, 0.5, 'imp4', 'timp')            # THOUSANDS
    move(6831, 'wh4', -6)
    strong(6881, 'imp3', -3)
    strong(7100, 'imp4', -4)
    chapter(7370, 0, 'imp2', 'rise3')             # GOD IS GOOD
    soft(7466, 'imp5', -4)
    # the promise, and the name
    into(7599, 'rise3', -7)
    move(7596, 'wh3', -4)
    hit(7600, 'imp1', 0)
    hit(7600, 'reveal', -2)
    hit(7600, 'big', -4)
    hit(7602, 'drop', -9)
    # big drums on the music's own bar lines, once it is in full voice
    bar = 4 * BEAT
    for a, b, lv in ((2394 / FPS, 104, -11), (5193 / FPS, 187, -10), (5850 / FPS, 219, -9), (221, 252, -8)):
        k = int(np.ceil((a - 5850 / FPS) / bar - 1e-6))
        while 5850 / FPS + k * bar < b:
            t = 5850 / FPS + k * bar
            hit(t * FPS, 'taiko', lv)
            hit((t + 2 * BEAT) * FPS, 'drum', lv - 4, rate=0.84)
            hit((t + 3.5 * BEAT) * FPS, 'drum', lv - 9, rate=0.9, pan=0.15)
            k += 1
    # the pictures sliding in: light air, every other time lower
    for i, s in enumerate(B.EDIT['shots']):
        if s['k'] in ('prints', 'archive') or (s.get('tr') == 'flash' and s['a'] > 156):
            hit(s['a'] + (5 if s['k'] != 'img' else 0), 'air', -15, 'peak', (1.0, 0.94, 1.06)[i % 3], (0.2, -0.2, 0.0)[i % 3])


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    voice = os.environ.get('VOICE')
    mus = music()
    i0, _, _ = loudness(mus)
    mus *= amp(TARGET - i0)
    e = uniform_filter1d((mus ** 2).mean(1), size=int(2.0 * SR))
    ref = lambda i: float(np.clip(10 * np.log10(e[min(max(i, 0), N - 1)] + 1e-12), -23, -15))
    design()
    fx, amb = np.zeros((N, 2)), np.zeros((N, 2))
    for f, name, lv, align, rate, pan, fade in HITS:
        x = take(name)
        if rate != 1.0:
            x = resample_poly(x, 100, int(round(100 * rate)), axis=0)
        v = env100(x)
        pk = int(v.argmax())
        if fade and pk + int(0.15 * SR) < len(x):
            q = pk + int(0.15 * SR)
            x = x[:q + int(fade * SR)]
            x[q:] *= (np.cos(np.linspace(0, np.pi / 2, len(x) - q)) ** 2)[:, None]
        at = int(round(f / FPS * SR))
        x = x * amp(ref(at) + lv + 4 - db(v.max())) * np.array([np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)]) * np.sqrt(2)
        i = at - {'onset': 0, 'peak': pk, 'end': len(x)}[align]
        a, b = max(0, i), min(N, i + len(x))
        fx[a:b] += x[a - i:b - i]
    for d in BEDS:
        a, b = int(d['a'] / FPS * SR), min(N, int(d['b'] / FPS * SR))
        x = filt(B.rec(d['id'])[int(d['s'] * SR):int(d['s'] * SR) + b - a].copy(), d['hp'], d['lp'])
        w = np.ones(len(x))
        fi, fo = int(d['fi'] * SR), int(d['fo'] * SR)
        w[:fi] = np.sin(np.linspace(0, np.pi / 2, fi)) ** 2
        w[-fo:] *= np.cos(np.linspace(0, np.pi / 2, fo)) ** 2
        v = env100(x)
        x *= np.minimum(1, 2.0 * np.median(v) / v)[:, None]
        amb[a:a + len(x)] += x * (w * amp(ref((a + b) // 2) + d['db'] - 10 * np.log10(np.mean(x ** 2) + 1e-14)))[:, None]
    mix = mus + fx + amb
    if voice:
        raise SystemExit('the reading is not made yet: lay it under here, with the music about 10 dB down while it speaks')
    k = amp(TARGET - loudness(mix)[0])
    mix, red = limit(mix * k, CEIL)
    i1, lra, tp = loudness(mix)
    for n, x in (('mix', mix), ('fx', fx * k), ('amb', amb * k), ('music', mus * k)):
        x.astype(np.float32).tofile(OUT / f'{n}.f32')
    dst = Path(os.environ.get('DST', LIB7 / 'music_sfx.m4a'))
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', str(OUT / 'mix.f32'),
                    '-c:a', 'aac', '-b:a', '320k', str(dst)], check=True)
    print(f'{len(HITS)} hits, {len(BEDS)} beds; {i1:.1f} LUFS, LRA {lra}, true peak {tp}; limiter at most {red:.1f} dB; {dst}')


if __name__ == '__main__':
    main()
