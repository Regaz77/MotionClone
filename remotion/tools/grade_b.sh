#!/usr/bin/env bash
# Look B colour grade, baked into copies of the footage.
#
#   tools/grade_b.sh
#
# Writes public/plate_b.mp4, public/drone{1,2,3}_b.mp4, public/fix_open_b.mp4 and
# public/plate26_b.mp4
# (gitignored, rebuilt from the files they grade). The original pastor scene and
# the building-of-the-church section are originals and are not graded.
#
# The grade: a gentle S-curve (blacks lifted a hair, highlights held below clip),
# cool shadows, mids only a touch warm, a little vibrance for skin and fabric.
# v2: less warm. Measured as Cr minus Cb in the mid-tones (with look B's CSS
# contrast and saturation): original +2.3, first grade +8.6, this grade +4.0.
set -euo pipefail
here="$(dirname "$0")/../public"
G="curves=master='0/0.015 0.22/0.19 0.5/0.5 0.78/0.81 1/0.985'"
G="$G,colorbalance=rs=-0.035:gs=-0.005:bs=0.045:rm=0.012:gm=0.004:bm=-0.008:rh=0:gh=0.004:bh=0"
G="$G,vibrance=intensity=0.12"
grade() { # in out crf
  ffmpeg -v error -y -i "$here/$1" -an -vf "$G,format=yuv420p" \
    -c:v libx264 -preset medium -crf "$3" -x264-params keyint=30 -movflags +faststart "$here/$2"
  echo "graded $1 -> $2"
}
grade plate.mp4 plate_b.mp4 14
grade fix_open.mp4 fix_open_b.mp4 14
for i in 1 2 3; do grade drone$i.mp4 drone${i}_b.mp4 12; done
# the 2026 cut's new section (tools/build_plate_2026.py), when it has been built
if [ -f "$here/plate26.mp4" ]; then grade plate26.mp4 plate26_b.mp4 14; fi
