import React, {useId} from 'react';

/* ------------------------------------------------------------------
 *  MOTION BLUR — what a 180° shutter would record. Every moving thing
 *  in look B moves along one axis, so its blur is worked out from its
 *  own motion: how far it travels while the shutter is open (half a
 *  frame, centred on the frame) is the length of the smear.
 *
 *  - moving elements get a Gaussian along that axis (an SVG filter);
 *  - moving hard edges (wipes, reveals) become a soft ramp of that
 *    length (a mask gradient);
 *  - the red wipe bar is drawn as its own smear, a trapezoid.
 *  At rest everything is drawn exactly as before.
 * ------------------------------------------------------------------ */
export const SHUTTER = 0.5;

/** px travelled while the shutter is open, for a position given by frame */
export const smear = (pos: (f: number) => number, f: number) =>
  Math.abs(pos(f + SHUTTER / 2) - pos(f - SHUTTER / 2));

/** a box of length L, as the Gaussian that looks the same */
const sigma = (len: number) => len * 0.36;

/**
 * A directional blur for an element. Returns the CSS filter to put on it
 * and the SVG that defines it (render both; null and undefined at rest).
 */
export const useDirBlur = (lx: number, ly: number): {filter?: string; defs: React.ReactNode} => {
  const id = 'mb' + useId().replace(/[^a-zA-Z0-9]/g, '');
  const sx = sigma(lx);
  const sy = sigma(ly);
  if (sx < 0.35 && sy < 0.35) return {filter: undefined, defs: null};
  return {
    filter: `url(#${id})`,
    defs: (
      <svg width={0} height={0} style={{position: 'absolute'}} aria-hidden>
        <filter id={id} x="-10%" y="-25%" width="120%" height="150%" colorInterpolationFilters="sRGB">
          <feGaussianBlur stdDeviation={`${sx.toFixed(2)} ${sy.toFixed(2)}`} />
        </filter>
      </svg>
    ),
  };
};

/**
 * A mask for an element whose visible part is [a, b] along one axis (px from
 * the start of its box), with each edge softened by the length it travels.
 */
export const edgeMask = (
  axis: 'x' | 'y',
  a: number,
  la: number,
  b: number,
  lb: number,
): React.CSSProperties => {
  if (la < 0.5 && lb < 0.5) return {};
  const deg = axis === 'x' ? 90 : 180;
  const g = `linear-gradient(${deg}deg, transparent ${a - la / 2}px, #000 ${a + la / 2}px, #000 ${b - lb / 2}px, transparent ${b + lb / 2}px)`;
  return {maskImage: g, WebkitMaskImage: g};
};

/**
 * The wipe bar, moving: a bar of width w whose left edge is at x, smeared
 * over len px. Box ⊗ box = a trapezoid.
 */
export const barSmear = (x: number, w: number, len: number, color: string): React.CSSProperties => {
  if (len < 0.5) return {left: x, width: w, background: color};
  const r = Math.min(w, len);
  const peak = Math.min(1, w / len);
  const W = w + len;
  return {
    left: x - len / 2,
    width: W,
    background: color,
    opacity: peak,
    maskImage: `linear-gradient(90deg, transparent 0px, #000 ${r}px, #000 ${W - r}px, transparent ${W}px)`,
    WebkitMaskImage: `linear-gradient(90deg, transparent 0px, #000 ${r}px, #000 ${W - r}px, transparent ${W}px)`,
  };
};
