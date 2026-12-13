# Agent skills

## Remotion skills (`remotion-*`)

Copied from [remotion-dev/skills](https://github.com/remotion-dev/skills) at commit 95b307d
(version 4.0.549, the same as this project's Remotion). These are Remotion's official best-practice
guides for coding agents, under Remotion's licence. To update them, run `npx remotion skills add`
in `remotion/`, or copy the `skills/` folder of a newer checkout over this one.

## Motion skills

Copied from [iart-ai/motion-skills](https://github.com/iart-ai/motion-skills) (by way of the fork
Regaz77/motion-skills) at commit 18940c5, under its MIT licence (`LICENSE-motion-skills.txt`).
There are ten skills:

* `motion-art-direction`: tone, pacing and a consistent motion language.
* `animation-principles`: easing, timing, overshoot, the twelve principles.
* `remotion-video`: Remotion patterns.
* `lower-thirds`: transparent name straps and overlays.
* `explainer-video`, `animated-infographic`, `chart-animation`, `javascript-animation`, `talking-head-b-roll`, `repo-launch-video`: video formats.

To update them, copy the `skills/` folder of a newer checkout over these.

## Motion graphics skills

Copied from [charlie947/motion-graphics-skills](https://github.com/charlie947/motion-graphics-skills)
(by way of the fork Regaz77/motion-graphics-skills) at commit 229022e, under its MIT licence
(`LICENSE-motion-graphics-skills.txt`). These are instruction files only, with no scripts:

* `brand-intake`, `motion-brief-writer`, `motion-prompt-writer`, `reference-to-motion`: from an idea or references to a precise brief, in your own brand.
* `motion-effects`: 16 premium motion effects as looping HTML.
* `title-sequence-3d`: a cinematic Three.js title sequence.
* `reel-export`: any video to a clean 1080 × 1920 Reel or TikTok.
* `launch-video`, `milestone-reveal`, `animated-chart`, `loop-cover`, `newsletter-promo`, `vox-explainer`, `apple-launch-film`, `model-showdown`: video formats.

## HyperFrames skills

Copied from [heygen-com/hyperframes](https://github.com/heygen-com/hyperframes) at commit 6f5856c,
under its Apache 2.0 licence (`LICENSE-hyperframes.txt`). The skills are `hyperframes`, `hyperframes-cli`,
`hyperframes-registry`, `media-use`, `remotion-to-hyperframes`, `reverse-any-video`, `slideshow`,
`style-sampling` and `figma`. Each one runs the CLI through
`node .claude/skills/hyperframes/scripts/plugin-cli.mjs <command>`, from a project folder.
The bundled sound effects in `media-use/audio/assets/sfx/` are under the Pixabay Content License.

## Bang Motion

Copied from [bangtutorial/bang-motion](https://github.com/bangtutorial/bang-motion) (by way of the
fork Regaz77/bang-motion) at commit c1aa65e (v1.19.0), under its MIT licence (`LICENSE-bang-motion.txt`).
One skill, `bang-motion`, written in Indonesian: browser motion graphics (openers, promos, bumpers,
kinetic typography, lower thirds and five explainer styles) built as a single `index.html` with
HTML, CSS and GSAP that autoplays and loops, plus starters in `assets/` and local helpers in
`scripts/` (a no-cache server, a frame exporter for MP4, voice-over pause finder). The gallery
images of the original (`docs/`) are left out. To update it, copy a newer checkout over this folder.

## earshot

Copied from [Leonxlnx/earshot](https://github.com/Leonxlnx/earshot) (by way of the fork
Regaz77/earshot) at commit 7a7f7c5 (v1.0.0), under its MIT licence (`LICENSE-earshot.txt`).
Two skills: `earshot` (make sound effects from words, build what its catalogue lacks from recorded
parts, and listen to sound files) and `real-sound` (a sound supervisor's process for a film's
soundtrack, with local helper scripts that call ffmpeg). The skills drive the `earshot` command,
which is installed apart from them:

    pip install "earshot @ git+https://github.com/Leonxlnx/earshot"

`remotion/tools/build_sfx.py` and `remotion/tools/build_sfx_t7.py` render their effects with it.
To update the skills, copy a newer checkout's `skills/` over these two folders.

## Video skills catalogue

`video-skills-catalog` is a copy of the list
[zhuyansen/awesome-claude-video-skills](https://github.com/zhuyansen/awesome-claude-video-skills) at commit
259a1ff (data of 2026-12-12), under CC0 (`LICENSE-awesome-claude-video-skills.txt`): 664 open-source video
skills with stars, licence, kind and a security grade, plus the list's end-to-end test of 16 of them. It is
for looking up a skill before building or installing one; nothing in it is installed by it. Its 49 MB of
preview images are left out. To update it, copy a newer checkout's `README.md` (as `CATALOG.md`) and
`data/skills.json` over these.

## lemo-opuscar

Copied from [lemomo-ai/lemo-opuscar](https://github.com/lemomo-ai/lemo-opuscar) at commit 439b98a: the
plugin's `lemo-opuscar` skill only (`SKILL.md` and `scripts/setup.sh`). The licence notice is in
`LICENSE-lemo-opuscar.txt`. The script is under MIT, and the skill's Markdown is under CC BY-NC 4.0, which
also grants a separate permission to use and adapt the docs for your own films, client films included.
Both licence texts are in `lemo-opuscar/LICENSES/`. Credit: "Lemo-Opuscar by Lemomo (LemoLab)".

The skill holds no styles itself. On first use, `setup.sh` clones the style library (101 film styles: guides,
`core/` tools and each `STYLE.md`) into `~/lemo-opuscar`. `setup.sh deps` installs its Node and Python
packages and a headless browser. The library wants ffmpeg 7 or later; this container has 6.x. Films are
made in their own project folder, apart from `remotion/`. To update the skill, copy a newer checkout's
`plugin/skills/lemo-opuscar/` over this folder.
