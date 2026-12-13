#!/usr/bin/env python3
"""Sound effects for the style 7 ("History Timeline") cuts, laid over their soundtrack.

Every effect is rendered by earshot (https://github.com/Leonxlnx/earshot), from its
catalogue, its film sound bank or a recipe, with fixed seeds, so a run is repeatable.
The soundtrack itself is not changed: no ducking, no edit; the effects are added on top,
faded at both ends, low-passed and sent to one shared room (tools/build_sfx.py's chain),
and the sum runs through a gentle limiter.

The palette is old film:
  - a film projector running (earshot's film_projector recipe, made longer) under the
    photograph scenes and the opening reel, and running down to a stop at the end;
  - a sheet of paper sliding as the prints arrive;
  - a soft reversed swell opening into each big figure, as it opens out of the blur;
  - a low airy hit under the few big figures.

    python3 tools/build_sfx_t7.py               # the 2026 cut: public/audio26_sfx_t7.m4a
    CUT=rewind python3 tools/build_sfx_t7.py    # Rewind: public/rewind_mix_t7.m4a

Needs: earshot (pip install "earshot @ git+https://github.com/Leonxlnx/earshot"), numpy,
scipy, soundfile and ffmpeg; public/audio26.m4a, or public/rewind_mix.m4a
(tools/build_rewind_audio.py).
"""
import json
import os
import subprocess
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.ndimage import maximum_filter1d, uniform_filter1d
from scipy.signal import fftconvolve, resample

sys.path.insert(0, str(Path(__file__).resolve().parent))
from build_sfx import loudest_100ms_db, music_db, peak_time, room, soften  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
EARSHOT = os.environ.get('EARSHOT', 'earshot')
RECIPES = Path(__file__).resolve().parent / 'earshot'
CACHE = Path(os.environ.get('SFX_CACHE', ROOT / 'out' / 'sfx_takes_t7'))
SR = 48000
FPS = 30000 / 1001
CUT = os.environ.get('CUT', '2026')
assert CUT in ('2026', 'rewind'), CUT
t = lambda f: f / FPS

# ------------------------------------------------------------------ the sounds
# name -> how earshot makes it: (kind, what, extra args)
SOUNDS = {
    'slide': ('make', 'slide/paper', []),            # a sheet of paper sliding across a desk
    'swell_long': ('sfx', 'reverse_swell/breath', []),
    'swell_short': ('sfx', 'reverse_swell/short', []),
    'hit': ('sfx', 'cut_hit/air', []),               # a low airy hit
    'projector': ('recipe', 'film_projector_long.json', []),
    'rundown': ('recipe', 'film_projector_rundown.json', []),
}
# earshot's audit hears a metallic comb ring in the tail of most projector takes; these seeds are clean
PROJECTOR_SEEDS = (1, 3, 7, 10)


def take(name, seed=1):
    kind, what, extra = SOUNDS[name]
    CACHE.mkdir(parents=True, exist_ok=True)
    out = CACHE / f'{name}_{seed}.wav'
    if not out.exists():
        if kind == 'sfx':
            cmd = [EARSHOT, 'sfx', 'render', what, '-o', str(out), '--seed', str(seed)]
        elif kind == 'make':
            cmd = [EARSHOT, 'make', what, '--sound', what, '-o', str(out), '--seed', str(seed)]
        else:
            cmd = [EARSHOT, 'make', '--recipe', str(RECIPES / what), '-o', str(out), '--seed', str(seed)]
        r = subprocess.run(cmd + extra, capture_output=True, text=True)
        if r.returncode or not out.exists():
            sys.exit(f'earshot failed on {name}: {r.stderr or r.stdout}')
        first = (r.stdout.strip().splitlines() or [''])[0]
        if 'clean' not in first:
            print(f'  note: {name} seed {seed}: {first}')
    x, sr = sf.read(out, always_2d=True)
    if sr != SR:
        x = resample(x, int(round(len(x) * SR / sr)), axis=0)
    if x.shape[1] == 1:
        x = np.repeat(x, 2, 1)
    return x


def projector_bed(seconds, rate=1.0):
    """takes of the projector end to end, crossfaded, long enough for `seconds`"""
    xf = int(0.35 * SR)
    need = int(seconds * SR * rate) + xf
    bed = np.zeros((0, 2))
    i = 0
    while len(bed) < need:
        x = take('projector', PROJECTOR_SEEDS[i % len(PROJECTOR_SEEDS)])
        x = x[int(0.15 * SR): len(x) - int(0.25 * SR)]      # past its fade in, before its fade out
        if not len(bed):
            bed = x
        else:
            k = np.linspace(0, np.pi / 2, xf)[:, None]
            bed = np.concatenate([bed[:-xf], bed[-xf:] * np.cos(k) + x[:xf] * np.sin(k), x[xf:]])
        i += 1
    if rate != 1.0:
        bed = resample(bed, int(round(len(bed) / rate)), axis=0)
    return bed[: int(seconds * SR)]


