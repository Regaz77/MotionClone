#!/usr/bin/env python3
"""Cut the supplied sound effects into single sounds for build_sfx.py.

    python3 tools/slice_user_sfx.py MULTIPLE_SHUTTLE.wav GONE_FAST.wav \\
        DARK_GRAVEL_HIT.wav AIRY_SLICE.wav SNAPSHOT_WOOSH.wav

* Multiple shuttle: a burst of camera shutters. Each shot (the mirror going
  up and coming back) becomes shutter_1..5.
* Gone fast: a fast whoosh that peaks at 1.2 s; used whole.
* Dark gravel hit: a gritty build that ends on its hit; used whole.
* Airy slice: a row of airy swishes. The two long ones become slice_long_1, 2;
  the three short ones between them become slice_1..3.
* Snapshot woosh: a double whoosh, cut into its two passes (woosh_a, woosh_b).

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


def write(name, y):
    OUT.mkdir(exist_ok=True)
    sf.write(OUT / f'{name}.wav', y, SR, subtype='FLOAT')
    pk = np.abs(y).max(1).argmax() / SR
    print(f'{name:14s} {len(y) / SR:5.2f} s   peak at {pk:4.2f} s')


def cut(x, a, b):
    return x[int(a * SR):int(b * SR)]


def onsets(x, rise_db=18, hold=0.2):
    """sharp attacks: where the 5 ms peak level jumps by rise_db over 20 ms"""
    w = int(0.005 * SR)
    e = np.abs(x).max(1)
    e = np.array([e[i:i + w].max() for i in range(0, len(e) - w, w)])
    db = 20 * np.log10(e + 1e-9)
    found, last = [], -1e9
    for i in range(4, len(db)):
        t = i * w / SR
        if db[i] - db[i - 4] > rise_db and db[i] > db.max() - 20 and t - last > hold:
            found.append(t)
            last = t
    return found


def main(shutter, gone, gravel, airy, woosh):
    x = load(shutter)
    shots = onsets(x)
    assert len(shots) >= 5, f'expected 5 shutter shots, found {len(shots)}: {shots}'
    for i, t in enumerate(shots[:5]):
        write(f'shutter_{i + 1}', cut(x, t - 0.01, t + 0.26))

    write('gone_fast', load(gone))
    write('gravel_hit', load(gravel))

    x = load(airy)
    write('slice_long_1', cut(x, 0.0, 0.66))
    write('slice_1', cut(x, 0.70, 0.95))
    write('slice_2', cut(x, 0.96, 1.20))
    write('slice_3', cut(x, 1.21, 1.46))
    write('slice_long_2', cut(x, 1.46, len(x) / SR))

    x = load(woosh)
    write('woosh_a', cut(x, 0.0, 1.6))      # first pass, peak ~0.75 s
    write('woosh_b', cut(x, 1.6, len(x) / SR))  # second pass, a slower swell


if __name__ == '__main__':
    main(*sys.argv[1:6])
