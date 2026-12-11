"""Clean plate for the 2026 cut, frames 2898-4327 (everything before 2898 is
identical to the original cut, so public/plate.mp4 is reused there).

The 2026 cut keeps the original's burned-in lower thirds on two new clips
(A RIVER OF GRACE, THOUSANDS OF PEOPLE), each over the original's dark side
panel, and its SHAN KIKON watermark on three shots. Captions are removed with
the v3 inpainting (tools/build_plate_v3.py: thin bright strokes in text-line
boxes plus strokes that hold still across neighbouring frames, and the yellow
bar), the watermark with delogo. Frames 3088-3093 are a six-frame leftover of
the original's "IN A SMALL ROOM" flash to white; frame 3087 is held over them.

Usage: python build_plate_2026.py CUT_2026.mp4 public/plate26.mp4 [--test f1,f2,... SHEET.jpg]
Writes frames 2898..4326 of the cut as frames 0..1428 of the output (video only).
"""
import subprocess
import sys
from pathlib import Path

import cv2
import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
import build_plate_v3 as V  # noqa: E402

A, B = 2898, 4327                 # to the last frame: the cut's own SK ending plays as it is
CAPS = [(3264, 3298), (3332, 3371)]          # burned captions in the 2026 cut (whole shots)
WATERMARK = [(3264, 3298), (3332, 3371), (3969, 3987)]
STATIC = {}
GLYPH = {}
HOLD = {n: 3087 for n in range(3088, 3094)}
FPS = 30000 / 1001
Y0, Y1, X0, X1 = V.Y0, V.Y1, V.X0, V.X1
WIN = V.WIN


def in_caps(n):
    return any(a - 2 <= n < b + 2 for a, b in CAPS)


def masks(src):
    """pass 1: per-frame caption masks and stroke maps inside the caption shots"""
    cap = cv2.VideoCapture(src)
    full, ring, crops, bar = {}, {}, {}, {}
    lo = min(a for a, _ in CAPS) - WIN
    hi = max(b for _, b in CAPS) + WIN
    cap.set(cv2.CAP_PROP_POS_FRAMES, lo)
    for n in range(lo, hi + 1):
        ok, f = cap.read()
        if not ok:
            break
        if in_caps(n):
            m, st = V.frame_mask(f[Y0:Y1, X0:X1])
            full[n], ring[n] = m, st
            hsv = cv2.cvtColor(f[Y0:Y1, X0:X1], cv2.COLOR_BGR2HSV)
            crops[n] = f[Y0:Y1, X0:X1].copy()
            bar[n] = (hsv[..., 0] > 10) & (hsv[..., 0] < 38) & (hsv[..., 1] > 55) & (hsv[..., 2] > 105)
            bar[n][:, 160:] = False
    # The captions hold still for their whole shot while the footage moves:
    # a pixel that is white and does not change through the shot, in the strip
    # right of the yellow bar and level with it, is a letter. This traces the
    # glyphs themselves, so the fill stays inside the letter shapes.
    for a, b in CAPS:
        ks = [k for k in range(a + 8, b - 3) if k in crops]
        stack = np.stack([crops[k] for k in ks]).astype(np.float32)
        med = np.median(stack, 0)
        spread = np.abs(stack - med).mean(0).max(-1)
        hsv = cv2.cvtColor(med.astype(np.uint8), cv2.COLOR_BGR2HSV)
        gray = cv2.cvtColor(med.astype(np.uint8), cv2.COLOR_BGR2GRAY)
        thin = cv2.morphologyEx(gray, cv2.MORPH_TOPHAT, cv2.getStructuringElement(cv2.MORPH_RECT, (45, 45))) > 45
        glyph = (hsv[..., 2] > 150) & (hsv[..., 1] < 80) & (spread < 9) & thin
        GLYPH[(a, b)] = glyph
        ys, xs = np.where(np.mean([bar[k] for k in ks], 0) > 0.9)
        band = np.zeros_like(glyph)
        band[ys.min():ys.max() + 1, xs.max() + 1:] = True
        g = cv2.dilate((glyph & band).astype(np.uint8), np.ones((3, 3), np.uint8), iterations=3)
        g[max(ys.min() - 6, 0):ys.max() + 7, max(xs.min() - 6, 0):xs.max() + 7] = 1   # the bar
        STATIC[(a, b)] = g * 255
    return full, ring


def clean(n, f, full, ring):
    if n in full:
        # votes only from frames of the same shot, so a cut never leaks strokes in
        shot = next((a, b) for a, b in CAPS if a - 2 <= n < b + 2)
        ks = [k for k in range(n - WIN, n + WIN + 1) if k in ring and shot[0] <= k < shot[1]] or [n]
        votes = sum(ring[k].astype(np.uint8) for k in ks)
        if shot[0] + 8 <= n < shot[1] - 3:
            m = STATIC[shot]                     # the caption at rest: its letters only
        else:                                    # fading in or out (and the last title's ghost)
            m = V.final_mask(full[n], votes, len(ks)) | STATIC[shot]
        if m.any():
            f[Y0:Y1, X0:X1] = cv2.inpaint(f[Y0:Y1, X0:X1], m, 7, cv2.INPAINT_TELEA)
    return f


def delogo_expr():
    on = '+'.join(f'between(n,{a - A},{b - A - 1})' for a, b in WATERMARK)
    return f"delogo=x=1596:y=2:w=318:h=58:enable='{on}'"


def read_frames(src, frames):
    cap = cv2.VideoCapture(src)
    out = {}
    for n in sorted(frames):
        cap.set(cv2.CAP_PROP_POS_FRAMES, n)
        ok, f = cap.read()
        out[n] = f
    return out


if __name__ == '__main__':
    SRC = sys.argv[1]
    full, ring = masks(SRC)
    if sys.argv[2] == '--test':
        fw = [int(x) for x in sys.argv[3].split(',')]
        rows = []
        for n, f in read_frames(SRC, fw).items():
            o = clean(n, f.copy(), full, ring)
            rows.append(np.hstack([cv2.resize(f[480:], (720, 240)), cv2.resize(o[480:], (720, 240))]))
        cv2.imwrite(sys.argv[4], np.vstack(rows), [cv2.IMWRITE_JPEG_QUALITY, 85])
        sys.exit()
    OUT = sys.argv[2]
    enc = subprocess.Popen(['ffmpeg', '-hide_banner', '-v', 'warning', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24',
                            '-s', '1920x1080', '-r', '30000/1001', '-i', '-', '-vf', delogo_expr(),
                            '-c:v', 'libx264', '-preset', 'fast', '-crf', '15', '-pix_fmt', 'yuv420p', '-g', '30',
                            '-movflags', '+faststart', OUT], stdin=subprocess.PIPE)
    cap = cv2.VideoCapture(SRC)
    cap.set(cv2.CAP_PROP_POS_FRAMES, A)
    kept = {}
    for n in range(A, B):
        ok, f = cap.read()
        if not ok:
            sys.exit(f'short read at {n}')
        if n in HOLD.values():
            kept[n] = f.copy()
        if n in HOLD:
            f = kept[HOLD[n]].copy()
        f = clean(n, f, full, ring)
        enc.stdin.write(f.tobytes())
    enc.stdin.close()
    enc.wait()
    print('PLATE_2026_DONE', enc.returncode)
