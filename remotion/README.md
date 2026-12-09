# SHAN KIKON — intro, motion-graphics remaster

A Remotion rebuild of the existing intro film. **Every frame of footage, every
title and the exact running time are the original's**; only the motion graphics
have been redesigned.

```
1920 × 1080 · 30000/1001 fps (29.97) · 4298 frames · 143.41 s
```

## How the original is reused

The original edit had all of its graphics burned into the picture, so the
footage had to be recovered before anything could be rebuilt on top of it.
`tools/` does that:

| file | what it makes | notes |
|---|---|---|
| `tools/build_plate.sh` | `public/plate.mp4` | the whole film with the burned-in watermark, lower-third furniture and centred titles painted out (`delogo`), the repaired zones softened and feathered back in |
| `tools/extract_stills.py` | `public/img/*.jpg` | stills lifted from clean regions of the original (archive photographs, the mission mosaic, the evangelism tiles) |
| `tools/timeline.json` | — | the authoritative list of every title with its in/out time, transcribed from the original |

Two short clips repair places the main pass could not reach because the
original's own type animated across them:

* `public/fix_open.mp4` — frames 0–79, the opening title over the glass facade
* `public/fix_pastor.mp4` — frames 250–330, hairlines across the pastor's plate

`public/audio.m4a` is the original audio, untouched.

Rebuild the derived media with:

```bash
bash tools/build_plate.sh
python3 tools/extract_stills.py
```

## Design system

* `src/theme.ts` — palette (ink / paper / amber), the Archivo + Inter pairing,
  the 112 px margin grid, and four named easing curves. Nothing in the film
  uses an ease that is not one of those four.
* `src/components/Type.tsx` — `MaskLine` is the single text entrance in the
  film: a travelling clip-path reveal with a short settle. `Rule` and `Stem`
  are the only decorative marks.
* `src/components/Pages.tsx` — `PageIn` is the single transition: a travelling
  panel wipe with an amber leading edge.
* `src/components/LowerThird.tsx` — `ChyronBand` is one persistent graded band
  per chapter; `ChyronText` changes inside it. Captions never pop their own box.
* `src/components/Plate.tsx` — `PlateCrop` frames a rectangle of the cleaned
  plate; `Grade` is the one vignette / split-tone / grain pass over everything.

## Render

```bash
npx remotion render src/index.ts ShanKikon out/SHAN_KIKON_INTRO_remastered.mp4 --codec=h264 --crf=17
```