# ------------------------------------------------------------------ the cues
# hits:  (frame, sound, align, dB vs the soundtrack around it, opts)
# beds:  (from frame, to frame, dB vs the soundtrack over that stretch, rate)
HITS, BEDS = [], []
_n = {}


def cue(frame, sound, align='peak', db=0.0, **opts):
    seed = opts.pop('seed', None)
    if seed is None:                     # a new take each time a sound comes back
        _n[sound] = _n.get(sound, 0) + 1
        seed = _n[sound]
    HITS.append(dict(frame=frame, sound=sound, align=align, db=db, seed=seed, **opts))


def k_in(dur):
    """the frame (from the card's start) on which its figure has opened: Card in src/rewind/Timeline.tsx"""
    return max(6, min(16, dur * 0.3))


RATES = (1.0, 0.94, 1.06, 0.97, 1.03)


def card(a, b, big=False):
    """the figure opens out of the blur: a reversed swell peaks as it does; a big one lands on a low hit"""
    ki = k_in(b - a)
    i = len([h for h in HITS if h['sound'].startswith('swell')])
    long_card = (b - a) > 60 and a > 30
    cue(a + ki * 0.75, 'swell_long' if long_card else 'swell_short', db=-13 if long_card else -12,
        rate=RATES[i % len(RATES)])
    if big:
        cue(a + ki * 0.75, 'hit', db=-9)


def prints(a, n):
    """the prints arrive two frames apart (Prints in src/rewind/Timeline.tsx): a paper slide for the first
    and, when there are three or more, one more a few frames on"""
    cue(a + 3, 'slide', db=-13, rate=RATES[len(HITS) % len(RATES)])
    if n >= 3:
        cue(a + 8, 'slide', db=-16, rate=RATES[(len(HITS) + 2) % len(RATES)])


if CUT == '2026':
    SRC = ROOT / 'public' / 'audio26.m4a'
    DST = ROOT / 'public' / 'audio26_sfx_t7.m4a'
    END = 4327
    # the cards, as in src/t7/FilmT7.tsx (start, end); the big ones get the hit
    CARDS = [(4, 70), (72, 118), (118, 165), (167, 256), (258, 330), (332, 390), (450, 549), (550, 587),
             (643, 746), (800, 1000), (1002, 1149), (1151, 1313), (1315, 1630), (1640, 1908), (1931, 2044),
             (2078, 2132), (2134, 2162), (2164, 2223), (2242, 2362), (2365, 2395), (2397, 2419), (2421, 2456),
             (2461, 2543), (2546, 2630), (2639, 2839), (3005, 3164), (3174, 3263), (3266, 3332), (3342, 3404),
             (3410, 3443), (3449, 3558)]
    BIG = {4, 800, 1002, 1151, 1931, 3266, 3449}
    for a, b in CARDS:
        card(a, b, a in BIG)
    # the photograph scenes (start, prints): ORIGINS, CITY, BUILD, GRACE, POWER, EVANG, CAMPUS, BRANCH, SUPER, LEADER
    for a, n in [(70, 3), (165, 3), (330, 5), (448, 3), (549, 2), (641, 5), (1000, 5), (1149, 3), (1638, 2), (2459, 4)]:
        prints(a, n)
    # the projector: the opening reel (the aerial and the first two photograph scenes), then each photograph scene
    for a, b in [(0, 256), (330, 390), (448, 587), (641, 746), (1000, 1313), (1638, 1740), (2459, 2543)]:
        BEDS.append((a, b, -17, 1.0))
    # it runs down to a stop as the film fades out
    RUNDOWN = (END - 4.2 * FPS, -15)
else:
    SRC = ROOT / 'public' / 'rewind_mix.m4a'
    DST = ROOT / 'public' / 'rewind_mix_t7.m4a'
    edit = json.loads((ROOT / 'src' / 'rewind' / 'edit.json').read_text())
    END = round(edit['length'] * FPS)
    BIG = {'3000+', '2026', '5 CAMPUSES', '40 BRANCH CHURCHES', 'A RIVER OF GRACE'}
    for c in edit['t7']['cards']:
        card(c['at'] * FPS, c['to'] * FPS, c['fig'] in BIG)
    N = {'build': 5, 'campus': 5, 'branch': 3}
    for p in edit['t7']['prints']:
        prints(p['at'] * FPS, N.get(p['set'], 3))
    rw, ff = edit['rewind'], edit['ff']
    BEDS += [(0, 4.3 * FPS, -17, 1.0),                                      # the opening reel
             (rw['at'] * FPS, rw['end'] * FPS, -19, 1.35),                   # the reel run back, faster
             (35.6 * FPS, 46.0 * FPS, -17, 1.0),                             # the photograph scenes
             (ff['at'] * FPS, ff['end'] * FPS, -19, 1.35)]                   # and forward again
    RUNDOWN = (END - 4.2 * FPS, -15)


