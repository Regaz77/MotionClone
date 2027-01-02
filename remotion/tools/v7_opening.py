#!/usr/bin/env python3
"""The client's Dzukou opening (public/v7/dzukou_opening_client.mp4, 90 frames) spread over the 118 frames the first words
need, as public/v7/opening.mp4. The clip slides sideways in steps of whole pixels and stands still between them: each
frame is laid on one even slide and dissolves into the next, so it glides. Nothing in the picture is changed."""
import subprocess
from pathlib import Path

import cv2
import numpy as np

V7 = Path(__file__).resolve().parent.parent / 'public' / 'v7'
OUT = 118                                     # as OPEN in v7_retime.py
r = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(V7 / 'dzukou_opening_client.mp4'), '-vf', 'scale=in_color_matrix=bt709:in_range=tv:flags=accurate_rnd+full_chroma_int+bicubic,format=bgr24',
                    '-f', 'rawvideo', '-'], capture_output=True, check=True).stdout     # untagged HD: the browser reads it as bt709, OpenCV would not
F = list(np.frombuffer(r, np.uint8).reshape(-1, 1080, 1920, 3))
g = [cv2.cvtColor(f, cv2.COLOR_BGR2GRAY) for f in F]
# the frames that bring something new
key = [0] + [i for i in range(1, len(F)) if cv2.absdiff(g[i], g[i - 1]).mean() > 0.6 or (i < 44 and i % 3 == 0)]
cl = cv2.createCLAHE(6, (12, 8))
sift, bf = cv2.SIFT_create(3000), cv2.BFMatcher()
feat = lambda i: sift.detectAndCompute(cl.apply(cv2.GaussianBlur(g[i], (3, 3), 0)), None)
kr, dr = feat(len(F) - 1)
at = {}
for i in key:
    k, d = feat(i)
    if d is None or len(k) < 50:
        continue
    q = [a for a, b in bf.knnMatch(d, dr, k=2) if a.distance < 0.7 * b.distance]
    if len(q) < 60:
        continue
    v = np.array([np.subtract(kr[a.trainIdx].pt, k[a.queryIdx].pt) for a in q])
    v = v[(np.abs(v[:, 1]) < 4) & (np.abs(v[:, 0]) < 40)]
    at[i] = np.median(v, 0)
ks = sorted(at)
px, py = (np.polyfit(ks, [at[i][n] for i in ks], 1) for n in (0, 1))
off = {i: at.get(i, np.array([np.polyval(px, i), np.polyval(py, i)])) for i in key}
print(len(key), 'new frames; slide', px.round(3), 'furthest from even', max(abs(at[i][0] - np.polyval(px, i)) for i in ks if i > 10).round(2), 'px')
p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', '1920x1080', '-r', '30000/1001', '-i', '-',
                      '-vf', 'scale=out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int+bicubic,format=yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709',
                      '-color_trc', 'bt709', '-color_range', 'tv', '-c:v', 'libx264', '-crf', '10', '-g', '10', str(V7 / 'opening.mp4')], stdin=subprocess.PIPE)
for j in range(OUT + 6):
    s = min(j / (OUT - 1), 1.0) * (len(F) - 1)
    a = max(i for i in key if i <= s)
    b = min((i for i in key if i > s), default=a)
    T = np.array([np.polyval(px, s), np.polyval(py, s)])
    lay = lambda i: cv2.warpAffine(F[i], np.float32([[1, 0, off[i][0] - T[0]], [0, 1, off[i][1] - T[1]]]), (1920, 1080), flags=cv2.INTER_CUBIC,
                                   borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
    w = 0 if a == b else (s - a) / (b - a)
    x = lay(a) * (1 - w) + (lay(b) * w if w else 0)
    p.stdin.write(np.clip(x + 0.5, 0, 255).astype(np.uint8).tobytes())
p.stdin.close()
p.wait()
