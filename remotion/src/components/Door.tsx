import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C, E} from '../theme';
import {inOut} from './anim';

/* ------------------------------------------------------------------ *
 *  DOOR — the one transition in the film.
 *
 *  A scene arrives by opening an arch-shaped doorway from the centre of
 *  the frame; a scene leaves the same way in reverse — a doorway opens
 *  *through* it onto whatever lies beneath. A gold hairline rides the edge.
 * ------------------------------------------------------------------ */

const W = 1920;
const H = 1080;

/** Arch of openness a ∈ [0,1], anchored on the frame centre. */
const arch = (a: number, cx = W / 2, ys = H / 2) => {
  const w = 120 + a * 2520;
  const r = w / 2;
  const bottom = ys + 150 + a * 1200;
  return `M ${cx - r} ${bottom} L ${cx - r} ${ys} A ${r} ${r} 0 0 1 ${cx + r} ${ys} L ${cx + r} ${bottom} Z`;
};

export const Door: React.FC<{
  /** frames the doorway takes to open as this scene arrives (0 = no arrival) */
  openDur?: number;
  /** frame at which a doorway begins to open through this scene */
  closeAt?: number;
  closeDur?: number;
  children: React.ReactNode;
}> = ({openDur = 16, closeAt, closeDur = 16, children}) => {
  const f = useCurrentFrame();
  const open = openDur > 0 ? inOut(f, 0, openDur, E.io) : 1;
  const close = closeAt === undefined ? 0 : inOut(f, closeAt, closeAt + closeDur, E.io);

  if (open <= 0.0005 || close >= 0.9995) return null;

  const opening = open < 0.9995;
  const closing = !opening && close > 0.0005;
  const a = opening ? open : close;

  let clip: string | undefined;
  if (opening) clip = `path('${arch(open)}')`;
  else if (closing) clip = `path(evenodd, 'M 0 0 H ${W} V ${H} H 0 Z ${arch(close)}')`;

  const edge = Math.min(1, a / 0.05) * Math.min(1, (1 - a) / 0.07);
  const scale = opening ? 1 + 0.1 * (1 - open) : 1 + 0.07 * close;

  return (
    <AbsoluteFill>
      <AbsoluteFill style={{clipPath: clip}}>
        <AbsoluteFill style={{transform: `scale(${scale})`, transformOrigin: '50% 50%'}}>
          {children}
        </AbsoluteFill>
      </AbsoluteFill>
      {(opening || closing) && edge > 0.001 ? (
        <svg
          width={W}
          height={H}
          style={{position: 'absolute', left: 0, top: 0, opacity: edge, overflow: 'visible'}}
        >
          <path
            d={arch(a)}
            fill="none"
            stroke={C.goldHi}
            strokeWidth={2.4}
            style={{filter: 'drop-shadow(0 0 9px rgba(243,221,168,0.7))'}}
          />
        </svg>
      ) : null}
    </AbsoluteFill>
  );
};
