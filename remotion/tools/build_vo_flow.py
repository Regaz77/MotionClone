"""Lay the new narration over the 2026 music a little slower, with room after its
sentences, and write the time map that moves the picture onto it.

  python3 tools/build_vo_flow.py <inst.wav> <old_words.json> <new_vo> <new_words.json> <out.wav> <warp.json>

<inst.wav>       the music with the old voice taken out, from 0 s (44.1 kHz)
<old_words.json> [[word, start, end], ...] for the original narration (speech recognition)
<new_vo>         the new narration, one file
<new_words.json> the same for the new narration
<out.wav>        the soundtrack: music + new voice up to END, the original from END on
<warp.json>      [[old_frame, new_frame], ...]: where each moment of the picture (cut to the
                 original narration) now falls; src/t7/FilmT7.tsx plays the picture through
                 it and tools/build_sfx_t7.py moves its effects with it

The reading is slowed (pitch kept, rubberband) as much as fits: it must be over by
LIMIT, where the original narration ended, so the film from there on is untouched.
Where a sentence ends the pause is opened to at least SENT seconds (BIG before the
closing lines); elsewhere the reader's own pauses stay.
"""
import sys, json, difflib, subprocess
import numpy as np

SR = 44100
FPS = 30000 / 1001
END = 126.6          # music + new voice up to here, the original soundtrack after (no voice there)
LIMIT = 125.6        # the new reading ends by here (the original ended at 123.9 s)
SENT, BIG = 0.7, 1.2
# the original's shot changes around the end of its narration (s): the last one under the voice, the next ones
CUT_OLD = 3714 / FPS
# cuts where the picture may skip ahead to keep up with the reading (s): the start of the 2026 cut's own footage
JUMPS = [2898 / FPS, 1850 / FPS]
CUTS_AFTER = [f / FPS for f in (3740, 3753, 3785, 3802, 3818)]
# where the new reading's sentences begin (its own word times, seconds), and the pause wanted before each
BREAKS = [(11.28, SENT), (25.56, SENT), (33.30, SENT), (44.96, SENT), (63.76, SENT),
          (73.62, SENT), (82.32, SENT), (94.10, 2.2), (112.90, BIG)]


def load(p, filt=None):
    cmd = ['ffmpeg', '-v', 'error', '-i', p] + (['-af', filt] if filt else []) + ['-ac', '2', '-ar', str(SR), '-f', 'f32le', '-']
    raw = subprocess.run(cmd, capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).copy()


def norm(w):
    w = w.upper()
    return {'CAMPASSES': 'CAMPUSES', 'COHEMA': 'KOHIMA', 'KOHEMA': 'KOHIMA'}.get(w, w)


inst_p, oldw_p, vo_p, neww_p, out_p, warp_p = sys.argv[1:7]
orig_p = sys.argv[7] if len(sys.argv) > 7 else 'public/audio26.m4a'
old = json.load(open(oldw_p))
new = json.load(open(neww_p))
vo = load(vo_p)

# the quiet frames of the reading (10 ms): a cut goes in the quietest spot near each sentence start
mono = vo.mean(1)
hop = int(0.01 * SR)
db = 20 * np.log10(np.sqrt(np.array([np.mean(mono[i:i + hop] ** 2) for i in range(0, len(mono) - hop, hop)])) + 1e-6)
thr = np.percentile(db, 90) - 30
cuts = []
for t, want in BREAKS:
    k0, k1 = int((t - 0.35) * 100), int((t + 0.05) * 100)
    k = k0 + int(np.argmin(db[k0:k1]))
    a = k
    while a > 0 and db[a - 1] < thr:
        a -= 1
    b = k
    while b < len(db) - 1 and db[b + 1] < thr:
        b += 1
    cuts.append((k * 0.01, (b - a + 1) * 0.01, want))      # cut at, the pause already there, the pause wanted


# old <-> new word pairs, by the words themselves
sm = difflib.SequenceMatcher(None, [norm(w[0]) for w in old], [norm(w[0]) for w in new], autojunk=False)
match = {}
for blk in sm.get_matching_blocks():
    for k in range(blk.size):
        match[blk.b + k] = blk.a + k


def place(tempo):
    """the reading cut at its sentence breaks: [(raw_from, raw_to, at, tempo)]"""
    pieces, at, r0 = [], 0.0, 0.0
    for c, have, want in cuts:
        pieces.append((r0, c, at, tempo))
        at += (c - r0) / tempo + max(0.0, want - have / tempo)
        r0 = c
    pieces.append((r0, len(vo) / SR, at, tempo))
    return pieces


def new_time(raw_t):
    for r0, r1, at, tp in pieces:
        if raw_t < r1 or (r0, r1, at, tp) == pieces[-1]:
            return at + (raw_t - r0) / tp


# the slowest tempo (pitch kept) that is over by LIMIT, but never slower than MAX_SLOW
MAX_SLOW = 0.94
for tempo in np.arange(MAX_SLOW, 1.0001, 0.005):
    pieces = place(tempo)
    if new_time(new[-1][2]) <= LIMIT:
        break
print(f'tempo {tempo:.3f}: the reading runs {new_time(new[0][1]):.2f}-{new_time(new[-1][2]):.2f} s')

