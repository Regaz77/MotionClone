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
| `tools/build_pastor.sh` | `public/orig_pastor.mp4` | the original pastor scene (frames 256–329), cut 1:1 and played untouched with light laid over it |
| `tools/build_archive.sh` | `public/orig_archive.mp4` | the original church-building section (frames 330–389), cut 1:1 and hung untouched as a framed print on the paper |
| `tools/extract_stills.py` | `public/img/*.jpg` | stills lifted from clean regions of the original |
| `tools/timeline.json` | — | every title with its in/out time, transcribed from the original |
| `tools/build_plate.sh` | — | the earlier blur-box plate (superseded) |

`public/fix_open.mp4` repairs the opening title. `public/audio.m4a` is the
original audio, untouched; there are no added sound effects.

```bash
python3 -m venv .venv && .venv/bin/pip install opencv-python-headless numpy scipy
.venv/bin/python tools/build_plate_v3.py ORIGINAL.mp4 public/plate.mp4
tools/build_pastor.sh ORIGINAL.mp4
tools/build_archive.sh ORIGINAL.mp4
python3 tools/extract_stills.py
```

## Text positions and the pastor scene (v4)

Every title and caption stands where the same words stood in the original:
lines are placed by the top of their capitals at positions measured off the
original frames (lower thirds from x=440 inside the original's bar band,
y 647–946; page titles at their original left/centre lines). The pastor scene
("PASTOR SHAN KIKON — The Church grew rapidly") is the original itself, with
its own wipe in and cut out; only a bloom, a warm light leak, a title glint
and a faint streak are laid on top.

## Design system — "Gallery", v5

Warm paper-white pages, charcoal serif, ochre details. Photographs hang on
the paper as framed prints (an off-white border and a soft warm shadow).
Captions over footage sit on an ivory label with an ochre edge. Cormorant
carries titles and names; Inter carries the small tracked labels. No dark
bands anywhere. (v3–v4 "Nave" was the dark, gold version.)

* `src/theme.ts` — `P` palette (paper, ink, ochre), fonts, four named easing curves.
* `src/components/Paper.tsx` — the paper ground of every page; cap-line offsets
  used to place each line where the original placed the same words.
* `src/components/Portal.tsx` — a framed print that rises open (or a feathered bleed panel, unused).
* `src/components/Door.tsx` — the one transition: a vertical slit of light that
  opens a page, and opens through it onto the next footage.
* `src/components/Type.tsx` — `Words` (per-word blur-rise, the single text
  entrance), `Hairline` (ink rule with an ochre glint).
* `src/components/LowerThird.tsx` — `ChyronText` (the ivory label), `StatFloor` (the paper strip under 3000+).
* `src/components/Furniture.tsx` — the corner mark (white over footage, ink over paper).
* `src/components/PastorOriginal.tsx` — the original pastor scene with light laid over it.
* `src/components/Pages.tsx`, `Moments.tsx` — the page scenes, hero, outro.
* `src/components/ArchiveOriginal.tsx` — the original church-building section, framed at 86% on the paper.
* `src/components/Plate.tsx` — `PlateCrop` frames a region of the cleaned plate; `Grade` is the one vignette / split-tone / grain pass.

## Render

```bash
npx remotion render src/index.ts ShanKikon out/SHAN_KIKON_INTRO_remastered.mp4 --codec=h264 --crf=17
```
