#!/usr/bin/env python3
"""Drafts of a more epic soundtrack (client, 2 Jan 2027: "more epic, more energetic. Give some drafts"): the opening
(0:00-0:25) and the last minute (from "Today we are witnessing"), each with another piece under the same voice.

    python3 tools/drafts.py              # after build_sound_v9.py; out/drafts/<n>.f32 and what was measured
    python3 tools/drafts.py 2 4          # only these

The whole of a piece runs a little faster or slower, like a tape, so that whole bars of it fill the time from "Today" to
the logo; the joins are on bar lines, and the chord on the logo is given.
"""
import sys
import tempfile
from fractions import Fraction
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.ndimage import uniform_filter1d
from scipy.signal import butter, resample_poly, sosfiltfilt

import build_sound_v9 as V
from build_sound_v9 import LOGO, N, ROOT, SR, T2, amp

EP = ROOT / 'public' / 'v9' / 'epic'
F1, F2 = 754, 6097                                     # the film's frames 0-753, then from 6097 on
CUT, BACK = F1 / V.FPS, F2 / V.FPS
D = lambda t: t - BACK + CUT                           # a time of the last minute in the draft
LEN = int(round((CUT + N / SR - BACK) * SR))
NEW = V.said('2002', 15)                               # "in 2002": where the opening lifts

# name, file, first bar line, length of a bar, bar that lifts the opening, the bars from "Today" on (first, how many), bar on the logo
PIECES = {
    1: ('Kings Glory', 'kings/Kings Glory.wav', 1.56, 2.8225, 8, ((16, 8), (40, 14)), 54),                         # D, G
    2: ('Triumph', 'triumph/The Epic.wav', 0.507, 2.1807, 18, ((20, 14), (50, 14)), 64),                          # F, C: an amen
    3: ('Hybrid Power', 'hybrid/*/*_main.wav', 2.39, 2.3986, 9, ((13, 12), (43, 14)), 57),                        # E, B: an amen
    4: ('Uplifting Energy', 'uplift/Epic Inspiring Uplifting Trailer.wav', 0.80, 1.7524, 18, ((20, 22), (44, 14)), 58),  # Em, G
}


