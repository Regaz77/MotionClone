#!/usr/bin/env bash
# Stills for the concept page (remotion/concepts/index.html), taken from the
# cleaned plates and the church's 2026 cut. Usage: tools/concept_frames.sh NEW_CUT.mp4
set -euo pipefail
cd "$(dirname "$0")/.."
NEW="$1"; OUT=concepts/f; mkdir -p "$OUT"
grab() { # name source frame [crop]
  ffmpeg -v error -y -ss "$(python3 -c "print(($3+0.5)*1001/30000)")" -i "$2" -frames:v 1 -vf "${4:+crop=$4,}scale=720:-2" -q:v 4 "$OUT/$1.jpg"; }
grab today      "$NEW" 4170
grab crowd      public/plate.mp4 2880
grab crusade    public/plate.mp4 2430
grab campuses   public/plate.mp4 1080 654:368:64:200
grab build      public/orig_archive.mp4 20 1440:960:240:60
grab aerial     public/plate.mp4 420
grab church     public/plate.mp4 40
grab prayer     public/plate.mp4 600
grab prayer26   "$NEW" 3600
grab touch26    "$NEW" 3780
grab worship    public/plate.mp4 780
grab bible      public/plate.mp4 1500
grab super      public/plate.mp4 1800
grab pastor     public/plate.mp4 1920 1620:911:300:84
grab pastorc    public/plate.mp4 2040
grab leaders    public/plate.mp4 2700
grab room1      "$NEW" 3120
grab room2      "$NEW" 3180
grab nations    public/plate.mp4 2280
grab revival    public/plate.mp4 2400
grab stage      "$NEW" 4150
grab sk         "$NEW" 4300
ffmpeg -v error -y -i public/img/ph_2002.jpg -vf "scale=720:-2" -q:v 4 "$OUT/y2002.jpg"
ffmpeg -v error -y -i public/img/mosaic40.jpg -vf "scale=720:-2" -q:v 4 "$OUT/mosaic.jpg"
