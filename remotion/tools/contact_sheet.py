"""Review contact sheets of a render (low-res copy is enough).

  python3 tools/contact_sheet.py <video.mp4> cards <outdir>            # four frames of every card, 4 cards a sheet
  python3 tools/contact_sheet.py <video.mp4> <step> <outdir> <from> <to>   # every <step> frames, 24 a sheet

The video is at half scale (the sheets assume 960x540 frames or any 16:9 size; they are resized).
`cards` reads the CARDS in src/t7/FilmT7.tsx and maps them through src/t7/warp26.json.
Used to check, as a professional would, that no caption sits on a main face.
"""
import json, re, sys
from pathlib import Path
import cv2
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
vid, mode, outdir = sys.argv[1], sys.argv[2], sys.argv[3]
warp = np.array(json.load(open(ROOT / 'src/t7/warp26.json')))
tn = lambda f: float(np.interp(f, warp[:, 0], warp[:, 1]))
cap = cv2.VideoCapture(vid)
Path(outdir).mkdir(parents=True, exist_ok=True)


def grab(n):
    cap.set(cv2.CAP_PROP_POS_FRAMES, int(n))
    ok, fr = cap.read()
    if not ok:
        fr = np.zeros((540, 960, 3), np.uint8)
    fr = cv2.resize(fr, (480, 270))
    cv2.putText(fr, f'{int(n)} {n / 29.97:.1f}s', (6, 20), 0, 0.55, (0, 255, 255), 2)
    return fr


def save(frames, name, cols=4):
    while len(frames) % cols:
        frames.append(np.zeros_like(frames[0]))
    rows = [np.hstack(frames[i:i + cols]) for i in range(0, len(frames), cols)]
    cv2.imwrite(f'{outdir}/{name}.jpg', np.vstack(rows), [cv2.IMWRITE_JPEG_QUALITY, 80])


if mode == 'cards':
    src = (ROOT / 'src/t7/FilmT7.tsx').read_text()
    cards = re.findall(r"\{a: (\d+), b: (\d+), fig: '([^']+)'", src)
    for i in range(0, len(cards), 4):
        fr = []
        for a, b, fig in cards[i:i + 4]:
            n0, n1 = tn(int(a)), tn(int(b))
            fr += [grab(n0 + (n1 - n0) * k) for k in (0.25, 0.5, 0.75, 0.95)]
        save(fr, f'cards_{i // 4:02d}')
else:
    step, n0, n1 = int(mode), int(sys.argv[4]), int(sys.argv[5])
    ns = list(range(n0, n1, step))
    for i in range(0, len(ns), 24):
        save([grab(n) for n in ns[i:i + 24]], f'all_{ns[i]:05d}')
