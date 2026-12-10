#!/usr/bin/env bash
# The finale: the three Jubilee drone clips, and the music lengthened to carry them.
#
#   tools/build_finale.sh DRONE1.mp4 DRONE2.mp4 DRONE3.mp4
#
# The drone clips are copied to public/drone{1,2,3}.mp4 (video only).
# public/audio_ext.m4a is the original track with 18 beats (360 frames, 12.012 s)
# repeated: it plays to original frame 4119 (a beat and a picture cut), then
# returns to frame 3759 and runs on to the end, so the original ending is intact.
# The single join is a 20 ms equal-power crossfade.
set -euo pipefail
here="$(dirname "$0")/../public"
i=1
for f in "$1" "$2" "$3"; do
  ffmpeg -v error -y -i "$f" -an -c:v copy "$here/drone$i.mp4"
  i=$((i+1))
done
t() { python3 -c "print(f'{$1*1001/30000:.6f}')"; }
A=$(t 4119); B=$(t 3759)
ffmpeg -v error -y -i "$here/audio.m4a" -filter_complex "
  [0:a]atrim=0:$(python3 -c "print($A+0.01)"),asetpts=N/SR/TB[a];
  [0:a]atrim=start=$(python3 -c "print($B-0.01)"),asetpts=N/SR/TB[b];
  [a][b]acrossfade=d=0.02:c1=qsin:c2=qsin[out]" -map "[out]" -c:a aac -b:a 256k "$here/audio_ext.m4a"