def read(pattern):
    x, sr = sf.read(next(p for p in sorted(EP.glob(pattern)) if '__MACOSX' not in str(p)), always_2d=True)
    return resample_poly(x, SR // 300, sr // 300, axis=0)


def put(out, x, at, a, b, fi=0.02, fo=0.03):
    """x from a to b (s) at the time at of the draft, crossfaded into what is there"""
    y = x[int((a - fi) * SR):int(b * SR)].copy()
    i, j = int(fi * SR), int(fo * SR)
    y[:i] *= np.sin(np.linspace(0, np.pi / 2, i))[:, None]
    y[-j:] *= np.cos(np.linspace(0, np.pi / 2, j))[:, None]
    s = int(round((at - fi) * SR))
    if s < 0:
        y, s = y[-s:], 0
    out[s:s + len(y)] += y[:len(out) - s]


def piece(n):
    name, f, t0, bar, lift, parts, last = PIECES[n]
    x = read(f)
    q = Fraction(sum(k for _, k in parts) * bar / (LOGO - T2)).limit_denominator(400)      # this much faster
    x = resample_poly(x, q.denominator, q.numerator, axis=0)
    at = lambda k: (t0 + k * bar) / q
    open_, end = np.zeros((LEN, 2)), np.zeros((LEN, 2))
    a = at(lift) - NEW
    put(open_, x, 0.0, max(a, 0.03), a + CUT + 0.9, fo=1.3)
    t = T2
    for i, (k, m) in enumerate(parts):
        more = 0.03 if i + 1 < len(parts) else min(4.5, len(x) / SR - at(k + m) - 0.1)
        put(end, x, D(t), at(k), at(k + m) + more, fi=0.02, fo=0.05 if i + 1 < len(parts) else 0.3)
        t += m * bar / q
    print(f'{n} {name}: {100 * (float(q) - 1):+.1f} % speed, opening from {a:.1f} s, logo {t - LOGO:+.3f} s from its bar')
    return open_, end


def main():
    out = ROOT / 'out' / 'drafts'
    out.mkdir(exist_ok=True)
    V.A.B.OUT = Path(tempfile.mkdtemp())               # where loudness() keeps its file: one for each run
    join = lambda x: np.concatenate([x[:int(round(CUT * SR))], x[int(round(BACK * SR)):]])[:LEN]
    st = lambda n: join(np.memmap(V.OUT / f'{n}.f32', np.float32, mode='r').reshape(-1, 2)).astype(float)
    vo, amb, old = st('voice'), st('amb'), st('music')
    k = amp(V.loudness(vo)[0] + 16.0)
    on = np.load(V.OUT / 'on.npy')
    on = join(np.interp(np.arange(N), np.arange(len(on)) * 48, on)[:, None])[:, 0]
    t = np.arange(LEN) / SR
    words = butter(2, (300, 4500), 'band', fs=SR, output='sos')
    room = lambda x, a, m: x * amp(-a * on)[:, None] - sosfiltfilt(words, x, axis=0) * (amp(-a * on) * (1 - amp(-m * on)))[:, None]
    # the strokes on the words, without the drums of the other piece
    V.design(grid=False)
    fx = np.zeros((N, 2))
    V.lay(V.HITS, fx, fx)
    last = V.ending()
    fx, last = join(fx), join(last)
    edge = 1 - 0.999 * np.exp(-((t - CUT) / 0.02) ** 2)                                  # no click at the jump of the draft
    fx, amb, vo = fx * edge[:, None], amb * edge[:, None], vo * edge[:, None]
    f = np.cos(np.clip((t - D(LOGO) - 2.4) / (LEN / SR - D(LOGO) - 2.43), 0, 1) * np.pi / 2)[:, None] ** 1.3
    fx = (room(fx, 1.5, 5.0) + last) * f * k
    for n in [int(a) for a in sys.argv[1:]] or [1, 2, 3, 4, 5]:
        if n < 5:
            a, b = piece(n)
            lv = lambda x, u, w: 10 * np.log10(np.mean(x[int(u * SR):int(w * SR)] ** 2))
            up = {1: 2, 2: 0, 3: 2.3, 4: 1}[n]         # so that the voice is as clear in all of them
            a *= amp(-15.5 + up - lv(a, NEW, CUT))
            b *= amp(-13.5 + up - lv(b, D(T2), D(LOGO)))
            mus = V.sides(a + b)
            mus[:int(.5 * SR)] *= np.linspace(0, 1, int(.5 * SR))[:, None]
            # the last chord is struck and goes on into the hall
            i = int((D(LOGO) - 1.5) * SR)
            z = np.arange(LEN - i) / SR - 1.5
            wet = V.hall(mus[i:] * np.clip((z + 1.5) / 1.5, 0, 1)[:, None])
            s = slice(int(1.5 * SR), int(3 * SR))
            wet *= amp(-7) * np.sqrt((mus[i:][s] ** 2).mean() / (wet[s] ** 2).mean())
            mus[i:] = mus[i:] * (np.cos(np.clip((z - 0.3) / 3.3, 0, 1) * np.pi / 2) ** 1.2)[:, None] + wet
            mus = room(mus, 4.5, 7.0) * f * k
        else:
            print('5 the music there is, with war drums')
            d = read('taiko/*/2.*WAV.mp3')
            mus = old * amp(1.0)
            dr = np.zeros((LEN, 2))
            slow = lambda bar: Fraction(bar / 3.0).limit_denominator(300)
            for bar, start, seq, g in ((V.BAR, T2 - 64 * V.BAR, [(6, 2), (12, 1), (18, 4)], -20.5),
                                       (V.BAR2, D(T2), [(18, 4), (18, 4), (84, 8), (96, 4)], -18.5)):
                q = slow(bar)
                x = resample_poly(d, q.numerator, q.denominator, axis=0)
                y, u = np.zeros((LEN, 2)), start
                for s, m in seq:
                    while u < 0:                       # the opening begins inside its first bar
                        u, s, m = u + bar, s + 3, m - 1
                    if m:
                        put(y, x, u, s * float(q), (s + 3 * m) * float(q) + 0.02, fi=0.008, fo=0.02)
                    u += m * bar
                e = (t < CUT) if start != D(T2) else (t > CUT)
                y *= e[:, None]
                hot = y[int((NEW if start != D(T2) else D(T2)) * SR):int((CUT if start != D(T2) else D(LOGO)) * SR)]
                dr += y * amp(g - 10 * np.log10(np.mean(hot ** 2)))
            dr *= (edge * np.clip((D(LOGO) + 0.02 - t) / 0.02, 0, 1))[:, None]
            mus = mus * edge[:, None] + room(dr, 3.0, 6.0) * k
        mix = vo + mus + fx + amb
        mix *= amp(-14.0 - V.loudness(mix)[0])
        mix, red = V.limit(mix, -1.5)
        mix.astype(np.float32).tofile(out / f'{n}.f32')
        sp = on > 0.9
        band = lambda x: sosfiltfilt(words, x.mean(1))
        e = lambda x: uniform_filter1d(band(x) ** 2, size=int(.4 * SR))[sp][::4800]
        m = 10 * np.log10(e(vo) / e(mix * 0 + mus + fx + amb))
        q = [int(round(10 * np.log10(np.mean(mix[int(u * SR):int((u + 4) * SR)] ** 2)))) for u in np.arange(0, LEN / SR - 4, 4)]
        w = [int(round(10 * np.log10(np.mean(mus[int(u * SR):int((u + 4) * SR)] ** 2)))) for u in np.arange(0, LEN / SR - 4, 4)]
        print(f'  limiter {red:.1f} dB; voice over the rest {np.median(m):.1f} dB (worst tenth {np.percentile(m, 10):.1f})\n  mix   {q}\n  music {w}')


if __name__ == '__main__':
    main()
