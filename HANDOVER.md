# HANDOVER — SHAN KIKON intro film (Remotion), for ChatGPT Codex

Re-edit and redesign of the **SHAN KIKON** introduction film for **Faith Harvest Church, Kohima, Nagaland**
(pastor: Shan Kikon). The work lives in `remotion/` of this repository
(`Regaz77/MotionClone`, a fork of the MotionClone research code; the research code is **not** part of this
project and can be ignored).

---------------------------------------------------------------------------------------------------

## START HERE — current state (V5o, 23 Dec 2026)

* **Current film:** `out/Shan Kikon Ministry and Faith Harvest Church - Subtle Sound.mp4` — 1920×1080, 29.97 fps,
  **7708 frames, 4:17.2**, H.264 + AAC, 370 MB. Sent to the client 23 Dec 2026; not in the package. The file of the same name without
  "- Subtle Sound" is older (V5m picture, synthesised effects).
* **Composition:** **`ShanKikonV5`** (`remotion/src/v5/FilmV5.tsx`). Everything older (`ShanKikonT7Cine` = V3,
  `ShanKikonV4`) is history. §0–§14 further down describe those earlier versions; their rules (§1) and tools
  still apply.
* **Branch:** `claude/determined-hamilton-vwqitg` of `Regaz77/MotionClone`; V5o's edit is commit `e5e70b0`.
* **Client:** the church's media person. They review on a phone by screenshot (with the timestamp) and give
  short, exact notes ("3rd pic cut time by half", "Remove"). Frame = seconds × 29.97.

### How the V5 film is made (the only files you normally touch)

| File | What it is |
|---|---|
| `remotion/tools/v5_edit.py` | **The edit, as data.** `SHOTS` (every picture/clip with its frame range), `PRINTS` (sets of 1–3 photos laid out as prints), `CROP` (reframes, `[x, y, w, h]` fractions, must be 16:9 in pixels), `SCRIPT` (the narration words; `[WORD]` = big, `{WORD}` = big + gold highlight), `PLACE_HAND` (caption position overrides). Run it to write `src/v5/edit.json`; its `check()` refuses gaps, overlaps, a clip or photo used twice, more than 3 prints. |
| `remotion/src/v5/edit.json` | generated; never edit by hand |
| `remotion/src/v5/FilmV5.tsx` | the renderer: shot types (`vid`, `img`, `old`, `prints`, globe, sky, archive), zoom/pan (`soft: true` = gentle zoom, `hold: true` = still frame), caption look, side panel, grade |
| `remotion/tools/v5_place.json` | caption positions chosen by face detection (`place_titles_v5.py`) |
| `remotion/tools/build_sfx_cine.py` | **The sound:** the soundtrack + real recorded effects, placed on film frames in `design()`. Writes `public/v5/voiceover_sfx.m4a`, or the file named in `DST`. **Re-run after any cut changes**; hits placed by hand must be moved with the cuts. Needs `public/v5/sfx/` (31 recordings, gitignored; sources in `tools/sfx_cine_sources.json`). The older `build_sfx_t7.py` is not used any more. |

Shot helpers in `v5_edit.py`: `img(a, b, path, crop)`, `vid(a, b, path, start_frame)`, `old(a, b, frame)` (the church's
original cut from that frame on, via `Footage` in `src/t7/FilmT7.tsx`), `prints(a, b, set_name)`, `F(n)` = `sk_folder/img/u{n}.jpg` (the
folder photos),
`V(name)` = `sk_folder/vid/{name}.mp4`, `P26` = `plate26.mp4`. Frames `a`–`b` are film frames, `b` exclusive.

### The second film: V6, the bold version (29 Dec 2026)

The client sent a promo of a Mumbai conference and asked for the whole film "in this style". It is a **separate film**; V5 stays as it is.

* **File:** `out/Shan Kikon Ministry and Faith Harvest Church - Bold Style.mp4`. **Composition:** `ShanKikonBold` (`src/v6/FilmV6.tsx`).
* **Same** pictures, order, cuts, reading and length as V5 (7708 frames). **New:** titles, colour, the way pictures come in, and prints as
  rounded pictures instead of paper ones. No old-film look (`CleanLook` in `src/rewind/Timeline.tsx` switches it off).
* **It follows V5's data.** After any change to `tools/v5_edit.py`, run in this order:

```bash
python3 tools/v5_edit.py
python3 tools/v6_titles.py                     # each caption's design, size and place, and each cut -> src/v6/edit.json
CUT=v6 python3 tools/build_sfx_cine.py         # its soundtrack: public/v6/voiceover_sfx.m4a (gitignored)
```

* `tools/v6_titles.py`: `D` = the design of every caption by its V5 number (`hero`, `duo`, `stack`, `bar`, `skew`, `wide`, `script`, `brush`,
  `line`, `iso`, `tall`, `place`), where it would like to stand, its colour and widest size; `CUTS` = how the picture comes in at a shot.
  It measures the letters with the real fonts and keeps them off the faces listed in `tools/v6_faces.json` (found in V5's picture with
  `inputs/face_model`, every 6th frame; find them again if many shots change).
  **The face finder misses small people** (the pastor on a stage seen from the hall, a choir, a class photograph). Those captions are
  placed by hand with `xy` or `at='lo'`; after any change, look at one frame of every shot, not only at the script's face figures.
* **Not to be used again (client, 29 Dec 2026):** the yellow and red poster of hills or city with rays, rings around a title, coloured
  strips behind words, the copperplate script (Pinyon). Places stand over the real view (`place`), small lines are plain yellow, and the
  script is Kaushan (`brush`).
* Two captions differ from V5 because NAGALAND was read too fast there to be seen (3:29 and 3:49): the first runs on into TO THE NATIONS,
  the second stays till the cut.
* Nothing from the reference itself is used: no names, dates, footage or sound.

### Run and render (from `remotion/`)

```bash
npm ci
python3 tools/v5_edit.py                       # writes src/v5/edit.json and runs the checks
python3 tools/build_sfx_cine.py                # rebuilds the soundtrack with effects (about 25 s)
npx tsc --noEmit                               # type check
npx remotion studio src/index.ts               # preview; pick ShanKikonV5
npx remotion bundle src/index.ts --out-dir=/tmp/bundleV5      # public/ is copied now: build audio first
npx remotion still /tmp/bundleV5 ShanKikonV5 out/f.jpg --frame=3540 --scale=0.25   # check one frame
npx remotion render /tmp/bundleV5 ShanKikonV5 out/V5.mp4 --codec=h264 --crf=17 --image-format=jpeg \
  --jpeg-quality=95 --concurrency=4          # ~30 min on 4 cores; add --browser-executable=... if Chrome is not found
ffmpeg -i out/V5.mp4 -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p -profile:v high -c:a copy \
  -movflags +faststart "out/Shan Kikon Ministry and Faith Harvest Church.mp4"
```

Check after every render: 7708 video frames, video 257.19 s, audio 257.195 s (`ffprobe`).
Caption re-placement (only when many shots change): render `ShanKikonV5NoCards --scale=0.5 --crf=23`, then
`PYTHONPATH=./cv4 python3 tools/place_titles_v5.py nocards.mp4 0.5 inputs/face_model` (OpenCV 4.10, see §3),
then run `v5_edit.py` again.

### The client's rules (all versions; break none)

1. **Do not remove, replace or overwrite any footage or picture already in the film unless told to
   specifically.** When new pictures are added, make room by shortening pictures or clips that run long.
2. Never invent facts: on-screen words only from the narration script or the client.
3. **Faces never covered by text.** Look at every caption over every shot; move the caption or reframe the photo.
4. Full 1920×1080 (no letterbox). No clip or photo twice. At most 3 prints on screen. Keep every laying-on-of-hands
   clip. Never speed footage up. Never cut or stretch the soundtrack (`public/v5/voiceover.mp3`, 4:17.2).
5. Preview any new sound effect with the client before it goes in. Never regenerate the ElevenLabs voice without
   permission (it spends their credits).
6. Never change the client's original files. No keys or tokens in the repo or in chat.
7. Output name: `Shan Kikon Ministry and Faith Harvest Church.mp4`.

### Open items

* **Final approval:** the client has not yet said that V5o with the subtle sound is final. They reviewed the sound three times and every
  note is in (softer overall; Faith Harvest Church hit and 3:15 applause; opening swell and the hits around CARRYING A MESSAGE).
