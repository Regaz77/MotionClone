import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C, E, F} from '../theme';
import {inOut} from './anim';
import {Lancet} from './Furniture';
import {Words, cap, kicker} from './Type';

/* ------------------------------------------------------------------ *
 *  THE FLOOR
 *
 *  Footage keeps the upper half of the frame, untouched. Beneath a gold
 *  horizon line, a dark nave floor carries the names — one floor holds
 *  for a whole run of captions and the words change on it, so a caption
 *  never pops its own box. The floor is opaque from `solid` down, which
 *  is also what keeps the cleaned-up footage zone out of sight.
 * ------------------------------------------------------------------ */

export const SOLID = 850;

/**
 * A soft dark rise from the bottom edge — just enough under the words to
 * keep them legible. Footage keeps the frame. With `solid`, the floor is
 * opaque from that line down (used only where the original burned a panel).
 */
export const Floor: React.FC<{
  dur: number;
  solid?: number;
  fadeIn?: number;
  fadeOut?: number;
}> = ({dur, solid, fadeIn = 14, fadeOut = 14}) => {
  const f = useCurrentFrame();
  const v = inOut(f, 0, fadeIn, E.io) * (1 - inOut(f, dur - fadeOut, dur, E.io));
  if (solid === undefined) {
    // a soft pool of shade behind the caption block only — no band, no box
    return (
      <AbsoluteFill
        style={{
          pointerEvents: 'none',
          opacity: v,
          background:
            'radial-gradient(1050px 430px at 760px 800px, rgba(4,6,10,0.56) 0%, rgba(4,6,10,0.34) 45%, rgba(4,6,10,0.1) 75%, rgba(4,6,10,0) 100%)',
        }}
      />
    );
  }
  const line = inOut(f, 2, 40, E.io);
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div
        style={{
          position: 'absolute', left: 0, right: 0, top: solid - 70, bottom: 0, opacity: v,
          background: 'linear-gradient(180deg, rgba(4,6,10,0) 0px, rgba(4,6,10,0.85) 60px, #04060A 70px)',
        }}
      >
        <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(58% 80% at 18% 100%, rgba(217,180,108,0.1) 0%, rgba(217,180,108,0) 100%)'}} />
      </div>
      <div
        style={{
          position: 'absolute', left: 0, right: 0, top: solid - 1, height: 1, opacity: v,
          transform: `scaleX(${line})`, transformOrigin: '0% 50%',
          background: 'linear-gradient(90deg, rgba(217,180,108,0) 0%, rgba(217,180,108,0.8) 12%, rgba(244,239,228,0.22) 48%, rgba(217,180,108,0) 100%)',
        }}
      />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ *
 *  THE CAPTION — set exactly where the original's lower thirds stood:
 *  text from x=440, inside the band the original's yellow bar marked
 *  (x 250–343, y 647–946). Cap-line positions were measured off the
 *  original frames; `capTop` places a line by the top of its capitals.
 * ------------------------------------------------------------------ */
const TX = 440;
const BAR = {x: 336, top: 647, h: 300};
/** Archivo, line-height 1: capitals start 0.148 em below the line box. */
export const ARCHIVO_CAP = 0.148;

/** cap-tops for each arrangement the original used */
const layoutFor = (k: string | undefined, n: number, sub: boolean) => {
  if (sub) return {head: [729], kick: 807};
  if (k && n > 1) return {kick: 662, head: [718, 818]};
  if (k) return {kick: 733, head: [788]};
  if (n > 1) return {head: [718, 818]};
  return {head: [760]};
};

/** Shrink a line until it fits the width the original gave it. */
const fit = (text: string, size: number, perEm: number, max: number) =>
  Math.min(size, max / Math.max(1, text.length * perEm));

export const ChyronText: React.FC<{
  kicker?: string;
  lines: string[];
  dur: number;
  /** the original set these as a regular-weight title over a bold subtitle */
  sub?: boolean;
}> = ({kicker: k, lines, dur, sub = false}) => {
  const f = useCurrentFrame();
  const quick = dur < 46;
  const per = quick ? 2 : 4;
  const wdur = quick ? 11 : 22;
  const outDur = quick ? 8 : 13;
  const outAt = Math.max(wdur + 4, dur - outDur - (quick ? 1 : 2));
  const L = layoutFor(k, lines.length, sub);

  const lp = inOut(f, 0, 22, E.io);
  const lq = inOut(f, outAt, outAt + outDur, E.in);
  const lv = Math.max(0.0001, lp - lq);

  const headStyle = (text: string): React.CSSProperties => {
    const size = sub ? fit(text, 68, 0.6, 1080) : fit(text, 86, 0.6, 1400);
    return {
      ...cap(size, sub ? 420 : 700),
      fontVariationSettings: `'wdth' ${sub ? 88 : 86}`,
      lineHeight: 1,
      whiteSpace: 'nowrap',
      textShadow: '0 2px 24px rgba(0,0,0,0.6)',
    };
  };
  const kickStyle = (text: string): React.CSSProperties => {
    const size = sub ? fit(text, 40, 0.56, 1060) : fit(text, 44, 0.6, 1260);
    return {
      ...kicker(size),
      fontWeight: sub ? 640 : 500,
      letterSpacing: '0.03em',
      fontVariationSettings: `'wdth' ${sub ? 82 : 96}`,
      color: sub ? C.ivory : C.gold,
      lineHeight: 1,
      whiteSpace: 'nowrap',
      textShadow: '0 2px 18px rgba(0,0,0,0.55)',
    };
  };
  const at = (capTop: number, size: number): React.CSSProperties => ({
    position: 'absolute',
    left: TX,
    top: capTop - ARCHIVO_CAP * size,
  });

  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div
        style={{
          position: 'absolute',
          left: BAR.x,
          top: BAR.top,
          height: BAR.h,
          clipPath: `inset(${(1 - lv) * 100}% 0 0 0)`,
          display: 'flex',
        }}
      >
        <Lancet w={4} h={BAR.h} thick={2.4} />
      </div>
      {k ? (
        <div style={at(L.kick!, kickStyle(k).fontSize as number)}>
          <Words
            text={k}
            delay={sub ? (quick ? 3 : 8) : quick ? 1 : 4}
            per={quick ? 1 : 2}
            dur={wdur}
            rise={14}
            blur={8}
            outAt={outAt}
            outDur={outDur}
            style={kickStyle(k)}
          />
        </div>
      ) : null}
      {lines.map((l, i) => {
        const st = headStyle(l);
        return (
          <div key={i} style={at(L.head[i], st.fontSize as number)}>
            <Words
              text={l}
              delay={(k && !sub ? (quick ? 3 : 8) : 0) + i * (quick ? 3 : 8)}
              per={per}
              dur={wdur}
              rise={quick ? 20 : 34}
              blur={quick ? 8 : 14}
              outAt={outAt + i * 2}
              outDur={outDur}
              style={st}
            />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/** Self-contained lower third (floor + caption) for use over a designed page. */
export const LowerThird: React.FC<{kicker?: string; lines: string[]; dur: number}> = ({
  kicker: k,
  lines,
  dur,
}) => (
  <AbsoluteFill style={{pointerEvents: 'none'}}>
    <Floor dur={dur} />
    <ChyronText kicker={k} lines={lines} dur={dur} />
  </AbsoluteFill>
);

/* ------------------------------------------------------------------ *
 *  The "3000+ / Weekly Attendance" beat.
 *
 *  The original burned a full-width white panel across the bottom from
 *  y=861, so this floor is solid from y=850.
 * ------------------------------------------------------------------ */
export const StatFloor: React.FC<{value: string; label: string; dur: number}> = ({value, label, dur}) => {
  const f = useCurrentFrame();
  const n = Math.round(inOut(f, 18, 66, E.out) * 3000);
  const shown = f < 66 ? `${n}` : value;
  const wv = inOut(f, 24, 46, E.out);
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {/* held to the last frame: the burned panel only leaves the picture at ~f995 */}
      <Floor dur={dur + 400} solid={850} fadeOut={1} />
      {/* where the original set it: centred, number over label, in the bottom band */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 871 - 0.1615 * 104, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
        <div
          style={{
            fontFamily: F.serif,
            fontWeight: 520,
            fontSize: 104,
            lineHeight: 1,
            letterSpacing: '-0.02em',
            color: C.gold,
            fontVariantNumeric: 'tabular-nums lining-nums',
            opacity: inOut(f, 14, 34, E.out),
            transform: `translateY(${(1 - inOut(f, 14, 40, E.out)) * 30}px)`,
            filter: `blur(${(1 - inOut(f, 14, 40, E.out)) * 12}px)`,
          }}
        >
          {shown}
        </div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 952 - ARCHIVO_CAP * 60, display: 'flex', justifyContent: 'center'}}>
        <Words
          text={label}
          delay={26}
          per={5}
          dur={22}
          rise={20}
          blur={10}
          style={{
            fontFamily: F.sans,
            fontVariationSettings: "'wdth' 118",
            fontWeight: 500,
            fontSize: 60,
            lineHeight: 1,
            letterSpacing: '0.14em',
            paddingLeft: '0.14em',
            color: C.ivory,
            opacity: wv > 0 ? 1 : 0,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
