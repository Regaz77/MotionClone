#!/usr/bin/env python3
"""Cut the supplied sound-effects files into single sounds for build_sfx.py.

    python3 tools/slice_user_sfx.py PACK.mp3 SNAPSHOT_WOOSH.wav

PACK is the 16-second "50 Free SFX Every Video Editor Needs" clip; it holds
seven sounds back to back, separated by digital silence. Two of them are left
out on request (the error buzzer and the brush strokes), and so is the last,
a short descending voice-like tone that does not suit the film. The snapshot
woosh is a double whoosh and is cut into its two passes.

Writes sfx_user/*.wav (48 kHz stereo, gitignored: the sounds are not ours to
redistribute).
"""
import subprocess
import sys
from pathlib import Path

import numpy as np
import soundfile as sf

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'sfx_user'
SR = 48000


def load(path):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(path), '-map', '0:a', '-ar', str(SR), '-ac', '2',
                        '-f', 'f32le', '-'], capture_output=True, check=True)
    return np.frombuffer(r.stdout, np.float32).reshape(-1, 2).copy()


def segments(x, gap=0.015, shortest=0.03):
    """the sounds of the pack: runs of signal between stretches of digital silence"""
    on = np.where(np.abs(x).max(1) >= 1e-4)[0]
    cut = np.where(np.diff(on) > gap * SR)[0]
    starts = [on[0]] + [on[c + 1] for c in cut]
    ends = [on[c] for c in cut] + [on[-1]]
    return [(s, e + 1) for s, e in zip(starts, ends) if e - s >= shortest * SR]


def write(name, y):
    OUT.mkdir(exist_ok=True)
    sf.write(OUT / f'{name}.wav', y, SR, subtype='FLOAT')
    print(f'{name:12s} {len(y) / SR:5.2f} s')


def main(pack, woosh):
    x = load(pack)
    seg = segments(x)
    assert len(seg) == 7, f'expected 7 sounds in the pack, found {len(seg)}'
    s = lambda i: x[seg[i][0]:seg[i][1]]
    write('rise_boom', s(0))        # 1: a rising low boom
    write('swell_hit', s(1))        # 2: a swell that peaks into a hit
    # 3: six punchy hits in a row; each one on its own, 10 ms before its onset to 240 ms after
    hits = s(2)
    env = np.abs(hits).max(1)
    k = int(0.01 * SR)
    flux = np.maximum(0, np.diff(np.convolve(env, np.ones(k) / k, 'same')[::k]))
    peaks = [i for i in range(1, len(flux) - 1) if flux[i] > 0.6 * flux.max() * 0.25 and flux[i] == flux[max(0, i - 15):i + 15].max()]
    n = 0
    for p in peaks[:6]:
        a = max(0, p * k - k)
        write(f'hit_{n + 1}', hits[a:a + int(0.25 * SR)])
        n += 1
    # 4 error buzzer, 6 brush strokes, 7 voice-like tone: left out. 5 is the snapshot woosh again.
    w = load(woosh)
    half = int(1.6 * SR)
    write('woosh_a', w[:half])      # first pass, peak ~0.75 s
    write('woosh_b', w[half:])      # second pass, a slower swell


if __name__ == '__main__':
    main(*sys.argv[1:3])