* **`public/v5/voiceover_sfx.m4a`:** in the ZIPs it is the film's own subtle mix, ready to render. (On the machine the film was made on it
  still held the old effects: there, run `build_sfx_cine.py` without `DST` first.) Without effects: `audio` default in `FilmV5.tsx` →
  `'v5/voiceover.mp3'`.
* The current film was rendered in parts and joined, so a few stills drift sideways the other way in a full render. Harmless.
* **Google Drive upload** of the film was not done (the Drive connector caps uploads at about 7 MB).
* Nothing is mid-edit. The last note (V5o) is done. Version notes V5b–V5o below list every change and why.

### What is in the package

Made 29 Dec 2026, at V5o. Two ZIPs; unzip **both into one folder** (they merge into `MotionClone-handover/`):
* `ShanKikon_V5o_Handover_part1.zip` — this file, the repo's source (`remotion/` with `src/`, `tools/`, fonts, photos), all media V5 needs
  except the two plates, the recorded effects (`public/v5/sfx/`), `inputs/face_model/`.
* `ShanKikon_V5o_Handover_part2_plates.zip` — `remotion/public/plate.mp4` and `plate26.mp4` (the church's cut, cleaned; V5 uses both).

Left out: `node_modules/`, `out/` (renders), caches, `.git/`, the MotionClone research code, and the media only
the older compositions (T7/V3, V4, Rewind) use — those compositions will not render from this package. No
credentials exist anywhere in the project.

---------------------------------------------------------------------------------------------------

### V7 — the bold version with a new voice, music and effects (2 Jan 2027)

The client: "Remove audio. Same script, use Indian male cinematic deep voice. And make sound effects and background music. Cinematic. Powerful", then "Record the full script with Indian 3", then "Lets try Indian 5". Nothing of the old reading or its music is in it.

* Composition **`ShanKikonNewVoice`** (`src/v7/FilmV7.tsx`, generated), 8082 frames (269.7 s). Same 142 shots, 91 captions and 532 caption words as the bold version; `ShanKikonBold` and `ShanKikonV5` are unchanged.
* **Voice:** "Indian 5", a custom voice the client saved in their own Envato VoiceGen account (id `06405bf7-b677-40d4-8db8-1789cb4b8456`), one reading of the whole script, generation `75b22eda-66c0-4977-8f53-32a2e3113e90` (`public/v7/voice_raw.mp3`, gitignored: download it again with `download_generation_asset`, asset `0ca8bdd6-88f3-4245-88bc-003345e8ee7f`). Word times: `tools/v7_words.json`; they run about 0.12 s early (`LATE`). Median pitch about 232 Hz. Tried first: "Indian 3" (asset `c18c614a-8df1-4d98-bea3-5d5aa2d62fe8`, about 296 Hz, higher); its word times and cut are in commit eb27f5a.
* **Re-timing:** `python3 tools/v7_retime.py` puts breaths into the reading (`PAUSE`), moves every cut, caption and light of V6 to the new words, and writes `src/v7/` and `tools/v7_map.json`. Clips that got longer than their own scene run at 0.85 to 0.97 speed (`rate` on a shot) rather than into the next scene; nothing runs faster. To change a picture or caption: change V6 (or V5) first, then run this, then the sound.
* **Captions stand straight** (the client: "Keep all the words straight. Do others also"): `straight()` in `tools/v7_retime.py` takes the slope and the leaning letters out of 21 captions. Never tilt or slant words again.
* **Opening** (the client: "Replace the opening, put words"): their clip without writing, `public/v7/dzukou_opening_client.mp4` (gitignored, 90 frames), evened out and spread over 118 frames by `tools/v7_opening.py` -> `public/v7/opening.mp4`; THERE IS AN / APOSTOLIC MINISTRY / RISING are set in its middle by `opening()` in `tools/v7_retime.py` (the client: "Write text in middle"). The GRACE picture (0:54) is zoomed in on the people with `view` on its print ("too many headspace"). Music about 3 dB louder than in New Voice 2 ("little louder"): `DUCK` and `TARGET` in `tools/build_sound_v7.py`. 92 captions in all.
* **"Hundreds" (3:05):** Envato's word times are wrong there, and the breath was cut inside the word; the two measured times are set by hand after `W` in `tools/v7_retime.py`. All 33 cuts were measured: the others lie between words.
* **Open (client, 2 Jan 2027: "Soundtrack has to be more epic, more energetic. Give some drafts"):** five drafts sent, the opening and the last minute each (`tools/drafts.py`, licences in `tools/drafts_sources.json`, files in `public/v9/epic/`, not in the repo): 1 Kings Glory, 2 Triumph, 3 Hybrid Power, 4 Uplifting Energy, 5 the present music with war drums. The client chooses; then the piece has to be laid out for the whole film. Until then Final 2 is the film.
* **The soundtrack of the film as it is now (client, 2 Jan 2027: "Make the full-quality film", with a cinematic ending and subtle epic drums):** film `out/Shan Kikon Ministry and Faith Harvest Church - Final 2.mp4` = the picture of New Voice 4, untouched. Its ending is the client's choice of five (`tools/endings.py`, number 5: a kettle drum roll and a cymbal growing into the SK logo over the unbroken music). Do not go back to what was turned down: a tuned choir and orchestra ("sounds unnatural"), the music alone ("so bland"), a silence and a big impact ("thats worse. Be smooth"). Built with `python3 tools/build_sound_v9.py` -> `public/v9/soundtrack.m4a`. The music and voice of New Voice 4, mended and reshaped, with trailer effects and choir licensed on the client's Envato plan (`tools/sound_v9_sources.json`; the files belong in `public/v9/env`). Goes on the same picture (`out/Preview - Improved Soundtrack.mp4`).
* **Worshipful / Naga soundtrack, turned down by the client ("Not good, the previous was better"):** `python3 tools/build_sound_v8.py` -> `public/v8/soundtrack.m4a`: worshipful blended with a Naga feel. Two pieces licensed on the client's Envato plan, real log drum strokes, a low gong, bamboo flute; sources in `tools/sound_v8_sources.json`. Same length and voice, so it goes on the same picture (`out/Preview - New Soundtrack.mp4`). The one in New Voice 4 is the next line.
* **Sound:** `python3 tools/build_sound_v7.py` -> `public/v7/soundtrack.m4a` (-14 LUFS, -1.4 dBTP; stems in `out/sound_v7`). Music "We Will Get It" (Mixkit 598), cut at bar lines: near silence under "a prophetic word", in again on "Today, we are witnessing", its top on the church's name. Music about 10 dB under the words. Effects are CC0; sources and licences in `tools/sound_v7_sources.json`.
* Files: `out/Shan Kikon Ministry and Faith Harvest Church - New Voice 4.mp4` and `out/Preview - New Voice 4.mp4` (without the "2": the same with sloping captions).

## 00. V5 — third soundtrack and a new opening (latest)

After V4 the client sent a third soundtrack (`audio_senti.mp3`, 4:17.2: the same script read slower over music;
the only audio of V5, used untouched), the church's reference opening (`FHC_Cinematic_Opening_V4.mp4`: follow
its manner, do not use it), and marked V4 stills: prints leaving empty space, and five photos to reframe.

* Composition **`ShanKikonV5`** (`src/v5/FilmV5.tsx`), 7708 frames at 29.97 fps; `ShanKikonV5NoCards` for face
  detection. Media (gitignored, `public/v5/`): `voiceover.mp3`, `voiceover_sfx.m4a` (the earshot effects laid over
  it), `earth_atmos_2048.jpg` and `earth_lights_2048.png` (three.js example textures, for the globe).
