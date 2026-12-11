#!/usr/bin/env python3
"""Lay look B's finished picture, its music and every sound effect out as a
HyperFrames project (../hyperframes-finish), so the sound can be edited clip by
clip in the HyperFrames desktop app and the film rendered by HyperFrames.

    python3 tools/build_hf_finish.py [FILM.mp4]

With CUT=2026 it lays out the 2026 re-cut (its music and cues) instead.
FILM defaults to out/SHAN_KIKON_INTRO_B_v2.mp4, or out/SHAN_KIKON_INTRO_B26.mp4
for CUT=2026 (the Remotion render; its own
audio is ignored). The cues are build_sfx.py's: the same sounds, times and
levels. Each cue is baked once (trim, speed, fades, 9 kHz low-pass, pan) into
assets/sfx/, then placed as its own <audio> clip; the effects share one bus,
"sfx", with a small room reverb. The music ducks under the big moments through
a volume automation lane, and fades with the picture at the end.
"""
import hashlib
import html
import json
import shutil
import subprocess
import sys
from pathlib import Path

import numpy as np
import soundfile as sf

sys.path.insert(0, str(Path(__file__).resolve().parent))
import build_sfx as B  # noqa: E402

ROOT = B.ROOT
PROJ = ROOT.parent / 'hyperframes-finish'
FPS = B.FPS
N_FRAMES = B.FILM_FRAMES
DUR = N_FRAMES / FPS


def baked(c):
    """the cue's sound, processed as build_sfx does before its level is set"""
    x, _ = B.render(c)
    raw_loud = B.loudest_100ms_db(x)
    pk = B.peak_time(x)
    y = B.soften(x, c['align'], pk, c.get('fade'))
    if c.get('pan') in ('lr', 'rl'):
        p = np.linspace(-0.5, 0.5, len(y)) * (1 if c['pan'] == 'lr' else -1)
        th = (p + 1) * np.pi / 4
        y = y.mean(1, keepdims=True) * np.stack([np.cos(th), np.sin(th)], 1) * np.sqrt(2)
    return y, raw_loud, pk


def slug(c):
    key = json.dumps({k: c.get(k) for k in ('sound', 'rate', 'trim', 'pan', 'fade', 'align')}, sort_keys=True)
    name = c['sound'].split(':', 1)[1].replace('/', '-')
    return f"{name}-{hashlib.sha1(key.encode()).hexdigest()[:6]}"


def lanes(clips, first):
    """greedy lanes: clips that overlap never share one"""
    ends = []
    for c in sorted(clips, key=lambda c: c['start']):
        for i, e in enumerate(ends):
            if c['start'] >= e + 0.01:
                c['lane'] = first + i
                ends[i] = c['start'] + c['dur']
                break
        else:
            c['lane'] = first + len(ends)
            ends.append(c['start'] + c['dur'])


