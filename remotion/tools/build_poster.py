#!/usr/bin/env python3
"""The two-colour poster cut-outs of V6 (the bold version): Kohima's roofs and Dzukou's hills, from the film's own aerials.

Writes public/v6/poster_city.png and poster_hills.png (1920x1080, transparent above the skyline).
"""
import subprocess
from pathlib import Path

import cv2
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
PUB = ROOT / 'public'
YEL, RED, INK = (27, 162, 245), (58, 36, 240), (8, 6, 6)          # BGR


def frame(src, t):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(t), '-i', str(PUB / src), '-frames:v', '1', '-vf', 'scale=1920:1080',
                        '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(r, np.uint8).reshape(1080, 1920, 3).copy()


def lit(g, size, off, clean):
    """what is brighter than the ground around it, without the specks"""
    m = ((g.astype(np.float32) - cv2.GaussianBlur(g, (0, 0), size)) > off).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(m, connectivity=4)
    return np.isin(lab, np.where(st[:, 4] >= clean)[0][1:])


def city():
    im = frame('v4/kohima.mp4', 1.5)
    # nearer: the roofs large enough to read
    im = cv2.resize(im[330:1080, 330:1663], (1920, 1080), interpolation=cv2.INTER_CUBIC)
    im = cv2.bilateralFilter(im, 9, 40, 9)
    g = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY)
    hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV)
    roof = ((hsv[..., 0] < 10) | (hsv[..., 0] > 168)) & (hsv[..., 1] > 95) & (hsv[..., 2] > 85)
    out = np.zeros((1080, 1920, 4), np.uint8)
    out[..., :3] = INK
    y = lit(g, 26, 20, 40)
    out[y, :3] = YEL
    r = cv2.morphologyEx(roof.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)) > 0
    out[r, :3] = RED
    # the skyline: an arc over the frame, its edge broken by whole buildings standing across it
    X, Y = np.meshgrid(np.arange(1920), np.arange(1080))
    arc = Y > 300 + ((X - 960) / 960.0) ** 2 * 190
    n, lab, st, cen = cv2.connectedComponentsWithStats((y | r).astype(np.uint8), connectivity=8)
    a = arc.copy()
    for k in range(1, n):
        x0, y0, w, h, ar = st[k]
        foot = 300 + ((x0 + w / 2 - 960) / 960.0) ** 2 * 190
        if y0 < foot < y0 + h + 34 and ar > 60 and h < 170 and w < 220:
            a[max(0, y0):y0 + h, x0:x0 + w] |= lab[y0:y0 + h, x0:x0 + w] == k
    out[..., 3] = a * 255
    return out


def hills():
    im = frame('v4/dzukou.mp4', 5)
    im = cv2.bilateralFilter(im, 11, 40, 11)
    g = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY)
    hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV)
    sky = ((hsv[..., 1] < 105) & (hsv[..., 2] > 150)).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(sky, connectivity=4)
    top = np.unique(lab[0])
    sky = np.isin(lab, top[top > 0])
    land = cv2.morphologyEx((~sky).astype(np.uint8), cv2.MORPH_OPEN, np.ones((7, 7), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(land)
    land = lab == (1 + int(st[1:, 4].argmax()))
    out = np.zeros((1080, 1920, 4), np.uint8)
    out[..., :3] = INK
    ridge = lit(g, 34, 9, 160)
    fine = lit(g, 5, 5.5, 26)
    out[ridge, :3] = YEL
    out[(fine & ~ridge), :3] = YEL
    # the deepest slopes catch the red
    lo = cv2.GaussianBlur(g, (0, 0), 3)
    red = lit(g, 12, 6, 60) & (lo < 70)
    out[red, :3] = RED
    edge = land & ~(cv2.erode(land.astype(np.uint8), np.ones((9, 9), np.uint8)) > 0)
    out[edge, :3] = YEL
    out[..., 3] = land * 255
    return out


(PUB / 'v6').mkdir(exist_ok=True)
for name, im in (('city', city()), ('hills', hills())):
    im[..., 3] = cv2.GaussianBlur(im[..., 3], (0, 0), 0.8)
    cv2.imwrite(str(PUB / 'v6' / f'poster_{name}.png'), im)
    print(name, im.shape, round(float((im[..., 3] > 0).mean()), 2))
