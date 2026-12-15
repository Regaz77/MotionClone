# SHAN KIKON — intro, motion-graphics remaster

A Remotion rebuild of the existing intro film. **Every frame of footage, every
title and the original's timing are kept**; the motion graphics are
redesigned, and a drone finale is added at the end.

## How the original is reused

The original edit had all of its graphics burned into the picture, so the
footage is recovered first. `tools/` does that:

| file | what it makes | notes |
|---|---|---|
| `tools/build_plate_v3.py` | `public/plate.mp4` | the whole film; the burned lower-third captions are **inpainted pixel by pixel** (OpenCV Telea, caption mask detected per frame and widened ±10 frames), the watermark and centred titles are painted out with `delogo` |
| `tools/build_pastor.sh` | `public/orig_pastor.mp4` | the original pastor scene (frames 256–329), cut 1:1 and played untouched with light laid over it |
| `tools/build_archive.sh` | `public/orig_archive.mp4` | the original church-building section (frames 330–389), cut 1:1 and hung untouched at 90% on the dark stage |
| `tools/extract_stills.py` | `public/img/*.jpg` | stills lifted from clean regions of the original |
| `tools/timeline.json` | — | every title with its in/out time, transcribed from the original |
| `tools/build_plate.sh` | — | the earlier blur-box plate (superseded) |

`public/fix_open.mp4` repairs the opening title. `public/audio.m4a` is the
original audio; the film plays `public/audio_ext.m4a`, the same track extended for the finale; there are no added sound effects.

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

## Design system — "Cinematic Gold", v9

A deep velvet-black stage with soft beams of light and drifting dust. Titles
are set in Bodoni Moda (optical size pinned at 11 so the hairlines hold on
screen) with a brushed-gold gradient fill and a glint that crosses each title
once. Small labels are tracked Inter. Footage is graded with a warm/cool
split and finished with grain and a vignette. Chapter cuts land on a warm
anamorphic flare. Where the original has a dark panel down the left side,
the picture is enlarged to fill the frame. Earlier looks were "Nave" (v3–v4)
and the cream "Gallery" (v5–v8).

* `src/Film.tsx`: the film (look A). `src/timeline.ts`: the timeline both looks share.
* `src/cine/look.ts`: the `K` palette, the gold and ivory fills, the type families and the footage grade.
* `src/cine/Gold.tsx`: `GoldWords` (per-word rise out of a blur, gold fill, glint), `Kick` (tracked label), `GoldRule`, `Streak`, `Glow`.
* `src/cine/Light.tsx`: `Night` (the dark stage), `Dust`, `CineGrade`, `Grain`, `Flare` (the cut flare).
* `src/cine/Photo.tsx`: a photograph developed in with a soft wipe and an exposure flash, then hung with a gold keyline.
* `src/cine/Pages.tsx`: the chapter pages, from "Started from a fellowship of…" through "Leadership Schools".
* `src/cine/Caption.tsx`: the lower-left caption system and the "3000+" count-up.
* `src/cine/Moments.tsx`: the opening title, the original church-building section (framed at 90%), the drone finale and the end mark.
* `src/components/PastorOriginal.tsx`: the original pastor scene with light laid over it.
* `src/components/Plate.tsx`: `PlateCrop` frames a region of the cleaned plate.

## Look B — "Editorial Bold", composition `ShanKikonB`

The same timeline (`src/timeline.ts`: cuts, titles, drone finale and music)
in a second look. The footage runs edge to edge with a little more contrast
and colour. Titles are heavy condensed capitals (Archivo 850 at width 68) in
white with one red accent, and labels are tracked Inter. Pages are
near-black, with photographs bleeding off the frame. The frame carries no
corner furniture (no chapter number, no name), and the opening title is cut
out of the church footage itself. Every page arrives and leaves through one hard-edged wipe
with a red edge.

* `src/FilmB.tsx`: the film.
* `src/bold/look.ts`: palette, type, grade.
* `src/bold/Type.tsx`: `Head` (lines rising out of their own slots), `Label`, `Bar`, `Ink`, `Shot`.
* `src/bold/Caption.tsx`: `CaptionB`, `StatB`.
* `src/bold/Pages.tsx`: the chapter pages.
* `src/bold/Moments.tsx`: opening, church-building section, drones, end mark, `Wipe`. The film is a promo for Pastor Shan Kikon, so look B ends on his SK mark (`public/img/mark_sk.png`, from the original). The mark wipes on in the centre over the held last drone frame, with PASTOR / SHAN KIKON under it and "Faith Harvest Church · Kohima, Nagaland" last.
* `src/bold/camera.ts`: the slow push or pull on footage shots that hold still.
* `src/bold/blur.tsx`: motion blur.

### B v2: grade, motion blur, camera

