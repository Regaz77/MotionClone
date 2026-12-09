import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C, E} from '../theme';
import {inOut} from './anim';

/* ------------------------------------------------------------------ *
 *  PORTAL — an arched window. Footage and imagery always live in one.
 *  It rises from its sill like a door of light; hairline arches echo it.
 * ------------------------------------------------------------------ */

export type Rect = [number, number, number, number];

export const archRadius = (w: number, h: number) => Math.min(w / 2, h * 0.46);

export const Portal: React.FC<{
  rect: Rect;
  delay?: number;
  dur?: number;
  radius?: number;
  /** 0–2 hairline arches echoing the window */
  echoes?: number;
  /** slow push on the contents over the life of the scene */
  drift?: number;
  glow?: boolean;
  children: React.ReactNode;
}> = ({rect, delay = 0, dur = 34, radius, echoes = 2, drift = 0.05, glow = true, children}) => {
  const f = useCurrentFrame();
  const [x, y, w, h] = rect;
  const r = radius ?? archRadius(w, h);
  const p = inOut(f, delay, delay + dur, E.io);
  const vis = Math.max(0.0001, p);
  const k = inOut(f, delay, delay + 360, E.soft);

  return (
    <>
      {glow ? (
        <div
          style={{
            position: 'absolute',
            left: x - 120,
            top: y - 100,
            width: w + 240,
            height: h + 200,
            opacity: p * 0.9,
            background:
              'radial-gradient(50% 50% at 50% 50%, rgba(217,180,108,0.13) 0%, rgba(217,180,108,0) 100%)',
          }}
        />
      ) : null}

      {Array.from({length: echoes}).map((_, i) => {
        const g = 18 + i * 22;
        const e = inOut(f, delay + 5 + i * 5, delay + 5 + i * 5 + dur, E.io);
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x - g,
              top: y - g,
              width: w + 2 * g,
              height: h + g,
              boxSizing: 'border-box',
              border: `1px solid ${i === 0 ? C.hair : C.hair2}`,
              borderBottom: 'none',
              borderRadius: `${r + g}px ${r + g}px 0 0`,
              clipPath: `inset(${(1 - e) * 100}% -3px 0 -3px)`,
            }}
          />
        );
      })}

      <div
        style={{
          position: 'absolute',
          left: x,
          top: y,
          width: w,
          height: h,
          overflow: 'hidden',
          backgroundColor: C.night,
          clipPath: `inset(${(1 - vis) * 100}% 0 0 0 round ${r}px ${r}px 0 0)`,
          willChange: 'clip-path',
        }}
      >
        <div style={{width: '100%', height: '100%', transform: `scale(${1 + drift * k})`, transformOrigin: '50% 60%'}}>
          {children}
        </div>
        {/* settle the edges and the sill */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(180deg, rgba(4,6,10,0.22) 0%, rgba(4,6,10,0) 22%, rgba(4,6,10,0) 70%, rgba(4,6,10,0.5) 100%)',
          }}
        />
      </div>
    </>
  );
};
