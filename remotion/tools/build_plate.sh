#!/usr/bin/env bash
set -euo pipefail
SRC="/tmp/claude-0/s/288308348316/scratchpad/src_video/original.mp4"
OUT="$1"
MASK="$(dirname "$0")/lt_mask.png"

# Union of ranges where the original lower-third furniture is on screen
LT="between(t,43.56,54.64)+between(t,55.67,63.90)+between(t,64.18,68.45)+between(t,69.09,74.42)+between(t,74.56,82.05)+between(t,84.60,95.04)+between(t,100.02,119.03)"
# Leadership-Schools collage page: tight boxes only (tiles must stay clean)
LD="between(t,82.05,84.78)"

ffmpeg -hide_banner -y -v warning \
  -i "$SRC" -loop 1 -framerate 30000/1001 -t 145 -i "$MASK" \
  -filter_complex "
   [0:v]
     delogo=x=1596:y=2:w=318:h=58,
     delogo=x=232:y=630:w=130:h=326:enable='$LT',
     delogo=x=355:y=642:w=1500:h=62:enable='$LT',
     delogo=x=355:y=706:w=1500:h=196:enable='$LT',
     delogo=x=236:y=632:w=122:h=322:enable='$LD',
     delogo=x=432:y=700:w=586:h=172:enable='$LD',
     delogo=x=354:y=452:w=1160:h=120:enable='lt(t,2.50)',
     delogo=x=470:y=560:w=560:h=80:enable='lt(t,2.50)',
     delogo=x=660:y=462:w=1160:h=132:enable='between(t,8.40,10.95)',
     delogo=x=840:y=604:w=800:h=60:enable='between(t,8.40,10.95)'
   [d];
   [d]split[d1][d2];
   [d2]crop=1670:372:200:600,gblur=sigma=46:sigmaV=5[b];
   [1:v]format=gray,setsar=1[m];
   [b][m]alphamerge[ba];
   [d1][ba]overlay=200:600:enable='$LT'[v]
  " \
  -map "[v]" -map 0:a \
  -c:v libx264 -preset fast -crf 16 -frames:v 4298 -pix_fmt yuv420p -g 30 \
  -c:a aac -b:a 256k -movflags +faststart "$OUT"
echo PLATE_DONE
