#!/usr/bin/env bash
# Cut the original pastor scene (frames 256–329, its own wipe in and hard cut out)
# 1:1 into public/orig_pastor.mp4. Usage: tools/build_pastor.sh ORIGINAL.mp4
set -euo pipefail
ffmpeg -v error -y -i "$1" \
  -vf "select='between(n,256,329)',setpts=N/(30000/1001)/TB" -r 30000/1001 \
  -an -c:v libx264 -crf 12 -preset slow -pix_fmt yuv420p \
  "$(dirname "$0")/../public/orig_pastor.mp4"