def main(film):
    music_src = B.MUSIC_SRC
    assets = PROJ / 'assets'
    (assets / 'sfx').mkdir(parents=True, exist_ok=True)
    for old in (assets / 'sfx').glob('*.wav'):
        old.unlink()
    shutil.copyfile(film, assets / 'film.mp4')
    shutil.copyfile(music_src, assets / 'music.m4a')

    wav = B.CACHE / f'music{B.SUFFIX}.wav'
    B.CACHE.mkdir(parents=True, exist_ok=True)
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', str(music_src), '-ar', str(B.SR), '-ac', '2',
                    '-c:a', 'pcm_f32le', str(wav)], check=True)
    music, _ = sf.read(wav, always_2d=True)

    clips, ducks, written = [], [], set()
    for i, c in enumerate(B.CUES):
        y, raw_loud, pk = baked(c)
        at = B.t(c['frame'])
        start = at - (pk / B.SR if c['align'] == 'peak' else 0.0)
        gain_db = B.music_db(music, at) + c['db'] - raw_loud
        name = slug(c)
        if name not in written:
            sf.write(assets / 'sfx' / f'{name}.wav', y.astype(np.float32), B.SR, subtype='PCM_24')
            written.add(name)
        media_start = max(0.0, -start)
        clips.append(dict(id=f'sfx-{i + 1:02d}', file=f'assets/sfx/{name}.wav', start=max(0.0, start),
                          media_start=media_start, dur=len(y) / B.SR - media_start,
                          vol=10 ** (gain_db / 20), frame=c['frame'], sound=c['sound']))
        if c.get('duck'):
            ducks.append((at, c['duck']))
    lanes(clips, 2)

    # the music's volume lane: build_sfx's duck shape, sampled where it moves, then the end fade
    def duck_db(t):
        d = 0.0
        for at, amt in ducks:
            k = t - at
            if k < -0.5:
                continue
            shape = np.exp(-((k / 0.15) ** 2)) if k < 0 else np.exp(-k / 0.9)
            d = max(d, amt * shape)
        return d
    pts = {0.0: 1.0}
    for at, _ in ducks:
        for k in (-0.45, -0.25, -0.1, 0.0, 0.3, 0.7, 1.2, 1.9, 2.8, 4.0):
            tt = round(at + k, 3)
            if 0 < tt < DUR:
                pts[tt] = round(10 ** (-duck_db(tt) / 20), 4)
    if B.CUT == 'v1':                 # the end fade; the 2026 cut's music is left as it is
        fade_a = B.t(4642)
        for j in range(9):
            tt = fade_a + (DUR - fade_a) * j / 8
            pts[round(tt, 3)] = round(min(10 ** (-duck_db(tt) / 20), (1 - j / 8) ** 1.5), 4)
    else:
        pts[round(DUR, 3)] = 1.0
    automation = {'version': 1, 'lanes': [{'target': 'volume', 'points': [{'t': t, 'v': v} for t, v in sorted(pts.items())]}]}

    bus = {'version': 1, 'nodes': [
        {'type': 'reverb', 'id': 'room', 'label': 'Shared room', 'params': {'size': 0.35, 'damping': 0.65, 'wet': 0.3, 'dry': 1.0}},
    ]}
    master_note = 'Every effect is its own clip on the sfx bus: move, trim or re-level it here.'

    def attr(v):
        return html.escape(json.dumps(v, separators=(',', ':')), quote=True)

    sfx_tags = '\n'.join(
        f'      <audio id="{c["id"]}" class="clip" src="{c["file"]}" data-start="{c["start"]:.4f}" '
        f'data-duration="{c["dur"]:.4f}"' + (f' data-media-start="{c["media_start"]:.4f}"' if c['media_start'] else '') +
        f' data-volume="{min(c["vol"], 3.98):.4f}" data-audio-group="sfx" data-track-index="{c["lane"]}"></audio>'
        f'  <!-- frame {c["frame"]}: {c["sound"]} -->'
        for c in clips)

    doc = f'''<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1920, height=1080" />
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ width: 1920px; height: 1080px; overflow: hidden; background: #000; }}
      #root {{ width: 100%; height: 100%; position: relative; }}
      #film {{ position: absolute; inset: 0; width: 1920px; height: 1080px; }}
    </style>
  </head>
  <body>
    <!-- SHAN KIKON intro, look B v2: the finishing timeline. The picture is the
         Remotion render (remotion/, composition ShanKikonB); the sound is laid
         out here. {master_note} Generated by remotion/tools/build_hf_finish.py. -->
    <div id="root" data-composition-id="main" data-width="1920" data-height="1080"
         data-start="0" data-duration="{DUR:.4f}" data-fps="30000/1001">
      <video id="film" class="clip" src="assets/film.mp4" data-start="0" data-duration="{DUR:.4f}"
             data-track-index="0" muted playsinline></video>
      <audio id="music" class="clip" src="assets/music.m4a" data-start="0" data-duration="{DUR:.4f}"
             data-volume="1" data-track-index="1" data-audio-group="music"
             data-automation="{attr(automation)}"></audio>
      <hf-audio-group id="sfx" data-fx-chain="{attr(bus)}"></hf-audio-group>
{sfx_tags}
    </div>
    <script>
      const tl = gsap.timeline({{ paused: true }});
      window.__timelines = window.__timelines || {{}};
      window.__timelines["main"] = tl;
    </script>
  </body>
</html>
'''
    (PROJ / 'index.html').write_text(doc)
    print(f'{len(clips)} effect clips on {len({c["lane"] for c in clips})} lanes, {len(written)} sound files, '
          f'{len(ducks)} ducks, {len(pts)} music volume points → {PROJ / "index.html"}')


if __name__ == '__main__':
    default = 'SHAN_KIKON_INTRO_B_v2.mp4' if B.CUT == 'v1' else 'SHAN_KIKON_INTRO_B26.mp4'
    main(Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / 'out' / default)
