import React from 'react';
import {Img, staticFile, useCurrentFrame} from 'remotion';
import {E} from '../theme';
import {inOut} from '../components/anim';
import {K} from './look';

export type Rect = [number, number, number, number];

/* ------------------------------------------------------------------ *
 *  PHOTO — a photograph or a piece of footage hung in the night.
 *
 *  It is exposed rather than slid in: a soft-edged wipe of light crosses
 *  it while it is over-bright and a touch large, then it settles; a fine
 *  gold line draws around it a few pixels outside its edge; and it keeps
 *  pushing in, very slowly, for as long as it is on screen.
 * ------------------------------------------------------------------ */
export const Photo: React.FC<{
  rect: Rect;
  src?: string;
  filter?: string;
  delay?: number;
  dur?: number;
  drift?: number;
  dir?: 'left' | 'right' | 'up';
  line?: boolean;
  children?: React.ReactNode;
}> = ({rect, src, filter, delay = 0, dur = 30, drift = 0.06, dir = 'left', line = true, children}) => {
  const f = useCurrentFrame();
  const [x, y, w, h] = rect;
  const p = inOut(f, delay, delay + dur, E.io);
  const ex = inOut(f, delay + dur * 0.3, delay + dur * 1.4, E.out); // exposure settles
  const k = inOut(f, delay, delay + 420, E.soft);
  const ln = inOut(f, delay + dur * 0.5, delay + dur * 0.5 + 30, E.io);
  const m = p * 140 - 20;
  const grad =
    dir === 'up'
      ? `linear-gradient(0deg, #000 ${m - 20}%, transparent ${m + 20}%)`
      : dir === 'right'
        ? `linear-gradient(270deg, #000 ${m - 20}%, transparent ${m + 20}%)`
        : `linear-gradient(90deg, #000 ${m - 20}%, transparent ${m + 20}%)`;
  const content = src ? (
    <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover', filter}} />
  ) : (
    children
  );
  return (
    <>
      {/* shadow pool */}
      <div
        style={{
          position: 'absolute',
          left: x,
          top: y,
          width: w,
          height: h,
          boxShadow: '0 40px 110px rgba(0,0,0,0.75), 0 8px 24px rgba(0,0,0,0.5)',
          opacity: p,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: x,
          top: y,
          width: w,
          height: h,
          overflow: 'hidden',
          backgroundColor: K.night,
          WebkitMaskImage: p < 0.999 ? grad : undefined,
          maskImage: p < 0.999 ? grad : undefined,
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            transform: `scale(${1.06 - 0.06 * ex + drift * k})`,
            transformOrigin: '50% 55%',
            filter: `brightness(${1 + 0.9 * (1 - ex)})`,
          }}
        >
          {content}
        </div>
        {/* a breath of warmth and a soft inner vignette */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'radial-gradient(110% 110% at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.38) 100%)',
          }}
        />
      </div>
      {line ? (
        <div
          style={{
            position: 'absolute',
            left: x - 12,
            top: y - 12,
            width: w + 24,
            height: h + 24,
            border: `1px solid ${K.line}`,
            clipPath: `inset(0 ${(1 - ln) * 100}% 0 0)`,
            opacity: 0.9,
          }}
        />
      ) : null}
    </>
  );
};
