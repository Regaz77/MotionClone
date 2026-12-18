"""Lay a new full narration over the 2026 soundtrack, phrase by phrase, at the
moments the original narrator said the same words, so every title card in the
film still lands on its word.

  python3 tools/build_vo_place.py <inst.wav> <old_words.json> <new_vo> <new_words.json> <out.wav>

<inst.wav>       the music with the old voice taken out, from 0 s (44.1 kHz)
<old_words.json> [[word, start, end], ...] for the original narration (speech recognition)
<new_vo>         the new narration, one file
<new_words.json> the same for the new narration
<out.wav>        the soundtrack: music + new voice up to END, the original from END on

The new narration is cut into phrases at its own pauses. Each phrase starts
where the original said its first matching word (minus that word's offset in
the phrase), and never before the previous phrase has finished. Nothing is
stretched or pitched. After END (the narration is over) the original soundtrack
is kept sample for sample, joined with a short crossfade.
"""
import sys, json, difflib, subprocess
import numpy as np

SR = 44100
END = 125.0      # the old narration ends ~123.9 s; the original runs on from END
GAP = 0.16       # a pause at least this long ends a phrase


def load(p):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).copy()


def norm(w):
    w = w.upper()
    return {'CAMPASSES': 'CAMPUSES', 'COHEMA': 'KOHIMA', 'KOHEMA': 'KOHIMA'}.get(w, w)


inst_p, oldw_p, vo_p, neww_p, out_p = sys.argv[1:6]
orig_p = sys.argv[6] if len(sys.argv) > 6 else 'public/audio26.m4a'
old = json.load(open(oldw_p))
new = json.load(open(neww_p))
inst, vo, orig = load(inst_p), load(vo_p), load(orig_p)

# match the words of the two readings
sm = difflib.SequenceMatcher(a=[norm(w[0]) for w in old], b=[norm(w[0]) for w in new], autojunk=False)
match = {}
for blk in sm.get_matching_blocks():
    for k in range(blk.size):
        match[blk.b + k] = blk.a + k

# the quiet spots of the new reading (from its loudness, 10 ms steps): dips at
# least 60 ms long and 30 dB under its loud speech. Real pauses are >= GAP long.
mono = vo.mean(1)
hop = int(0.01 * SR)
db = 20 * np.log10(np.sqrt(np.array([np.mean(mono[i:i + hop] ** 2) for i in range(0, len(mono) - hop, hop)])) + 1e-6)
quiet = db < np.percentile(db, 90) - 30
sil = []
i = 0
while i < len(quiet):
    if quiet[i]:
        j = i
        while j < len(quiet) and quiet[j]:
            j += 1
        if (j - i) * 0.01 >= 0.06:
            sil.append((i * 0.01, j * 0.01))
        i = j
    else:
        i += 1

# chunks of speech between the quiet spots; a chunk with no word start joins the one before
chunks = []   # [start, end, gap before, [word indices]]
t0 = 0.0
edges = [(a, b) for a, b in sil] + [(len(vo) / SR, len(vo) / SR)]
prev_quiet = (0.0, 0.0)
for a, b in edges:
    if a - prev_quiet[1] > 0.02:
        ws = [k for k, w in enumerate(new) if prev_quiet[1] - 0.05 <= w[1] < a]
        c = [prev_quiet[1], a, prev_quiet[1] - prev_quiet[0], ws]
        if not ws and chunks:
            chunks[-1][1] = a
        else:
            chunks.append(c)
    prev_quiet = (a, b)

out_v = np.zeros((int(END * SR) + SR, 2), np.float32)
prev_end = 0.0
report = []
for s0, s1, gap, ws in chunks:
    s0 = max(0.0, s0 - 0.03); s1 = min(len(vo) / SR, s1 + 0.03)
    anchor = None
    for i in ws:
        if i in match:
            anchor = old[match[i]][1] - (new[i][1] - s0)
            break
    gap = max(0.0, gap - 0.06)                               # the 30 ms pads already hold some of it
    natural = prev_end + gap
    if prev_end == 0.0:
        lo, hi = 0.0, 1e9
    else:
        lo = prev_end                                        # pauses may shrink to the pads (60 ms)
        hi = natural + (1.5 if gap >= GAP else 0.08)         # and grow a lot only at real pauses
    want = anchor if anchor is not None else natural
    at = min(max(want, lo), hi)
    seg = vo[int(s0 * SR):int(s1 * SR)].copy()
    n = len(seg); f = min(int(0.012 * SR), n // 4)
    ramp = np.linspace(0, 1, f, dtype=np.float32)[:, None]
    seg[:f] *= ramp; seg[n - f:] *= ramp[::-1]
    a = int(at * SR)
    if a + n > len(out_v):
        seg = seg[:len(out_v) - a]; n = len(seg)
    out_v[a:a + n] += seg
    prev_end = at + n / SR
    report.append((at, at - want, ' '.join(new[i][0] for i in ws)))

# loudness: the new voice at the old voice's level (voiced RMS of the narration)
def vrms(x):
    m = x.mean(1); fr = int(0.05 * SR)
    r = np.sqrt(np.array([np.mean(m[i:i + fr] ** 2) for i in range(0, len(m) - fr, fr)]) + 1e-12)
    return np.sqrt(np.mean(r[r > np.percentile(r, 60)] ** 2))

old_voice = orig[:int(END * SR)] - inst[:int(END * SR)]
g = vrms(old_voice) / vrms(out_v[:int(END * SR)])
out_v *= g

L = len(orig)
mix = orig.copy()
e = int(END * SR); xf = int(0.5 * SR)
body = inst[:e] + out_v[:e]
mix[:e - xf] = body[:e - xf]
w = np.linspace(0, 1, xf, dtype=np.float32)[:, None]
mix[e - xf:e] = body[e - xf:e] * (1 - w) + orig[e - xf:e] * w
peak = np.abs(mix).max()
if peak > 0.98:
    mix *= 0.98 / peak

subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', out_p],
               input=mix.astype(np.float32).tobytes(), check=True)
late = [r for r in report if r[1] > 0.25]
print(f'{len(chunks)} chunks, voice gain {20*np.log10(g):+.1f} dB, peak {20*np.log10(peak):.1f} dBFS')
print('phrases placed late (> 0.25 s after their old moment):')
for at, d, t in late:
    print(f'  {at:7.2f}  +{d:.2f}s  {t}')
print('last phrase ends at', round(prev_end, 2))
