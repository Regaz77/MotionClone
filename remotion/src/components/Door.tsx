import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C, E} from '../theme';
import {inOut} from './anim';

/* ------------------------------------------------------------------ *
 *  DOOR — the one transition in the film: a slit of light.
 *
 *  A scene arrives through a vertical seam that opens from the centre of
 *  the frame; a scene leaves the same way in reverse — a seam opens
 *  *through* it onto whatever lies beneath. A gold light rides both edges.
 * ------------------------------------------------------------------ */

const W = 1920;
const H = 1080;
const slit = (a: number) => {
  const half = 4 + a * (W / 2 - 4);
  return [W / 2 - half, W / 2 + half] as const;
};

export const Door: React.FC<{
  openDur?: number;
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
  const [l, r] = slit(a);

  let clip: string | undefined;
  if (opening) clip = `inset(0 ${W - r}px 0 ${l}px)`;
  else if (closing) clip = `path(evenodd, 'M 0 0 H ${W} V ${H} H 0 Z M ${l} 0 H ${r} V ${H} H ${l} Z')`;

  const edge = Math.min(1, a / 0.04) * Math.min(1, (1 - a) / 0.12);
  const scale = opening ? 1 + 0.06 * (1 - open) : 1 + 0.04 * close;
  const blade = (x: number, key: string) => (
    <div
      key={key}
      style={{
        position: 'absolute',
        top: 0,
        bottom: 0,
        left: x - 70,
        width: 140,
        opacity: edge,
        background:
          'linear-gradient(90deg, rgba(243,221,168,0) 0%, rgba(243,221,168,0.16) 42%, rgba(255,246,222,0.95) 50%, rgba(243,221,168,0.16) 58%, rgba(243,221,168,0) 100%)',
        WebkitMaskImage: 'linear-gradient(180deg, transparent 0%, #000 22%, #000 78%, transparent 100%)',
        mixBlendMode: 'screen',
      }}
    />
  );

  return (
    <AbsoluteFill>
      <AbsoluteFill style={{clipPath: clip}}>
        <AbsoluteFill style={{transform: `scale(${scale})`, transformOrigin: '50% 50%'}}>{children}</AbsoluteFill>
      </AbsoluteFill>
      {(opening || closing) && edge > 0.001 ? (
        <>
          {blade(l, 'l')}
          {blade(r, 'r')}
          <div style={{position: 'absolute', top: 0, bottom: 0, left: l, width: 1.5, background: C.goldHi, opacity: edge * 0.9}} />
          <div style={{position: 'absolute', top: 0, bottom: 0, left: r - 1.5, width: 1.5, background: C.goldHi, opacity: edge * 0.9}} />
        </>
      ) : null}
    </AbsoluteFill>
  );
};
