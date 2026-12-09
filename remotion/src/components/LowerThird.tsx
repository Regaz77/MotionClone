import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C, E, F, G} from '../theme';
import {inOut} from './anim';
import {MaskLine, Rule, Stem, headStyle, kickerStyle} from './Type';

/* ------------------------------------------------------------------ *
 *  THE CHYRON
 *
 *  One persistent graded band per chapter, rather than a box that pops
 *  for every caption. It gives wildly different footage a single, stable
 *  ground, keeps every name set on the same baseline, and lets the type
 *  itself carry the motion. The band's opaque zone begins at y≈620 so it
 *  also covers the area the original burned-in furniture occupied.
 * ------------------------------------------------------------------ */

const BAND_H = 600; // y 480 → 1080
const OPAQUE_TOP = 1080 - 456; // y 624: fully covered from here down

export const ChyronBand: React.FC<{dur: number; fadeIn?: number; fadeOut?: number}> = ({
  dur,
  fadeIn = 12,
  fadeOut = 14,
}) => {
  const f = useCurrentFrame();
  const a = inOut(f, 0, fadeIn, E.io);
  const b = 1 - inOut(f, dur - fadeOut, dur, E.io);
  const o = Math.min(a, b);
  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity: o}}>
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: BAND_H,
          background:
            'linear-gradient(0deg, rgba(6,8,12,0.955) 0%, rgba(6,8,12,0.945) 58%,' +
            ' rgba(6,8,12,0.900) 76%, rgba(6,8,12,0.520) 88%, rgba(6,8,12,0.000) 100%)',
        }}
      />
      {/* a touch of lift on the right keeps the band from reading as a slab */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: BAND_H - 140,
          background:
            'linear-gradient(90deg, rgba(255,255,255,0) 52%, rgba(126,160,210,0.055) 100%)',
        }}
      />
      {/* chyron line */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: OPAQUE_TOP,
          height: 1,
          background:
            'linear-gradient(90deg, rgba(226,163,60,0.55) 0%, rgba(255,255,255,0.16) 26%, rgba(255,255,255,0.05) 100%)',
        }}
      />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ *
 *  Caption set inside the chyron. Timings scale with the beat so the
 *  one-second flashes ("CRUSADES") read as crisply as the long ones.
 * ------------------------------------------------------------------ */
export const ChyronText: React.FC<{
  kicker?: string;
  lines: string[];
  dur: number;
}> = ({kicker, lines, dur}) => {
  const quick = dur < 46;
  const inDur = quick ? 11 : 22;
  const stagger = quick ? 3 : 6;
  const outDur = quick ? 8 : 13;
  const outAt = Math.max(inDur + 2, dur - outDur);

  const size = lines.length > 1 ? 66 : 78;
  const lineH = Math.round(size * 1.06);
  const blockH = (kicker ? 48 : 0) + lines.length * lineH;

  return (
    <div
      style={{
        position: 'absolute',
        left: G.M,
        bottom: 126,
        display: 'flex',
        alignItems: 'flex-start',
        gap: 30,
      }}
    >
      <Stem
        delay={0}
        outAt={outAt}
        height={blockH}
        width={4}
        style={{marginTop: 8, flex: '0 0 auto'}}
      />
      <div>
        {kicker ? (
          <MaskLine delay={quick ? 2 : 4} outAt={outAt} outDur={outDur} rise={11} dur={inDur - 2}>
            <div style={{...kickerStyle(true), marginBottom: 22}}>{kicker}</div>
          </MaskLine>
        ) : null}
        {lines.map((l, i) => (
          <MaskLine
            key={i}
            delay={(kicker ? stagger + 2 : 0) + i * stagger}
            outAt={outAt + i * (quick ? 1 : 2)}
            outDur={outDur}
            rise={quick ? 16 : 26}
            dur={inDur}
          >
            <div
              style={{
                ...headStyle(true, size, 600),
                lineHeight: `${lineH}px`,
                textShadow: '0 2px 24px rgba(0,0,0,0.5)',
              }}
            >
              {l}
            </div>
          </MaskLine>
        ))}
      </div>
    </div>
  );
};

/** Self-contained lower third (band + type) for one-off use over a page. */
export const LowerThird: React.FC<{
  kicker?: string;
  lines: string[];
  dur: number;
  compact?: boolean;
}> = ({kicker, lines, dur}) => (
  <AbsoluteFill style={{pointerEvents: 'none'}}>
    <ChyronBand dur={dur} />
    <ChyronText kicker={kicker} lines={lines} dur={dur} />
  </AbsoluteFill>
);

/* ------------------------------------------------------------------ *
 *  The "3000+ / Weekly Attendance" beat.
 *  The band here is near-solid from y≈790 because the original edit
 *  burned a full-width white panel from y=861 down.
 * ------------------------------------------------------------------ */
export const StatBand: React.FC<{value: string; label: string; dur: number}> = ({
  value,
  label,
  dur,
}) => {
  const f = useCurrentFrame();
  const outAt = dur - 18;
  const band = inOut(f, 0, 16, E.io);

  const n = Math.round(inOut(f, 16, 58, E.out) * 3000);
  const shown = f < 58 ? `${n}` : value;

  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: 390,
          opacity: band,
          background:
            'linear-gradient(0deg, rgb(6,8,13) 0%, rgb(6,8,13) 57%,' +
            ' rgba(6,8,13,0.86) 73%, rgba(6,8,13,0.00) 100%)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 237,
          height: 1,
          opacity: band,
          background:
            'linear-gradient(90deg, rgba(226,163,60,0.6) 0%, rgba(255,255,255,0.16) 30%, rgba(255,255,255,0.04) 100%)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: G.M,
          bottom: 86,
          display: 'flex',
          alignItems: 'flex-end',
          gap: 36,
        }}
      >
        <MaskLine delay={14} outAt={outAt} rise={30} dur={26}>
          <div
            style={{
              fontFamily: F.display,
              fontWeight: 700,
              fontSize: 118,
              letterSpacing: '-0.035em',
              color: C.accent,
              lineHeight: 0.9,
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {shown}
          </div>
        </MaskLine>
        <MaskLine delay={24} outAt={outAt + 2} rise={18} dur={24}>
          <div style={{...kickerStyle(true), fontSize: 25, color: C.onInk, paddingBottom: 18}}>
            {label}
          </div>
        </MaskLine>
      </div>
      <div style={{position: 'absolute', right: G.M, bottom: 100}}>
        <MaskLine delay={30} outAt={outAt} rise={14} dur={22}>
          <div style={{...kickerStyle(true), fontSize: 16, letterSpacing: '0.36em'}}>
            Faith Harvest Church
          </div>
        </MaskLine>
      </div>
      <div style={{position: 'absolute', left: G.M, bottom: 254, opacity: band}}>
        <Rule width={132} thickness={2} delay={8} dur={26} outAt={outAt} />
      </div>
    </AbsoluteFill>
  );
};
