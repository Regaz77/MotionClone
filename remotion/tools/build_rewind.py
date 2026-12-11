#!/usr/bin/env python3
"""Footage track of the Rewind first cut -> public/rewind_footage.mp4.

Reads src/rewind/edit.json and cuts the cleaned plates into one picture
track the length of the film: each shot runs to the next one's 'at'.
The rewind is every 'step'-th frame of each segment, played backwards;
the fast-forward is a run of 'each'-frame flashes. Pages are black here
(Remotion lays look B's pages over them). Push moves, titles, the
counter and the fade-out are done in Remotion (src/rewind/FilmRewind.tsx).

Usage (from remotion/): python3 tools/build_rewind.py [WORKDIR]
"""
import json
import os
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FPS = 30000 / 1001
CUT26_FROM = 2898
PANEL = (1313, 2848)  # plate frames that carry a side panel at the left
PANEL_CROP = (296, 83, 1624, 914)
ARCHIVE_CROP = (240, 60, 1440, 960)

edit = json.load(open(os.path.join(ROOT, 'src/rewind/edit.json')))
work = sys.argv[1] if len(sys.argv) > 1 else '/tmp/rewind_build'
os.makedirs(work, exist_ok=True)
fr = lambda s: round(s * FPS)
ENC = ['-an', '-c:v', 'libx264', '-crf', '12', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-r', '30000/1001']


def source(src, f):
    """file, frame in that file, default crop"""
    if src == 'archive':
        return os.path.join(ROOT, 'public/orig_archive.mp4'), f, ARCHIVE_CROP
    if f >= CUT26_FROM:
        return os.path.join(ROOT, 'public/plate26.mp4'), f - CUT26_FROM, None
    return os.path.join(ROOT, 'public/plate.mp4'), f, PANEL_CROP if PANEL[0] <= f < PANEL[1] else None


def vf_crop(c):
    return f'crop={c[2]}:{c[3]}:{c[0]}:{c[1]},' if c else ''


def run(args):
    subprocess.run(['ffmpeg', '-v', 'error', '-y'] + args, check=True)


def seek(f):
    # input seek just before frame f: the first frame kept is f itself
    return ['-ss', f'{max(0.0, (f - 0.3) / FPS):.5f}']


def shot(out, s, n):
    if s.get('page'):
        run(['-f', 'lavfi', '-i', f'color=c=0x0B0B0D:s=1920x1080:r=30000/1001', '-frames:v', str(n)] + ENC + [out])
        return
    path, f, crop = source(s.get('src', 'p'), s['f'])
    crop = s.get('crop', crop)
    rate = s.get('rate', 1.0)
    avail = 1 if s.get('freeze') else s.get('avail', 10**6)
    vf = (f'trim=end_frame={avail},{vf_crop(crop)}scale=1920:1080:flags=lanczos,setsar=1,'
          f'setpts=(PTS-STARTPTS)/{rate},fps=30000/1001,tpad=stop_mode=clone:stop={n}')
    run(seek(f) + ['-i', path, '-vf', vf, '-frames:v', str(n)] + ENC + [out])


def rewind(out, n):
    rw = edit['rewind']
    parts = []
    for i, (src, a, b) in enumerate(rw['segs']):
        path, f, crop = source(src, a)
        p = os.path.join(work, f'rw{i:02d}.mp4')
        vf = (f'trim=end_frame={b - a},select=not(mod(n\\,{rw["step"]})),reverse,'
              f'{vf_crop(crop)}scale=1920:1080:flags=lanczos,setsar=1,setpts=N/(30000/1001)/TB')
        run(seek(f) + ['-i', path, '-vf', vf] + ENC + [p])
        parts.append(p)
    concat(parts, out, n)


def ff(out, n):
    spec = edit['ff']
    parts = []
    for i, f0 in enumerate(spec['frames']):
        path, f, crop = source('p', f0)
        p = os.path.join(work, f'ff{i:02d}.mp4')
        vf = (f'{vf_crop(crop)}scale=1920:1080:flags=lanczos,setsar=1,setpts=(PTS-STARTPTS),'
              f'fps=30000/1001,tpad=stop_mode=clone:stop={spec["each"]}')
        run(seek(f) + ['-i', path, '-vf', vf, '-frames:v', str(spec['each'])] + ENC + [p])
        parts.append(p)
    concat(parts, out, n)


def concat(parts, out, n):
    lst = out + '.txt'
    with open(lst, 'w') as fh:
        fh.writelines(f"file '{p}'\n" for p in parts)
    run(['-f', 'concat', '-safe', '0', '-i', lst, '-vf',
         f'setpts=N/(30000/1001)/TB,tpad=stop_mode=clone:stop={n}', '-frames:v', str(n)] + ENC + [out])


def frames(p):
    r = subprocess.run(['ffprobe', '-v', 'error', '-count_frames', '-select_streams', 'v',
                        '-show_entries', 'stream=nb_read_frames', '-of', 'csv=p=0', p],
                       capture_output=True, text=True, check=True)
    return int(r.stdout.strip())


shots = edit['shots']
total = fr(edit['length'])
segs = []
for i, s in enumerate(shots):
    a = fr(s['at'])
    b = fr(shots[i + 1]['at']) if i + 1 < len(shots) else total
    n = b - a
    out = os.path.join(work, f'shot{i:02d}.mp4')
    if s.get('rewind'):
        rewind(out, n)
    elif s.get('ff'):
        ff(out, n)
    else:
        shot(out, s, n)
    got = frames(out)
    assert got == n, (i, s, got, n)
    segs.append(out)
    print(f'{i:2d} {s["at"]:6.2f}s  {n:4d} frames  {s.get("f", s.get("page", "rewind" if s.get("rewind") else "ff"))}')

lst = os.path.join(work, 'all.txt')
with open(lst, 'w') as fh:
    fh.writelines(f"file '{p}'\n" for p in segs)
dst = os.path.join(ROOT, 'public/rewind_footage.mp4')
run(['-f', 'concat', '-safe', '0', '-i', lst, '-c:v', 'libx264', '-crf', '14', '-preset', 'medium',
     '-pix_fmt', 'yuv420p', '-r', '30000/1001', '-g', '30', '-an', '-movflags', '+faststart', dst])
print('wrote', dst, frames(dst), 'frames, want', total)
