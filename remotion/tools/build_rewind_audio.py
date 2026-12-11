#!/usr/bin/env python3
"""Sound of the Rewind first cut -> public/rewind_mix.m4a.

Takes the temporary narration and music from public/rewind/ (ElevenLabs
takes, to be replaced by a real voice and a licensed track) and lays
them out by src/rewind/edit.json:

  0 - rewind.at    the track's climax ('music.open') under the opening lines
  rewind           the same music run backwards from where it stopped,
                   speeding up like a tape on rewind and dying away, with
                   the rewind effect; its clunk lands on the freeze
  freeze           silence, then the music from 'music.offset' at
                   'music.start' to the end of the film
  ff               a woosh from sfx_user/ (the user's sounds) when the
                   years run forward again

The music ducks under every narration line. Loudness is brought to
-16 LUFS with a true peak of -1.5 dBFS (two-pass loudnorm).

Usage (from remotion/): python3 tools/build_rewind_audio.py
"""
import json
import os
import subprocess

import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR = 48000
edit = json.load(open(os.path.join(ROOT, 'src/rewind/edit.json')))
L = edit['length']
N = int(round(L * SR))


def load(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).astype(np.float64)


def ramp(n, a, b):
    return np.linspace(a, b, max(n, 1))[:n]


def place(dst, src, at, fade=0.01):
    i = int(round(at * SR))
    s = src.copy()
    k = min(int(fade * SR), len(s) // 2)
    if k:
        s[:k] *= ramp(k, 0, 1)
        s[-k:] *= ramp(k, 1, 0)
    j = min(N, i + len(s))
    dst[i:j] += s[: j - i]


def rms_db(x):
    return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)


P = lambda *a: os.path.join(ROOT, *a)
vo_src = load(P('public/rewind/vo_a.mp3'))
music = load(P('public/rewind/music.mp3'))
rw_sfx = load(P('public/rewind/rewind_sfx.mp3'))
woosh = load(P('sfx_user/woosh_a.wav'))

# --- narration ---------------------------------------------------------------
vo = np.zeros(N)
speech = np.zeros(N, bool)
for line in edit['vo']:
    a, b = line['src']
    seg = vo_src[int(a * SR): int(b * SR)]
    place(vo, seg, line['at'])
    speech[int(line['at'] * SR): int((line['at'] + b - a) * SR)] = True
vo_level = rms_db(vo[speech])

# --- music -------------------------------------------------------------------
mus = np.zeros(N)
m = edit['music']
rw = edit['rewind']
# opening: the climax
o0, o1 = m['open']
seg = music[int(o0 * SR): int(o1 * SR)].copy()
seg[: int(0.25 * SR)] *= ramp(int(0.25 * SR), 0, 1)
place(mus, seg, 0.0, fade=0)
# rewind: backwards from o1, the tape speeding up from 1x to 3x and dying away
dur = rw['end'] - rw['at']
t = np.arange(int(dur * SR)) / SR
speed = 1 + 2 * (t / dur) ** 1.5
pos = o1 * SR - np.cumsum(speed)
back = np.interp(pos, np.arange(len(music)), music)
fade_end = dur - 0.7
back *= np.clip(1 - t / fade_end, 0, 1) ** 1.6
place(mus, back, rw['at'], fade=0)
# from the freeze on: the track from its quiet opening to its last chord
i0 = int(m['start'] * SR)
main = music[int(m['offset'] * SR): int(m['offset'] * SR) + (N - i0)].copy()
main[: int(1.5 * SR)] *= ramp(int(1.5 * SR), 0, 1)
main[-int(1.5 * SR):] *= ramp(int(1.5 * SR), 1, 0)
place(mus, main, m['start'], fade=0)

# duck under the narration: -9 dB, 0.25 s down, 0.8 s back up
duck_db = np.where(speech, -9.0, 0.0)
k_dn, k_up = int(0.25 * SR), int(0.8 * SR)
env = np.empty(N)
cur = 0.0
for i in range(0, N, 480):  # 10 ms steps
    target = duck_db[i: i + 480].min()
    step = 9.0 * 480 / (k_dn if target < cur else k_up)
    cur = max(target, cur - step) if target < cur else min(target, cur + step)
    env[i: i + 480] = cur
# the duck starts a little before each line
lead = int(0.15 * SR)
env = np.minimum(env, np.concatenate([env[lead:], np.zeros(lead)]))
mus_gain = vo_level - 7.0 - rms_db(music)
mus *= 10 ** ((env + mus_gain) / 20)

# --- effects -----------------------------------------------------------------
fx = np.zeros(N)
place(fx, rw_sfx * 10 ** ((vo_level - 4 - rms_db(rw_sfx[rw_sfx != 0])) / 20), rw['at'], fade=0.005)
ff = edit['ff']
place(fx, woosh * 10 ** ((vo_level - 6 - rms_db(woosh)) / 20), ff['at'] - 0.35, fade=0.005)

mix = vo + mus + fx
tmp = P('out/rewind_mix_raw.wav')
os.makedirs(P('out'), exist_ok=True)
pcm = np.clip(mix / max(1.0, np.abs(mix).max()), -1, 1)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f64le', '-ar', str(SR), '-ac', '1', '-i', '-',
                '-c:a', 'pcm_s24le', tmp], input=pcm.astype('<f8').tobytes(), check=True)

# two-pass loudnorm to -16 LUFS, -1.5 dBTP
r = subprocess.run(['ffmpeg', '-hide_banner', '-i', tmp, '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json',
                    '-f', 'null', '-'], capture_output=True, text=True, check=True).stderr
meas = json.loads(r[r.rindex('{'): r.rindex('}') + 1])
af = ('loudnorm=I=-16:TP=-1.5:LRA=11:linear=true:'
      f"measured_I={meas['input_i']}:measured_TP={meas['input_tp']}:measured_LRA={meas['input_lra']}:"
      f"measured_thresh={meas['input_thresh']}:offset={meas['target_offset']}")
dst = P('public/rewind_mix.m4a')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-af', af + ',aresample=48000', '-ac', '2',
                '-c:a', 'aac', '-b:a', '192k', '-t', str(L), dst], check=True)
print('narration', round(vo_level, 1), 'dB rms; music gain', round(mus_gain, 1), 'dB; wrote', dst)
