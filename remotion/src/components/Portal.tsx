import React from 'react';
import {useCurrentFrame} from 'remotion';
import {E, P} from '../theme';
import {inOut} from './anim';

/* ------------------------------------------------------------------ *
 *  PORTAL — where footage and imagery live.
 *
 *  Two forms, one behaviour:
 *   · a bleed panel (`feather`): no frame at all — the picture runs off
 *     the edge of the screen and dissolves into the dark on its inner
 *     edges. It arrives as a lens settling: soft → sharp, 1.06 → 1.
 *   · a print (no feather): a photograph hung on the paper — a narrow
 *     off-white border and a soft warm shadow. It rises open.
 * ------------------------------------------------------------------ */

export type Rect = [number, number, number, number];
export type Feather = {l?: number; r?: number; t?: number; b?: number};

const edgeMask = ({l = 0, r = 0, t = 0, b = 0}: Feather) => {
  const h = `linear-gradient(90deg, transparent 0%, #000 ${l * 100}%, #000 ${100 - r * 100}%, transparent 100%)`;
  const v = `linear-gradient(180deg, transparent 0%, #000 ${t * 100}%, #000 ${100 - b * 100}%, transparent 100%)`;
  return {h, v};
};

export const Portal: React.FC<{
  rect: Rect;
  delay?: number;
  dur?: number;
  /** soft edges as fractions of the panel; omit for a crisp tile */
  feather?: Feather;
  radius?: number;
  drift?: number;
  children: React.ReactNode;
  /** width of the print's border */
  border?: number;
  /* accepted for compatibility, unused */
  echoes?: number;
  glow?: boolean;
}> = ({rect, delay = 0, dur = 34, feather, radius = 0, drift = 0.05, border = 14, children}) => {
  const f = useCurrentFrame();
  const [x, y, w, h] = rect;
  const p = inOut(f, delay, delay + dur, E.io);
  const k = inOut(f, delay, delay + 360, E.soft);
  const inner = (
    <>
      <div style={{width: '100%', height: '100%', transform: `scale(${1 + drift * k})`, transformOrigin: '50% 55%'}}>{children}</div>
    </>
  );

  if (feather) {
    const {h: mh, v: mv} = edgeMask(feather);
    return (
      <div
        style={{
          position: 'absolute', left: x, top: y, width: w, height: h, overflow: 'hidden',
          opacity: p,
          WebkitMaskImage: `${mh}, ${mv}`,
          WebkitMaskComposite: 'source-in',
          maskImage: `${mh}, ${mv}`,
          maskComposite: 'intersect',
        } as React.CSSProperties}
      >
        <div style={{position: 'absolute', inset: 0, transform: `scale(${1.06 - 0.06 * p})`, filter: p < 0.999 ? `blur(${(1 - p) * 14}px)` : undefined}}>
          {inner}
        </div>
      </div>
    );
  }

  const vis = Math.max(0.0001, p);
  return (
    <div
      style={{
        position: 'absolute', left: x, top: y, width: w, height: h,
        backgroundColor: P.frame,
        borderRadius: radius,
        boxShadow: P.shadow,
        // the top edge rises; the shadow is left free on the other three sides
        clipPath: `inset(${(1 - vis) * 100}% -120px -120px -120px)`,
        opacity: Math.min(1, vis * 3),
      }}
    >
      <div style={{position: 'absolute', inset: border, overflow: 'hidden', backgroundColor: P.paperLo}}>{inner}</div>
    </div>
  );
};
