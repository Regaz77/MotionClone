import React from 'react';
import {AbsoluteFill, OffthreadVideo, staticFile, useCurrentFrame} from 'remotion';
import {E, P} from '../theme';
import {inOut} from './anim';
import {Paper} from './Paper';

/* ------------------------------------------------------------------ *
 *  "The Church grew rapidly" — the building of the church
 *
 *  The original section itself, frame for frame (original frames
 *  330–389, cut 1:1 into public/orig_archive.mp4 by
 *  tools/build_archive.sh): its own photographs, its own crossfades,
 *  its own white page. Nothing inside it is moved, cropped or recoloured.
 *  It is only hung smaller, as a framed print on the cream paper:
 *    · from the pastor scene it settles from full frame into the print
 *    · when the aerial shot of the finished church arrives (original
 *      frame 379) the print grows back to full frame, and the clean
 *      footage carries on underneath.
 * ------------------------------------------------------------------ */
const SMALL = 0.86;
const BORDER = 14;
export const AERIAL = 49; // local frame of original 379

export const ArchiveOriginal: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const settle = inOut(f, 0, 12, E.io); // full frame → print
  const release = inOut(f, AERIAL, dur, E.io); // print → full frame
  const k = settle * (1 - release); // 0 = full frame, 1 = print
  const s = 1 - (1 - SMALL) * k;
  const w = 1920 * s;
  const h = 1080 * s;
  const b = BORDER * k;

  return (
    <AbsoluteFill>
      <Paper />
      <div
        style={{
          position: 'absolute',
          left: (1920 - w) / 2 - b,
          top: (1080 - h) / 2 - b,
          width: w + 2 * b,
          height: h + 2 * b,
          background: P.frame,
          boxShadow: k > 0.001 ? P.shadow : 'none',
        }}
      >
        <OffthreadVideo
          src={staticFile('orig_archive.mp4')}
          muted
          style={{position: 'absolute', left: b, top: b, width: w, height: h}}
        />
      </div>
    </AbsoluteFill>
  );
};
