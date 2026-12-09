import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C, G} from '../theme';

/* ------------------------------------------------------------------ *
 *  NAVE — the world every designed scene lives in.
 *
 *   · tall columns of light fall at a steady lean and sway very slowly
 *   · a corridor of gold hairline arches recedes toward a vanishing
 *     point, always moving forward — the camera never stops walking
 *   · a pool of warm light sits at the far end and on the floor
 * ------------------------------------------------------------------ */

type RGB = [number, number, number];
const WARM: RGB = [255, 231, 186];
const COOL: RGB = [146, 184, 238];

const COLS: Array<{x: number; w: number; a: number; tint: RGB; ph: number}> = [
  {x: 130, w: 150, a: 0.1, tint: COOL, ph: 0.4},
  {x: 450, w: 270, a: 0.15, tint: WARM, ph: 1.7},
  {x: 745, w: 100, a: 0.07, tint: COOL, ph: 2.9},
  {x: 1040, w: 310, a: 0.17, tint: WARM, ph: 4.1},
  {x: 1345, w: 150, a: 0.09, tint: COOL, ph: 5.3},
  {x: 1620, w: 240, a: 0.13, tint: WARM, ph: 0.9},
  {x: 1860, w: 120, a: 0.07, tint: COOL, ph: 3.4},
];

const rgba = (c: RGB, a: number) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;

const Columns: React.FC<{k: number; f: number}> = ({k, f}) => (
  <>
    {COLS.map((c, i) => {
      const sway = Math.sin(f / 150 + c.ph) * 34;
      const breathe = 0.74 + 0.26 * Math.sin(f / 61 + c.ph * 1.7);
      return (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: c.x - c.w / 2 + sway,
            top: -280,
            width: c.w,
            height: 1700,
            transformOrigin: '50% 0%',
            transform: 'rotate(8deg)',
            background: `linear-gradient(90deg, ${rgba(c.tint, 0)} 0%, ${rgba(c.tint, c.a * k * breathe)} 50%, ${rgba(c.tint, 0)} 100%)`,
            WebkitMaskImage: 'linear-gradient(180deg, transparent 0%, #000 24%, #000 56%, transparent 100%)',
            maskImage: 'linear-gradient(180deg, transparent 0%, #000 24%, #000 56%, transparent 100%)',
            mixBlendMode: 'screen',
          }}
        />
      );
    })}
  </>
);

const ARCHES = 9;

const Corridor: React.FC<{k: number; f: number; vx: number; vy: number; cycle: number}> = ({
  k,
  f,
  vx,
  vy,
  cycle,
}) => (
  <>
    {Array.from({length: ARCHES}).map((_, i) => {
      const z = (i / ARCHES + f / cycle) % 1;
      const s = 0.1 * Math.exp(z * Math.log(34)); // 0.10 → 3.4
      const W = s * 600;
      const H = s * 820;
      const bottom = vy + 0.25 * H;
      const fade = Math.min(1, z / 0.1) * Math.min(1, (1 - z) / 0.16);
      const a = k * fade * (0.36 - 0.2 * z);
      return (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: vx - W / 2,
            top: bottom - H,
            width: W,
            height: H,
            boxSizing: 'border-box',
            border: `${z > 0.55 ? 2 : 1}px solid rgba(217,180,108,${a})`,
            borderBottom: 'none',
            borderRadius: `${W / 2}px ${W / 2}px 0 0`,
          }}
        />
      );
    })}
  </>
);

export const Nave: React.FC<{
  /** overall strength, 0–1 */
  intensity?: number;
  /** frames for the corridor to travel one full cycle */
  cycle?: number;
  vx?: number;
  vy?: number;
  /** offsets the animation so consecutive scenes don't repeat */
  offset?: number;
}> = ({intensity = 1, cycle = 520, vx = G.VX, vy = G.VY, offset = 0}) => {
  const frame = useCurrentFrame() + offset;
  const dx = Math.sin(frame / 210) * 26;
  return (
    <AbsoluteFill style={{overflow: 'hidden', backgroundColor: C.night}}>
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(130% 100% at 50% 112%, #1E2A44 0%, #0C121F 46%, #04060A 100%)',
        }}
      />
      <Columns k={intensity} f={frame} />
      {/* the light at the far end of the nave */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(26% 36% at ${vx + dx}px ${vy}px, rgba(255,226,170,${0.17 * intensity}) 0%, rgba(255,226,170,0) 100%)`,
        }}
      />
      <Corridor k={intensity} f={frame} vx={vx + dx} vy={vy} cycle={cycle} />
      {/* warm pool on the floor */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(62% 22% at 50% 104%, rgba(217,180,108,${0.14 * intensity}) 0%, rgba(217,180,108,0) 100%)`,
        }}
      />
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(120% 95% at 50% 46%, rgba(0,0,0,0) 52%, rgba(0,0,0,0.5) 100%)',
        }}
      />
    </AbsoluteFill>
  );
};
