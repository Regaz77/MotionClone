"""Synthesised sound design for the film — every sound generated here,
no samples. Writes public/sfx.wav (48 kHz stereo, full film length).
Usage: python make_sfx.py OUT.wav"""
import sys, numpy as np
from scipy import signal
from scipy.io import wavfile
SR = 48000
FPS = 30000/1001
N = int(round(4298/FPS*SR))
rng = np.random.default_rng(7)
out = np.zeros((N, 2))
db = lambda d: 10**(d/20)
t_ = lambda n: np.arange(n)/SR

def place(x, frame, gain_db, pan=0.0):
    i = int(round(frame/FPS*SR))
    if x.ndim == 1:
        l, r = np.cos((pan+1)*np.pi/4), np.sin((pan+1)*np.pi/4)
        x = np.stack([x*l*1.414, x*r*1.414], 1)
    n = min(len(x), N-i)
    if n > 0: out[i:i+n] += x[:n]*db(gain_db)

def norm(x): return x/np.max(np.abs(x)+1e-9)

def sweep_noise(dur, f0, f1, f2, q=1.4):
    """noise through a band whose centre glides f0 -> f1 -> f2 (STFT mask)"""
    n = int(dur*SR); x = rng.standard_normal(n)
    f, tt, Z = signal.stft(x, SR, nperseg=1024)
    u = tt/tt[-1]
    fc = np.where(u < 0.55, f0*(f1/f0)**(u/0.55), f1*(f2/f1)**((u-0.55)/0.45))
    lf = np.log(np.maximum(f, 20))[:, None]; lc = np.log(fc)[None, :]
    Z *= np.exp(-((lf-lc)**2)/(2*(0.42/q)**2))
    _, y = signal.istft(Z, SR, nperseg=1024)
    return norm(y[:n])

def env(n, a, r, shape=2.0):
    t = np.linspace(0, 1, n)
    e = np.minimum(1, t/a) * np.clip((1-t)/(1-a+1e-9), 0, 1)**shape if r else np.minimum(1, t/a)
    return e

def whoosh(dur=0.75, lo=260, hi=2600, end=700):
    y = sweep_noise(dur, lo, hi, end) * env(int(dur*SR), 0.5, 1, 1.6)
    n = len(y); pan = np.linspace(-0.6, 0.6, n)
    l, r = np.cos((pan+1)*np.pi/4), np.sin((pan+1)*np.pi/4)
    return np.stack([y*l, y*r], 1)*1.4

def air(dur=0.5):
    y = sweep_noise(dur, 1800, 5200, 3000, q=1.0) * env(int(dur*SR), 0.35, 1, 2.2)
    return y

def tick(dur=0.06):
    n = int(dur*SR); t = t_(n)
    y = np.sin(2*np.pi*2400*t)*np.exp(-t*90) + 0.4*rng.standard_normal(n)*np.exp(-t*220)
    b, a = signal.butter(2, [900, 7000], 'bandpass', fs=SR)
    return norm(signal.lfilter(b, a, y))

def boom(dur=2.6, f0=62, f1=34):
    n = int(dur*SR); t = t_(n)
    ph = 2*np.pi*np.cumsum(f1 + (f0-f1)*np.exp(-t*3.5))/SR
    body = np.sin(ph)*np.exp(-t*1.7)
    b, a = signal.butter(2, 900, fs=SR)
    hit = signal.lfilter(b, a, rng.standard_normal(n))*np.exp(-t*28)*0.5
    y = norm(body+hit) * np.minimum(1, t/0.008)
    return y

def shimmer(dur=3.2, base=880):
    n = int(dur*SR); t = t_(n)
    y = np.zeros(n)
    for k, (m, a) in enumerate([(1, 1), (2.01, .6), (2.99, .45), (4.2, .3), (5.43, .2), (6.8, .12)]):
        for det in (-0.6, 0.6):
            y += a*np.sin(2*np.pi*(base*m+det*(k+1))*t + k)
    y *= np.minimum(1, t/0.35)*np.exp(-t*1.2)
    trem = 1 + 0.15*np.sin(2*np.pi*5.2*t)
    return norm(y*trem)

def riser(dur=1.6):
    n = int(dur*SR); t = t_(n); u = t/dur
    y = sweep_noise(dur, 300, 2400, 5200, q=0.9)*(u**2.2)
    ph = 2*np.pi*np.cumsum(180*(1+3*u**2))/SR
    y = y + 0.35*np.sin(ph)*(u**2.5)
    return norm(y)

# ---- the cue sheet (frames are the film's own) ----------------------
# opening: a low swell and a bloom of light under the title
place(boom(3.2, 54, 30), 2, -12)
place(shimmer(3.6, 660), 10, -24)
# page arrivals and exits — the slit of light
for fr in [56, 165, 256, 434, 627, 986, 1149, 2445]:
    place(whoosh(0.8), fr-6, -15)
for fr in [325, 549]:  # quick arrivals (10-frame slit)
    place(whoosh(0.55, 320, 3000, 900), fr-4, -16)
for fr in [373, 581, 746, 1313, 2543]:  # exits through the page
    place(whoosh(0.75, 2200, 900, 300), fr-4, -17)
# archive strip: a light shutter tick per frame wiped in
for fr in [332, 339, 344, 350, 358, 363, 368]:
    place(tick(), fr, -27, pan=rng.uniform(-0.4, 0.4))
# the attendance count: a riser into the number, a soft landing
place(riser(1.5), 808-45, -20)
place(boom(1.8, 70, 42), 856, -16)
place(shimmer(2.2, 990), 856, -28)
# captions: a breath of air under each new name
for fr in [1313, 1676, 1931, 2078, 2134, 2164, 2242, 2365, 2397, 2421, 2546, 2639, 3005, 3174, 3266, 3342, 3410, 3449]:
    place(air(0.45), fr, -27, pan=-0.35)
# the end mark
place(riser(1.1), 4195-28, -24)
place(boom(3.4, 58, 30), 4201, -11)
place(shimmer(4.0, 740), 4203, -22)

peak = np.max(np.abs(out)); print('peak dBFS', 20*np.log10(peak))
wavfile.write(sys.argv[1], SR, (np.clip(out, -1, 1)*32767).astype(np.int16))
