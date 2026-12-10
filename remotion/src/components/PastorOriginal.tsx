import React from 'react';
import {AbsoluteFill, OffthreadVideo, staticFile, useCurrentFrame} from 'remotion';
import {E} from '../theme';
import {inOut} from './anim';

/* ------------------------------------------------------------------ *
 *  "PASTOR SHAN KIKON — The Church grew rapidly"
 *
 *  The original scene, frame for frame: its own glitch wipe in, its own
 *  photograph and title, its own hard cut out (original frames 256–329,
 *  cut 1:1 into public/orig_pastor.mp4 by tools/build_pastor.sh).
 *  Nothing in the picture is moved, cropped or recoloured. Only light is
 *  laid over it:
 *    · a soft bloom of the scene on itself
 *    · a warm light leak drifting across
 *    · one glint passing over the title once it has settled
 *    · gentle anamorphic streak through the title line
 * ------------------------------------------------------------------ */
export const PastorOriginal: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const src = staticFile('orig_pastor.mp4');

  // the original's wipe lands around f14; effects arrive after it
  const settle = inOut(f, 10, 30, E.out);
  const leave = 1 - inOut(f, dur - 10, dur, E.in);
  const fx = settle * leave;

  // warm leak drifts left → right over the whole scene
  const lx = -20 + (f / dur) * 140;
  // glint sweeps the title band once the title has formed (~f44 on)
  const g = inOut(f, 40, 64, E.io);
  const gx = -30 + g * 160;
  const gv = Math.sin(Math.PI * g);

  return (
    <AbsoluteFill>
      <OffthreadVideo src={src} muted style={{width: 1920, height: 1080}} />

      {/* bloom: the scene glowing faintly on itself */}
      <AbsoluteFill style={{mixBlendMode: 'screen', opacity: 0.22 * fx}}>
        <OffthreadVideo src={src} muted style={{width: 1920, height: 1080, filter: 'blur(22px) brightness(0.9) saturate(1.2)'}} />
      </AbsoluteFill>

      {/* warm light leak */}
      <AbsoluteFill
        style={{
          mixBlendMode: 'screen',
          opacity: 0.42 * fx,
          background: `radial-gradient(38% 60% at ${lx}% 30%, rgba(255,170,90,0.55) 0%, rgba(255,120,60,0.18) 45%, rgba(0,0,0,0) 100%)`,
        }}
      />
      <AbsoluteFill
        style={{
          mixBlendMode: 'screen',
          opacity: 0.3 * fx,
          background: `radial-gradient(30% 50% at ${110 - lx * 0.6}% 85%, rgba(255,205,140,0.45) 0%, rgba(0,0,0,0) 100%)`,
        }}
      />

      {/* anamorphic streak along the title line */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 552,
          height: 3,
          mixBlendMode: 'screen',
          opacity: 0.5 * fx * (0.55 + 0.45 * gv),
          background: 'linear-gradient(90deg, rgba(255,220,170,0) 0%, rgba(255,220,170,0.7) 50%, rgba(255,220,170,0) 100%)',
          filter: 'blur(2px)',
        }}
      />

      {/* glint across the title band */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 470,
          height: 260,
          mixBlendMode: 'screen',
          opacity: 0.55 * gv * leave,
          background: `linear-gradient(105deg, rgba(255,255,255,0) ${gx - 8}%, rgba(255,240,215,0.65) ${gx}%, rgba(255,255,255,0) ${gx + 8}%)`,
          maskImage: 'linear-gradient(180deg, transparent 0%, #000 30%, #000 70%, transparent 100%)',
          WebkitMaskImage: 'linear-gradient(180deg, transparent 0%, #000 30%, #000 70%, transparent 100%)',
        }}
      />
    </AbsoluteFill>
  );
};