* **Colour grade.** `tools/grade_b.sh` bakes look B's grade into copies of the
  footage (`public/plate_b.mp4`, `fix_open_b.mp4`, `drone{1,2,3}_b.mp4`, x264
  CRF 12–14). The grade is a gentle S-curve, cool shadows, warm mids and a little
  vibrance. Since v2 the mids are only a touch warm. Measured as Cr minus Cb in
  the mid-tones, the original reads +2.3, the first grade +8.6 and this one +4.0;
  HyperFrames' footage analyzer flagged the warm (red) lean. Remotion's WebGL
  effects render blank in the headless renderer
  here, so the grade is done in ffmpeg instead. The pastor scene and the
  church-building section are originals and are not graded.
* **Motion blur.** Every move in look B is along one axis, so its blur is
  computed from its own motion: how far it travels in half a frame (a 180°
  shutter). Moving elements get an SVG Gaussian along that axis. Moving hard
  edges (wipes, photo reveals) get a soft mask ramp of that length. The red
  wipe bar is drawn as its own smear. At rest nothing changes. Remotion's
  `<HtmlInCanvasMotionBlur>` draws nothing in this renderer, and stacking
  sub-frame copies banded in dark gradients, so neither is used.
* **Camera.** The footage shots that hold still (found by frame difference)
  push in or pull back at a constant speed, cut to cut. They alternate, and
  the nine stills before the finale also drift sideways. The attendance shots
  push in from the top edge, so the burned-in strip stays under the ink
  floor. Photographs on pages pull back steadily for as long as the page holds.

## The 2026 re-cut, composition `ShanKikonB26`

The church re-cut the film in 2026 (`SHAN KIKON INTRO 2026.mp4`, 4327 frames).
`src/FilmB26.tsx` keeps that cut as it is and lays look B's titles and pages over it:

* **The cut's picture, order, timing and colours.** No grade, no CSS contrast,
  no vignette or grain. The side panel is not cropped. The film is exactly as long as
  the cut, 4327 frames, with no drone finale, and it ends on the cut's own SK
  logo over the stage, untouched.
* **The cut's music, untouched**: `public/audio26.m4a` is its audio track,
  neither extended nor cut, with no ducking or fade under the effects.
* **Look B's own titles and pages**, the same components as `ShanKikonB`
  (`CaptionB`, `StatB`, `HeroB`, `Page*B`, `LOWER_THIRDS`) at the same frames and
  positions, including the titles the cut dropped (IN A SMALL ROOM, 20 YEARS BACK,
  HUNDREDS OF CHURCHES, IN SEVERAL NATIONS). The film wraps them in
  `RawLook` (`src/bold/look.ts`): there they play `plate.mp4` and `fix_open.mp4`
  instead of the graded `_b` copies, and footage and photographs on the pages
  carry no colour filter. The captions keep their dark shading from the left.
* **Footage**: up to frame 2898 the cut is identical to the original, and the film plays
  `public/plate.mp4`. From 2898 to the end it plays `public/plate26.mp4`, made by
  `tools/build_plate_2026.py`:
  * two clips kept the original's burned-in lower thirds (A RIVER OF GRACE,
    THOUSANDS OF PEOPLE). Since those titles hold still for the whole shot,
    the letters are found as the white pixels that do not change through it, and only they are inpainted;
  * the watermark is painted out on the three shots that carry it;
  * frames 3088–3093, a leftover of the old "IN A SMALL ROOM" flash to white, hold frame 3087.
* **Camera**: footage shots that hold still get the slow push or pull (`CAM_SHOTS_2026`).
* **Sound** (`CUT=2026` for `tools/build_sfx.py` and `tools/build_hf_finish.py`):
  * the camera shutters are fewer (one in two in each burst) and 6 dB quieter;
  * the cut whooshes sit on the new cuts;
  * a whoosh plays as the cut's S appears (4207), and the gravel hit as the full SK lands (4225).

```bash
python tools/build_plate_2026.py "SHAN KIKON INTRO 2026.mp4" public/plate26.mp4
ffmpeg -i "SHAN KIKON INTRO 2026.mp4" -vn -c:a copy public/audio26.m4a
npx remotion render src/index.ts ShanKikonB26 out/SHAN_KIKON_INTRO_B26.mp4 --codec=h264 --crf=17
CUT=2026 python3 tools/build_sfx.py && CUT=2026 python3 tools/build_hf_finish.py
```

## Sound effects for look B

`tools/build_sfx.py` places a sound-effects layer for look B and mixes it
under the music into `public/audio_ext_sfx_b.m4a`.

Version 4 uses the five supplied sounds. `tools/slice_user_sfx.py` cuts them
into single sounds in `sfx_user/`, which is gitignored because the sounds are
not ours to redistribute:

