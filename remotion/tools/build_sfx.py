#!/usr/bin/env python3
"""Sound design for look B ("Editorial Bold"), mixed under the music.

The effects are the supplied sounds, cut into single sounds by
tools/slice_user_sfx.py (into sfx_user/). Cues named without "user:" are still
rendered by earshot (https://github.com/Leonxlnx/earshot) from its film sound
bank, as a fresh take with a fixed seed, so a run is repeatable.
Each cue is placed by the frame of the picture it belongs to: slow whooshes peak
on the middle of a wipe and pan with it left to right; the swell's hit lands
on the frame a big title does, and single hits mark the smaller ones. Its level is set against the music playing at that moment,
every effect is faded at both ends, low-passed and sent to one shared room, and
the music eases down a dB or so under the few big moments.

    python3 tools/build_sfx.py                      # writes public/audio_ext_sfx_b.m4a
    EARSHOT=/path/to/earshot python3 tools/build_sfx.py

Needs: earshot (pip install "earshot @ git+https://github.com/Leonxlnx/earshot"),
numpy, soundfile and ffmpeg; public/audio_ext.m4a (tools/build_finale.sh).
"""
import json
import os
import subprocess
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.ndimage import maximum_filter1d, uniform_filter1d
from scipy.signal import butter, fftconvolve, resample, sosfilt

ROOT = Path(__file__).resolve().parent.parent
EARSHOT = os.environ.get('EARSHOT', 'earshot')
CACHE = Path(os.environ.get('SFX_CACHE', ROOT / 'out' / 'sfx_takes'))
SR = 48000
FPS = 30000 / 1001
t = lambda f: f / FPS

# ------------------------------------------------------------------ cues
# (frame, sound, align, offset dB vs the music, options)
#   align 'peak' : the sound's loudest moment lands on the frame
#   align 'onset': the sound starts on the frame
#   offset       : loudest 100 ms of the effect vs the music's level around it
#   opts         : dur / apex / pitch for earshot; pan 'lr' sweeps left to right;
#                  duck = dB the music dips under it
CUES = []
def cue(frame, sound, align='onset', db=0.0, **opts):
    CUES.append(dict(frame=frame, sound=sound, align=align, db=db, **opts))

# Version 3: the supplied sounds (tools/slice_user_sfx.py cuts them into
# sfx_user/): a double whoosh, a swell into a hit, a rising low boom and
# single hits. Placed as version 2 was, and processed the same way: faded,
# low-passed, one shared room, gentle ducking. Repeats of one whoosh are
# played a little faster or slower (rate) so no two wipes sound the same.
U = lambda name: 'user:' + name

# 01 · the opening title: the hit of the swell, landing as the letters rise
cue(12, U('swell_hit'), 'peak', db=-8, trim=1.0, duck=1)

# the wipes: a whoosh each, peaking as the red edge crosses the middle, panned with it
WIPE_IN = [63, 171, 441, 555, 634, 993, 1155, 1631, 2452]   # pages arriving
WIPE_OUT = [594, 753, 1320, 1747, 2550]                      # pages leaving for footage
RATES = (1.0, 0.93, 1.07)
for i, f in enumerate(WIPE_IN):
    cue(f, U('woosh_a' if i % 2 == 0 else 'woosh_b'), 'peak', db=-9, pan='lr', rate=RATES[i % 3])
for i, f in enumerate(WIPE_OUT):
    cue(f, U('woosh_a'), 'peak', db=-11, pan='lr', rate=RATES[(i + 1) % 3])

# pages: the key words land
cue(95, U('hit_2'), db=-14)                                  # in 2002
cue(458, U('hit_3'), db=-14)                                 # GRACE · FAITH

# 04-05 · the original pastor scene's own glitch wipe; the finished church from the air
cue(256, U('woosh_a'), 'peak', db=-13, rate=1.07)
cue(330, U('woosh_b'), 'peak', db=-13)
cue(379, U('swell_hit'), 'peak', db=-10, duck=1)

# 09 · 3000+ : the number rises on a whoosh, the plus lands on the swell's hit
cue(794, U('woosh_a'), 'peak', db=-12, rate=1.07)
cue(831, U('swell_hit'), 'peak', db=-8, duck=1.5)

