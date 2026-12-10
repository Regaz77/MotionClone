import React from 'react';
import {useCurrentFrame} from 'remotion';
import {E} from '../theme';
import {inOut} from '../components/anim';
import {FK, GOLD_FILL, IVORY_FILL, K} from './look';

/* ------------------------------------------------------------------ *
 *  Type revealed by light.
 *
 *  GoldWords: each word rises out of a blur into place; its fill is
 *  metal (gold or ivory). Once the line has formed a single glint runs
 *  across it, word after word. Casing is never changed.
 * ------------------------------------------------------------------ */

export type Fill = 'gold' | 'ivory';

export const GoldWords: React.FC<{
  text: string;
  size: number;
  delay?: number;
  per?: number;
  dur?: number;
  rise?: number;
  blur?: number;
  weight?: number;
  italic?: boolean;
  tracking?: number;
  fill?: Fill;
  /** frame the glint starts (default: when the last word lands) */
  glintAt?: number | null;
  /** exit: frame it begins, and its length */
  outAt?: number;
  outDur?: number;
  align?: 'left' | 'center';
  style?: React.CSSProperties;
}> = ({
  text,
  size,
  delay = 0,
  per = 4,
  dur = 22,
  rise = 30,
  blur = 16,
  weight = 600,
  italic = false,
  tracking = 0.04,
  fill = 'gold',
  glintAt,
  outAt,
  outDur = 12,
  align = 'left',
  style,
}) => {
  const f = useCurrentFrame();
  const words = text.split(' ');
  const g0 = glintAt === null ? null : glintAt ?? delay + (words.length - 1) * per + dur;
  const base = fill === 'gold' ? GOLD_FILL : IVORY_FILL;
  return (
    <div
      style={{
        whiteSpace: 'pre',
        textAlign: align,
        fontFamily: FK.display,
        // pin the optical size low: Bodoni's display cut has hairlines that vanish on screen
        fontVariationSettings: "'opsz' 11",
        fontWeight: weight,
        fontStyle: italic ? 'italic' : 'normal',
        fontSize: size,
        letterSpacing: `${tracking}em`,
        lineHeight: 1.08,
        filter: 'drop-shadow(0 3px 14px rgba(0,0,0,0.55))',
        ...style,
      }}
    >
      {words.map((w, i) => {
        const a = delay + i * per;
        const p = inOut(f, a, a + dur, E.out);
        const q = outAt === undefined ? 0 : inOut(f, outAt + i * 1.5, outAt + i * 1.5 + outDur, E.in);
        const v = p * (1 - q);
        // glint: a bright band crossing this word, staggered word to word
        const g = g0 === null ? 0 : inOut(f, g0 + i * 3, g0 + i * 3 + 26, E.soft);
        const gx = 130 - g * 160; // background-position %, right → left
        const glint = g > 0.001 && g < 0.999;
        return (
          <React.Fragment key={i}>
            {i > 0 ? ' ' : null}
            <span
              style={{
                display: 'inline-block',
                opacity: 0.001 + v,
                transform: `translateY(${(1 - p) * rise - q * 12}px) scale(${1.04 - 0.04 * p})`,
                filter: `blur(${(1 - p) * blur + q * 8}px)`,
                backgroundImage: glint
                  ? `linear-gradient(100deg, rgba(255,255,255,0) 42%, rgba(255,251,238,0.98) 50%, rgba(255,255,255,0) 58%), ${base}`
                  : base,
                backgroundSize: glint ? '300% 100%, 100% 100%' : '100% 100%',
                backgroundPosition: glint ? `${gx}% 0, 0 0` : '0 0',
                backgroundRepeat: 'no-repeat',
                WebkitBackgroundClip: 'text',
                backgroundClip: 'text',
                color: 'transparent',
                paddingBottom: '0.08em',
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

/** Small tracked label in gold (or ivory), revealed by a soft wipe. */
export const Kick: React.FC<{
  text: string;
  size?: number;
  delay?: number;
  dur?: number;
  tracking?: number;
  color?: string;
  outAt?: number;
  outDur?: number;
  align?: 'left' | 'center';
  style?: React.CSSProperties;
}> = ({text, size = 24, delay = 0, dur = 22, tracking = 0.36, color = K.gold, outAt, outDur = 10, align = 'left', style}) => {
  const f = useCurrentFrame();
  const p = inOut(f, delay, delay + dur, E.out);
  const q = outAt === undefined ? 0 : inOut(f, outAt, outAt + outDur, E.in);
  const m = p * 130 - 15; // soft edge travelling across
  const mask =
    align === 'center'
      ? `radial-gradient(${Math.max(0.1, p * 120)}% 400% at 50% 50%, #000 60%, transparent 100%)`
      : `linear-gradient(90deg, #000 ${m - 15}%, transparent ${m + 15}%)`;
  return (
    <div
      style={{
        fontFamily: FK.label,
        fontWeight: 600,
        fontSize: size,
        letterSpacing: `${tracking}em`,
        paddingLeft: align === 'center' ? `${tracking}em` : 0,
        color,
        lineHeight: 1.2,
        whiteSpace: 'nowrap',
        textAlign: align,
        opacity: (0.2 + 0.8 * p) * (1 - q),
        filter: `blur(${q * 6}px) drop-shadow(0 2px 8px rgba(0,0,0,0.6))`,
        WebkitMaskImage: p < 0.999 ? mask : undefined,
        maskImage: p < 0.999 ? mask : undefined,
        ...style,
      }}
    >
      {text}
    </div>
  );
};

/** A gold hairline that draws open, with an optional diamond at its centre. */
export const GoldRule: React.FC<{
  width: number;
  delay?: number;
  dur?: number;
  origin?: 'left' | 'center';
  diamond?: boolean;
  outAt?: number;
  outDur?: number;
  vertical?: boolean;
  style?: React.CSSProperties;
}> = ({width, delay = 0, dur = 28, origin = 'center', diamond = false, outAt, outDur = 10, vertical = false, style}) => {
  const f = useCurrentFrame();
  const p = inOut(f, delay, delay + dur, E.io);
  const q = outAt === undefined ? 0 : inOut(f, outAt, outAt + outDur, E.in);
  const d = inOut(f, delay + dur * 0.5, delay + dur * 0.5 + 16, E.out);
  if (vertical) {
    return (
      <div
        style={{
          width: 2,
          height: width,
          transformOrigin: 'top',
          transform: `scaleY(${p})`,
          opacity: 1 - q,
          background: `linear-gradient(180deg, ${K.goldHi} 0%, ${K.gold} 40%, rgba(226,194,127,0) 100%)`,
          ...style,
        }}
      />
    );
  }
  const grad =
    origin === 'center'
      ? `linear-gradient(90deg, rgba(226,194,127,0) 0%, ${K.gold} 30%, ${K.goldHi} 50%, ${K.gold} 70%, rgba(226,194,127,0) 100%)`
      : `linear-gradient(90deg, ${K.goldHi} 0%, ${K.gold} 30%, rgba(226,194,127,0) 100%)`;
  return (
    <div style={{position: 'relative', width, height: 1, opacity: 1 - q, ...style}}>
      <div style={{position: 'absolute', inset: 0, transformOrigin: origin, transform: `scaleX(${p})`, background: grad}} />
      {diamond ? (
        <div
          style={{
            position: 'absolute',
            left: width / 2 - 7,
            top: -7,
            width: 14,
            height: 14,
            transform: `rotate(45deg) scale(${d})`,
            border: `1px solid ${K.gold}`,
            background: K.black,
            boxShadow: `0 0 14px rgba(226,194,127,${0.5 * d})`,
          }}
        />
      ) : null}
    </div>
  );
};

/** An anamorphic streak: a thin hot core and a wide soft glow, crossing at `y`. */
export const Streak: React.FC<{
  y: number;
  at: number;
  dur?: number;
  peak?: number;
  width?: number;
  tint?: 'cool' | 'warm';
}> = ({y, at, dur = 34, peak = 0.8, width = 1500, tint = 'cool'}) => {
  const f = useCurrentFrame();
  const p = inOut(f, at, at + dur, E.soft);
  if (p <= 0.001 || p >= 0.999) return null;
  const a = Math.sin(p * Math.PI) * peak;
  const cx = -200 + p * 2320;
  const core = tint === 'cool' ? '200,222,255' : '255,226,170';
  return (
    <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', mixBlendMode: 'screen'}}>
      <div
        style={{
          position: 'absolute',
          left: cx - width / 2,
          width,
          top: y - 1.5,
          height: 3,
          opacity: a,
          background: `linear-gradient(90deg, rgba(${core},0) 0%, rgba(${core},0.95) 50%, rgba(${core},0) 100%)`,
          filter: 'blur(1px)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: cx - width * 0.35,
          width: width * 0.7,
          top: y - 40,
          height: 80,
          opacity: a * 0.45,
          background: `radial-gradient(50% 50% at 50% 50%, rgba(${core},0.55) 0%, rgba(${core},0) 100%)`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: cx - 90,
          width: 180,
          top: y - 90,
          height: 180,
          opacity: a * 0.8,
          background: `radial-gradient(closest-side, rgba(255,248,230,0.85), rgba(255,220,160,0.18) 55%, rgba(255,220,160,0) 100%)`,
        }}
      />
    </div>
  );
};

/** A warm pool of light behind a title. */
export const Glow: React.FC<{x: number; y: number; w: number; h: number; amount?: number}> = ({x, y, w, h, amount = 1}) => (
  <div
    style={{
      position: 'absolute',
      left: x - w / 2,
      top: y - h / 2,
      width: w,
      height: h,
      borderRadius: '50%',
      background: 'radial-gradient(closest-side, rgba(255,206,128,0.30), rgba(255,206,128,0.08) 55%, rgba(255,206,128,0) 100%)',
      opacity: amount,
      mixBlendMode: 'screen',
      pointerEvents: 'none',
    }}
  />
);
