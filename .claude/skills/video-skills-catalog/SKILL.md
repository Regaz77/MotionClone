---
name: video-skills-catalog
description: Look up open-source video skills and toolkits for Claude Code before building or installing one - 664 repos (HyperFrames, Remotion, motion graphics, editing, explainers, shorts, avatars, stories, music videos), each with stars, licence, language, kind and a security grade (safe or caution). Use when the user asks "is there a skill for...", wants a skill or toolkit for a kind of video, a cinematic or film look, an editing workflow, or asks to compare or install video skills; or when a video task might be served by an existing open-source skill.
---

# Video skills catalogue

A copy of [zhuyansen/awesome-claude-video-skills](https://github.com/zhuyansen/awesome-claude-video-skills)
(CC0), compiled by Agent Skills Hub. Two files:

- `data/skills.json`: `{"generated", "source", "kinds", "skills": [...]}`. Each skill has
  `repo_full_name`, `path` (a folder inside the repo, or null), `stars`, `description`, `kind`
  (general, promo, explainer, editing, shorts, avatar, story, motion, craft, music), `security_grade`
  (`safe` or `caution`), `language` and `license`.
- `CATALOG.md`: the list as published, with an end-to-end test of 16 of them (all passed;
  times from 2 to 23.5 minutes) and their picks.

## How to use it

1. Search `data/skills.json` by kind and words in the description, for example:
   `python3 -c "import json;[print(s['stars'],s['repo_full_name'],s['security_grade'],'-',s['description'][:100]) for s in sorted(json.load(open('.claude/skills/video-skills-catalog/data/skills.json'))['skills'],key=lambda s:-s['stars']) if s['kind']=='editing']"`
2. Check `.claude/skills/README.md` first: several are already installed in this project
   (remotion-dev/skills, iart-ai/motion-skills, charlie947/motion-graphics-skills, heygen-com/hyperframes,
   bangtutorial/bang-motion, Leonxlnx/earshot).
3. Prefer `safe`. A `caution` grade, or none, needs reading the repo before anything is installed.
4. The grade is the catalogue's, not a review: before installing, clone the repo, read its SKILL.md
   and any scripts it runs, copy only the skill folders into `.claude/skills/`, keep its licence next
   to them and add a section to `.claude/skills/README.md`, as for the others.

The data is a snapshot (see `generated`); the live list is at
https://agentskillshub.top/best/claude-video-skills/.
