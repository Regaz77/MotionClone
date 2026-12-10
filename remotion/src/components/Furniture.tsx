import React from 'react';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {P, C, CHAPTERS, E, F, FILM_END} from '../theme';
import {inOut} from './anim';

/** A small outlined lancet — the film's one recurring glyph. */
export const Lancet: React.FC<{w?: number; h?: number; color?: string; thick?: number; style?: React.CSSProperties}> = ({
  w = 14,
  h = 22,
  color = C.gold,
  thick = 1.5,
  style,
}) => (
  <div style={{width: w, height: h, display: 'flex', ...style}}>
    <div style={{width: Math.max(2, thick * 1.6), height: '100%', background: `linear-gradient(180deg, ${color} 0%, ${color} 70%, rgba(217,180,108,0.25) 100%)`}} />
  </div>
);

/**
 * Brand mark, top right — stands where the original's burned watermark was.
 * `ink` 0..1 turns it from white (over footage) to ink (over paper pages).
 */
export const CornerMark: React.FC<{opacity?: number; ink?: number}> = ({opacity = 1, ink = 0}) => (
  <div style={{position: 'absolute', top: 50, right: 96, display: 'flex', alignItems: 'center', gap: 16, opacity}}>
    <Lancet w={3} h={20} color={P.ochre} />
    <div style={{position: 'relative', height: 22}}>
      <Img src={staticFile('img/mark_wordmark.png')} style={{height: 22, opacity: 0.92 * (1 - ink), display: 'block'}} />
      <Img
        src={staticFile('img/mark_wordmark.png')}
        style={{position: 'absolute', left: 0, top: 0, height: 22, opacity: 0.8 * ink, filter: 'brightness(0)'}}
      />
    </div>
  </div>
);

const STATION_Y = [150, 306, 462, 618, 774, 930];

/**
 * The spine: a hairline down the left edge that fills with gold as the
 * film moves through its six chapters. Numerals only — no new words.
 * Rendered once at the top level, so it reads the film's own frame.
 */
export const Spine: React.FC<{opacity?: number}> = ({opacity = 1}) => {
  const f = useCurrentFrame();
  const fillY = interpolate(f, [...CHAPTERS, FILM_END], [...STATION_Y, 962], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const x = 70;
  return (
    <AbsoluteFill style={{opacity, pointerEvents: 'none'}}>
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          bottom: 0,
          width: 190,
          background: 'linear-gradient(90deg, rgba(4,6,10,0.42) 0%, rgba(4,6,10,0) 100%)',
        }}
      />
      <div style={{position: 'absolute', left: x, top: 150, width: 1, height: 812, background: C.ivory4}} />
      <div style={{position: 'absolute', left: x - 0.25, top: 150, width: 1.5, height: fillY - 150, background: C.gold}} />
      {STATION_Y.map((y, i) => {
        const passed = f >= CHAPTERS[i];
        return (
          <React.Fragment key={i}>
            <div
              style={{
                position: 'absolute',
                left: x,
                top: y,
                width: passed ? 16 : 9,
                height: 1,
                background: passed ? C.gold : C.ivory3,
              }}
            />
            <div
              style={{
                position: 'absolute',
                left: x + 26,
                top: y - 8,
                fontFamily: F.sans,
                fontVariationSettings: "'wdth' 118",
                fontWeight: 500,
                fontSize: 12,
                letterSpacing: '0.24em',
                color: passed ? C.goldHi : C.ivory3,
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {`0${i + 1}`}
            </div>
          </React.Fragment>
        );
      })}
      <div
        style={{
          position: 'absolute',
          left: x - 3,
          top: fillY - 3,
          width: 7,
          height: 7,
          borderRadius: 7,
          background: C.goldHi,
          boxShadow: '0 0 12px rgba(243,221,168,0.9)',
        }}
      />
    </AbsoluteFill>
  );
};

/** Fade helper for furniture that is hidden across a set of frame ranges. */
export const visibility = (f: number, show: [number, number], hide: Array<[number, number]> = []) => {
  const a = inOut(f, show[0], show[0] + 18, E.out) * (1 - inOut(f, show[1] - 14, show[1], E.in));
  let h = 1;
  for (const [s, e] of hide) h = Math.min(h, 1 - inOut(f, s - 6, s + 4, E.io) * (1 - inOut(f, e - 4, e + 6, E.io)));
  return a * h;
};
