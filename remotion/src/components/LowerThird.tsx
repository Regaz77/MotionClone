import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C, E, F, G} from '../theme';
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
    return (
      <AbsoluteFill style={{pointerEvents: 'none'}}>
        <div
          style={{
            position: 'absolute', left: 0, right: 0, top: 790, bottom: 0, opacity: v,
            background: 'linear-gradient(180deg, rgba(4,6,10,0) 0px, rgba(4,6,10,0.3) 90px, rgba(4,6,10,0.62) 190px, rgba(4,6,10,0.74) 290px)',
          }}
        />
        <div
          style={{
            position: 'absolute', left: 0, top: 760, bottom: 0, width: 1100, opacity: v,
            background: 'radial-gradient(60% 70% at 18% 100%, rgba(4,6,10,0.42) 0%, rgba(4,6,10,0) 100%)',
          }}
        />
      </AbsoluteFill>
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

/** The caption that sits on the floor. */
export const ChyronText: React.FC<{
  kicker?: string;
  lines: string[];
  dur: number;
  /** vertical centre of the block */
  centre?: number;
}> = ({kicker: k, lines, dur, centre = 944}) => {
  const f = useCurrentFrame();
  const quick = dur < 46;
  const per = quick ? 2 : 4;
  const wdur = quick ? 11 : 22;
  const outDur = quick ? 8 : 13;
  const outAt = Math.max(wdur + 4, dur - outDur - (quick ? 1 : 2));

  const size = lines.length > 1 ? 50 : 60;
  const lineH = Math.round(size * 1.06);
  const blockH = (k ? 19 * 1.2 + 16 : 0) + lines.length * lineH;

  const lp = inOut(f, 0, 22, E.io);
  const lq = inOut(f, outAt, outAt + outDur, E.in);
  const lv = Math.max(0.0001, lp - lq);

  return (
    <div
      style={{
        position: 'absolute',
        left: G.M,
        top: centre - blockH / 2,
        display: 'flex',
        alignItems: 'stretch',
        gap: 30,
      }}
    >
      <div style={{clipPath: `inset(${(1 - lv) * 100}% 0 0 0)`, display: 'flex'}}>
        <Lancet w={3} h={blockH + 6} thick={1.6} />
      </div>
      <div>
        {k ? (
          <Words
            text={k}
            delay={quick ? 1 : 4}
            per={quick ? 1 : 2}
            dur={wdur}
            rise={14}
            blur={8}
            outAt={outAt}
            outDur={outDur}
            style={{...kickerStyle(), marginBottom: 16}}
          />
        ) : null}
        {lines.map((l, i) => (
          <Words
            key={i}
            text={l}
            delay={(k ? (quick ? 3 : 8) : 0) + i * (quick ? 3 : 8)}
            per={per}
            dur={wdur}
            rise={quick ? 20 : 34}
            blur={quick ? 8 : 14}
            outAt={outAt + i * 2}
            outDur={outDur}
            style={{...cap(size, 700), lineHeight: `${lineH}px`, textShadow: '0 2px 24px rgba(0,0,0,0.6)'}}
          />
        ))}
      </div>
    </div>
  );
};

const kickerStyle = () => kicker(19);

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
      <div style={{position: 'absolute', left: G.M, top: 868, display: 'flex', alignItems: 'baseline', gap: 44}}>
        <div
          style={{
            fontFamily: F.serif,
            fontWeight: 520,
            fontSize: 150,
            lineHeight: 1,
            letterSpacing: '-0.03em',
            color: C.gold,
            fontVariantNumeric: 'tabular-nums lining-nums',
            opacity: inOut(f, 14, 34, E.out),
            transform: `translateY(${(1 - inOut(f, 14, 40, E.out)) * 30}px)`,
            filter: `blur(${(1 - inOut(f, 14, 40, E.out)) * 12}px)`,
          }}
        >
          {shown}
        </div>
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
            fontSize: 30,
            letterSpacing: '0.2em',
            color: C.ivory,
            opacity: wv > 0 ? 1 : 0,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