* **Opening (0–923)**, after the reference: the words of the first lines appear one by one as they are read
  (`titles` in `tools/v5_edit.py`, frames from the reading), small tracked caps and big bold Montserrat, gold on
  RISING, "carrying a message of", "its story began in" and INDIA. Pictures: a dawn sky drawn in code (`Sky`),
  Dzukou, the pastor (u53), the laying on of hands (plate26 473–582), a globe drawn in code with arcs from Kohima
  to India, Nepal and Myanmar (`Globe`), two prints of 2002 (`Archive`: ph_2002 and a held clean frame of the
  church's 2002 footage, plate26 112; then con5 and con6 at "an abandoned building"), Kohima.
* `tools/v5_edit.py` holds the shots and writes `src/v5/edit.json`, with V4's checks. The cards are in
  `tools/v5_cards.json` (V4's cards moved onto the same words of the new reading, then corrected by hand).
  Prints are new fuller layouts that drift only a little (`PrintsV5`). `img` shots may carry a `crop`
  (fractions of the photo): con8, u39, u61, u72 and u41 are reframed this way.
* Dzukou plays at each "mountains of Nagaland": the opening (its frames 40–102), "a river flowing from the
  mountains" (117–208) and "from the mountains of Nagaland to the harvest fields" (214–283). To make room, the
  church cut's ending loses 7 frames of one shot and one laying-on-of-hands shot (plate26 784–816) moves to EQUIPPED.
* Rebuild: `python3 tools/v5_edit.py`, `CUT=v5 python3 tools/build_sfx_t7.py`, then a half-scale no-cards render
  and `python3 tools/place_titles_v5.py <nocards.mp4> 0.5 <face_model_dir>` (see V5b below), then
  `python3 tools/v5_edit.py` again.

### V5b — revision after the client's V5 review

* **Captions.** The cards are gone (`tools/v5_cards.json` and `src/v5/card_y.json` are no longer read). Every word
  of the reading is now captioned word by word in the opening's style: `SCRIPT` in `tools/v5_edit.py` (84 lines,
  the key words in `[BRACKETS]` set big, the rest small tracked caps, every third block gold), each word timed
  from the speech recognition (`tools/v5_words.json`, words aligned with difflib; unheard words interpolated).
  `layout()` places a block at one of five anchors: `lo`, `c`, `hi`, `l`, `r` (`l`/`r` draw a blurred, darkened
  panel on that side, like "carrying a message of grace" on u53).
* **Placement.** `tools/place_titles_v5.py` scores each anchor against faces found in a no-cards render and writes
  `tools/v5_place.json`. `PLACE_HAND` overrides by block index after a look at stills of every block:
  8 (THE WORD OF GOD on u27) → `r` so the pastor on stage is clear; 55 → `lo`; 80 (GOD IS GOOD) → `c`.
* **Pictures.** The globe runs 334–450 (about 2.6 s longer) and carries "its story began in 2002"; the 2002 prints
  follow (450–618). con5 and con6 show the building of the present church, not the 2002 abandoned building: they
  moved to "challenges arose" (`build2`). Reframed with `crop`: u27, u43, u16, u28, u66 and u32. The old 2701
  shot at EQUIPPED (a smeared patch) is replaced by clips1 and a laying-on-of-hands shot. "And blessing" sits at
  (520, 480), off the bowed man's head.
* Output: `out/SHAN_KIKON_CINE_V5b_HQ.mp4`.

### V5c — second V5 review

* All five campuses: `campus` (three panels) then `campus2` (the other two), cropped from the church film's own
  five-campus frame (`plate.mp4` 1002/1040).
* u15 is not the Bible School: it and u74 (out of the branch prints) play at "India, Nepal"; u73 (Myanmar) on
  MYANMAR; u71 (a conference) moved to "apostolic conferences" beside u70. u14 holds the Bible School line alone,
  reframed (`CROP[14]`) so its caption sits on the blurred left beside the pastor (`PLACE_HAND` 29 → `l`).
* The branch prints are the mosaic alone; ev5 joined the "power of God demonstrated" prints.
* School of the Supernatural (`sots.mp4`): each of the clip's shots about two seconds, then on through the rest of
  the clip (eight `vid` pieces, cut on the clip's own cuts).
* "What began so humbly": the two old photographs of the church film are held a second longer each, as stills taken
  from it (`public/v5/p26_slain.jpg` = plate26 frame 238, `public/v5/p26_dark.jpg` = frame 270; gitignored, make
  them with `ffmpeg -ss <frame/29.97> -i public/plate26.mp4 -frames:v 1 -q:v 2 <file>`).
* The present church building (u67) moved to "Faith Harvest Church" after the aerial (1151–1209).
* "In Kohima" has a shade behind it; every caption's text shadow is a little stronger.
* Output: `out/SHAN_KIKON_CINE_V5c_HQ.mp4`.

### V5d — third V5 review

* The opening is now the church's own clip `FHC_Rising_SFX.mp4` (3 s; kept as `public/v5/rising.mp4`, gitignored),
  played as it is: a `raw` shot drawn above the grade and the grain, its words its own (the coded dawn sky and
  the first title are no longer used). Its sound effects are laid under the reading, 8 dB down
  (`build_sfx_t7.py`). Dzukou follows at frame 90.
* Halved: the "nations of Asia" prints (now 4899–4983; a crusade crowd from clips1 at 345 takes "and other nations
  of Asia") and the School of the Supernatural shot at "operating in its gifts" (sots 433, now 34 frames; the clip
  runs on to its shot at 635).
* Output: `out/SHAN_KIKON_CINE_V5d_HQ.mp4`.

### V5e — fourth V5 review

* The opening clip's own sound is no longer mixed in: only the reading (with the earshot effects) is heard.
* "A river" no longer repeats the crusade stage (clips1 302, already used at "nations of Asia"): F(20) runs
  6118–6196 and Dzukou (from 103) 6196–6305.
* Reframes: u32 ("and minister") closer, no empty top corners; u15 (Nepal hall) without the ceiling; u14 (Bible
  School) wider, its caption on the left on a soft shade (new anchor `ls` in `v5_edit.py`), clear of the pastor.
* Power prints: ph_power alone and larger; ev5 moved to the 'pastor' prints.
* Captions: small rows 33 px; the blurred side panel is darker and carries a dark wash
  (`rgba(6,8,10,0.55)`), so side captions read on bright pictures (u53 "carrying a message of").
* Output: `out/SHAN_KIKON_CINE_V5e_HQ.mp4`.

### V5f — the globe

* The arcs from Kohima now go out to the world (`DESTS` in `FilmV5.tsx`): Delhi, Kathmandu, Yangon, Singapore,
  Beijing, Dubai, Tokyo, Nairobi, Moscow, Sydney, London, Cape Town, and New York and São Paulo, which pass over
  the horizon. Arcs use spherical interpolation, rise higher and take longer the farther they go, and hide where
  they pass behind the earth.
* Output: `out/SHAN_KIKON_CINE_V5f_HQ.mp4`.

### V5g — the church's new photographs

* 17 photographs from the client, kept in `public/img/nb/` (the four collages cut into their photographs;
  the red mark and the cameraman cut off the first). Where each went:
  * Bible School (3277–3653): u14, graduates seated, the classroom clip (now 81 frames), prayer over the
    graduates, the certificate, the class of 2026 (cropped down to the stage floor so the caption is below the
    front row).
  * GRACE AND FAITH: 'embrace' prints (the "Embrace" sermon and its hall). DEMONSTRATED: the pastor with his arm
    raised over people kneeling. THE LOST / THE NATIONS: 'youth' prints ("I have decided", the prayer for the
    youth, "a new creation"). TODAY: the Christmas congregation. 3,000 PEOPLE: the wide hall (u44 left out,
    the same stage as u43). SPIRITUAL GIFTS: the black-and-white laying on of hands. HUNDREDS OF PASTORS:
    'teach' prints. GOD-GIVEN ASSIGNMENTS: 'hands' prints (u21 moved to APOSTOLIC CONFERENCES). INTENDED TO DO:
    the pastor before the congregation. A RIVER OF GRACE: worship. A FAMILY OF CHURCHES: 'family' prints
    (Sunday School day and the balcony); u41 moved to "to thousands".
* `soft: true` on an img shot: a gentler push-in and no drift, for a photograph whose subject is near its edge.
* Captions re-placed (`place_titles_v5.py` on a new no-cards render) and checked frame by frame.
* Output: `out/Shan Kikon Ministry and Faith Harvest Church.mp4` (the client's name for the film).

### V5h — review of V5g

* Taken out: the crusade crowd at HARVEST FIELDS (clips1 499) and the hall print in 'teach' (its single photo,
  `nb/hall_3000.jpg`, now at MORE THAN 3,000; `tc_hall.jpg` deleted).
* u17 (GROWING MOVEMENT) half as long, u36 after it (moved from 3,000 PEOPLE).
* New photos: the pastor praying in Nepal at HARVEST FIELDS BEYOND NAGALAND (caption high, PLACE_HAND 18);
  the Nepal seminar and the tent conference (`v5/p26_tent.jpg`, plate26 frame 1207, taken out of the ending's
  flashes, where u21 now flashes instead) at APOSTOLIC CONFERENCES; the pastor close up at HIS MINISTRY CARRIES;
  laying on of hands at a conference in the 'teach' prints.
* Captions: "operating in HIS gifts" (the script on screen; the reading says "its"); `{...}` in SCRIPT marks
  highlighted big words (gold, a warm glow): WORD OF GOD, both times.

### V5i — the client's rule: nothing already in the film is replaced or removed unless they say so

* **Rule:** when new pictures are added, make room by shortening pictures or clips that run long; never drop,
  replace or overwrite what is there without an explicit request.
* Put back what V5g/V5h had dropped or cut too far: u44 (after the wide hall at 3,000 PEOPLE, u43 moved before
  it); u21 its own 43 frames at GOD-GIVEN ASSIGNMENTS (the 'hands' prints shortened, the church cut's shot at
  FAR FROM OVER trimmed from 92 to 62 frames); the Bible School clip 135 frames again (was cut to 81; the new
  graduation photos shortened instead).
* The ending's 11 frames where the tent flashed (moved to the conferences at the client's request) now hold the
  last frame of the shot before it (`v5/p26_newbeg.jpg`, plate26 frame 1201; `hold: true`), not another picture.

### V5j — the flash at the end of the Bible School clip removed (client asked)

* `bible_school.mp4` cuts to another classroom (chalkboard, guitar) at 4.40 s; the last 3 frames of the shot
  (film 3542–3544, under STRENGTHENED IN FAITH) showed it as a flash. The clip now ends at 3542 and
  `bs_pray.jpg` starts 3 frames earlier. A scan of every video shot for scene cuts within 15 frames of a shot's
  edge found no other such flash (the rest are light changes, transitions or whole shots).

### V5k — 14 more photographs, the first eight in the beginning years

* `public/img/nb/`: `by_*` (the eight old ones), `in_*`, `fh_hands`, `mm_yangon`. `CROP` reframes them to 16:9; the
  `by_*` crops also cut the camera's orange date stamp. `nb(a, b, name)` places one with the gentle push-in.
* Beginning years: by_prayer, by_2006, by_hall, by_crowd at "an insignificant beginning ... much greater" (the
  Kohima drone shot shortened from 305 to 117 frames); by_concrete at "that small gathering grew"; by_crusade at
  "began to resound"; by_hands at DEMONSTRATED; by_worship at "a small fellowship" (caption low, PLACE_HAND 13).
* The rest: in_kneel at "minister to the nations"; in_hand at THE HOLY SPIRIT; 'touch' prints (in_bowed, in_group)
  at "touched and transformed"; mm_yangon at MYANMAR; fh_hands at "the transforming power of the gospel".
* Room made only by shortening; compared with V5j no picture or clip is missing.

### V5l — review of V5k

* Side captions (CARRYING A MESSAGE OF GRACE; THE WORD OF GOD): the dark side is `SidePanel`, under the grade, present
  from the cut before the caption to the cut after it (`panel`, set by `panels()` in `v5_edit.py`), so it never fades
  on its own. Its blur is a blurred copy of the shots: `backdrop-filter` snapped off in a fading parent, and leaves
  ghosts when layered. The dark follows a smoothstep (`melt`) and ends before the middle, off the pastor's face;
  the `r` anchor moved out to x 1450.
* `Shades`: the dark behind the centred captions melts from one caption to the next instead of pulsing.
* 'asia' prints 34 frames (was 67); clips1 at EQUIPPED 46 (was 62); Dzukou at "a river flowing" starts on its next
  shot (118): the wide valley repeated the opening. in_kneel cropped to the right, on the prayer.
* by_crusade: `fit`, the full width of the banner, almost still. The client circled the banner without a word on
  it; asked what they meant.
* Two stray flashes at the head of church-cut shots trimmed (4 frames at 1381, 2 at 2325).

### V5m — review of V5l

* by_crusade (the Kohima Healing Crusade banner) taken out at the client's word; its 42 frames shared by grace, embrace,
  power, by_hands and pw_kneel. Do not bring it back.
* by_prayer cropped in, past the man filming at the left and the man at the right edge.
* The prayer in white (1:17) 26 frames, was 11. The church cut has only 11 frames of it (plate.mp4 2747-2757), so it is
  now a held still, `public/v5/np_white.jpg` (plate.mp4 frame 2752; gitignored, make it again from the plate),
  cropped above the smears of its cleaned title. np_prayer gave the 15 frames.
* 'power' print: `ph_power_b.jpg`, ph_power without the slideshow dots at its foot.
* Rendered in part: frames 720-799 and 1510-2379 from this edit, joined to the V5l master, with the whole new soundtrack.

### V5m sound — the cinematic sound design

* `remotion/tools/build_sfx_cine.py` replaces the earshot effects (`build_sfx_t7.py`, synthesised) with 31 real recordings
  from Freesound, all CC0 (no credit owed; list in `tools/sfx_cine_sources.json`, trims in `tools/sfx_cine_takes.json`). The files go in
  `public/v5/sfx/<id>.ogg` (gitignored; the page's HQ preview).
* Impacts with mallet swells on the chapter words, whooshes on the aerials and the globe, thunder under opposition, photographs put
  down on a table for the prints, pages at the Bible school; beds of wind, birds, a stream, a church hall and applause.
* `under_voice` holds every effect under the reading between 250 Hz and 4.5 kHz. The soundtrack is not cut or ducked; the finished mix
  is brought up from -20.5 to -16 LUFS, true peak -1.4 dB.
* Hits are placed by hand on film frames in `design()`: move them when cuts move. The prints follow `edit.json` by themselves.
* The client asked for it more subtle: `HIT_TRIM`, `BED_TRIM` and `SUB_TRIM` at the top of the script (hits -6 dB, beds -4, the deep end -3
  more), one photograph heard per set of prints instead of all. First, stronger version: `out/... - Cinematic Sound.mp4`.
* The film with it: `out/... - Subtle Sound.mp4` (now with the V5o picture). `public/v5/voiceover_sfx.m4a` still holds the earlier effects until the
  client approves; then run the script without `DST`.

### V5n — early picture at FROM ONE SMALL FELLOWSHIP

* by_2006 (guitar, cross) moved from 782 to 6735, the early years' other three a little longer; u68 (the pastor with the band), which was there,
  moved to 5710, A PROPHETIC WORD DECLARED. Nothing taken out. Checked with the subtle sound.
* In `out/... - Subtle Sound.mp4` (the main film file is still V5m). Rendered in part and joined (720-922, 5650-5854, 6725-6789). A still's sideways drift follows its shot's index (`dir` in `Shot`), so a full
  render drifts some stills between 830 and 5710 the other way.

### V5o — five pictures moved (screenshots at 0:52, 0:55, 0:58, 1:04, 1:05)

* WHAT BEGAN AS: the old black-and-white photograph (`began`), out of the pair at A RADICAL MESSAGE, where u62 now stands alone, larger.
  `public/v5/ph_grace_wide.jpg` (gitignored) is `img/ph_grace_print.jpg` cut to rows 56-516, its greys lifted.
* SMALL FELLOWSHIP: by_worship. DEMONSTRATED: the `power` print, by_hands before it.
* pw_kneel to THE MINISTRY OF PASTOR SHAN KIKON (4166), u29 to THE FAMILY OF FAITH HARVEST CHURCHES (2862): the `pastor` prints and the
  branch mosaic shortened to make room. Nothing taken out.
* Rendered in part and joined (1525-2011, 2752-2923, 4115-4210); the sound rebuilt so the prints' small sounds follow them.

---------------------------------------------------------------------------------------------------

## 0. V4 — the film re-cut to a new soundtrack

After V3 the client sent a **new soundtrack** (`SHAN_KIKON_INTRO_AUDIO.mp3`, 3:43.8: a new script read over
music, used untouched), a **Dzukou valley** clip (open the film on it) and a **Kohima** drone clip (play it where
Kohima is named). V4 is a new edit cut to that reading, in the same cinematic style 7.

* Composition **`ShanKikonV4`** (`src/v4/FilmV4.tsx`), 6706 frames at 29.97 fps. `ShanKikonV4NoCards` is the
  same without cards and effects (for face detection).
* Media (gitignored, under `public/v4/`): `voiceover.mp3` (the soundtrack as received), `voiceover_sfx.m4a`
  (with the earshot effects laid over it), `dzukou.mp4`, `kohima.mp4`.
* **The edit is data.** `tools/v4_edit.py` holds every shot and card, each set on a word of the reading (word
  timings: `tools/words.py`), and writes `src/v4/edit.json`. It refuses an edit with gaps, footage played twice,
  a photograph used twice, more than three prints, or a card line outside its card.
  Shot kinds: `vid` (a clip at its own speed), `img` (a photo with a slow push), `old` (the church cut's
  footage from a frame of its timeline, through `Footage` of `FilmT7.tsx`, so its crops and holds apply),
  `prints`.
* Rebuild after editing `tools/v4_edit.py`:
  ```bash
  python3 tools/v4_edit.py                       # src/v4/edit.json
  CUT=v4 python3 tools/build_sfx_t7.py           # public/v4/voiceover_sfx.m4a (cues follow edit.json)
  # half-scale no-cards render, then: V4=1 python3 tools/place_cards.py <nocards.mp4> 0.5 <face_model_dir>
  ```
* Card placement for V4 was reviewed by eye after `place_cards.py`; its overrides are `REVIEWED` (V4) in that
  script. Figures of 20 or less no longer count up (a "19 YEARS" flashed on the way to 20).
* Card text uses only words of the new reading. Kohima's drone shot plays once (at "in Kohima, Nagaland,
  India"); the second mention ("a small room in Kohima") has the church's 2002 footage and the church building.
* From "from the mountains of Nagaland to the harvest fields" (frame 5859) to the end, the church cut's own
  footage plays unbroken (plate26 582–1429: laying on of hands, the hall, the stage, the SK mark on the last bars).

---------------------------------------------------------------------------------------------------

## 1. Read this first — rules the client set (do not break them)

On-screen / content
1. **Never invent facts.** On-screen words come only from the original script (`CARDS` in `src/t7/FilmT7.tsx`) or from the user. No new titles, numbers or claims.
2. **Faces must never be covered by text.** Every caption is positioned (or the picture is) so the main faces are clear. Check this professionally on every screen (see §9, `place_cards.py`, `contact_sheet.py`).
3. **Full frame 1920×1080.** No letterbox / no cropped top and bottom (the `Letterbox` component still exists in `Cine.tsx` but is unused on purpose).
4. **No repeated clips or photos.** The same shot must not appear twice in the film (I found and removed several: EVANG/BRANCH shared prints, plate crops that repeated later footage, a crusade shot, a red-stage shot).
5. **Not many pictures on one screen** (max 3 prints, usually 1–2). **No empty/blank prints** (an earlier blank crop was reported).
6. **Do not remove any laying-on-of-hands clips.** Keep them.
7. **Do not speed footage up.** Footage plays at its real speed (the picture is time-warped to the narration only via cuts, see §6).
8. School of the Supernatural clip: let it play on, as edited, **until "Pastor Shan Kikon is…"**, then cut.
9. Pastor's own photos should appear in the "under the leadership of Pastor Shan Kikon" part.
10. **Event/conference pictures must not be used in "5 CAMPUSES"** (they are not campuses). Two tent-event photos are not Faith Harvest Church and were moved away from the opening.
11. Captions smaller than the first version; "60 BRANCH CHURCHES" (not 59 / 40); NATIONS line reads "he is also called and anointed by god"; weekly attendance is **3000+** with the new voiceover.
12. The end of the film, from where the voiceover stops (about 123.9 s of the original), is **unchanged** from the church's 2026 cut.

Audio
13. **Old narration must be completely gone.** Only the new ElevenLabs narration is heard. The music is the church's 2026 music, **never cut or extended**. Narration is slightly slower than the generated take, with pauses after sentences where needed.
14. **Sound effects must be previewed with the user before going into the film** (the client rejected a "film projector" sound). Effects here come from `earshot` (synthesised) — see §8.
15. **Never repeat an ElevenLabs generation call to retry** (each call spends the client's credits). The narration file is already generated; do not regenerate it.

Process
16. No burned-in titles from the old film may remain visible. No repeated words in text.
17. Originals the client owns are never modified. No secrets/API keys/tokens in the repo or in any message.

---------------------------------------------------------------------------------------------------

## 2. What is in the package

**Delivered as two ZIPs** (upload limit 500 MiB). Unzip **both into the same folder** — they merge into one tree.
* `MotionClone_Codex_Handover_part1.zip` — this file, the whole repository, audio, photos, videos, inputs (~190 MB).
* `MotionClone_Codex_Handover_part2_plates.zip` — only `repo/remotion/public/plate.mp4` and `plate26.mp4` (~370 MB; the cleaned footage the film is cut from). Without them nothing renders.


```
MotionClone-handover/
├── HANDOVER.md                 this file (also at repo root)
├── repo/                       the git repository's tracked files + untracked media the film needs
│   └── remotion/               THE PROJECT (run everything from here)
│       ├── src/                Remotion source (React/TypeScript)
│       ├── tools/              Python/shell build tools (audio, plates, cards, review)
│       ├── public/             fonts, stills, + the media below (placed so it renders as-is)
│       └── ...
└── inputs/                     build inputs that are NOT part of the render (see §7)
    ├── senti_eleven_labs.mp3   the new narration, as generated (ElevenLabs)
    ├── instrumental_bs_roformer.flac   music of the first 128 s with the old voice removed
    ├── w_old.json / w_new.json / w_flow.json   word timings (old narration / new raw / final mix)
    ├── narration_transcript.txt        transcript of the final narration (recognition output)
    └── face_model/             OpenCV res10 SSD face detector (deploy.prototxt, res10.caffemodel)
```

The repo's other folders (`motionclone/`, `configs/`, `models/`, `__assets__/`, `reference_videos/`, `t2v_video_sample.py`, …) are the unrelated MotionClone research code, kept as tracked; `shan-kikon-lemo/` and `hyperframes-finish/` hold earlier side experiments (style frames, a HyperFrames finishing timeline for look B).

Excluded on purpose: `node_modules/`, `out/` (renders, ~5.6 GB), caches (`__pycache__`, `.remotion/`), `.git/`,
`.claude/` (Claude Code's own skills/config) and **any credentials
(none exist in the repo — ElevenLabs was used through the assistant's connector, there is no key anywhere)**.
The original master video (`SHAN KIKON INTRO 2026.mp4`, 450 MB) is also not included; see §7 for what needs it.

---------------------------------------------------------------------------------------------------

## 3. Environment and installed tools (versions used)

| Tool | Version | Notes |
|---|---|---|
| Node.js | 22.23.5 | |
| npm packages | `remotion`, `@remotion/{bundler,cli,renderer,media-utils}` **4.0.549**, `react`/`react-dom` 19.3.1, `typescript` 7.0.2, `@types/react` 19.3.3, `@types/node` 26.6.11 | `package.json` + `package-lock.json`. (`@remotion/motion-blur` was installed once, extraneous, unused.) |
| Python | 3.13 | |
| ffmpeg / ffprobe | 6.1.1 (Ubuntu) | **needs the `rubberband` filter** (tempo change without pitch change, `build_vo_flow.py`) |
| Chromium for rendering | Playwright's `chromium_headless_shell` | passed with `--browser-executable=/opt/pw-browsers/chromium_headless_shell`; `remotion.config.ts` sets `swangle` GL. Remotion's WebGL effects render **blank** in this headless renderer, so no WebGL effects are used. |
| numpy 2.5.3, scipy 1.18.1, soundfile 0.14, librosa 1.1.0 | | audio tools |
| `earshot` 1.0.0 | `pip install "earshot @ git+https://github.com/Leonxlnx/earshot"` | synthesises all effects (`build_sfx_t7.py`) |
| `audio-separator` 0.49.1 (+ onnxruntime 1.29, torch 2.15) | | removed the old voice from the music (BS-Roformer) |
| `sherpa-onnx` 2.0.4 | model `sherpa-onnx-zipformer-en-2023-06-26` | word timings (`tools/words.py`); model not included (319 MB), download URL in the script |
| `opencv-python-headless` | **two versions on purpose**: 5.1 for general use; **4.10 in a separate dir** for face detection | 5.1 has no `readNetFromCaffe`. Install 4.10 with `pip install --target ./cv4 opencv-python-headless==4.10.0.84` and run `PYTHONPATH=./cv4 python3 tools/place_cards.py ...` |
| pydub 0.25.1 | | minor |

GitHub: only `gh api` (REST) was available in the build sandbox. No other service credentials are needed to render.

---------------------------------------------------------------------------------------------------

## 4. Run the project

```bash
cd repo/remotion
npm ci                                   # installs the pinned dependencies
npx tsc --noEmit -p .                    # type-check (should print nothing)
npx remotion studio src/index.ts         # live preview (compositions listed in §5)
```

Render the delivered film (≈ 30 min with 4 cores):

```bash
npx remotion bundle src/index.ts --out-dir=/tmp/bundle        # copies public/ at bundle time: build audio FIRST
npx remotion render /tmp/bundle ShanKikonT7Cine out/SHAN_KIKON_CINE_V3.mp4 \
  --codec=h264 --crf=17 --image-format=jpeg --jpeg-quality=95 --concurrency=4 \
  --browser-executable=/opt/pw-browsers/chromium_headless_shell     # drop the flag if Remotion finds Chrome itself
# the HQ copy that was delivered:
ffmpeg -i out/SHAN_KIKON_CINE_V3.mp4 -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p -profile:v high \
  -c:a copy -movflags +faststart out/SHAN_KIKON_CINE_V3_HQ.mp4
```

Quick review render (half size, with captions) used for checking:

```bash
npx remotion render /tmp/bundle ShanKikonT7Cine out/review.mp4 --scale=0.5 --codec=h264 --crf=23 --image-format=jpeg --jpeg-quality=80 --concurrency=4
python3 tools/contact_sheet.py out/review.mp4 30 out/sheets 0 4327      # one frame a second, 24 per sheet
python3 tools/contact_sheet.py out/review.mp4 cards out/sheets          # four frames of every card
npx remotion still /tmp/bundle ShanKikonT7Cine out/still.jpg --frame=620 --scale=0.5   # single frame
```

Rebuild the sound-effects mixes (needed whenever the time map `warp26.json`, the cards or the print scenes change):

```bash
python3 tools/build_sfx_t7.py          # public/audio26_sfx_t7.m4a   (ShanKikonT7)
CINE=1 python3 tools/build_sfx_t7.py   # public/audio26_sfx_t7c.m4a  (ShanKikonT7Cine — the delivered one)
```

Re-place the captions off the faces (needs a no-cards render and OpenCV 4.10):

```bash
# 1) a half-scale render of the film with no cards (prop noCards), frames 0–3760 are enough:
npx remotion render /tmp/bundle ShanKikonT7Cine out/nocards.mp4 --props='{"cine":true,"noCards":true}' --scale=0.5 --frames=0-3760 ...
# 2) detect faces and choose each card's height (writes src/t7/card_y.json):
PYTHONPATH=./cv4 python3 tools/place_cards.py out/nocards.mp4 0.5 inputs/face_model
```

Notes: the harness this was built in killed background jobs after 30 min by default; long renders need a longer limit.
Renders are deterministic. `public/` is copied at **bundle** time, so rebuild the bundle after changing any media.

---------------------------------------------------------------------------------------------------

## 5. Source layout (`remotion/src`)

| Path | What |
|---|---|
| `index.ts`, `Root.tsx` | registers the compositions, all 1920×1080 at 30000/1001 fps |
| **`t7/FilmT7.tsx`** | **the delivered film** (371 lines): scenes, montage, cards, time warp |
| `t7/Cine.tsx` | cinematic pass: `CineCard` (cards that track in, light sweep, flare, count-up), `CineGrade` (split grade), unused `Letterbox` |
| `t7/warp26.json` | the time map picture↔narration: 247 pairs `[old_frame, new_frame]` (written by `build_vo_flow.py`) |
| `t7/card_y.json` | caption drop per card start frame (px below centre) — output of `place_cards.py` plus manual overrides |
| `rewind/Timeline.tsx` | style 7 ("History Timeline"): `Prints` (photographs sliding past in 3 depth layers), `FilmTexture`, `Card`, `T7` palette; also the print sets `CAMPUS_PRINTS`, `BRANCH_PRINTS` (shared with FilmRewind) |
| `rewind/FilmRewind.tsx`, `rewind/edit.json` | earlier concept "Rewind" (told backwards from today); not the current work |
| `Film.tsx`, `FilmB.tsx`, `FilmB26.tsx`, `cine/`, `bold/`, `components/`, `timeline.ts`, `theme.ts` | earlier looks (A "Cinematic Gold", B "Editorial Bold", B on the 2026 cut). Kept for history; `FilmT7` reuses `components/` (Fonts, Plate, anim) and `theme.ts` |

Compositions (`Root.tsx`): `ShanKikon`, `ShanKikonB`, `ShanKikonB26`, `ShanKikonRewind`, `ShanKikonRewindT7`, `ShanKikonT7`, **`ShanKikonT7Cine`**.
Only `ShanKikonT7` / `ShanKikonT7Cine` are maintained and have their media in this package; the older ones need media listed in §7.

### How `FilmT7.tsx` is built (top to bottom)

1. **Warp** (`W_OLD`, `W_NEW`, `toNew`, `RealFrame`). The picture was cut by the church to the *old* narration. Rather than re-cut, the whole picture layer is wrapped in `<Warped>` = `<Freeze frame={interpolate(film_frame, W_NEW, W_OLD)}>`, so picture frames map through the time map to follow the new, slower reading. Audio stays *outside* the Freeze. `RealFrame` carries the true film frame so **montage videos play at real speed** whatever the warp does (`startFrom = max(0, round(start + (real − toNew(a)) − f))`). Jumps (picture skipping ahead at a cut) are encoded as nearly equal new-frame values.
2. **`Footage`**: the church's cleaned plates (`plate.mp4` up to old frame 2898, `plate26.mp4` after), cropped to the panel-free frame with slow camera moves and film ageing (`useAged`). `CUT26_FROM`/hold frames cover places where the plate still carries a burned-in title (frames 3005–3009 hold a clean frame; 3088–3093 hold 3087).
3. **`SCENES`** (photo "pages" replacing the original's white pages, as `Prints`): 
   `0–70` clean aerial of the church (plate 392, 0.8×, push) · `70–165` ORIGINS (1 print) · `165–256` CITY (the church photo u67) · `330–390` BUILD (4 prints) · `448–549` GRACE (2) · `549–587` POWER (1) · `641–746` EVANG (3) · `1000–1149` CAMPUS_PRINTS (4) · `1149–1313` BRANCH_PRINTS (4) · `1638–1740` SUPER (2) · `1908–1992` PASTOR (2) · `2459–2543` LEADERS (3) · `3005–3009` hold clip.
4. **`MONTAGE`** (`M = {a, b, img? | src? | vid?, start?}`): full-frame photos (slow push 1.05→1.12 and ±18 px drift) and videos from `sk_folder`, at the film's own frames. Highlights: pastor photos 256–330; unfinished-building photo (`con8`) 390–448; 3000+ hall photos 800–1000; Bible school photo then video 1313–1638; **School of the Supernatural one run 1740–1908 (`sots`, start 180)**; swaps of the church folder's originals for matching plate shots (`clips1` at 2140, 2423, 2661, 2721, 3332; `conf_clips` 2224); laying-hands photos 2778–2898 (u61, u49 at 2799, u62, u15); real-speed footage `plate26.mp4` 2898–3005 and 3009–3174; river-of-grace / thousands / hundreds / nations photos 3264–3714.
5. **`CARDS`**: the original script, 30 cards at the original's frames (figure + lowercase lines, e.g. `5 CAMPUSES / today, the ministry extends to / in nagaland`). `cardY()` reads `card_y.json`.
6. **`FilmTexture`** (leaks flaring on every card/scene start), **`CineGrade`**, **`Fade`** (last 20 frames), `Audio` = `audio26_sfx_t7c.m4a`.

---------------------------------------------------------------------------------------------------

## 6. Design decisions and why

* **Keep the church's cut, restyle it.** The 2026 cut's picture/timing/music are kept; graphics are replaced by style 7 ("History Timeline" template the church supplied as a video): warm faded grade, gate weave, flicker, grain, dust, scratches, light leaks; cards = one big Montserrat Bold figure + one lowercase line between hairlines; prints sliding past in three layers. Built entirely in code (the AE template itself is not used).
* **"Cinematic" = motion, not bars.** First attempt used a 2.39:1 letterbox; the client rejected it. Cinematic now means: split grade, cards that track in with a light sweep + anamorphic flare, numbers counting up, slow pushes, and sound design.
* **Time-warp instead of re-cutting.** New narration is slower with pauses; the picture follows through a monotone time map with picture speed clamped 0.4×–1.6×, jumping at cuts where it must catch up. Fit: median error 0.01 s, 95 % within 0.07 s. The narration ends by 125.6 s (limit) so the film from there is the untouched original.
* **Footage at real speed.** Montage videos are played via `RealFrame` so nothing is sped up or slowed by the warp (client rule 7).
* **Folder originals replace plate shots** when the same shot exists in the church's folder (better quality): found by SIFT matching and cut-point alignment (offsets in §5).
* **Plates are inpainted, not blurred.** `plate.mp4` = original film with captions inpainted per pixel (OpenCV Telea) and watermark `delogo`ed; `plate26.mp4` = 2026 cut with two burned lower-thirds removed by finding static white pixels, watermark painted out.
* **Captions placed by detection, then judged by eye.** `place_cards.py` estimates each card's box from `CineCard`'s size formula, samples every 3rd frame of the no-cards render, runs the SSD face detector (full frame + two overlapping halves, confidence > 0.55), scores each drop ∈ {+60 centre, +300 low, +180, −290 high} by the share of faces hidden (big faces weigh more), and keeps +60 unless another beats it by ≥ 0.04. `REVIEWED = {1931: 300, 2164: 300}` are manual overrides decided from the review sheets.
* **Prints are the exception, not the rule.** Where a print scene still carried old titles (the glass-front plate shots), the scene was changed to a single church photo instead.

---------------------------------------------------------------------------------------------------

## 7. Assets

**Tracked in git** (in the package under `repo/`): fonts (`public/fonts`, SIL OFL, licences included), stills `public/img/*` (cut from the original film), all source, tools, `concepts/`, `review/index.html`.

**Not in git, included in this package** (placed so the film renders as-is):

| File | Size | What / how it was made |
|---|---|---|
| `remotion/public/plate.mp4` | 264 MB | whole original film, graphics removed (`tools/build_plate_v3.py <ORIGINAL.mp4>`); used for old frames < 2898 |
| `remotion/public/plate26.mp4` | 109 MB | the church's 2026 cut, cleaned (`tools/build_plate_2026.py "SHAN KIKON INTRO 2026.mp4" public/plate26.mp4`) |
| `remotion/public/audio26.m4a` | 4.4 MB | audio track of the 2026 cut (original narration + music) = `ffmpeg -i "SHAN KIKON INTRO 2026.mp4" -vn -c:a copy` |
| `remotion/public/audio26_senti.m4a` | 12 MB (ALAC) | **final soundtrack**: 2026 music + new narration (+ original from 126.6 s) built by `build_vo_flow.py` |
| `remotion/public/audio26_sfx_t7c.m4a`, `audio26_sfx_t7.m4a` | 4.5 MB each | `audio26_senti` + earshot effects (cine / plain). **These are what the film plays.** |
| `remotion/public/sk_folder/img/u14…u74.jpg` | 53 photos | the church's own photographs (renamed `uNN` on import; originals are on the client's PC) |
| `remotion/public/sk_folder/vid/` | 4 videos | `clips1.mp4` (36 MB; from the client's CLIPS1 uploads), `sots.mp4` (School of the Supernatural, 27 MB), `conf_clips.mp4` (conferences, 5 MB), `bible_school.mp4` (13 MB) |
| `remotion/sfx_user/*.wav` | 4 MB | the client's own sound packs, sliced (`tools/slice_user_sfx.py`); used only by the older `build_sfx.py` (look B). Not licensed for redistribution beyond this project. |
| `inputs/*` | see tree above | narration and its recognition, instrumental stem, face model |

**Unused folder photos** (available if the client asks for more): `u27 u30 u31 u32 u40 u43 u44 u45 u47 u50 u52 u65 u66 u72`.
Other uploads the client made that this film does not use: three "JUbilee drone" clips and a "Video_Templates-_ministry" reference (used earlier for the drone finale of look B), `History_Timeline.zip` (style reference).

**Needed only by the older compositions** and not in the package (regenerate from the master with `tools/`): `orig_pastor.mp4`, `orig_archive.mp4`, `fix_open*.mp4`, `drone{1,2,3}[_b].mp4`, `plate_b.mp4`, `plate26_b.mp4`, `audio_ext*.m4a`, `rewind_*`, `public/rewind/*`. See `remotion/README.md` for their recipes.

---------------------------------------------------------------------------------------------------

## 8. Audio pipeline (how `audio26_sfx_t7c.m4a` came to be)

1. Old narration word times: `python3 tools/words.py public/audio26.m4a 128 inputs/w_old.json`.
2. Removed the old voice from the music: first 128 s → WAV, then BS-Roformer
   `audio-separator a26_128.wav -m model_bs_roformer_ep_317_sdr_12.9755.ckpt --model_file_dir <models> --output_format FLAC --output_dir out4`
   → `inputs/instrumental_bs_roformer.flac`. (An older approach — Kim_Vocal_2 / UVR-MDX-NET-Voc_FT — left audible residue: speech recognition still heard the old text. Verified afterwards: recognition of the final mix finds only the new words.)
3. New narration word times: `python3 tools/words.py inputs/senti_eleven_labs.mp3 <len> inputs/w_new.json`.
4. Lay the new reading over the music and write the time map:
   `python3 tools/build_vo_flow.py <inst.wav> inputs/w_old.json inputs/senti_eleven_labs.mp3 inputs/w_new.json out.wav src/t7/warp26.json public/audio26.m4a -v`
   (the orig argument must come before `-v`). Constants: `END 126.6`, `LIMIT 125.6`, sentence pause `SENT 0.7 s`, `BIG 1.2 s`, longer pauses at 94.10 s (2.2 s) and 112.90 s; uniform tempo solved to the slowest that ends by LIMIT (came out 0.975; reading ends at 125.16 s); rubberband tempo per piece; level matched to the old voice (+7.5 dB). Encode: `ffmpeg -i out.wav -c:a alac public/audio26_senti.m4a`.
5. Effects: `python3 tools/build_sfx_t7.py` and `CINE=1 python3 tools/build_sfx_t7.py` (earshot; paper slides on print arrival, reversed swell into each figure, airy low hit under the big figures `BIG={4,800,1002,1151,1931,3266,3449}`; effect times pass through the warp; fixed seeds; gentle limiter). The `CARDS` / print-scene lists inside the script mirror `FilmT7.tsx` — **update both when you change either**.

The raw narration (`senti_eleven_labs.mp3`) was generated by the client in ElevenLabs. Earlier "2400" voice-splice work (`build_vo_fix.py`, `build_vo_splice.py`, `build_vo_place.py`) is superseded.

---------------------------------------------------------------------------------------------------

## 9. Review workflow that worked (repeat it for every change)

1. Edit → `npx tsc --noEmit -p .`
2. Bundle, render a half-size review (`--scale=0.5`), build contact sheets (`tools/contact_sheet.py`).
3. Look at **every** sheet: faces under text? empty prints? repeated shot? old titles showing? footage speed? SOTS continuity? card lines complete?
4. Render single `still`s for any doubt (also catches seeking mistakes: OpenCV seeks inexactly on these files — use ffmpeg `select=eq(n\,N)` for exact frames).
5. Final render → HQ copy → verify duration (144.384 s), 1920×1080, audio present → send.

---------------------------------------------------------------------------------------------------

## 10. Completed work (chronological, all committed)

* Style 7 film of the 2026 cut (`ShanKikonT7`), sound effects via earshot (film-projector sound removed on request).
* 2400+ attendance attempt (voice splice), then reverted to **3000+** with the new ElevenLabs narration.
* Folder re-edit: replaced plate shots with the church folder's originals, used its photos and videos, "more impressive" same style; end unchanged from where the voiceover stops.
* Cards: 60 BRANCH CHURCHES; "called and anointed by god".
* **Cinematic pass** (`Cine.tsx`, `ShanKikonT7Cine`) — V1.
* V2: full frame, tent-event photos moved, voiceover slower with pauses (time-warp architecture), church photo at the beginning, smaller captions, old voice removed completely (BS-Roformer), events removed from CAMPUSES, HUNDREDS shot replaced.
* **V3 (current)**: laying-hands clips kept/restored; School of the Supernatural plays through at real speed to "Pastor Shan Kikon is"; pastor's photos under "leadership"; ≤ 3 prints a screen; no repeats; empty print removed; KOHIMA uses one church photo; captions off faces via `place_cards.py` + review; `con8` (unfinished building) at 390–448; sfx rebuilt to match print counts; final render sent.

Git log (newest first): `a0b5258` No footage twice… · `381ce2d` Cards placed off the faces; Kohima photo; SOTS one run · `c47750b` Laying-hands restored, no repeats · `1e27701` Full frame, smaller cards, slower reading · `6a744f9` Cinematic re-edit · `88d5f56` anointed · `f8126df` 60 branch churches · `fe1028a` new narration, 3000+ · … (98 commits in all).

---------------------------------------------------------------------------------------------------

## 11. Pending / suggested next tasks

Nothing is mid-edit. V3 awaits the client's feedback. Open items I would look at:

1. **Two shots where text still crosses people** (judged acceptable, flagged to the client): BIBLE SCHOOL over small heads in the back rows of the wide classroom shot (≈ 0:53); the crowd shot under a caption around 1:35 (chests/bowed heads; all visible faces clear). Offer: shift the caption or reposition the photo.
2. **Re-run `place_cards.py` on a fresh no-cards render.** `card_y.json` was computed from a no-cards render made *before* the School-of-the-Supernatural, KOHIMA, con8 and laying-hands (u49 at 2799) changes. It was then reviewed by eye on the full review render and two entries overridden, so V3 is clean — but a re-run would be the principled check (keep `REVIEWED`).
3. **Unused folder photos** (§7) if the client wants more pictures; keep rules 4–5.
4. Housekeeping: `remotion/tools/__pycache__/*.pyc` is tracked in git (it shows as modified after every tool run). Suggest `git rm -r --cached remotion/tools/__pycache__` and ignoring it.
5. If the client asks for a different narrator or more changes to wording, **regenerating the voice needs the client's permission and credits** (rule 15); then repeat §8 steps 3–5 and re-check `BREAKS` in `build_vo_flow.py` (the new reading's sentence starts) and `BIG` in `build_sfx_t7.py`.
6. Optional polish ideas not requested: none queued.

---------------------------------------------------------------------------------------------------

## 12. Known issues and gotchas

* **Warp accuracy**: median 0.01 s, 95 % within 0.07 s, worst places are around cuts after old frame 3714 where picture jumps to the original ending (`CUT_OLD 3714`, `CUTS_AFTER`). If you change the narration the whole map must be rebuilt (and sfx).
* **Old titles inside plates**: the glass-front plate shots (plate frames ≈ 30–90 and the building shots) show faint letters of the old title; that is why KOHIMA uses a photo and the film opens on plate 392. Plate frames 3005–3009 and 3088–3093 are held to avoid a flash with a burned title. A ghost of the old `PASTOR` title at old frames 1948–1950 and ghosts of HEALINGS / HIS MINISTRY under moving hands are softened by the lists near the top of `FilmT7.tsx` (the `ghost` comments).
* **Remotion WebGL effects render blank** here → do not use `@remotion/effects`; use CSS/SVG or ffmpeg. `HtmlInCanvasMotionBlur` draws nothing here either.
* **`public/` is bundled** — large media in `public/` makes bundling slow; remember to rebundle after media changes.
* **OpenCV seeking** is a few frames off on these h264 files — verify with ffmpeg frame select.
* **Two OpenCV versions** (5.1 vs 4.10) — see §3; the face detector only works with 4.10.
* **Rendering uses ~4 cores for ~30 min**; the sandbox this was done in killed jobs at 30 min by default.
* **`tools/*` scripts expect to run from `remotion/`** and several have the `CUT=2026` / `CINE=1` environment switches. `build_sfx.py`/`build_hf_finish.py` belong to the older look B.
* `hyperframes-finish/` (sibling project, not in this package) was an optional HyperFrames finishing timeline for look B; irrelevant to V3.
* The sound files in `sfx_user/` are the client's; do not republish.
* No automated tests exist; verification is by rendering and looking.

---------------------------------------------------------------------------------------------------

## 13. Narration (final film), as recognised

Output of speech recognition on the final mix (`inputs/narration_transcript.txt`, word times in `inputs/w_flow.json`).
Spellings are the recogniser's (KOHEMA = Kohima, SHANKIGON = Shan Kikon, CAMPASSES = campuses, NAPAL = Nepal, NIENDMAR = Myanmar); the true wording is in `inputs/senti_eleven_labs.mp3`.
It stops at 124.4 s (`PROMISES`); from 126.6 s the soundtrack is the church's own original ending.

```
FAITH HARVEST CHURCH STARTED FROM A FELLOWSHIP OF TWENTY YOUNG MEN AND WOMEN IN TWO THOUSAND TWO IN
THE CITY OF KOHEMA NAGALAND INDIA UNDER THE LEADERSHIP OF PASTOR SHANKIKHON THE CHURCH GREW RAPIDLY
EVEN THROUGH SEVERE OPPOSITION THROUGH A RADICAL MESSAGE OF GRACE AND FAITH THE MANIFESTATION OF THE
POWER OF GOD AND THE GIFTS OF THE SPIRIT AND A STRONG FOCUS ON EVANGELISM AND MISSIONS OVER THE
YEARS THE CHURCH HAS GROWN TO A WEEKLY ATTENDANCE OF MORE THAN THREE THOUSAND PEOPLE ACROSS ALL
CAMPASSES AND ON LINE TO DAY THE MINISTRY EXTENDS ACROSS FIVE CAMPASSES IN NAGALAND WITH MORE THAN
SIXTY BRANCH CHURCHES AND MISSION WORKS UNDER THE FAMILY OF FAITH HARVEST AND CHURCHES IN INDIA
NAPAL AND NIENDMAR THE MINISTRY ALSO RUNS A FOUR MONTH BIBLE SCHOOL CALLED THE FAITH HARVEST BIBLE
SCHOOL WHICH TEACHES THE PRACTICAL AND ESSENTIAL WORD OF GOD FOR RAISING UP LABORERS FOR THE END
TIME HARVEST OF SOULS AS WELL AS A THREE WEEKS SCHOOL OF THE SUPERNATURAL TRAINING AND EQUIPPING
LEADERS IN MINISTRY AND IN THE GIFTS OF THE SPIRIT PASTOR SHANKIGON IS CALLED TO BE AN ANOINTED
TEACHER OF THE WORD OF GOD AND HIS MINISTRY IS CHARACTERIZED BY HEALINGS DELIVERANCES AND THE GIFTS
OF THE SPIRIT HE IS ALSO CALLED AND ANOINTED BY GOD MINISTER TO THE NATIONS THROUGH CONFERENCES
REVIVAL MEETINGS CRUSADES AND LEADERSHIP SCHOOLS HIS APOSTOLIC GIFT HAS BEEN USED BY GOD TO IMPACT
EQUIP AND RAISE UP HUNDREDS OF PASTORS AND LEADERS IN THE SPIRIT ACROSS INDIA NAPAL NIAN MAR AND
OTHER NATIONS IN ASIA WHAT GOD BEGAN IN A HUMBLE MANNER IN TWO THOUSAND TWO IN A SMALL ROOM OF AN
ABANDONED BUILDING AND WHAT WAS PROPHESIED OVER TWENTY YEARS AGO HAS NOW BECOME A RIVER OF GRACE
THAT IS BLESSING THOUSANDS OF PEOPLE HUNDREDS OF CHURCHES AND LEADERS AND MANY COMMUNITIES ACROSS
SEVERAL NATIONS GOD IS GOOD AND GOD IS ALWAYS FAITHFUL TO PERFORM HIS PROMISES OF ALL
```

---------------------------------------------------------------------------------------------------

## 14. Where things are, quickly

| I want to… | Go to |
|---|---|
| change a caption's wording or timing | `CARDS` in `src/t7/FilmT7.tsx` (then `build_sfx_t7.py` CARDS list) |
| move a caption off a face | `src/t7/card_y.json` (key = card start frame; 60 centre, 300 low, 180 lower, −290 high) |
| change a photo/video in the film | `MONTAGE` (full frame) or the `*` print sets (`ORIGINS`, `CITY`, `BUILD`, …) in `FilmT7.tsx` |
| change how cards look/animate | `src/t7/Cine.tsx` (`CineCard`) |
| change the grade/texture | `CineGrade` (`Cine.tsx`), `FilmTexture` (`rewind/Timeline.tsx`) |
| retime picture to narration | `tools/build_vo_flow.py` → `src/t7/warp26.json` |
| change sound effects | `tools/build_sfx_t7.py` |
