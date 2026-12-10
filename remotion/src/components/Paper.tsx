import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {P} from '../theme';

/* ------------------------------------------------------------------ *
 *  PAPER — the ground of every Gallery page: warm paper-white, lit a
 *  little from the upper left, with a fine still grain so it reads as
 *  a printed sheet rather than a flat fill. A slow, faint drift of
 *  light keeps it alive without moving anything on it.
 * ------------------------------------------------------------------ */
export const Paper: React.FC<{light?: number}> = ({light = 1}) => {
  const f = useCurrentFrame();
  const lx = 28 + Math.sin(f / 140) * 4;
  return (
    <AbsoluteFill style={{backgroundColor: P.paper, overflow: 'hidden'}}>
      <AbsoluteFill
        style={{background: `radial-gradient(85% 95% at ${lx}% 38%, ${P.paperHi} 0%, ${P.paper} 52%, ${P.paperLo} 100%)`, opacity: light}}
      />
      <Img
        src={staticFile('img/grain.png')}
        style={{position: 'absolute', left: -200, top: -200, width: 2560, height: 2048, opacity: 0.07, mixBlendMode: 'multiply'}}
      />
    </AbsoluteFill>
  );
};

/** Cap-line offsets at line-height 1, for placing a line by the top of its capitals. */
export const CAP = {
  /** Cormorant: capitals start 0.1935 em below the line box; cap height 0.625 em */
  display: 0.1935,
  /** Inter: 0.136 em; cap height 0.7275 em */
  label: 0.136,
};
