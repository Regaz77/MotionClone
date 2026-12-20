import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {inOut} from '../components/anim';
import {E} from '../theme';
import {figSize, T7} from '../rewind/Timeline';

/* ==================================================================
 *  The cinematic pass over style 7 (composition ShanKikonT7Cine):
 *  full 16:9 frame (the 2.39:1 letterbox is kept here but not used), a filmic split grade, and title cards that
 *  track in, drift, catch a light sweep and an anamorphic flare, with
 *  the numbers counting up.
 * ================================================================== */

/** the bars of a 2.39:1 frame, opening in from full frame at the start */
export const BAR = Math.round((1080 - 1920 / 2.39) / 2);
export const Letterbox: React.FC = () => {
  const f = useCurrentFrame();
  const h = BAR * inOut(f, 0, 40, E.io);
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: h, background: '#000'}} />
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: h, background: '#000'}} />
    </AbsoluteFill>
  );
};

/** split toning: cool in the shadows, warm in the light, a little deeper */
export const CineGrade: React.FC = () => (
  <AbsoluteFill style={{pointerEvents: 'none'}}>
    <AbsoluteFill style={{background: '#0B3440', mixBlendMode: 'soft-light', opacity: 0.55}} />
    <AbsoluteFill
      style={{
        background: 'radial-gradient(70% 60% at 50% 42%, rgba(255,176,96,0.30), rgba(255,140,60,0) 70%)',
        mixBlendMode: 'overlay',
      }}
    />
    <AbsoluteFill style={{background: 'radial-gradient(115% 95% at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.42) 100%)'}} />
  </AbsoluteFill>
);

/** "3000+" counts 0 to 3000 and keeps its "+"; "60 BRANCH CHURCHES" counts its 60 */
const counted = (fig: string, p: number): string => {
  const m = fig.match(/^(\d+)(.*)$/);
  if (!m) return fig;
  const n = parseInt(m[1], 10);
  // years stay; small numbers too, which would read "1 CAMPUSES" on the way up, or "19 YEARS" on the way to 20
  if ((n >= 1900 && n <= 2100) || n <= 20) return fig;
  return String(Math.round(n * p)) + m[2];
};

type Line = [number, string];
/** a style 7 card, made cinematic. Frames are local to the card. */
export const CineCard: React.FC<{fig: string; lines: Line[]; dur: number; drop?: number}> = ({fig, lines, dur, drop = 0}) => {
  const f = useCurrentFrame();
  // full frame (no letterbox): the cards a size down
  const size = figSize(fig) * 0.8;
  const kIn = Math.max(6, Math.min(16, dur * 0.3));
  const kOut = Math.max(4, Math.min(10, dur * 0.18));
  const on = inOut(f, 0, kIn * 0.9, E.out);
  const off = inOut(f, dur - kOut, dur, E.in);
  // the letters track in from wide, out of a blur, and keep drifting closer the whole time
  const track = inOut(f, 0, kIn * 1.8, E.out);
  const drift = 1 + 0.035 * (f / Math.max(1, dur));
  const count = inOut(f, 0, Math.min(dur * 0.6, kIn * 2.6), E.out);
  const cur: Line = [...lines].reverse().find((l) => f >= l[0]) ?? lines[0] ?? [0, ''];
  const first = !lines.length || cur[0] === lines[0][0];
  const lineOn = inOut(f, cur[0] + (first ? kIn * 0.7 : 0), cur[0] + (first ? kIn * 1.8 : 8));
  const rule = cur[1] ? inOut(f, kIn * 0.5, kIn * 2.2, E.out) : 0;
  const lineSize = Math.min(28, 1150 / Math.max(1, cur[1].length * 0.9));
  // a light passes across the figure once it has landed
  const sweep = inOut(f, kIn * 0.9, kIn * 0.9 + 26, E.soft);
  // the anamorphic flare: a thin blue-white streak through the figure as it lands
  const flare = inOut(f, kIn * 0.35, kIn * 0.85, E.out) * (1 - inOut(f, kIn * 0.85, kIn * 0.85 + 22, E.soft));
  const text = counted(fig, count);
  const figStyle: React.CSSProperties = {
    fontFamily: T7.font,
    fontWeight: 800,
    fontSize: size,
    lineHeight: 1,
    letterSpacing: `${0.32 - 0.33 * track}em`,
    // the same space before the first letter as after the last, so the word stays centred
    paddingLeft: `${0.32 - 0.33 * track}em`,
    fontVariantNumeric: 'tabular-nums',
    whiteSpace: 'nowrap',
  };
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', opacity: 1 - off}}>
      <AbsoluteFill
        style={{background: `radial-gradient(55% 42% at 50% ${52 + (drop / 1080) * 100}%, rgba(6,8,10,0.66), rgba(6,8,10,0) 100%)`, opacity: on}}
      />
      <div style={{position: 'absolute', left: 0, right: 0, top: 540 + drop - size * 0.12, height: 0, opacity: flare}}>
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: -3,
            width: 1920 * (0.4 + 0.9 * flare),
            height: 6,
            translate: '-50% 0px',
            background: 'linear-gradient(90deg, rgba(90,170,255,0) 0%, rgba(140,200,255,0.85) 46%, rgba(255,255,255,1) 50%, rgba(140,200,255,0.85) 54%, rgba(90,170,255,0) 100%)',
            filter: 'blur(2px)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: -40,
            width: 520,
            height: 80,
            translate: '-50% 0px',
            background: 'radial-gradient(closest-side, rgba(200,230,255,0.55), rgba(120,190,255,0))',
            mixBlendMode: 'screen',
          }}
        />
      </div>
      <div style={{textAlign: 'center', translate: `0px ${drop + (1 - on) * 10}px`, scale: String(drift)}}>
        <div style={{position: 'relative'}}>
          <div
            style={{
              ...figStyle,
              color: T7.paper,
              opacity: on,
              filter: `blur(${(1 - track) * 12 + off * 10}px)`,
              textShadow: '0 0 30px rgba(255,236,210,0.25), 0 8px 44px rgba(0,0,0,0.55)',
            }}
          >
            {text}
          </div>
          <div
            aria-hidden
            style={{
              ...figStyle,
              position: 'absolute',
              inset: 0,
              color: 'transparent',
              backgroundImage: 'linear-gradient(105deg, rgba(255,255,255,0) 42%, rgba(255,252,240,0.95) 50%, rgba(255,255,255,0) 58%)',
              backgroundSize: '300% 100%',
              backgroundPosition: `${100 - sweep * 100}% 0%`,
              WebkitBackgroundClip: 'text',
              backgroundClip: 'text',
              opacity: sweep > 0 && sweep < 1 ? 1 : 0,
            }}
          >
            {text}
          </div>
        </div>
        <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 28, marginTop: size * 0.14}}>
          <div style={{height: 1.5, width: 110 * rule, background: T7.paper, opacity: 0.75}} />
          <div
            style={{
              fontFamily: T7.font,
              fontWeight: 500,
              fontSize: lineSize,
              letterSpacing: `${0.42 - 0.12 * lineOn}em`,
              color: T7.paper,
              opacity: lineOn * 0.92,
              whiteSpace: 'nowrap',
              textShadow: '0 2px 16px rgba(0,0,0,0.7)',
            }}
          >
            {cur[1]}
          </div>
          <div style={{height: 1.5, width: 110 * rule, background: T7.paper, opacity: 0.75}} />
        </div>
      </div>
    </AbsoluteFill>
  );
};
