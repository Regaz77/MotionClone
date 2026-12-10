import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {E} from '../theme';
import {inOut} from '../components/anim';
import {Bar, Head, Label} from './Type';
import {B, FB, M, fitHead} from './look';

/* ------------------------------------------------------------------ *
 *  CAPTION — lower left: a red bar standing beside the block, a tracked
 *  kicker, and the line itself in heavy white capitals. The picture
 *  darkens from the left while it is on.
 *
 *  `sub` captions are names (FAITH HARVEST BIBLE SCHOOL…): the name
 *  comes first and its description sits under it.
 * ------------------------------------------------------------------ */
const X = M + 42;
const BOTTOM = 950;
const KICK = 22;
const GAP = 16;

export const CaptionB: React.FC<{
  kicker?: string;
  lines: string[];
  sub?: boolean;
  dur: number;
  delay?: number;
  scrim?: boolean;
}> = ({kicker, lines, sub = false, dur, delay = 0, scrim = true}) => {
  const f = useCurrentFrame();
  const tt = Math.min(1, dur / 60);
  const size = fitHead(lines, sub ? 132 : 196, 1500);
  const lh = 0.9;
  const kh = kicker ? KICK * 1.18 + GAP : 0;
  const blockH = lines.length * size * lh + kh;
  const top = BOTTOM - blockH;
  const outAt = dur - (dur > 30 ? 9 : 6);
  const outDur = dur > 30 ? 9 : 6;
  const on = inOut(f, delay, delay + 10 * tt, E.out) * (1 - inOut(f, outAt, outAt + outDur, E.in));
  const d = delay;

  const kick = kicker ? <Label text={kicker} size={KICK} color={B.soft} delay={d + 4 * tt} dur={14 * tt} outAt={outAt} outDur={outDur} /> : null;
  const head = (
    <Head lines={lines} size={size} lh={lh} delay={d + (sub ? 2 : 6) * tt} per={4 * tt} dur={14 * tt} outAt={outAt} outDur={outDur} />
  );

  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {scrim ? (
        <AbsoluteFill
          style={{
            opacity: on,
            background:
              'linear-gradient(90deg, rgba(8,8,10,0.78) 0%, rgba(8,8,10,0.38) 38%, rgba(8,8,10,0) 64%), linear-gradient(0deg, rgba(8,8,10,0.55) 0%, rgba(8,8,10,0) 42%)',
          }}
        />
      ) : null}
      <Bar w={12} h={blockH + 22} vertical delay={d} dur={12 * tt} outAt={outAt} outDur={outDur} style={{left: M, top: top - 4}} />
      <div style={{position: 'absolute', left: X, top, display: 'flex', flexDirection: 'column'}}>
        {sub ? (
          <>
            {head}
            <div style={{height: GAP}} />
            {kick}
          </>
        ) : (
          <>
            {kick}
            <div style={{height: GAP}} />
            {head}
          </>
        )}
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ *
 *  STAT — "3000+ Weekly Attendance". The footage runs edge to edge; a
 *  floor of darkness rises under it (covering the original's burned
 *  figure) and the number counts up, huge, with a red plus.
 * ------------------------------------------------------------------ */
export const StatB: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const floor = inOut(f, 0, 6, E.out);
  const n = Math.round(inOut(f, 6, 44, E.out) * 3000);
  const numIn = inOut(f, 4, 18, E.out);
  const plus = inOut(f, 40, 50, E.out);
  const out = 1 - inOut(f, dur - 8, dur, E.in);
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill
        style={{
          opacity: floor,
          background: `linear-gradient(180deg, rgba(11,11,13,0) 0%, rgba(11,11,13,0) 40%, rgba(11,11,13,0.72) 60%, ${B.ink} 77%, ${B.ink} 100%)`,
        }}
      />
      <div style={{position: 'absolute', left: M - 14, top: 548, overflow: 'hidden', padding: '30px 20px', opacity: out}}>
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            fontFamily: FB.head,
            fontWeight: 850,
            fontStretch: '68%',
            fontSize: 420,
            lineHeight: 0.86,
            color: B.white,
            fontVariantNumeric: 'tabular-nums lining-nums',
            transform: `translateY(${(1 - numIn) * 110}%)`,
          }}
        >
          <span>{n}</span>
          <span style={{color: B.red, display: 'inline-block', transform: `scale(${plus})`, transformOrigin: '20% 40%'}}>+</span>
        </div>
      </div>
      <Bar w={60} h={6} delay={34} dur={10} outAt={dur - 8} style={{left: 1095, top: 880}} />
      <Label text={'Weekly\nAttendance'} size={34} tracking={0.14} delay={38} dur={14} outAt={dur - 8} style={{position: 'absolute', left: 1095, top: 902}} />
    </AbsoluteFill>
  );
};
