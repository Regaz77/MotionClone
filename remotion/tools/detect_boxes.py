import json, subprocess, sys
import numpy as np

SRC = "/tmp/claude-0/s/288308348316/scratchpad/src_video/original.mp4"
TL  = "/home/user/MotionClone/remotion/tools/timeline.json"
W,H = 1920,1080

def frame_gray(t):
    p = subprocess.run(["ffmpeg","-hide_banner","-v","error","-ss",f"{t:.3f}","-i",SRC,
                        "-frames:v","1","-vf","format=gray","-f","rawvideo","-pix_fmt","gray","-"],
                       capture_output=True)
    a = np.frombuffer(p.stdout, dtype=np.uint8)
    if a.size < W*H: return None
    return a[:W*H].reshape(H,W)

def static_text_mask(a, b, thr=212, n=14, margin=0.12):
    span = b-a
    ts = [a + span*(margin + (1-2*margin)*i/(n-1)) for i in range(n)]
    acc = None
    for t in ts:
        g = frame_gray(t)
        if g is None: continue
        m = g > thr
        acc = m if acc is None else (acc & m)
    return acc

def bbox(mask, x0,y0,x1,y1, minrun=3):
    sub = mask[y0:y1, x0:x1]
    cols = sub.sum(axis=0); rows = sub.sum(axis=1)
    cx = np.where(cols >= minrun)[0]; ry = np.where(rows >= minrun)[0]
    if cx.size==0 or ry.size==0: return None
    return (x0+int(cx[0]), y0+int(ry[0]), x0+int(cx[-1])+1, y0+int(ry[-1])+1)

tl = json.load(open(TL))
out = {}
for t in tl["titles"]:
    if t["kind"] != "lower":
        continue
    m = static_text_mask(t["a"], t["b"])
    if m is None: 
        print(t["id"], "no mask"); continue
    bb = bbox(m, 200, 600, 1900, 980)
    out[t["id"]] = bb
    print(f'{t["id"]:5s} {t["a"]:7.2f}-{t["b"]:7.2f}  bbox={bb}  "{t.get("kicker","")}" | {t["lines"]}')
json.dump(out, open("/home/user/MotionClone/remotion/tools/boxes.json","w"), indent=1)
