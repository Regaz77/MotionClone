import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {E} from '../theme';
import {inOut} from '../components/anim';
import {GoldRule, GoldWords, Glow, Kick, Streak} from './Gold';
import {FK, GOLD_FILL, K} from './look';

/* ------------------------------------------------------------------ *
 *  CAPTION — the lower thirds over footage. No box: a gold rule stands
 *  at the left, a tracked gold kicker, and the line itself in gold
 *  Bodoni capitals, all lit from a soft darkness that gathers in the
 *  lower left while the caption is on.
 *
 *  `sub` captions are names (FAITH HARVEST BIBLE SCHOOL…): the name
 *  comes first and its description sits under it.
 * ------------------------------------------------------------------ */

const X = 150;
const BOTTOM = 944;
const KICK = 24;
const GAP = 20;
/** Bodoni Moda capitals at tracking 0.04: average advance per character, in em */
const CAP_EM = 0.78;

const fit = (lines: string[], base: number, max: number) => {
  const longest = Math.max(...lines.map((l) => l.length));
  return Math.min(base, Math.floor(max / (longest * CAP_EM)));
};

export const Caption: React.FC<{
  kicker?: string;
  lines: string[];
  sub?: boolean;
  dur: number;
  delay?: number;
  scrim?: boolean;
}> = ({kicker, lines, sub = false, dur, delay = 0, scrim = true}) => {
  const f = useCurrentFrame();
  const tt = Math.min(1, dur / 70);
  const size = fit(lines, sub ? 92 : 118, 1480);
  const lh = size * 1.02;
  const kh = kicker ? KICK * 1.2 + GAP : 0;
  const blockH = lines.length * lh + kh;
  const top = BOTTOM - blockH;
  const outAt = dur - (dur > 30 ? 10 : 6);
  const outDur = dur > 30 ? 10 : 6;
  const on = inOut(f, delay, delay + 14 * tt, E.out) * (1 - inOut(f, outAt, outAt + outDur, E.in));
  const d = delay;

  const kick = kicker ? (
    <Kick text={kicker} size={KICK} delay={d + 4 * tt} dur={20 * tt} outAt={outAt} outDur={outDur} />
  ) : null;
  const heads = lines.map((l, i) => (
    <GoldWords
      key={i}
      text={l}
      size={size}
      tracking={0.04}
      delay={d + (sub ? 4 : 8) * tt + i * 5 * tt}
      per={3 * tt}
      dur={20 * tt}
      rise={26}
      glintAt={d + 30 * tt + i * 4}
      outAt={outAt}
      outDur={outDur}
      style={{lineHeight: 1.02}}
    />
  ));

  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {scrim ? (
        <AbsoluteFill
          style={{
            opacity: on,
            background:
              'radial-gradient(70% 60% at 18% 100%, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0.38) 45%, rgba(0,0,0,0) 80%), linear-gradient(0deg, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0) 38%)',
          }}
        />
      ) : null}
      <GoldRule
        width={blockH + 26}
        vertical
        delay={d}
        dur={16 * tt}
        outAt={outAt}
        outDur={outDur}
        style={{position: 'absolute', left: X - 34, top: top - 6}}
      />
      <div style={{position: 'absolute', left: X, top, display: 'flex', flexDirection: 'column'}}>
        {sub ? (
          <>
            {heads}
            <div style={{height: GAP * 0.6}} />
            {kick}
          </>
        ) : (
          <>
            {kick}
            <div style={{height: GAP}} />
            {heads}
          </>
        )}
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ *
 *  STAT — "3000+ Weekly Attendance". The footage runs edge to edge; a
 *  floor of darkness rises under it (and covers the original's burned
 *  figure); the number counts up in gold and lands with a streak.
 * ------------------------------------------------------------------ */
export const Stat: React.FC<{value: string; label: string; dur: number}> = ({value, label, dur}) => {
  const f = useCurrentFrame();
  const floor = inOut(f, 0, 8, E.out);
  const n = Math.round(inOut(f, 10, 64, E.out) * 3000);
  const counting = f < 64;
  const num = counting ? `${n}` : value.replace('+', '');
  const plus = inOut(f, 62, 76, E.out);
  const numIn = inOut(f, 8, 26, E.out);
  const g = inOut(f, 70, 100, E.soft);
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill
        style={{
          opacity: floor,
          background: `linear-gradient(180deg, rgba(5,4,3,0) 0%, rgba(5,4,3,0) 52%, rgba(5,4,3,0.75) 66%, ${K.black} 78.5%, ${K.black} 100%)`,
        }}
      />
      <Glow x={960} y={780} w={1100} h={420} amount={numIn} />
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 560,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'flex-start',
          opacity: numIn,
          transform: `translateY(${(1 - numIn) * 30}px)`,
          filter: `blur(${(1 - numIn) * 12}px) drop-shadow(0 6px 24px rgba(0,0,0,0.6))`,
        }}
      >
        <div
          style={{
            fontFamily: FK.display,
            fontVariationSettings: "'opsz' 20",
            fontWeight: 600,
            fontSize: 300,
            lineHeight: 1,
            letterSpacing: '0.01em',
            fontVariantNumeric: 'lining-nums tabular-nums',
            backgroundImage:
              g > 0.001 && g < 0.999
                ? `linear-gradient(100deg, rgba(255,255,255,0) 44%, rgba(255,251,238,0.98) 50%, rgba(255,255,255,0) 56%), ${GOLD_FILL}`
                : GOLD_FILL,
            backgroundSize: g > 0.001 && g < 0.999 ? '300% 100%, 100% 100%' : '100% 100%',
            backgroundPosition: `${130 - g * 160}% 0, 0 0`,
            backgroundRepeat: 'no-repeat',
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            color: 'transparent',
            paddingBottom: 20,
          }}
        >
          {num}
        </div>
        <div
          style={{
            fontFamily: FK.label,
            fontWeight: 200,
            fontSize: 190,
            lineHeight: 1,
            marginTop: 26,
            marginLeft: 8,
            color: K.gold,
            opacity: plus,
            transform: `scale(${0.6 + 0.4 * plus})`,
          }}
        >
          +
        </div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 918, display: 'flex', justifyContent: 'center'}}>
        <GoldWords text={label} size={58} weight={500} italic fill="ivory" tracking={0.03} delay={30} per={5} dur={24} align="center" glintAt={null} />
      </div>
      <GoldRule width={420} diamond delay={40} dur={30} style={{position: 'absolute', left: 960 - 210, top: 896}} />
      <Streak y={760} at={64} dur={40} peak={0.7} />
    </AbsoluteFill>
  );
};
