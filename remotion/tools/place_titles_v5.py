"""Keep V5's captions off the faces: for each caption of tools/v5_edit.py (every word of the reading after
the opening), find the faces in the picture under it and choose where it sits (low, centre, high, or on a
blurred left or right side) so that it covers the fewest of them.

  python3 tools/place_titles_v5.py <v5_nocards.mp4> <scale> <face_model_dir>

<v5_nocards.mp4>  ShanKikonV5NoCards rendered at <scale> of 1920x1080
<face_model_dir>  deploy.prototxt and res10.caffemodel (OpenCV's SSD face detector)

Writes tools/v5_place.json ({first word's frame: place}); hand choices go in PLACE_HAND of v5_edit.py.
"""
import importlib.util
import json
import sys
from pathlib import Path

import cv2

ROOT = Path(__file__).resolve().parent.parent
vid, scale, mdir = sys.argv[1], float(sys.argv[2]), Path(sys.argv[3])
spec = importlib.util.spec_from_file_location('v5', ROOT / 'tools' / 'v5_edit.py')
v5 = importlib.util.module_from_spec(spec)
spec.loader.exec_module(v5)

net = cv2.dnn.readNetFromCaffe(str(mdir / 'deploy.prototxt'), str(mdir / 'res10.caffemodel'))
cap = cv2.VideoCapture(vid)


def faces(n):
    cap.set(cv2.CAP_PROP_POS_FRAMES, n)
    ok, fr = cap.read()
    if not ok:
        return []
    h, w = fr.shape[:2]
    found = []
    for x0, y0, x1, y1 in ((0, 0, w, h), (0, 0, w // 2 + w // 8, h), (w // 2 - w // 8, 0, w, h)):
        crop = fr[y0:y1, x0:x1]
        net.setInput(cv2.dnn.blobFromImage(cv2.resize(crop, (300, 300)), 1.0, (300, 300), (104, 177, 123)))
        det = net.forward()[0, 0]
        for c, l, t, r, b in det[:, 2:7]:
            if c < 0.5:
                continue
            bx = [(x0 + l * (x1 - x0)) / scale, (y0 + t * (y1 - y0)) / scale, (x0 + r * (x1 - x0)) / scale, (y0 + b * (y1 - y0)) / scale]
            if bx[2] - bx[0] > 16:
                found.append((bx, float(c)))
    return found


def overlap(a, b):
    w = max(0.0, min(a[2], b[2]) - max(a[0], b[0]))
    h = max(0.0, min(a[3], b[3]) - max(a[1], b[1]))
    return w * h


ORDER = ['lo', 'c', 'hi', 'l', 'r']
PENALTY = {'lo': 0, 'c': 0.02, 'hi': 0.03, 'l': 0.05, 'r': 0.05}
result = {}
for t in v5.captions(alts=True):
    seen = [faces(n) for n in range(t['a'], t['out'], 4)]
    score = {}
    for p in ORDER:
        bb = t['alts'][p]
        if p in ('l', 'r'):  # the blurred side hides what is under it too
            bb = [0, 0, 1150, 1080] if p == 'l' else [770, 0, 1920, 1080]
        sc = 0.0
        for fs in seen:
            for bx, c in fs:
                area = (bx[2] - bx[0]) * (bx[3] - bx[1])
                sc += overlap(bb, bx) / area * min(area, 160 * 160) / (160 * 160) * c
        score[p] = sc / max(1, len(seen)) + PENALTY[p]
    best = min(ORDER, key=lambda p: (round(score[p], 3), ORDER.index(p)))
    result[t['key']] = best
    words = ' '.join(w['t'] for r in t['rows'] for w in r['words'])
    print(f"{t['a']:5d} {words[:44]:44s} " + ' '.join(f'{p}:{score[p]:.2f}' for p in ORDER) + f'  -> {best}')
(ROOT / 'tools' / 'v5_place.json').write_text(json.dumps(result, indent=0))
