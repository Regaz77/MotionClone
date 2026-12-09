import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C, E, F} from '../theme';
import {inOut} from './anim';

/* ------------------------------------------------------------------ *
 *  Text presets. Casing is never changed: every string is set exactly
 *  as the original edit wrote it.
 * ------------------------------------------------------------------ */

const wide = (w: number) => ({fontVariationSettings: `'wdth' ${w}`});

/** small tracked line above a headline */
export const kicker = (size = 21): React.CSSProperties => ({
  fontFamily: F.sans,
  fontWeight: 500,
  fontSize: size,
  letterSpacing: '0.30em',
  color: C.gold,
  lineHeight: 1.2,
  ...wide(118),
});

/** the quiet line that leads into a headline */
export const lead = (size = 52): React.CSSProperties => ({
  fontFamily: F.serif,
  fontWeight: 360,
  fontSize: size,
  letterSpacing: '-0.012em',
  color: C.ivory2,
  lineHeight: 1.12,
});

/** the statement */
export const head = (size = 92): React.CSSProperties => ({
  fontFamily: F.serif,
  fontWeight: 560,
  fontSize: size,
  letterSpacing: '-0.022em',
  color: C.ivory,
  lineHeight: 1.04,
});

/** the payoff, set in gold italic */
export const accent = (size = 84): React.CSSProperties => ({
  fontFamily: F.serif,
  fontStyle: 'italic',
  fontWeight: 420,
  fontSize: size,
  letterSpacing: '-0.012em',
  color: C.gold,
  lineHeight: 1.08,
});

/** extended grotesque capitals — names, lower thirds */
export const cap = (size = 74, weight = 700): React.CSSProperties => ({
  fontFamily: F.sans,
  fontWeight: weight,
  fontSize: size,
  letterSpacing: '0.012em',
  color: C.ivory,
  lineHeight: 1.04,
  ...wide(113),
});

/* ------------------------------------------------------------------ *
 *  THE entrance: words rise into focus one after another.
 *  Departures mirror it — lift, defocus, fade.
 * ------------------------------------------------------------------ */
export const Words: React.FC<{
  text: string;
  delay?: number;
  /** frame at which the exit begins (omit for no exit) */
  outAt?: number;
  outDur?: number;
  /** frames between successive words */
  per?: number;
  /** frames each word takes to arrive */
  dur?: number;
  rise?: number;
  blur?: number;
  style?: React.CSSProperties;
}> = ({text, delay = 0, outAt, outDur = 12, per = 4, dur = 22, rise = 34, blur = 14, style}) => {
  const f = useCurrentFrame();
  const words = text.split(' ');
  return (
    <div style={{whiteSpace: 'pre', ...style}}>
      {words.map((w, i) => {
        const a = delay + i * per;
        const p = inOut(f, a, a + dur, E.out);
        const q = outAt === undefined ? 0 : inOut(f, outAt + i * 1.5, outAt + i * 1.5 + outDur, E.in);
        const v = p * (1 - q);
        return (
          <React.Fragment key={i}>
            {i > 0 ? ' ' : null}
            <span
              style={{
                display: 'inline-block',
                opacity: 0.001 + v,
                transform: `translateY(${(1 - p) * rise - q * 14}px)`,
                filter: `blur(${(1 - p) * blur + q * 7}px)`,
                willChange: 'transform, filter, opacity',
              }}
            >
              {w}
            </span>
          </React.Fragment>
        );
      })}
    </div>
  );
};

/** A gold hairline that draws from one end, then carries a single glint. */
export const Hairline: React.FC<{
  width: number | string;
  delay?: number;
  dur?: number;
  outAt?: number;
  outDur?: number;
  origin?: 'left' | 'right' | 'center';
  glint?: boolean;
  thickness?: number;
  tone?: 'gold' | 'ivory';
  style?: React.CSSProperties;
}> = ({
  width,
  delay = 0,
  dur = 30,
  outAt,
  outDur = 12,
  origin = 'left',
  glint = true,
  thickness = 1,
  tone = 'gold',
  style,
}) => {
  const f = useCurrentFrame();
  const p = inOut(f, delay, delay + dur, E.io);
  const q = outAt === undefined ? 0 : inOut(f, outAt, outAt + outDur, E.in);
  const g = inOut(f, delay + dur * 0.7, delay + dur * 0.7 + 46, E.soft);
  const base = tone === 'gold' ? C.hair : C.ivory3;
  const dir = origin === 'right' ? '270deg' : '90deg';
  return (
    <div
      style={{
        position: 'relative',
        width,
        height: thickness,
        transform: `scaleX(${p * (1 - q)})`,
        transformOrigin: origin,
        background: `linear-gradient(${dir}, ${base} 0%, ${base} 62%, rgba(217,180,108,0) 100%)`,
        ...style,
      }}
    >
      {glint && g > 0.001 && g < 0.999 ? (
        <div
          style={{
            position: 'absolute',
            top: -1,
            height: thickness + 2,
            width: 120,
            left: `calc(${g * 100}% - 60px)`,
            background:
              'linear-gradient(90deg, rgba(255,244,214,0) 0%, rgba(255,244,214,0.95) 50%, rgba(255,244,214,0) 100%)',
            opacity: Math.sin(g * Math.PI),
          }}
        />
      ) : null}
    </div>
  );
};
