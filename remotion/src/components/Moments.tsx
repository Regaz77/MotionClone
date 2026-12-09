import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {C, E, F} from '../theme';
import {inOut} from './anim';
import {Nave} from './Nave';
import {Flash} from './Plate';
import {Hairline, Words, accent} from './Type';

/** A hairline arch that rises from its sill — the Portal's echo, on its own. */
const ArchLine: React.FC<{rect: [number, number, number, number]; delay: number; alpha: number; radius: number}> = ({
  rect,
  delay,
  alpha,
  radius,
}) => {
  const f = useCurrentFrame();
  const [x, y, w, h] = rect;
  const e = inOut(f, delay, delay + 34, E.io);
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: w,
        height: h,
        boxSizing: 'border-box',
        border: `1px solid rgba(217,180,108,${alpha})`,
        borderBottom: 'none',
        borderRadius: `${radius}px ${radius}px 0 0`,
        clipPath: `inset(${(1 - e) * 100}% -3px 0 -3px)`,
      }}
    />
  );
};

/* ---------------------------------------------------------------- *
 *  Opening — the establishing shot, held soft, under a doorway of
 *  three hairline arches. The original's burned title is repaired in
 *  fix_open.mp4; the new title is set inside the arches.
 * ---------------------------------------------------------------- */
export const Hero: React.FC = () => {
  const f = useCurrentFrame();
  const k = inOut(f, 0, 70, E.soft);
  const blur = 8.4 - 3.4 * k;
  const bright = 0.62 + 0.1 * k;
  return (
    <AbsoluteFill style={{overflow: 'hidden', backgroundColor: C.night}}>
      <OffthreadVideo
        src={staticFile('fix_open.mp4')}
        muted
        style={{
          width: 1920,
          height: 1080,
          transform: `scale(${1.06 + 0.02 * k})`,
          filter: `blur(${blur}px) saturate(0.8) contrast(1.05) brightness(${bright})`,
        }}
      />
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(70% 62% at 50% 52%, rgba(4,6,10,0.5) 0%, rgba(4,6,10,0.16) 62%, rgba(4,6,10,0) 100%)',
          opacity: inOut(f, 0, 22, E.out),
        }}
      />
      <ArchLine rect={[400, 150, 1120, 830]} delay={4} alpha={0.62} radius={340} />
      <ArchLine rect={[352, 126, 1216, 854]} delay={10} alpha={0.3} radius={364} />
      <ArchLine rect={[300, 100, 1320, 880]} delay={16} alpha={0.14} radius={390} />
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
        <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: 40}}>
          <Words
            text="FAITH HARVEST CHURCH"
            delay={10}
            per={7}
            dur={26}
            rise={38}
            blur={18}
            style={{
              fontFamily: F.serif,
              fontWeight: 560,
              fontSize: 88,
              letterSpacing: '0.07em',
              color: C.ivory,
              lineHeight: 1.05,
              textShadow: '0 6px 50px rgba(0,0,0,0.6)',
            }}
          />
          <Hairline width={300} delay={34} dur={28} origin="center" style={{marginTop: 30}} />
          <Words text="Kohima" delay={38} per={5} dur={26} rise={28} blur={14} style={{...accent(64), marginTop: 22}} />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------------- *
 *  Archive — the building of the church, told in quick frames.
 *  Each frame holds until the next has wiped fully across it.
 * ---------------------------------------------------------------- */
const ArchiveShot: React.FC<{src: string; dur: number; dir: number}> = ({src, dur, dir}) => {
  const f = useCurrentFrame();
  const p = inOut(f, 0, 8, E.io);
  const k = f / Math.max(1, dur);
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          clipPath: dir > 0 ? `inset(0 ${(1 - p) * 100}% 0 0)` : `inset(0 0 0 ${(1 - p) * 100}%)`,
        }}
      >
        <Img
          src={staticFile(src)}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transform: `scale(${1.05 + 0.06 * k}) translateX(${dir * (1 - k) * 14}px)`,
            filter: 'saturate(0.84) contrast(1.08) brightness(0.94)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(180deg, rgba(4,6,10,0.3) 0%, rgba(4,6,10,0) 28%, rgba(4,6,10,0) 64%, rgba(4,6,10,0.5) 100%)',
          }}
        />
      </div>
      {/* a blade of light rides each cut */}
      {p > 0.001 && p < 0.999 ? (
        <div
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            width: 6,
            left: dir > 0 ? `${p * 100}%` : `${(1 - p) * 100}%`,
            background: 'linear-gradient(180deg, rgba(243,221,168,0) 0%, rgba(243,221,168,0.95) 50%, rgba(243,221,168,0) 100%)',
            filter: 'blur(1px)',
          }}
        />
      ) : null}
    </AbsoluteFill>
  );
};

export const ArchiveStrip: React.FC<{shots: string[]; starts: number[]; total: number}> = ({shots, starts, total}) => (
  <AbsoluteFill style={{backgroundColor: C.night}}>
    {shots.map((s, i) => {
      const until = i === shots.length - 1 ? total : starts[i + 1] + 9;
      return (
        <Sequence key={i} from={starts[i]} durationInFrames={until - starts[i]} layout="none">
          <ArchiveShot src={s} dur={until - starts[i]} dir={i % 2 === 0 ? 1 : -1} />
        </Sequence>
      );
    })}
    <Flash at={0} len={5} peak={0.3} />
  </AbsoluteFill>
);

/* ---------------------------------------------------------------- *
 *  End mark — the nave one last time, and the mark stepping into it.
 * ---------------------------------------------------------------- */
export const Outro: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const m = inOut(f, 6, 46, E.out);
  const fadeIn = inOut(f, 0, 10, E.out);
  const fadeOut = 1 - inOut(f, dur - 14, dur - 1, E.in);
  return (
    <AbsoluteFill style={{opacity: fadeIn * fadeOut}}>
      <Nave intensity={1.15} cycle={300} offset={90} vy={500} />
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
        <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: -10}}>
          <Img
            src={staticFile('img/mark_sk.png')}
            style={{
              width: 520,
              opacity: m,
              transform: `scale(${0.93 + 0.07 * m})`,
              filter: `blur(${(1 - m) * 18}px) drop-shadow(0 0 34px rgba(217,180,108,0.28))`,
            }}
          />
          <Hairline width={520} delay={30} dur={34} origin="center" style={{marginTop: 44}} />
          <Words
            text="FAITH HARVEST CHURCH"
            delay={42}
            per={4}
            dur={24}
            rise={16}
            blur={8}
            style={{
              fontFamily: F.sans,
              fontVariationSettings: "'wdth' 118",
              fontWeight: 500,
              fontSize: 21,
              letterSpacing: '0.5em',
              color: C.ivory2,
              marginTop: 30,
              paddingLeft: '0.5em',
            }}
          />
          <Words text="Kohima, Nagaland" delay={58} per={5} dur={24} rise={14} blur={8} style={{...accent(32), marginTop: 20}} />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
