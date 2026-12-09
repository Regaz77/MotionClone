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

## Design system — "Nave"

The v2 language is a lit nave: tall light columns, a corridor of gold hairline
arches that always recedes, and arched windows through which the footage is
seen. Serif (Fraunces) carries the voice; an extended grotesque (Archivo,
width axis) carries names and captions. Palette: midnight, ivory, champagne gold.

* `src/theme.ts` — palette, fonts, 150 px margin grid, four named easing curves
  (nothing in the film uses another ease), chapter stations.
* `src/components/Nave.tsx` — the backdrop: light columns + receding arch corridor.
* `src/components/Portal.tsx` — an arched window that rises open, with hairline echoes.
* `src/components/Door.tsx` — the one transition: an arch iris that opens a page
  and closes via an arch-shaped hole onto the next footage.
* `src/components/Type.tsx` — `Words` (per-word blur-rise, the single text
  entrance), `Hairline` (gold rule with a glint).
* `src/components/LowerThird.tsx` — `Floor` plinth with a gold horizon, `ChyronText`, `StatFloor`.
* `src/components/Furniture.tsx` — `Spine` chapter progress hairline (01–06) and the corner mark.
* `src/components/Pages.tsx`, `Moments.tsx` — the page scenes, hero, archive strip, outro.
* `src/components/Plate.tsx` — `PlateCrop` frames a region of the cleaned plate; `Grade` is the one vignette / split-tone / grain pass.

## Render

```bash
npx remotion render src/index.ts ShanKikon out/SHAN_KIKON_INTRO_remastered.mp4 --codec=h264 --crf=17
```
