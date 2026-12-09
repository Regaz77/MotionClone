import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {C, E, G} from '../theme';
import {inOut} from './anim';

/** Persistent brand mark, top right — replaces the original burned-in watermark. */
export const CornerMark: React.FC<{dark?: boolean; opacity?: number}> = ({
  dark = true,
  opacity = 1,
}) => {
  const f = useCurrentFrame();
  const p = inOut(f, 6, 34, E.out);
  return (
    <div
      style={{
        position: 'absolute',
        top: 52,
        right: G.M,
        display: 'flex',
        alignItems: 'center',
        gap: 16,
        opacity: p * opacity,
      }}
    >
      <div
        style={{
          width: 2,
          height: 26,
          backgroundColor: C.accent,
          transform: `scaleY(${p})`,
          transformOrigin: 'center',
        }}
      />
      <Img
        src={staticFile('img/mark_wordmark.png')}
        style={{
          height: 22,
          filter: dark ? 'none' : 'invert(1)',
          opacity: dark ? 0.9 : 0.62,
        }}
      />
    </div>
  );
};

/** Hairline frame + corner ticks: quiet structure under everything. */
export const FrameFurniture: React.FC<{
  dark?: boolean;
  delay?: number;
  inset?: number;
  opacity?: number;
}> = ({dark = true, delay = 0, inset = 56, opacity = 1}) => {
  const f = useCurrentFrame();
  const p = inOut(f, delay, delay + 34, E.io);
  const line = dark ? 'rgba(255,255,255,0.14)' : 'rgba(19,23,32,0.14)';
  const T = 34;
  const tick = (s: React.CSSProperties) => (
    <div style={{position: 'absolute', backgroundColor: line, ...s}} />
  );
  return (
    <AbsoluteFill style={{opacity: p * opacity, pointerEvents: 'none'}}>
      {tick({left: inset, top: inset, width: T * p, height: 1})}
      {tick({left: inset, top: inset, width: 1, height: T * p})}
      {tick({right: inset, top: inset, width: T * p, height: 1})}
      {tick({right: inset, top: inset, width: 1, height: T * p})}
      {tick({left: inset, bottom: inset, width: T * p, height: 1})}
      {tick({left: inset, bottom: inset, width: 1, height: T * p})}
      {tick({right: inset, bottom: inset, width: T * p, height: 1})}
      {tick({right: inset, bottom: inset, width: 1, height: T * p})}
    </AbsoluteFill>
  );
};

/** Bottom scrim that carries lower-third type and hides the cleaned plate patch. */
export const Scrim: React.FC<{opacity?: number; height?: number}> = ({
  opacity = 1,
  height = 560,
}) => (
  <div
    style={{
      position: 'absolute',
      left: 0,
      right: 0,
      bottom: 0,
      height,
      background:
        'linear-gradient(180deg, rgba(5,7,11,0) 0%, rgba(5,7,11,0.34) 34%, rgba(5,7,11,0.72) 68%, rgba(5,7,11,0.88) 100%)',
      opacity,
      pointerEvents: 'none',
    }}
  />
);

/** Left-edge wash — gives the lower third a stable ground on busy footage. */
export const EdgeWash: React.FC<{opacity?: number}> = ({opacity = 1}) => (
  <div
    style={{
      position: 'absolute',
      left: 0,
      top: 0,
      bottom: 0,
      width: 1150,
      background:
        'linear-gradient(90deg, rgba(5,7,11,0.70) 0%, rgba(5,7,11,0.42) 38%, rgba(5,7,11,0) 100%)',
      opacity,
      pointerEvents: 'none',
    }}
  />
);
