#!/usr/bin/env python3
"""Sound effects for the style 7 ("History Timeline") cuts, laid over their soundtrack.

Every effect is rendered by earshot (https://github.com/Leonxlnx/earshot), from its
catalogue or its film sound bank, with fixed seeds, so a run is repeatable.
The soundtrack itself is not changed: no ducking, no edit; the effects are added on top,
faded at both ends, low-passed and sent to one shared room (tools/build_sfx.py's chain),
and the sum runs through a gentle limiter.

The palette is old film. (A film projector running under the photographs was tried and
taken out: it did not sound good.)
  - a sheet of paper sliding as the prints arrive;
  - a soft reversed swell opening into each big figure, as it opens out of the blur;
  - a low airy hit under the few big figures.

    python3 tools/build_sfx_t7.py               # the 2026 cut: public/audio26_sfx_t7.m4a
    CUT=rewind python3 tools/build_sfx_t7.py    # Rewind: public/rewind_mix_t7.m4a
    CUT=v4 python3 tools/build_sfx_t7.py        # V4 (cinematic): public/v4/voiceover_sfx.m4a, cues from src/v4/edit.json
    CUT=v5 python3 tools/build_sfx_t7.py        # V5: public/v5/voiceover_sfx.m4a, cues from src/v5/edit.json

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
CACHE = Path(os.environ.get('SFX_CACHE', ROOT / 'out' / 'sfx_takes_t7'))
SR = 48000
FPS = 30000 / 1001
CUT = os.environ.get('CUT', '2026')
assert CUT in ('2026', 'rewind', 'v4', 'v5'), CUT
t = lambda f: f / FPS
# the 2026 cut's picture follows the new reading through a time map (tools/build_vo_flow.py): an effect
# placed on a frame of the picture as cut sounds where that frame now plays
_W = ROOT / 'src' / 't7' / 'warp26.json'
_WARP = np.array(json.load(open(_W))) if _W.exists() and os.environ.get('CUT', '2026') == '2026' else None
warp = (lambda f: float(np.interp(f, _WARP[:, 0], _WARP[:, 1]))) if _WARP is not None else (lambda f: f)

# ------------------------------------------------------------------ the sounds
# name -> how earshot makes it: (kind, what, extra args)
SOUNDS = {
    'slide': ('make', 'slide/paper', []),            # a sheet of paper sliding across a desk
    'swell_long': ('sfx', 'reverse_swell/breath', []),
    'swell_short': ('sfx', 'reverse_swell/short', []),
    'hit': ('sfx', 'cut_hit/air', []),               # a low airy hit
    'crackle': ('make', 'crackle/vinyl', []),        # a vinyl record's crackle, a 12 s loop
    'shutter': ('make', 'camera/shutter', []),       # the shutter of a film camera fired
    # the cinematic pass (CINE=1, composition ShanKikonT7Cine)
    'boom': ('sfx', 'pro_impact/deep', []),          # a deep trailer impact
    'rise': ('sfx', 'reverse_swell/ring', []),       # a short reversed swell into it
    'cape': ('sfx', 'whoosh_big/cape', []),          # a big soft whoosh
    'sleeve': ('sfx', 'whoosh_fast/sleeve', []),     # a fast whoosh
}
CINE = bool(os.environ.get('CINE')) or CUT in ('v4', 'v5')
# in place of the projector (tried; the choice was none, so ALT stays unset): ALT=crackle (a crackle bed under the photographs),
# ALT=shutter (a film camera's shutter as each photograph lands) or ALT=both; unset, neither
ALT = os.environ.get('ALT', '')
assert ALT in ('', 'crackle', 'shutter', 'both'), ALT


def take(name, seed=1):
    kind, what, extra = SOUNDS[name]
    CACHE.mkdir(parents=True, exist_ok=True)
    out = CACHE / f'{name}_{seed}.wav'
    if not out.exists():
        if kind == 'sfx':
            cmd = [EARSHOT, 'sfx', 'render', what, '-o', str(out), '--seed', str(seed)]
        else:
            cmd = [EARSHOT, 'make', what, '--sound', what, '-o', str(out), '--seed', str(seed)]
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


# ------------------------------------------------------------------ the cues
# (frame, sound, align, dB vs the soundtrack around it, opts)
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
    if big and CINE:
        cue(a + ki * 0.75, 'boom', db=-7)
        if a > 30:
            cue(a + ki * 0.75, 'rise', db=-14)
    elif big:
        cue(a + ki * 0.75, 'hit', db=-9)


def prints(a, n):
    """the prints arrive two frames apart (Prints in src/rewind/Timeline.tsx): a paper slide for the first
    and, when there are three or more, one more a few frames on"""
    cue(a + 3, 'slide', db=-13, rate=RATES[len(HITS) % len(RATES)])
    if n >= 3:
        cue(a + 8, 'slide', db=-16, rate=RATES[(len(HITS) + 2) % len(RATES)])
    if CINE:
        cue(a + 2, 'sleeve', db=-15)
    if ALT in ('shutter', 'both'):
        cue(a + 1, 'shutter', 'onset', db=-14)
        if n >= 3:
            cue(a + 7, 'shutter', 'onset', db=-17)


if CUT == '2026':
    # the soundtrack with the new narration (tools/build_vo_place.py), else the original
    SRC = ROOT / 'public' / 'audio26_senti.m4a'
    if not SRC.exists():
        SRC = ROOT / 'public' / 'audio26.m4a'
    print('soundtrack:', SRC.name)
    DST = ROOT / 'public' / ('audio26_sfx_t7c.m4a' if CINE else 'audio26_sfx_t7.m4a')
    # the cards, as in src/t7/FilmT7.tsx (start, end); the big ones get the hit
    CARDS = [(4, 70), (72, 118), (118, 165), (167, 256), (258, 330), (332, 390), (450, 549), (550, 587),
             (643, 746), (800, 1000), (1002, 1149), (1151, 1313), (1315, 1630), (1640, 1908), (1931, 2044),
             (2078, 2132), (2134, 2162), (2164, 2223), (2242, 2362), (2365, 2395), (2397, 2419), (2421, 2456),
             (2461, 2543), (2546, 2630), (2639, 2839), (3005, 3164), (3174, 3263), (3266, 3332), (3342, 3404),
             (3410, 3443), (3449, 3558)]
    BIG = {4, 800, 1002, 1151, 1931, 3266, 3449}
    for a, b in CARDS:
        card(a, b, a in BIG)
    # the photograph scenes (start, prints): ORIGINS, CITY, BUILD, GRACE, POWER, EVANG, CAMPUS, BRANCH, SUPER, PASTOR, LEADERS
    for a, n in [(70, 1), (165, 1), (330, 4), (448, 2), (549, 1), (641, 3), (1000, 4), (1149, 4), (1638, 2), (1908, 2), (2459, 3)]:
        prints(a, n)
    # the opening (the aerial and the first two photograph scenes), then each photograph scene
    SCENES = [(0, 256), (330, 390), (448, 587), (641, 746), (1000, 1313), (1638, 1740), (1908, 1992), (2459, 2543)]
elif CUT in ('v4', 'v5'):
    # the new soundtrack (the new script read over music), untouched; the cues from the edit itself
    SRC = ROOT / 'public' / CUT / 'voiceover.mp3'
    DST = ROOT / 'public' / CUT / 'voiceover_sfx.m4a'
    edit = json.loads((ROOT / 'src' / CUT / 'edit.json').read_text())
    for c in edit['cards']:
        card(c['a'], c['b'], bool(c.get('big')))
    for sh in edit['shots']:
        if sh['k'] == 'prints':
            ps = edit['prints'][sh['set']]
            prints(sh['a'], 3 if isinstance(ps, str) else len(ps))
        elif sh['k'] == 'archive':  # V5's two prints of 2002
            prints(sh['a'], 2)
    SCENES = [(sh['a'], sh['b']) for sh in edit['shots'] if sh['k'] in ('prints', 'archive')]
    # V5's opening titles: a soft swell under each big word as it appears
    # (and V5's captions, every word of the reading: a swell at most every few seconds)
    last = -999
    for ttl in edit.get('titles', []):
        big = [w['f'] for r in ttl['rows'] if r['s'] == 'b' for w in r['words']]
        if big and big[0] - last >= 90:
            cue(big[0] + 2, 'swell_short', db=-16, rate=RATES[len(HITS) % len(RATES)])
            last = big[0]
else:
    assert not CINE, 'the cinematic pass is made for the 2026 cut only'
    SRC = ROOT / 'public' / 'rewind_mix.m4a'
    DST = ROOT / 'public' / 'rewind_mix_t7.m4a'
    edit = json.loads((ROOT / 'src' / 'rewind' / 'edit.json').read_text())
    BIG = {'3000+', '2026', '5 CAMPUSES', '60 BRANCH CHURCHES', 'A RIVER OF GRACE'}
    for c in edit['t7']['cards']:
        card(c['at'] * FPS, c['to'] * FPS, c['fig'] in BIG)
    N = {'build': 5, 'campus': 5, 'branch': 3}
    for p in edit['t7']['prints']:
        prints(p['at'] * FPS, N.get(p['set'], 3))
    SCENES = [(0, 4.3 * FPS), (35.6 * FPS, 46.0 * FPS)]
if ALT in ('crackle', 'both'):
    BEDS += [(a, b, -18) for a, b in SCENES]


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
        at = t(warp(c['frame']))
        start = at - (peak_time(x) / SR if c['align'] == 'peak' else 0.0)
        gain_db = music_db(music, at) + c['db'] - loudest_100ms_db(x)
        x = soften(x, c['align'], peak_time(x)) * 10 ** (gain_db / 20)
        add(x, int(round(start * SR)))
        print(f"{c['frame']:7.1f}  {c['sound']:12s} {gain_db:+6.1f} dB  at {start:7.3f}s")

    def bed_level(a, b):
        """the soundtrack's level over a stretch: the median of its 0.5 s levels"""
        lv = [music_db(music, s) for s in np.arange(t(a), t(b), 0.5)]
        return float(np.median(lv)) if lv else -24.0

    loop = take('crackle', 1) if BEDS else None
    for a, b, db in BEDS:
        a, b = warp(a), warp(b)
        m = int(round((t(b) - t(a)) * SR))
        x = np.tile(loop, (m // len(loop) + 1, 1))[:m]      # a seamless loop, laid end to end
        g = bed_level(a, b) + db - 10 * np.log10((x ** 2).mean() + 1e-12)
        env = np.ones(m)
        fi, fo = min(m // 3, int(0.4 * SR)), min(m // 3, int(0.6 * SR))
        env[:fi] = np.sin(np.linspace(0, np.pi / 2, fi)) ** 2
        env[m - fo:] *= np.cos(np.linspace(0, np.pi / 2, fo)) ** 2
        add(x * env[:, None] * 10 ** (g / 20), int(round(t(a) * SR)))
        print(f'{a:7.1f}-{b:7.1f} crackle {g:+6.1f} dB')

    ir = room()
    wet = np.stack([fftconvolve(fx[:, ch], ir[:, ch])[:n] for ch in range(2)], 1)
    fx = fx + wet * 10 ** (-9 / 20)
    if CUT == 'v5':
        # V5c: the church's opening clip (public/v5/rising.mp4) brings its own sound effects; they go in from the
        # first frame, 8 dB down so the reading stays on top, with a 0.1 s fade at the clip's end
        rw = CACHE / 'rising.wav'
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', str(ROOT / 'public' / 'v5' / 'rising.mp4'), '-vn', '-ar', str(SR),
                        '-ac', '2', '-c:a', 'pcm_f32le', str(rw)], check=True)
        r, _ = sf.read(rw, always_2d=True)
        r = r * 10 ** (-8 / 20)
        k = int(0.1 * SR)
        r[-k:] *= np.linspace(1, 0, k)[:, None]
        add(r, 0)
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

    if os.environ.get('PREVIEW'):
        # a listening sample: no file in public/ is touched
        a, b = (float(v) for v in os.environ['PREVIEW'].split(':'))
        dst = Path(os.environ.get('PREVIEW_OUT', CACHE / f'preview_{CUT}_{ALT or "none"}.m4a'))
        sf.write(CACHE / 'preview.wav', mix[int(t(a) * SR):int(t(b) * SR)], SR, subtype='PCM_24')
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', str(CACHE / 'preview.wav'), '-af',
                        'afade=t=in:d=0.3,areverse,afade=t=in:d=0.6,areverse', '-c:a', 'aac', '-b:a', '192k', str(dst)], check=True)
        print('wrote', dst)
        return
    out_wav = CACHE / f'mix_{CUT}.wav'
    sf.write(out_wav, mix, SR, subtype='PCM_24')
    sf.write(CACHE / f'sfx_only_{CUT}.wav', fx, SR, subtype='PCM_24')
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', str(out_wav), '-c:a', 'aac', '-b:a', '256k', str(DST)], check=True)
    print('wrote', DST)


if __name__ == '__main__':
    main()
