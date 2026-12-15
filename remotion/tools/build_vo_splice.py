"""Swap one spoken number in audio26.m4a: "three thousand" -> "two thousand four hundred".

The original narrator's words stay; only the number is replaced, cut from a
take in a cloned narrator voice (public/vo_fix/minimax_2400.wav, supplied by the
church). The rest of the sentence ("people across all campuses and online")
moves later by the extra length of the new number, into the pause before
"Today". Only 25.0-33.3 s is rebuilt, from the music stem plus the edited
narration stem; outside that window the file is the original, sample for sample.

The new words are level-matched to the old number and given the original
narration's tone (a smoothed EQ curve from the two voices' average spectra).

usage: python3 tools/build_vo_splice.py <instrumental.wav> <vocals.wav> <out.wav> [preview_from preview_to]
"""
import sys, subprocess, numpy as np

SR = 48000
def load(p, mono=False):
    ch = 1 if mono else 2
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', str(ch), '-ar', str(SR), '-f', 'f32le', '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, ch).copy()
S = lambda t: int(round(t * SR))

inst_p, voc_p, out_p = sys.argv[1:4]
mix = load('public/audio26.m4a')
inst = load(inst_p)[:len(mix)]
voc = load(voc_p)[:len(mix)]
take = load('public/vo_fix/minimax_2400.wav', mono=True)[:, 0]

# --- cut points (found from the energy envelopes, all in quiet spots) ---------
OLD = (28.52, 29.48)               # "three thousand" in the original
NEW = (4.04, 5.62)                 # "two thousand four hundred" in the take
PAUSE = (4.86, 5.04)               # most of the take's pause after "thousand", removed
A, B = 25.0, 33.3                  # window rebuilt (both in narration pauses)
F = S(0.012)                       # crossfade at each cut

def fade(x):
    x = x.copy(); r = np.linspace(0, 1, F)
    x[:F] *= r; x[-F:] *= r[::-1]; return x

num = np.concatenate([fade(take[S(NEW[0]):S(PAUSE[0])]), fade(take[S(PAUSE[1]):S(NEW[1])])])
# overlap-add the two halves over the crossfade
h = S(PAUSE[0]) - S(NEW[0])
num = np.concatenate([num[:h - F], num[h - F:h] + num[h:h + F], num[h + F:]])

# --- tone match: smoothed spectral ratio, original narration / take -----------
def avg_spec(x, n=4096):
    fr = [x[i:i + n] * np.hanning(n) for i in range(0, len(x) - n, n // 2)]
    fr = [f for f in fr if np.sqrt((f ** 2).mean()) > 0.01]
    return np.mean([np.abs(np.fft.rfft(f)) ** 2 for f in fr], 0)
ref = voc[S(0.5):S(24.4)].mean(1)
spec_r, spec_t = avg_spec(ref), avg_spec(take)
freqs = np.fft.rfftfreq(4096, 1 / SR)
ratio = np.sqrt(spec_r / (spec_t + 1e-12))
oct_ = np.log2(np.maximum(freqs, 20))
smooth = np.array([np.median(ratio[np.abs(oct_ - o) < 1 / 6]) for o in oct_])   # 1/3-octave
smooth = np.clip(smooth / np.median(smooth[(freqs > 300) & (freqs < 3000)]), 10 ** (-9 / 20), 10 ** (9 / 20))
smooth[freqs > 15500] = smooth[np.searchsorted(freqs, 15500)]   # the take stops near 16 kHz
N = 1 << int(np.ceil(np.log2(len(num) + 4096)))
G = np.interp(np.fft.rfftfreq(N, 1 / SR), freqs, smooth)
num = np.fft.irfft(np.fft.rfft(num, N) * G, N)[:len(num)]

# --- level match to the old number (voiced parts) -----------------------------
def rms(x):
    fr = x[:len(x) // 480 * 480].reshape(-1, 480)
    e = np.sqrt((fr ** 2).mean(1)); return float(np.sqrt((e[e > e.max() * 0.25] ** 2).mean()))
old = voc[S(OLD[0]):S(OLD[1])].mean(1)
num *= rms(old) / rms(num)
num = np.stack([num, num], 1)

# --- edited narration stem over the window ------------------------------------
d = len(num) - (S(OLD[1]) - S(OLD[0]))          # samples the tail moves later
v = voc.copy()
a0, a1 = S(OLD[0]), S(OLD[1])
r = np.linspace(0, 1, F)[:, None]
tail = voc[a1:S(B) - d].copy()
tail[:F] *= r                                    # the old words fade at the joins
v[a0 - F:a0] *= r[::-1]
v[a0:S(B)] = 0
v[a0 - F:a0 - F + len(num)] += num               # new number overlaps the fade-out
v[a0 - F + len(num):a0 - F + len(num) + len(tail)] += tail[:S(B) - (a0 - F + len(num))]
assert (S(32.24) + d) / SR < 33.4, 'tail runs into "Today"'

new = inst + v
w = np.zeros(len(mix)); a, b = S(A), S(B); X = S(0.08)
w[a:b] = 1; w[a:a + X] = np.linspace(0, 1, X); w[b - X:b] = np.linspace(1, 0, X)
out = mix * (1 - w[:, None]) + new * w[:, None]

print(f'number {len(num) / SR:.2f}s (was {(a1 - a0) / SR:.2f}s); tail moves {d / SR:+.2f}s; '
      f'"online" now ends {32.24 + d / SR:.2f}s; peak {20 * np.log10(np.abs(out).max()):.2f} dBFS')
if len(sys.argv) > 5:
    out = out[S(float(sys.argv[4])):S(float(sys.argv[5]))]
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', out_p],
               input=out.astype(np.float32).tobytes(), check=True)