# captions over footage: names and the litany of the ministry
cue(1683, U('woosh_b'), 'peak', db=-13, pan='lr')             # SCHOOL OF THE SUPERNATURAL
cue(1941, U('swell_hit'), 'peak', db=-9, duck=1)              # PASTOR SHAN KIKON
cue(2088, U('hit_2'), db=-14)                                 # HEALINGS
cue(2139, U('hit_3'), db=-14)                                 # DELIVERANCES
cue(2175, U('hit_4'), db=-13)                                 # GIFTS OF THE SPIRIT
cue(2253, U('woosh_b'), 'peak', db=-12)                       # TO MINISTER TO THE NATIONS
cue(2370, U('hit_3'), db=-15)                                 # CONFERENCES
cue(2401, U('hit_4'), db=-15)                                 # REVIVAL MEETINGS
cue(2427, U('hit_2'), db=-13)                                 # CRUSADES
cue(2650, U('woosh_a'), 'peak', db=-13, pan='lr', rate=0.93)  # HUNDREDS OF PASTORS
cue(3016, U('woosh_b'), 'peak', db=-13, rate=0.93)            # IN A SMALL ROOM
cue(3185, U('woosh_a'), 'peak', db=-13, pan='lr')             # 20 YEARS BACK
cue(3277, U('swell_hit'), 'peak', db=-10)                     # A RIVER OF GRACE
cue(3353, U('hit_3'), db=-15)                                 # THOUSANDS OF PEOPLE
cue(3418, U('hit_4'), db=-15)                                 # HUNDREDS OF CHURCHES
cue(3460, U('swell_hit'), 'peak', db=-9, duck=1)              # IN SEVERAL NATIONS

# 20 · finale: the low boom rises into the first drone shot, whooshes on the cuts
cue(4195, U('rise_boom'), 'peak', db=-7, duck=1.5)
cue(4255, U('woosh_b'), 'peak', db=-10, pan='lr')
cue(4435, U('woosh_a'), 'peak', db=-10, pan='lr', rate=0.93)

# end mark: the swell into the name
cue(4563, U('swell_hit'), 'peak', db=-9, duck=1.5)


# ------------------------------------------------------------------ render
USER = ROOT / 'sfx_user'


def render(c):
    if c['sound'].startswith('user:'):
        f = USER / (c['sound'][5:] + '.wav')
        if not f.exists():
            sys.exit(f'{f} is missing: run tools/slice_user_sfx.py first')
        x, sr = sf.read(f, always_2d=True)
        assert sr == SR
        if c.get('trim'):
            x = x[int(c['trim'] * SR):]
        if c.get('rate', 1.0) != 1.0:
            # faster is higher and shorter, as a tape would play it
            x = resample(x, int(round(len(x) / c['rate'])), axis=0)
        return x, {}
    CACHE.mkdir(parents=True, exist_ok=True)
    key = '_'.join(str(c.get(k, '')) for k in ('sound', 'dur', 'apex', 'pitch', 'seed')).replace('/', '-')
    out = CACHE / f'{key}.wav'
    meta = CACHE / f'{key}.json'
    if not out.exists():
        cmd = [EARSHOT, 'sfx', 'render', c['sound'], '-o', str(out), '--json']
        for k in ('dur', 'apex', 'pitch', 'seed'):
            if k in c:
                cmd += [f'--{k}', str(c[k])]
        r = subprocess.run(cmd, capture_output=True, text=True)
        if r.returncode:
            sys.exit(f'earshot failed on {c["sound"]}: {r.stderr or r.stdout}')
        meta.write_text(r.stdout)
    x, sr = sf.read(out, always_2d=True)
    assert sr == SR
    info = json.loads(meta.read_text())
    return x, info


def peak_time(x):
    env = np.abs(x).max(1)
    return int(np.argmax(env))


def loudest_100ms_db(x):
    m = (x ** 2).mean(1)
    w = int(0.1 * SR)
    if len(m) < w:
        return 10 * np.log10(m.mean() + 1e-12)
    c = np.convolve(m, np.ones(w) / w, mode='valid')
    return 10 * np.log10(c.max() + 1e-12)


LOWPASS = butter(2, 9000, 'low', fs=SR, output='sos')