# ------------------------------------------------------------------ mix
def main():
    wav = CACHE / f'src_{CUT}.wav'
    CACHE.mkdir(parents=True, exist_ok=True)
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', str(SRC), '-ar', str(SR), '-ac', '2', '-c:a', 'pcm_f32le', str(wav)], check=True)
    music, _ = sf.read(wav, always_2d=True)
    n = len(music)
    fx = np.zeros_like(music)

    def add(x, i0):
        a, b = max(0, i0), min(n, i0 + len(x))
        if b > a:
            fx[a:b] += x[a - i0:b - i0]

    for c in HITS:
        x = take(c['sound'], c['seed'])
        if c.get('rate', 1.0) != 1.0:
            x = resample(x, int(round(len(x) / c['rate'])), axis=0)
        at = t(c['frame'])
        start = at - (peak_time(x) / SR if c['align'] == 'peak' else 0.0)
        gain_db = music_db(music, at) + c['db'] - loudest_100ms_db(x)
        x = soften(x, c['align'], peak_time(x)) * 10 ** (gain_db / 20)
        add(x, int(round(start * SR)))
        print(f"{c['frame']:7.1f}  {c['sound']:12s} {gain_db:+6.1f} dB  at {start:7.3f}s")

    def bed_level(a, b):
        """the soundtrack's level over a stretch: the median of its 0.5 s levels"""
        lv = [music_db(music, s) for s in np.arange(t(a), t(b), 0.5)]
        return float(np.median(lv)) if lv else -24.0

    for a, b, db, rate in BEDS:
        secs = t(b) - t(a)
        x = projector_bed(secs, rate)
        m = (x ** 2).mean()
        g = bed_level(a, b) + db - 10 * np.log10(m + 1e-12)
        env = np.ones(len(x))
        fi, fo = min(len(x) // 3, int(0.3 * SR)), min(len(x) // 3, int(0.45 * SR))
        env[:fi] = np.sin(np.linspace(0, np.pi / 2, fi)) ** 2
        env[len(x) - fo:] *= np.cos(np.linspace(0, np.pi / 2, fo)) ** 2
        add(soften(x * env[:, None], 'onset', 0, fade=0.0) * 10 ** (g / 20), int(round(t(a) * SR)))
        print(f'{a:7.1f}-{b:7.1f} projector x{rate} {g:+6.1f} dB')

    f0, db = RUNDOWN
    x = take('rundown', 1)
    m = (x[: int(1.5 * SR)] ** 2).mean()
    g = bed_level(f0, END) + db - 10 * np.log10(m + 1e-12)
    add(soften(x, 'onset', peak_time(x)) * 10 ** (g / 20), int(round(t(f0) * SR)))
    print(f'{f0:7.1f}  rundown {g:+6.1f} dB')

    ir = room()
    wet = np.stack([fftconvolve(fx[:, ch], ir[:, ch])[:n] for ch in range(2)], 1)
    fx = fx + wet * 10 ** (-9 / 20)
    mix = music + fx

    # the gentle look-ahead limiter of tools/build_sfx.py: ceiling -1.5 dBFS
    ceil = 10 ** (-1.5 / 20)
    pk = maximum_filter1d(np.abs(mix).max(1), size=2 * int(0.005 * SR) + 1)
    g = uniform_filter1d(np.minimum(1.0, ceil / np.maximum(pk, 1e-9)), size=int(0.005 * SR))
    rel = np.exp(-1 / (0.08 * SR))
    out_g = g.copy()
    for i in range(1, n):
        out_g[i] = min(g[i], out_g[i - 1] * rel + (1 - rel))
    mix = mix * out_g[:, None]
    print(f'limiter: max reduction {20 * np.log10(out_g.min()):.1f} dB')

    out_wav = CACHE / f'mix_{CUT}.wav'
    sf.write(out_wav, mix, SR, subtype='PCM_24')
    sf.write(CACHE / f'sfx_only_{CUT}.wav', fx, SR, subtype='PCM_24')
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', str(out_wav), '-c:a', 'aac', '-b:a', '256k', str(DST)], check=True)
    print('wrote', DST)


if __name__ == '__main__':
    main()
