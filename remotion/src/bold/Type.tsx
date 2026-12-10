import React from 'react';
import {Img, staticFile, useCurrentFrame} from 'remotion';
import {E} from '../theme';
import {inOut} from '../components/anim';
import {B, FB} from './look';

/* Text in square brackets is set in red: "3000[+]". */
const parse = (s: string) =>
  s
    .split(/(\[[^\]]*\])/)
    .filter(Boolean)
    .map((t) => (t.startsWith('[') ? {t: t.slice(1, -1), red: true} : {t, red: false}));

/**
 * HEAD — heavy condensed capitals. Each line rises out of its own slot
 * (a hard mask at the line's edge) and leaves the same way, upwards.
 */
export const Head: React.FC<{
  lines: string[];
  size: number;
  delay?: number;
  per?: number;
  dur?: number;
  outAt?: number;
  outDur?: number;
  color?: string;
  align?: 'left' | 'center';
  lh?: number;
  weight?: number;
  width?: number;
  style?: React.CSSProperties;
}> = ({lines, size, delay = 0, per = 4, dur = 14, outAt, outDur = 8, color = B.white, align = 'left', lh = 0.88, weight = 850, width = 68, style}) => {
  const f = useCurrentFrame();
  const pad = size * 0.1;
  return (
    <div style={{display: 'flex', flexDirection: 'column', alignItems: align === 'center' ? 'center' : 'flex-start', ...style}}>
      {lines.map((l, i) => {
        const a = delay + i * per;
        const p = inOut(f, a, a + dur, E.out);
        const q = outAt === undefined ? 0 : inOut(f, outAt + i * 2, outAt + i * 2 + outDur, E.in);
        return (
          <div key={i} style={{overflow: 'hidden', padding: `${pad}px ${size * 0.04}px`, margin: `${-pad}px ${-size * 0.04}px`}}>
            <div
              style={{
                fontFamily: FB.head,
                fontWeight: weight,
                fontStretch: `${width}%`,
                fontSize: size,
                lineHeight: lh,
                letterSpacing: '-0.005em',
                textTransform: 'uppercase',
                whiteSpace: 'pre',
                color,
                fontVariantNumeric: 'lining-nums',
                transform: `translateY(${(1 - p) * 118 - q * 118}%)`,
              }}
            >
              {parse(l).map((s, j) => (
                <span key={j} style={s.red ? {color: B.red} : undefined}>
                  {s.t}
                </span>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
};

/** LABEL — tracked Inter capitals, wiped on from the left. */
export const Label: React.FC<{
  text: string;
  size?: number;
  tracking?: number;
  delay?: number;
  dur?: number;
  outAt?: number;
  outDur?: number;
  color?: string;
  weight?: number;
  lh?: number;
  align?: 'left' | 'center';
  style?: React.CSSProperties;
}> = ({text, size = 22, tracking = 0.22, delay = 0, dur = 12, outAt, outDur = 8, color = B.white, weight = 600, lh = 1.18, align = 'left', style}) => {
  const f = useCurrentFrame();
  const p = inOut(f, delay, delay + dur, E.out);
  const q = outAt === undefined ? 0 : inOut(f, outAt, outAt + outDur, E.in);
  return (
    <div
      style={{
        fontFamily: FB.label,
        fontWeight: weight,
        fontSize: size,
        letterSpacing: `${tracking}em`,
        textTransform: 'uppercase',
        lineHeight: lh,
        whiteSpace: 'pre',
        textAlign: align,
        color,
        clipPath: `inset(-30% ${(1 - p) * 100}% -30% ${q * 100}%)`,
        transform: `translateX(${(1 - p) * -18}px)`,
        ...style,
      }}
    >
      {text}
    </div>
  );
};

/** BAR — the red accent; grows from its start, shrinks back on the way out. */
export const Bar: React.FC<{
  w: number;
  h: number;
  delay?: number;
  dur?: number;
  vertical?: boolean;
  outAt?: number;
  outDur?: number;
  color?: string;
  style?: React.CSSProperties;
}> = ({w, h, delay = 0, dur = 10, vertical = false, outAt, outDur = 8, color = B.red, style}) => {
  const f = useCurrentFrame();
  const p = inOut(f, delay, delay + dur, E.out);
  const q = outAt === undefined ? 0 : inOut(f, outAt, outAt + outDur, E.in);
  return (
    <div
      style={{
        position: 'absolute',
        width: w,
        height: h,
        background: color,
        transformOrigin: vertical ? (q > 0 ? '50% 100%' : '50% 0') : q > 0 ? '100% 50%' : '0 50%',
        transform: vertical ? `scaleY(${p * (1 - q)})` : `scaleX(${p * (1 - q)})`,
        ...style,
      }}
    />
  );
};

/** The near-black page ground. */
export const Ink: React.FC = () => (
  <div
    style={{
      position: 'absolute',
      inset: 0,
      background: `radial-gradient(90% 80% at 28% 38%, #18181C 0%, ${B.ink} 72%)`,
    }}
  />
);

/**
 * SHOT — a photograph or a piece of footage on a page. Hard-edged: it is
 * wiped on, and settles from a slight push while it does.
 */
export const Shot: React.FC<{
  rect: [number, number, number, number];
  src?: string;
  filter?: string;
  delay?: number;
  dur?: number;
  dir?: 'left' | 'right' | 'up';
  drift?: number;
  children?: React.ReactNode;
}> = ({rect, src, filter, delay = 0, dur = 14, dir = 'left', drift = 0.05, children}) => {
  const f = useCurrentFrame();
  const [x, y, w, h] = rect;
  const p = inOut(f, delay, delay + dur, E.io);
  const settle = inOut(f, delay, delay + dur * 2.4, E.out);
  const k = inOut(f, delay, delay + 420, E.soft);
  const r = (1 - p) * 100;
  const clip = dir === 'up' ? `inset(${r}% 0 0 0)` : dir === 'right' ? `inset(0 0 0 ${r}%)` : `inset(0 ${r}% 0 0)`;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, overflow: 'hidden', backgroundColor: B.ink2, clipPath: clip}}>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${1.14 - 0.14 * settle + drift * k})`, transformOrigin: '50% 50%'}}>
        {src ? <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover', filter}} /> : children}
      </div>
    </div>
  );
};