def soften(x, align, peak):
    """No edges: a fade in (longer for sounds that start on the frame), a fade
    out over the tail, and the top octave rolled off."""
    n = len(x)
    a = min(n // 4, int((0.035 if align == 'onset' else 0.012) * SR))
    r = max(0, min(n // 3, int(0.25 * SR), n - peak - int(0.03 * SR)))
    env = np.ones(n)
    if a:
        env[:a] = np.sin(np.linspace(0, np.pi / 2, a)) ** 2
    if r:
        env[n - r:] *= np.cos(np.linspace(0, np.pi / 2, r)) ** 2
    return sosfilt(LOWPASS, x * env[:, None], axis=0)


def room(seconds=1.8, seed=7):
    """A small, dark synthetic room: decorrelated noise with an exponential
    decay, low-passed. One send for every effect, so they share a space."""
    rng = np.random.default_rng(seed)
    n = int(seconds * SR)
    k = np.arange(n) / SR
    decay = np.exp(-k * 6.9 / seconds)[:, None]
    ir = rng.standard_normal((n, 2)) * decay
    ir[: int(0.012 * SR)] = 0                     # 12 ms pre-delay
    ir = sosfilt(butter(2, 4500, 'low', fs=SR, output='sos'), ir, axis=0)
    return ir / np.sqrt((ir ** 2).sum(0, keepdims=True))


def music_db(music, at):
    a = max(0, int((at - 0.25) * SR))
    b = int((at + 0.25) * SR)
    m = (music[a:b] ** 2).mean()
    return float(np.clip(10 * np.log10(m + 1e-12), -30, -14))


def main():
    src = ROOT / 'public' / 'audio_ext.m4a'
    wav = CACHE / 'music.wav'
    CACHE.mkdir(parents=True, exist_ok=True)
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', str(src), '-ar', str(SR), '-ac', '2', '-c:a', 'pcm_f32le', str(wav)], check=True)
    music, _ = sf.read(wav, always_2d=True)
    n = len(music)
    fx = np.zeros_like(music)
    duck = np.zeros(n)

    for c in CUES:
        x, info = render(c)
        at = t(c['frame'])
        start = at - (peak_time(x) / SR if c['align'] == 'peak' else 0.0)
        i0 = int(round(start * SR))
        gain_db = music_db(music, at) + c['db'] - loudest_100ms_db(x)
        x = soften(x, c['align'], peak_time(x)) * 10 ** (gain_db / 20)
        if c.get('pan') == 'lr':
            p = np.linspace(-0.5, 0.5, len(x))
            th = (p + 1) * np.pi / 4
            x = x.mean(1, keepdims=True) * np.stack([np.cos(th), np.sin(th)], 1) * np.sqrt(2)
        a, b = max(0, i0), min(n, i0 + len(x))
        if b > a:
            fx[a:b] += x[a - i0:b - i0]
        if c.get('duck'):
            d = c['duck']
            k = np.arange(n) / SR - at
            # gentle: eases down over ~150 ms, comes back over ~0.9 s
            shape = np.where(k < 0, np.exp(-((k / 0.15) ** 2)), np.exp(-k / 0.9))
            duck = np.maximum(duck, d * shape * (k > -0.5))
        print(f"{c['frame']:5d}  {c['sound']:24s} {gain_db:+6.1f} dB  at {start:7.3f}s")

    # the shared room: about a quarter of each effect's energy comes back as reverb
    ir = room()
    wet = np.stack([fftconvolve(fx[:, ch], ir[:, ch])[:n] for ch in range(2)], 1)
    fx = fx + wet * 10 ** (-9 / 20)

    # the picture fades to black over its last 16 frames: so does the sound
    fade_a = int(t(4642) * SR)
    fade = np.ones(n)
    fade[fade_a:] = np.linspace(1, 0, n - fade_a) ** 1.5

    mix = (music * 10 ** (-duck / 20)[:, None] + fx) * fade[:, None]

    # a gentle look-ahead limiter: ceiling -1.5 dBFS
    ceil = 10 ** (-1.5 / 20)
    env = np.abs(mix).max(1)
    la = int(0.005 * SR)
    pk = maximum_filter1d(env, size=2 * la + 1)
    g = np.minimum(1.0, ceil / np.maximum(pk, 1e-9))
    g = uniform_filter1d(g, size=la)
    # release: gain may only recover slowly
    rel = np.exp(-1 / (0.08 * SR))
    out_g = g.copy()
    for i in range(1, n):
        out_g[i] = min(g[i], out_g[i - 1] * rel + (1 - rel))
    mix = mix * out_g[:, None]
    print(f'limiter: max reduction {20 * np.log10(out_g.min()):.1f} dB')

    out_wav = CACHE / 'audio_ext_sfx_b.wav'
    sf.write(out_wav, mix, SR, subtype='PCM_24')
    sf.write(CACHE / 'sfx_only_b.wav', fx, SR, subtype='PCM_24')
    dst = ROOT / 'public' / 'audio_ext_sfx_b.m4a'
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', str(out_wav), '-c:a', 'aac', '-b:a', '256k', str(dst)], check=True)
    print('wrote', dst)


if __name__ == '__main__':
    main()