out_v = np.zeros((int(END * SR) + SR, 2), np.float32)
tmp = out_p + '.piece.wav'
for r0, r1, at, tp in pieces:
    raw = vo[int(r0 * SR):int(r1 * SR)]
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', tmp],
                   input=raw.astype(np.float32).tobytes(), check=True)
    seg = load(tmp, f'rubberband=tempo={tp:.4f}:pitchq=quality') if tp < 0.999 else raw.copy()
    f = min(int(0.01 * SR), len(seg) // 4)
    ramp = np.linspace(0, 1, f, dtype=np.float32)[:, None]
    seg[:f] *= ramp
    seg[len(seg) - f:] *= ramp[::-1]
    a = int(round(at * SR))
    if a < 0:
        seg, a = seg[-a:], 0
    seg = seg[:max(0, len(out_v) - a)]
    out_v[a:a + len(seg)] += seg
print(f'the reading now ends at {new_time(new[-1][2]):.2f} s')

# loudness: the new voice at the old voice's level (voiced RMS of the narration)
inst = load(inst_p)
orig = load(orig_p)
n = min(len(inst), len(orig))
inst = np.vstack([inst[:n], np.zeros((max(0, len(orig) - n), 2), np.float32)])


def vrms(x):
    m = x.mean(1); fr = int(0.05 * SR)
    r = np.sqrt(np.array([np.mean(m[i:i + fr] ** 2) for i in range(0, len(m) - fr, fr)]) + 1e-12)
    return np.sqrt(np.mean(r[r > np.percentile(r, 60)] ** 2))


e = int(END * SR)
g = vrms(orig[:e] - inst[:e]) / vrms(out_v[:e])
out_v *= g
mix = orig.copy()
xf = int(0.5 * SR)
body = inst[:e] + out_v[:e]
mix[:e - xf] = body[:e - xf]
w = np.linspace(0, 1, xf, dtype=np.float32)[:, None]
mix[e - xf:e] = body[e - xf:e] * (1 - w) + orig[e - xf:e] * w
peak = np.abs(mix).max()
if peak > 0.98:
    mix *= 0.98 / peak
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', out_p],
               input=mix.astype(np.float32).tobytes(), check=True)
print(f'voice gain {20 * np.log10(g):+.1f} dB, peak {20 * np.log10(max(peak, 1e-9)):.1f} dBFS')

# the time map: old word -> the same word in the new placement, smoothed over ~2 s, kept gentle
pairs = [(old[j][1], new_time(new[i][1])) for i, j in sorted(match.items())]
pairs = np.array(pairs, dtype=float)
old_end = old[-1][2]
grid = np.arange(0.0, min(old_end, CUT_OLD - 0.5) + 0.01, 0.5)
off = []
for t in grid:
    m = np.abs(pairs[:, 0] - t) <= 0.6
    off.append(np.median(pairs[m, 1] - pairs[m, 0]) if m.any() else np.nan)
off = np.array(off)
ok = ~np.isnan(off)
off = np.interp(grid, grid[ok], off[ok])
# the picture may slow right down (to 0.4x, over prints and stills it does not show) but runs at most 1.6x;
# where the reading must catch up faster, at one of JUMPS (a cut in the original) the picture skips ahead instead
target = off.copy()
jumps = []
for i in range(1, len(off)):
    j = [c for c in JUMPS if grid[i - 1] < c <= grid[i]]
    if j and target[i] < off[i - 1] - 0.375 * 0.5:
        o1 = float(min(target[i:i + 14]))          # as far as the reading gets ahead over the next 7 s
        jumps.append((j[0], off[i - 1], o1))
        off[i] = o1
    else:
        off[i] = np.clip(target[i], off[i - 1] - 0.375 * 0.5, off[i - 1] + 1.5 * 0.5)
pts = [(0.0, 0.0)]
for t, o in zip(grid[1:], off[1:]):
    for c, o0, o1 in jumps:
        if pts[-1][0] < c <= t:
            pts.append((c, c + o0))                  # up to the cut as before
            pts.append((c + (o0 - o1), c + o0 + 0.001))  # then on from further into the next shot
            print(f'the picture skips {o0 - o1:.2f} s at {c:.2f} s')
    if t > pts[-1][0] + 0.05:
        pts.append((t, t + o))
# the narration's last shot of the original ends at CUT_OLD; its next shots carry on at their own
# time again from the first cut after the new reading has finished (the shots between are skipped)
lo, ln = pts[-1]
pts.append((CUT_OLD, CUT_OLD + (ln - lo)))
nxt = min(c for c in CUTS_AFTER if c >= pts[-1][1] + 0.3)
pts[-1] = (CUT_OLD, nxt)
pts.append((nxt + 0.001, nxt + 0.001))
pts.append((144.4, 144.4))
print(f'after the narration: the original resumes at {nxt:.2f} s; {nxt - CUT_OLD:.2f} s of its shots skipped')
warp = [[round(a * FPS, 2), round(b * FPS, 2)] for a, b in pts]
json.dump(warp, open(warp_p, 'w'))
err = [abs(np.interp(o, [p[0] for p in pts], [p[1] for p in pts]) - nw) for o, nw in pairs]
print(f'time map: {len(warp)} points; picture vs reading, median {np.median(err):.2f} s, 95% within {np.percentile(err, 95):.2f} s')
if '-v' in sys.argv:
    for (o, nw), e_ in zip(pairs, err):
        if e_ > 0.5:
            print(f'  old {o:6.2f}  new {nw:6.2f}  off by {e_:.2f}')
