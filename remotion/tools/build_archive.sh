#!/usr/bin/env bash
# Cut the original church-building section (frames 330–389: the construction
# photographs, their own crossfades, and the first frames of the aerial shot
# that follows) 1:1 into public/orig_archive.mp4. Usage: tools/build_archive.sh ORIGINAL.mp4
set -euo pipefail
ffmpeg -v error -y -i "$1" \
  -vf "select='between(n,330,389)',setpts=N/(30000/1001)/TB" -r 30000/1001 \
  -an -c:v libx264 -crf 12 -preset slow -pix_fmt yuv420p \
  "$(dirname "$0")/../public/orig_archive.mp4"
