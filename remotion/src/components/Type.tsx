import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C, F, E, B} from '../theme';
import {inOut, maskInset} from './anim';

/**
 * The signature text entrance: the line is revealed by a travelling mask
 * while it settles up a few pixels. Exits mirror it downward.
 */
export const MaskLine: React.FC<{
  delay?: number;
  outAt?: number;
  outDur?: number;
  dir?: 'up' | 'down' | 'left' | 'right';
  rise?: number;
  dur?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({
  delay = 0,
  outAt,
  outDur = B.out,
  dir = 'up',
  rise = 18,
  dur = B.in,
  style,
  children,
}) => {
  const f = useCurrentFrame();
  const p = inOut(f, delay, delay + dur, E.out);
  const q = outAt === undefined ? 0 : inOut(f, outAt, outAt + outDur, E.in);
  const vis = p * (1 - q);
  return (
    <div style={{overflow: 'hidden', ...style}}>
      <div
        style={{
          clipPath: maskInset(p, dir),
          transform: `translateY(${(1 - p) * rise - q * rise * 0.7}px)`,
          opacity: 0.001 + vis,
          willChange: 'transform, clip-path',
        }}
      >
        {children}
      </div>
    </div>
  );
};

/** A hairline that draws from one edge. */
export const Rule: React.FC<{
  delay?: number;
  outAt?: number;
  outDur?: number;
  dur?: number;
  width: number | string;
  thickness?: number;
  color?: string;
  origin?: 'left' | 'right' | 'center';
  style?: React.CSSProperties;
}> = ({
  delay = 0,
  outAt,
  outDur = B.out,
  dur = 26,
  width,
  thickness = 2,
  color = C.accent,
  origin = 'left',
  style,
}) => {
  const f = useCurrentFrame();
  const p = inOut(f, delay, delay + dur, E.io);
  const q = outAt === undefined ? 0 : inOut(f, outAt, outAt + outDur, E.in);
  return (
    <div
      style={{
        width,
        height: thickness,
        backgroundColor: color,
        transform: `scaleX(${p * (1 - q)})`,
        transformOrigin: origin,
        ...style,
      }}
    />
  );
};

/** A vertical accent stem — the lower-third anchor. */
export const Stem: React.FC<{
  delay?: number;
  outAt?: number;
  height: number;
  width?: number;
  color?: string;
  style?: React.CSSProperties;
}> = ({delay = 0, outAt, height, width = 4, color = C.accent, style}) => {
  const f = useCurrentFrame();
  const p = inOut(f, delay, delay + 24, E.out);
  const q = outAt === undefined ? 0 : inOut(f, outAt, outAt + B.out, E.in);
  return (
    <div
      style={{
        width,
        height,
        backgroundColor: color,
        transform: `scaleY(${p * (1 - q)})`,
        transformOrigin: 'top',
        ...style,
      }}
    />
  );
};

export const kickerStyle = (dark: boolean): React.CSSProperties => ({
  fontFamily: F.micro,
  fontWeight: 500,
  fontSize: 21,
  letterSpacing: '0.30em',
  textTransform: 'uppercase',
  color: dark ? C.onInkMute : C.onPaperMute,
  lineHeight: 1.1,
});

export const headStyle = (
  dark: boolean,
  size: number,
  weight = 600
): React.CSSProperties => ({
  fontFamily: F.display,
  fontWeight: weight,
  fontSize: size,
  letterSpacing: size > 60 ? '-0.018em' : '-0.010em',
  color: dark ? C.onInk : C.onPaper,
  lineHeight: 1.02,
  whiteSpace: 'pre',
});
