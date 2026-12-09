import {interpolate, Easing} from 'remotion';
import {E} from '../theme';

export const bez = (c: [number, number, number, number]) =>
  Easing.bezier(c[0], c[1], c[2], c[3]);

/** 0 → 1 over [a,b] with the signature out-ease. */
export const inOut = (
  f: number,
  a: number,
  b: number,
  curve: [number, number, number, number] = E.out
) =>
  interpolate(f, [a, b], [0, 1], {
    easing: bez(curve),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

/** Entrance (0→1) then exit (1→0): returns a single 0..1 presence value. */
export const presence = (
  f: number,
  dur: number,
  inDur = 20,
  outDur = 12,
  curveIn: [number, number, number, number] = E.out,
  curveOut: [number, number, number, number] = E.in
) => {
  const a = inOut(f, 0, inDur, curveIn);
  const b = 1 - inOut(f, Math.max(0, dur - outDur), dur, curveOut);
  return Math.min(a, b);
};

export const mix = (t: number, a: number, b: number) => a + (b - a) * t;

/** Clip-path insets for a directional mask reveal. */
export const maskInset = (
  p: number,
  dir: 'up' | 'down' | 'left' | 'right'
) => {
  const v = (1 - p) * 100;
  switch (dir) {
    case 'up':
      return `inset(${v}% 0% 0% 0%)`;
    case 'down':
      return `inset(0% 0% ${v}% 0%)`;
    case 'left':
      return `inset(0% ${v}% 0% 0%)`;
    case 'right':
      return `inset(0% 0% 0% ${v}%)`;
  }
};
