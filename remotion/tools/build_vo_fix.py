"""Replace one narration sentence in audio26.m4a without touching the music.

The original sentence (25.16-32.24 s) says the weekly attendance is more than
3,000. Between 25.0 and 33.3 s (both points sit in pauses of the narration)
the mix is rebuilt from the instrumental stem (separated with audio-separator,
Kim_Vocal_2) plus the new line, level-matched to the original narration, with
short crossfades; everything outside that window is the original file, sample
for sample.

usage: python3 tools/build_vo_fix.py <instrumental.wav> <vocals.wav> <take.mp3> <out.wav> [preview_from preview_to]
"""
import sys, subprocess, numpy as np

SR = 48000
def load(p):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).copy()

inst_p, voc_p, take_p, out_p = sys.argv[1:5]
mix = load('public/audio26.m4a')
inst = load(inst_p)[:len(mix)]
voc = load(voc_p)[:len(mix)]
take = load(take_p)

A, B = 25.0, 33.3            # window rebuilt (both in narration pauses)
OLD = (25.16, 32.24)         # the old sentence
AT = 25.16                   # new line starts where the old one did
XF = int(0.08 * SR)

def rms(x):
    x = x[np.abs(x).max(1) > 1e-4]
    return float(np.sqrt((x ** 2).mean()))
old_v = voc[int(OLD[0] * SR):int(OLD[1] * SR)]
take = take * (rms(old_v) / rms(take))

new = inst.copy()
s = int(AT * SR)
n = min(len(take), len(new) - s)
new[s:s + n] += take[:n]
assert AT + len(take) / SR < B, 'take runs past the window'

w = np.zeros(len(mix))
a, b = int(A * SR), int(B * SR)
w[a:b] = 1
w[a:a + XF] = np.linspace(0, 1, XF)
w[b - XF:b] = np.linspace(1, 0, XF)
out = mix * (1 - w[:, None]) + new * w[:, None]

if len(sys.argv) > 6:
    f, t = float(sys.argv[5]), float(sys.argv[6])
    out = out[int(f * SR):int(t * SR)]
peak = np.abs(out).max()
print('peak', round(float(20 * np.log10(peak)), 2), 'dBFS; take', round(len(take) / SR, 2), 's')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', out_p],
               input=out.astype(np.float32).tobytes(), check=True)