* **Multiple shuttle**, a burst of camera shutters. It plays as each photograph arrives on a page: the 2002 photo, Grace, Power, the five Evangelism photos as a burst, the Campus pictures, the 40-church mosaic, the two Supernatural photos and the Leader pictures. It also clicks on every cut of the nine stills before the finale.
* **Snapshot woosh**, on every wipe, peaking as the red edge crosses the middle and panned with it. Each repeat is played slightly faster or slower so no two wipes sound the same.
* **Gone fast**, on the hard transitions: into the pastor scene, into the drone finale, and on the last drone cut.
* **Airy slice**, as the captions and key words rise. The long slices go on names, the short ones on the litany (HEALINGS, DELIVERANCES…).
* **Dark gravel hit**, under the big moments: the opening title, the aerial church, 3000+, PASTOR SHAN KIKON, A RIVER OF GRACE, IN SEVERAL NATIONS, the drone finale and the SK mark landing on the end card.

Each cue's level is set against the music around it. Every effect is faded in
(35 ms) and out, low-passed at 9 kHz, and sent to one shared synthetic room
(1.8 s, about −9 dB). Shutters keep their click: their fade-in is 2 ms. The
music eases down 1–1.5 dB under the big moments.
A gentle limiter holds the peak at −1.5 dBFS. Cues named without `user:` are
rendered by [earshot](https://github.com/Leonxlnx/earshot) instead.

```bash
python3 tools/slice_user_sfx.py MULTIPLE_SHUTTLE.wav GONE_FAST.wav DARK_GRAVEL_HIT.wav AIRY_SLICE.wav SNAPSHOT_WOOSH.wav
python3 tools/build_sfx.py
ffmpeg -i out/SHAN_KIKON_INTRO_B_v2.mp4 -i public/audio_ext_sfx_b.m4a -map 0:v -map 1:a -c copy out/SHAN_KIKON_INTRO_B_v2_sfx.mp4
```

## Finishing in HyperFrames

`../hyperframes-finish` is the film's finishing timeline as a
[HyperFrames](https://github.com/heygen-com/hyperframes) project. It holds the
picture from this Remotion render, the music with a ducking automation lane, and
every sound effect as its own clip on an `sfx` bus with a room reverb.
`tools/build_hf_finish.py` writes it from `tools/build_sfx.py`'s cues. HyperFrames
renders the final file from it, and the sound can be re-timed or re-levelled
clip by clip in the HyperFrames desktop app. See `../hyperframes-finish/README.md`.

Version 5 of the cues adds whooshes on the transitions:

* a quieter whoosh peaking on 25 hard cuts between footage shots that had no sound, at least about 1.7 s apart. Four takes rotate (HyperFrames' bundled short whoosh, the two passes of the snapshot woosh, and "Gone fast"), panned alternately;
* HyperFrames' bundled cinematic whoosh, swelling into the two big section changes: the side panel giving way to full frame, and the run of stills.

Version 6 makes every whoosh 3 dB louder (`WHOOSH_BOOST`) and adds a whoosh through the SK mark's wipe on the end card.

HyperFrames' sound effects are Pixabay-licensed and come with its `media-use` skill.

## Drone finale and extended music

`tools/build_finale.sh DRONE1 DRONE2 DRONE3` copies the three Jubilee drone
clips (video only) to `public/drone{1,2,3}.mp4` and writes
`public/audio_ext.m4a`. The clips play after the original's last shot as
60, 180 and 120 frames (3, 9 and 6 beats), retimed to fit. The music is
lengthened by exactly those 360 frames: the 12-second phrase ending at
frame 4119 (a picture cut) is played twice, with a 20 ms crossfade at the
join, and the ending then plays as written.

```
1920 × 1080 · 30000/1001 fps (29.97) · 4658 frames · 155.42 s
```

## Rewind, first cut — composition `ShanKikonRewind`

Concept 1 from the concept page (`concepts/`, `tools/build_concepts.py`),
built as a first cut of 1:47. The story is told from today backwards: the
church in 2026, then the tape runs back while a year counter rolls from 2026
to 2002, and it stops on a photograph of the small room. From there the story
plays forward until it catches up with today (the counter runs 2002 → 2026),
and it ends where it began, in the small room, then on the SK logo.

Everything is driven by `src/rewind/edit.json`: the shots (source frame,
length, crop, slow-motion, push on stills), the rewind and fast-forward
montages, the narration lines, the titles and the counter.

- `tools/build_rewind.py` cuts the picture into one track,
  `public/rewind_footage.mp4`, from the cleaned plates (`plate.mp4` below
  frame 2898, `plate26.mp4` from there, `orig_archive.mp4`). Frames carrying
  the side panel (1313–2848) are cropped to fill the frame. Frame numbers are
  exact ffmpeg frames; OpenCV's seeking is a few frames off on these files.
- `tools/build_rewind_audio.py` builds `public/rewind_mix.m4a`: the narration
  lines at their times, the music's climax under the opening, the music run
  backwards and speeding up during the rewind, then the track from its quiet
  opening to its last chord, ducked 9 dB under every line, with the rewind
  effect and a woosh from `sfx_user/`; −16 LUFS, −1.5 dBTP.
- `src/rewind/FilmRewind.tsx` lays look B's captions and the campus and branch
  pages over the track (inside `RawLook`, so ungraded), with the counter, the
  tape texture and the fade-out.

The narration (an ElevenLabs voice, “Rishab”) and the music (ElevenLabs) in
`public/rewind/` are temporary and not committed; they stand in for a real
narrator and a licensed track. The year counter shows only on today, on 2002
and while the years roll between them, so it dates no other shot.

### Style 7: History Timeline — composition `ShanKikonRewindT7`

The same edit in the look of concept 7, the History Trailer and Timeline After
Effects template the church sent, rebuilt in code (`src/rewind/Timeline.tsx`):
a warm faded grade with gate weave and flicker, grain, dust, scratches and
drifting light leaks that flare on the cuts (rougher while the years run);
cards with one big figure in Montserrat Bold and one lowercase line between
hairlines; and the building of the church, the campuses and the branch
churches as prints sliding past in three layers. The cards and print scenes
are under `t7` in `edit.json`. Montserrat (SIL OFL) is in `public/fonts/`.

```bash
python3 tools/build_rewind.py /tmp/rewind_build
python3 tools/build_rewind_audio.py
npx remotion render ShanKikonRewind out/SHAN_KIKON_REWIND_cut1.mp4 --codec=h264 --crf=17
npx remotion render ShanKikonRewindT7 out/SHAN_KIKON_REWIND_T7_cut1.mp4 --codec=h264 --crf=17
```

## The 2026 cut in style 7 — composition `ShanKikonT7`

The church's 2026 cut with its own soundtrack (`audio26.m4a`, voiceover and
music, untouched; 4327 frames), edited in the look of concept 7, the History
Timeline template (`src/t7/FilmT7.tsx`, built on `src/rewind/Timeline.tsx`).
The footage follows the cut's clips and timing, with its slow camera moves;
the side panel and the burned-in attendance strip are cropped away. Each
title of the original script is a card at the original's frames (one big
figure, the script's words in a lowercase line), and each of the original's
white pages is replaced by photographs sliding past as prints. The pastor
scene, whose title is burned in, uses two clean shots of him preaching from
later in the film.
The opening building shot has the old title and "NAGALAND" faded into its
glass, so the film opens on the clean aerial of the church instead; and the
cut's light-leak transition into the 2002 photo (3005–3008), which still
carries its old title and corner name, holds the first clean frame. A card's
line never repeats its figure: it completes it ("THOUSANDS · of people").

### Sound effects for style 7

Both style 7 cuts carry old-film sound effects rendered by
[earshot](https://github.com/Leonxlnx/earshot) and laid over their soundtrack,
which is otherwise untouched (no ducking): a sheet of paper sliding as the
prints arrive, a soft reversed swell as each figure opens, and a low airy hit
under the biggest figures. Seeds are fixed, so a run is repeatable.

```bash
pip install "earshot @ git+https://github.com/Leonxlnx/earshot"
python3 tools/build_sfx_t7.py               # public/audio26_sfx_t7.m4a (ShanKikonT7)
CUT=rewind python3 tools/build_sfx_t7.py    # public/rewind_mix_t7.m4a (ShanKikonRewindT7)
```

## Render

```bash
npx remotion render src/index.ts ShanKikon out/SHAN_KIKON_INTRO_remastered.mp4 --codec=h264 --crf=17
tools/grade_b.sh   # once, after the plate and drones are built
npx remotion render src/index.ts ShanKikonB out/SHAN_KIKON_INTRO_B_v2.mp4 --codec=h264 --crf=17
```

## Attendance correction (2,400+)

The weekly attendance is 2,400+, not 3,000+. Every on-screen figure now reads
2400+. The narration line at 25.16–32.24 s of `audio26.m4a` is replaced by a
new take (ElevenLabs voice "Solomon – Calm Narrator", the closest library match
to the original narrator; the original voice itself is not available) with
`tools/build_vo_fix.py`: only 25.0–33.3 s is rebuilt, from the music stem
(audio-separator, Kim_Vocal_2 then UVR-MDX-NET-Voc_FT over the window) plus the
new line at the original's level; the rest of the file is untouched. Takes and
previews live in `public/vo_fix/` (not committed).
