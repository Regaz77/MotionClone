# SHAN KIKON — intro, motion-graphics remaster

A Remotion rebuild of the existing intro film. **Every frame of footage, every
title and the exact running time are the original's**; only the motion graphics
have been redesigned.

```
1920 × 1080 · 30000/1001 fps (29.97) · 4298 frames · 143.41 s
```

## How the original is reused

The original edit had all of its graphics burned into the picture, so the
footage is recovered first. `tools/` does that:

| file | what it makes | notes |
|---|---|---|
| `tools/build_plate_v3.py` | `public/plate.mp4` | the whole film; the burned lower-third captions are **inpainted pixel by pixel** (OpenCV Telea, caption mask detected per frame and widened ±10 frames), the watermark and centred titles are painted out with `delogo` |
| `tools/make_sfx.py` | `public/sfx.wav` | the sound design: every effect synthesised (whooshes, air, ticks, riser, low hits, shimmer) and placed on the film's own frames |
| `tools/extract_stills.py` | `public/img/*.jpg` | stills lifted from clean regions of the original |
| `tools/timeline.json` | — | every title with its in/out time, transcribed from the original |
| `tools/build_plate.sh` | — | the earlier blur-box plate (superseded) |

`public/fix_open.mp4` and `public/fix_pastor.mp4` repair the opening title and
the pastor's plate. `public/audio.m4a` is the original audio, untouched; the
effects sit on their own track beneath it.

```bash
python3 -m venv .venv && .venv/bin/pip install opencv-python-headless numpy scipy
.venv/bin/python tools/build_plate_v3.py ORIGINAL.mp4 public/plate.mp4
.venv/bin/python tools/make_sfx.py public/sfx.wav
python3 tools/extract_stills.py
```

## Design system — "Nave", v3

A lit hall of tall light columns. Pictures have no frames: they bleed off the
edge of the screen and dissolve into the dark. No arches anywhere. Serif (Fraunces) carries the voice; an extended grotesque (Archivo,
width axis) carries names and captions. Palette: midnight, ivory, champagne gold.

* `src/theme.ts` — palette, fonts, 150 px margin grid, four named easing curves
  (nothing in the film uses another ease), chapter stations.
* `src/components/Nave.tsx` — the backdrop: light columns and a warm far light.
* `src/components/Portal.tsx` — a frameless bleed panel (feathered edges, lens-settle entrance) or a crisp tile.
* `src/components/Door.tsx` — the one transition: a vertical slit of light that
  opens a page, and opens through it onto the next footage.
* `src/components/Type.tsx` — `Words` (per-word blur-rise, the single text
  entrance), `Hairline` (gold rule with a glint).
* `src/components/LowerThird.tsx` — `Floor` (a soft dark rise along the bottom edge only), `ChyronText`, `StatFloor`.
* `src/components/Furniture.tsx` — `Spine` chapter progress hairline (01–06) and the corner mark.
* `src/components/Pages.tsx`, `Moments.tsx` — the page scenes, hero, archive strip, outro.
* `src/components/Plate.tsx` — `PlateCrop` frames a region of the cleaned plate; `Grade` is the one vignette / split-tone / grain pass.

## Render

```bash
npx remotion render src/index.ts ShanKikon out/SHAN_KIKON_INTRO_remastered.mp4 --codec=h264 --crf=17
```
