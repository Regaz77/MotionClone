"""Keep the title cards off the faces: for each card, find the faces in the picture under it and
choose where the card sits (centre, lower, low or high) so that it covers the fewest of them.

  python3 tools/place_cards.py <nocards.mp4> <scale> <face_model_dir> [src/t7/card_y.json]

<nocards.mp4>  the film rendered without its cards (FilmT7 noCards), at <scale> of 1920x1080
<face_model_dir> deploy.prototxt and res10.caffemodel (OpenCV's SSD face detector)

Reads the cards from src/t7/FilmT7.tsx and the time map from src/t7/warp26.json; writes
{card start frame: drop in px below centre}, which FilmT7 reads.

  V4=1 python3 tools/place_cards.py <v4_nocards.mp4> <scale> <face_model_dir>

places the cards of V4 instead (src/v4/edit.json, ShanKikonV4NoCards; no time map) into src/v4/card_y.json.
V5=1 does the same for V5 (src/v5/edit.json, ShanKikonV5NoCards) into src/v5/card_y.json.
"""
import os
import json, re, sys
from pathlib import Path
import cv2
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
vid, scale, mdir = sys.argv[1], float(sys.argv[2]), Path(sys.argv[3])
V5 = bool(os.environ.get('V5'))
V4 = bool(os.environ.get('V4')) or V5
CUTDIR = 'v5' if V5 else 'v4' if V4 else 't7'
out = Path(sys.argv[4]) if len(sys.argv) > 4 else ROOT / 'src' / CUTDIR / 'card_y.json'

if V4:
    edit = json.load(open(ROOT / 'src' / CUTDIR / 'edit.json'))
    # the lines in the form box() reads them
    cards = [(c['a'], c['b'], c['fig'], ' '.join(repr(l[1]).replace('"', "'") for l in c['lines'])) for c in edit['cards']]
    to_new = lambda f: f
else:
    src = (ROOT / 'src' / 't7' / 'FilmT7.tsx').read_text()
    cards = [(int(a), int(b), fig, lines) for a, b, fig, lines in
             re.findall(r"\{a: (\d+), b: (\d+), fig: '([^']+)', lines: \[(.*?)\]\}", src)]
    warp = np.array(json.load(open(ROOT / 'src' / 't7' / 'warp26.json')))
    to_new = lambda f: float(np.interp(f, warp[:, 0], warp[:, 1]))

net = cv2.dnn.readNetFromCaffe(str(mdir / 'deploy.prototxt'), str(mdir / 'res10.caffemodel'))
cap = cv2.VideoCapture(vid)


def faces(n):
    cap.set(cv2.CAP_PROP_POS_FRAMES, n)
    ok, fr = cap.read()
    if not ok:
        return []
    h, w = fr.shape[:2]
    found = []
    # the whole frame, and its two halves a little closer (small faces in crowds)
    for x0, y0, x1, y1 in ((0, 0, w, h), (0, 0, w // 2 + w // 8, h), (w // 2 - w // 8, 0, w, h)):
        crop = fr[y0:y1, x0:x1]
        net.setInput(cv2.dnn.blobFromImage(cv2.resize(crop, (300, 300)), 1.0, (300, 300), (104, 177, 123)))
        det = net.forward()[0, 0]
        for c, l, t, r, b in det[:, 2:7]:
            if c < 0.55:
                continue
            bx = [(x0 + l * (x1 - x0)) / scale, (y0 + t * (y1 - y0)) / scale, (x0 + r * (x1 - x0)) / scale, (y0 + b * (y1 - y0)) / scale]
            if bx[2] - bx[0] > 18:
                found.append((bx, float(c)))
    return found


def box(fig, lines, drop):
    """the card's figure and line on the 1920x1080 frame (Cine.tsx: CineCard)"""
    size = min(300, 1400 / max(1, len(fig) * 0.72)) * 0.8
    longest = max([len(l) for l in re.findall(r"'([^']*)'", lines)] + [0])
    line = min(28, 1150 / max(1, longest * 0.9))
    w = max(len(fig) * 0.72 * size, longest * line * 0.9)
    hgt = size * 1.14 + line + 6
    cy = 540 + drop
    return [960 - w / 2 - 30, cy - hgt / 2 - 20, 960 + w / 2 + 30, cy + hgt / 2 + 20]


def overlap(a, b):
    w = max(0.0, min(a[2], b[2]) - max(a[0], b[0]))
    h = max(0.0, min(a[3], b[3]) - max(a[1], b[1]))
    return w * h


DROPS = [60, 300, 180, -290]          # centre (as before), low, lower, high: in this order of preference
# chosen on review of the film with its cards, where the detector's choice was a near thing:
# SHAN KIKON (the close shot after the prints has his chin at the centre), GIFTS (a face just above it)
# V4: 2002 (the card over the 2002 print's faces), SHAN KIKON (his chin, the close shot), THE WORD and GRACE
# (the pastor's face just above the card)
REVIEWED = ({4180: 300, 4482: 300, 4572: 300} if V5 else {380: 300, 3520: 300, 3778: 300, 3826: 300} if V4
            else {1931: 300, 2164: 300})
result = {}
for a, b, fig, lines in cards:
    n0, n1 = int(to_new(a)), int(to_new(b))
    seen = [faces(n) for n in range(n0, n1, 3)]
    score = {}
    for d in DROPS:
        cb = box(fig, lines, d)
        s = 0.0
        for fs in seen:
            for bx, c in fs:
                area = (bx[2] - bx[0]) * (bx[3] - bx[1])
                s += overlap(cb, bx) / area * min(area, 160 * 160) / (160 * 160) * c   # share of the face hidden, big faces count more
        score[d] = s / max(1, len(seen))
    best = min(DROPS, key=lambda d: (round(score[d], 2), DROPS.index(d)))
    if score[60] - score[best] < 0.04:
        best = 60
    if a in REVIEWED:
        best = REVIEWED[a]
    result[str(a)] = best
    nf = sum(len(fs) for fs in seen) / max(1, len(seen))
    print(f'{fig:20s} {a:5d}  faces/frame {nf:4.1f}  ' + '  '.join(f'{d:+4d}:{score[d]:.2f}' for d in DROPS) + f'   -> {best:+d}')
json.dump(result, open(out, 'w'), indent=0)
