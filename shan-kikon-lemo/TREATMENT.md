# Shan Kikon · Faith Harvest Church: style preview treatment

This is a preview stage. The user asked to see what the existing promo, *Shan Kikon · Faith Harvest Church,
Kohima*, would look like in Lemo-Opuscar styles before choosing one. Every fact and line on screen comes from
the current cut's script (remotion/src/t7/FilmT7.tsx). Nothing is added.

## Candidate structures

1. **The lamp turns on.** One night over the Naga hills. A single window lights in Kohima in 2002, then
   others follow across nearer and farther ridges: five campuses, then forty lights beyond the hills.
   The lights are the count.
2. **A river of grace.** The script's own image. A thread of gold leaves a small room and widens as it
   runs: through Kohima, past the campuses, out to the nations. It is lit stretch by stretch as the story
   reaches each place.
3. **The record.** Real photographs from the ministry's own footage lie on a light table. A loupe lands on
   each and brings it to life, with one reading per photograph (2002, 3000+ weekly attendance, 5 campuses).

**Choice for the preview:** one signature frame per structure, each in the style it suits best, so the user
compares looks rather than stories:

| Structure | Style | Signature frame |
|---|---|---|
| 1 | Paper-cut Lightbox (`paper-lantern`) | Night ridges of the Naga hills in cut card; five lit windows across them; a paper strip reading 5 CAMPUSES · in nagaland |
| 2 | Gilded Illumination (`gilded-illumination`) | An ultramarine sky over green hills; a gold-leaf river wound from a small house on a hill out across the painting; a vellum plaque reading A RIVER OF GRACE |
| 3 | Archive Light Table (`archive-lighttable`) | Frames from the church's own footage laid on a backlit table; a loupe over one; the reading 3000+ · weekly attendance |

Stained Glass was considered and left out: its STYLE.md excludes crosses and other religious imagery,
which a church film can't honour.

## Logline and arc (all three)

A fellowship of twenty young people in a room in Kohima in 2002 becomes a church that reaches the nations.
Setup: the beginning in Kohima. Turn: the growth (3000+, 5 campuses, 40 branch churches, the Bible school).
Ending: "what god began in a humble manner in a small room … has now become a river of grace."

The full treatment (shot list, beat sheet, cue map, sound table, titles) is written for the style the user
picks. The soundtrack stays the existing audio26.m4a, uncut.

## Style frames (rendered)

| Folder | Style | Built with |
|---|---|---|
| `gilded/` | Gilded Illumination | the demo's drawing kit (`lib.js`, and `kit.js` copied from its `world.js` and `film.js`) plus our own picture in `frame.js` |
| `paper/` | Paper-cut Lightbox | the demo's three.js engine (`src/paper.js`, `stage.js`, `post.js`, `lib.js`) plus our own box in `src/main.js` |
| `archive/` | Archive Light Table | Canvas 2D following the style's own recipe (backlit table, prints, a loupe with pincushion and RGB fringes, one signal colour) in `frame.js` |

Render one from the library root:

    cd ~/lemo-opuscar && node core/render/still.mjs /home/user/MotionClone/shan-kikon-lemo/<folder> 3

`archive/obj/` holds frames taken from the church's own footage (remotion/public/plate.mp4 at frames 880 and
1010, cropped as in CAMPUS_PRINTS, and img/ph_2002.jpg). It is gitignored like the plates. The finished frames
and a side-by-side sheet with the current cut are in `preview/` (also gitignored).

Engine files copied from Lemo-Opuscar (gilded/lib.js, gilded/kit.js, paper/src/{paper,stage,post,lib}.js) are
under its MIT licence (Lemo-Opuscar by Lemomo (LemoLab); text in .claude/skills/lemo-opuscar/LICENSES/MIT.txt).
