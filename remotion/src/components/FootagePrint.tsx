import React from 'react';
import {AbsoluteFill} from 'remotion';
import {P} from '../theme';
import {Paper} from './Paper';

/* ------------------------------------------------------------------ *
 *  FOOTAGE PRINT — every piece of footage hangs on the cream paper as a
 *  framed print at 90% of its size.
 *
 *  `crop` trims the original's dark left-hand panel (it ends at x 293 in
 *  the source): the print then narrows to the picture alone and stays
 *  centred. Nothing is cropped top or bottom and nothing is stretched.
 * ------------------------------------------------------------------ */
export const PRINT = {scale: 0.9, border: 14, top: 54} as const;

/**
 * Where the picture sits in the frame, for a given left-hand crop (source px)
 * and `full` (0 = hung as a print, 1 = filling the frame edge to edge).
 */
export const printRect = (crop: number, full = 0) => {
  const s = PRINT.scale + (1 - PRINT.scale) * full;
  const w = (1920 - crop) * s;
  const h = 1080 * s;
  return {x: (1920 - w) / 2, y: (1080 - h) / 2, w, h, s};
};

export const FootagePrint: React.FC<{crop: number; full?: number; children: React.ReactNode}> = ({crop, full = 0, children}) => {
  const r = printRect(crop, full);
  const b = PRINT.border * (1 - full);
  return (
    <AbsoluteFill>
      <Paper />
      <div
        style={{
          position: 'absolute',
          left: r.x - b,
          top: r.y - b,
          width: r.w + 2 * b,
          height: r.h + 2 * b,
          background: P.frame,
          boxShadow: full < 0.999 ? P.shadow : 'none',
        }}
      >
        <div style={{position: 'absolute', left: b, top: b, width: r.w, height: r.h, overflow: 'hidden'}}>
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              width: 1920,
              height: 1080,
              transformOrigin: '0 0',
              transform: `translateX(${-crop * r.s}px) scale(${r.s})`,
            }}
          >
            {children}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
