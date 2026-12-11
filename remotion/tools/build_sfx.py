#!/usr/bin/env python3
"""Sound design for look B ("Editorial Bold"), mixed under the music.

The effects are the five supplied sounds, cut into single sounds by
tools/slice_user_sfx.py (into sfx_user/). Cues named without "user:" are still
rendered by earshot (https://github.com/Leonxlnx/earshot) from its film sound
bank, as a fresh take with a fixed seed, so a run is repeatable.
Each cue is placed by the frame of the picture it belongs to: slow whooshes peak
on the middle of a wipe and pan with it left to right; a camera shutter clicks
as each photograph arrives; airy slices meet the captions; the gravel hit lands
on the frame a big title does. Its level is set against the music playing at that moment,
every effect is faded at both ends, low-passed and sent to one shared room, and
the music eases down a dB or so under the few big moments.

    python3 tools/build_sfx.py                      # writes public/audio_ext_sfx_b.m4a
    CUT=2026 python3 tools/build_sfx.py             # the 2026 re-cut: public/audio_ext_sfx_b26.m4a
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
# which edit: 'v1' (the original cut) or '2026' (the church's re-cut, composition
# ShanKikonB26): identical up to frame 2898, new shots after it. The 2026 film
# keeps the cut's own music untouched (public/audio26.m4a: no extension, no
# ducking, no fade) and its own length, 4327 frames, ending on its SK logo.
CUT = os.environ.get('CUT', 'v1')
SUFFIX = '' if CUT == 'v1' else '26'
MUSIC_SRC = ROOT / 'public' / ('audio_ext.m4a' if CUT == 'v1' else 'audio26.m4a')
FILM_FRAMES = 4658 if CUT == 'v1' else 4327
# 2026: the camera shutters are fewer (one in two in each burst) and 6 dB quieter
SHUTTER_DB = 0.0 if CUT == 'v1' else -6.0
thin = (lambda fs: list(fs)) if CUT == 'v1' else (lambda fs: list(fs)[::2])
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

# Version 4: the five supplied sounds (tools/slice_user_sfx.py cuts them into
# sfx_user/). A camera shutter as each photograph arrives; the snapshot woosh
# on every wipe; the fast whoosh on the hard transitions; airy slices as the
# captions rise; the dark gravel hit under the big moments. Processed as
# before: faded, low-passed, one shared room, gentle ducking. Repeats of one
# whoosh are played a little faster or slower (rate) so no two sound the same.
U = lambda name: 'user:' + name
SHUTTERS = [U(f'shutter_{i}') for i in range(1, 6)]
_shot = [0]
def shutter(frame, db=-12):
    """a camera shutter, its first click on the frame the picture starts to appear"""
    cue(frame, SHUTTERS[_shot[0] % 5], db=db + SHUTTER_DB, fade=0.002)
    _shot[0] += 1

# 01 · the opening title: the end of the gravel build, its hit as the letters rise
cue(12, U('gravel_hit'), 'peak', db=-9, trim=0.7, duck=1)

# the wipes: the snapshot woosh, peaking as the red edge crosses the middle, panned with it
WIPE_IN = [63, 171, 441, 555, 634, 993, 1155, 1631, 2452]   # pages arriving
WIPE_OUT = [594, 753, 1320, 1747, 2550]                      # pages leaving for footage
RATES = (1.0, 0.93, 1.07)
for i, f in enumerate(WIPE_IN):
    cue(f, U('woosh_a' if i % 2 == 0 else 'woosh_b'), 'peak', db=-10, pan='lr', rate=RATES[i % 3])
for i, f in enumerate(WIPE_OUT):
    cue(f, U('woosh_a'), 'peak', db=-12, pan='lr', rate=RATES[(i + 1) % 3])

# pictures arriving on the pages: a shutter for each (page start + the photo's delay + 1)
shutter(59)                                  # 2002 photograph
shutter(437)                                 # grace: the printed photograph
shutter(550)                                 # power
for f in thin((632, 635, 638, 641, 644)):    # evangelism: five photographs, a burst
    shutter(f, db=-13)
for f in thin((1001, 1004, 1007, 1010, 1013)):  # campus: five pictures of the campus
    shutter(f, db=-14)
shutter(1154)                                # branch: the forty-church mosaic
for f in thin((1633, 1637)):                 # supernatural: two photographs
    shutter(f)
for f in thin((2460, 2463, 2466, 2469)):     # leader: four pictures
    shutter(f, db=-14)
if CUT == 'v1':
    # the run of nine stills before the finale: a shutter on every cut
    for f in (3941, 3961, 3981, 4001, 4021, 4041, 4061, 4081, 4099):
        shutter(f, db=-14)
else:
    # 2026: the old photographs now run full frame, each with its shutter
    shutter(3005)                            # the 2002 photograph, framed
    for f in (3094, 3126, 3147, 3192, 3264):  # the room, the floor, the hall, the stage, A RIVER OF GRACE
        shutter(f, db=-13)
    # the nine stills before the finale, 11 frames each: a shutter on every cut
    for f in thin((4045, 4056, 4067, 4078, 4089, 4100, 4111, 4122, 4133)):
        shutter(f, db=-15)

# pages: the key words land
cue(95, U('slice_1'), 'peak', db=-15)                         # in 2002
cue(458, U('slice_2'), 'peak', db=-15)                        # GRACE · FAITH

# 04-05 · the original pastor scene's own glitch wipe; the finished church from the air
cue(256, U('gone_fast'), 'peak', db=-12)
cue(330, U('woosh_b'), 'peak', db=-13)
cue(379, U('gravel_hit'), 'peak', db=-10, duck=1)

# 09 · 3000+ : the number rises on an airy slice, the plus lands on the gravel hit
cue(794, U('slice_long_1'), 'peak', db=-12)
cue(831, U('gravel_hit'), 'peak', db=-8, duck=1.5)

# captions over footage: names and the litany of the ministry
cue(1684, U('slice_long_2'), 'peak', db=-13, pan='lr')        # SCHOOL OF THE SUPERNATURAL
cue(1941, U('gravel_hit'), 'peak', db=-9, duck=1)             # PASTOR SHAN KIKON
cue(2088, U('slice_1'), 'peak', db=-13)                       # HEALINGS
cue(2139, U('slice_2'), 'peak', db=-13)                       # DELIVERANCES
cue(2175, U('slice_3'), 'peak', db=-12)                       # GIFTS OF THE SPIRIT
cue(2253, U('woosh_b'), 'peak', db=-12)                       # TO MINISTER TO THE NATIONS
cue(2370, U('slice_1'), 'peak', db=-14, rate=1.07)            # CONFERENCES
cue(2401, U('slice_2'), 'peak', db=-14, rate=0.93)            # REVIVAL MEETINGS
cue(2427, U('slice_long_1'), 'peak', db=-12)                  # CRUSADES
cue(2556, U('slice_long_2'), 'peak', db=-14)                  # TO IMPACT, EQUIP
cue(2650, U('woosh_a'), 'peak', db=-13, pan='lr', rate=0.93)  # HUNDREDS OF PASTORS
cue(3016, U('woosh_b'), 'peak', db=-13, rate=0.93)            # IN A SMALL ROOM
cue(3185, U('slice_long_1'), 'peak', db=-13, pan='lr')        # 20 YEARS BACK
cue(3277, U('gravel_hit'), 'peak', db=-10)                    # A RIVER OF GRACE
cue(3353, U('slice_3'), 'peak', db=-14)                       # THOUSANDS OF PEOPLE
cue(3418, U('slice_1'), 'peak', db=-14)                       # HUNDREDS OF CHURCHES
cue(3460, U('gravel_hit'), 'peak', db=-9, duck=1)             # IN SEVERAL NATIONS

if CUT == 'v1':
    # 20 · finale: the fast whoosh and the gravel hit into the first drone shot, whooshes on the cuts
    cue(4195, U('gone_fast'), 'peak', db=-9)
    cue(4195, U('gravel_hit'), 'peak', db=-7, duck=1.5)
    cue(4255, U('woosh_b'), 'peak', db=-10, pan='lr')
    cue(4435, U('gone_fast'), 'peak', db=-11, pan='lr', rate=1.07)

    # end mark: Pastor Shan Kikon's SK mark wipes on (a whoosh through it), the gravel hit as it lands
    cue(4565, U('woosh_a'), 'peak', db=-10, rate=1.07)
    cue(4571, U('gravel_hit'), 'peak', db=-9, duck=1.5)
else:
    # the cut's own SK ending: a whoosh as the S appears, the gravel hit as the full mark lands on the cut
    cue(4207, U('woosh_a'), 'peak', db=-10, rate=1.07)
    cue(4225, U('gravel_hit'), 'peak', db=-9)

# Version 5: more whooshes on the transitions. A quieter whoosh peaks on hard
# cuts between footage shots that had no sound, at least ~1.7 s apart; never
# under the 3000+ count, the original pastor and church sections, or the stills
# (they have shutters). Four takes rotate, panned alternately, so it never
# reads as one sound on repeat. HyperFrames' bundled cinematic whoosh swells
# into the two big section changes: the side panel giving way to full frame,
# and the run of stills.
H = lambda name: 'hf:' + name
CUT_TAKES = [(H('whoosh-short'), 1.0), (U('woosh_a'), 1.07), (U('gone_fast'), 1.1), (U('woosh_b'), 1.07)]
CUTS = [1373, 1429, 1503, 1577, 1772, 1857, 1908, 1996, 2326, 2618, 2701, 2758, 2820, 2898]
if CUT == 'v1':
    CUTS += [3095, 3147, 3319, 3491, 3574, 3643, 3720, 3787, 3841, 3896, 4137]
else:
    # 2026: the new cuts, chosen the same way (>= ~1.7 s apart, clear of the caption
    # cues by ~0.8 s, none on the photographs or stills, which have shutters)
    CUTS += [3314, 3387, 3498, 3553, 3630, 3682, 3740, 3802, 3872, 3929, 3987, 4144]
for i, f in enumerate(CUTS):
    snd, rate = CUT_TAKES[i % 4]
    cue(f, snd, 'peak', db=-16, rate=rate, pan='lr' if i % 2 == 0 else 'rl')
cue(2848, H('whoosh-cinematic'), 'peak', db=-12)            # the panel gives way to full frame
cue(3941 if CUT == 'v1' else 4045, H('whoosh-cinematic'), 'peak', db=-13)   # into the stills

# 2026: the music is played as it is, so nothing ducks it
if CUT != 'v1':
    for c in CUES:
        c.pop('duck', None)

# Version 6: every whoosh 3 dB louder (the wipes, the cuts, the swells, the fast transitions)
WHOOSH_BOOST = 3.0
for c in CUES:
    if any(k in c['sound'] for k in ('woosh', 'whoosh', 'gone_fast')):
        c['db'] += WHOOSH_BOOST


# ------------------------------------------------------------------ render
USER = ROOT / 'sfx_user'
# HyperFrames' bundled sound effects (Pixabay Content License), from its media-use skill
HFSFX = ROOT.parent / '.claude' / 'skills' / 'media-use' / 'audio' / 'assets' / 'sfx'


def render(c):
    if c['sound'].startswith(('user:', 'hf:')):
        f = USER / (c['sound'][5:] + '.wav') if c['sound'].startswith('user:') else HFSFX / (c['sound'][3:] + '.mp3')
        if not f.exists():
            sys.exit(f'{f} is missing: run tools/slice_user_sfx.py first')
        if f.suffix == '.mp3':
            r = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(f), '-ar', str(SR), '-ac', '2', '-f', 'f32le', '-'],
                               capture_output=True, check=True)
            x, sr = np.frombuffer(r.stdout, np.float32).reshape(-1, 2).astype(float), SR
        else:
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


def soften(x, align, peak, fade=None):
    """No edges: a fade in (longer for sounds that start on the frame), a fade
    out over the tail, and the top octave rolled off."""
    n = len(x)
    if fade is None:
        fade = 0.035 if align == 'onset' else 0.012
    a = min(n // 4, int(fade * SR))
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
    src = MUSIC_SRC
    wav = CACHE / f'music{SUFFIX}.wav'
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
        x = soften(x, c['align'], peak_time(x), c.get('fade')) * 10 ** (gain_db / 20)
        if c.get('pan') in ('lr', 'rl'):
            p = np.linspace(-0.5, 0.5, len(x)) * (1 if c['pan'] == 'lr' else -1)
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

    # v1: the picture fades to black over its last 16 frames, so does the sound.
    # 2026: the cut's music already ends as it should; it is left alone.
    fade = np.ones(n)
    if CUT == 'v1':
        fade_a = int(t(4642) * SR)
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

    out_wav = CACHE / f'audio_ext_sfx_b{SUFFIX}.wav'
    sf.write(out_wav, mix, SR, subtype='PCM_24')
    sf.write(CACHE / f'sfx_only_b{SUFFIX}.wav', fx, SR, subtype='PCM_24')
    dst = ROOT / 'public' / f'audio_ext_sfx_b{SUFFIX}.m4a'
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', str(out_wav), '-c:a', 'aac', '-b:a', '256k', str(dst)], check=True)
    print('wrote', dst)


if __name__ == '__main__':
    main()
