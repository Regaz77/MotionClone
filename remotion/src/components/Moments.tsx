import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {C, E, F, P} from '../theme';
import {inOut} from './anim';
import {CAP, Paper} from './Paper';
import {Flash} from './Plate';
import {Hairline, Words, accent, kicker} from './Type';

/** (retired) hairline arch */
export const ArchLine: React.FC<{rect: [number, number, number, number]; delay: number; alpha: number; radius: number}> = ({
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
  const veil = inOut(f, 0, 24, E.out);
  return (
    <AbsoluteFill style={{overflow: 'hidden', backgroundColor: P.paper}}>
      <OffthreadVideo
        src={staticFile('fix_open.mp4')}
        muted
        style={{
          width: 1920,
          height: 1080,
          transform: `scale(${1.06 + 0.02 * k})`,
          filter: `blur(${4.5 - 2 * k}px) saturate(0.82) sepia(0.08) brightness(1.04)`,
        }}
      />
      {/* a soft cream veil where the title sits — no dark band anywhere */}
      <AbsoluteFill
        style={{
          opacity: veil,
          background:
            'radial-gradient(58% 32% at 50% 51%, rgba(244,239,231,0.93) 0%, rgba(244,239,231,0.66) 55%, rgba(244,239,231,0) 100%)',
        }}
      />
      {/* where the original set them: centred, capitals 479–551 and 581–629 */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 479 - CAP.display * 104, display: 'flex', justifyContent: 'center'}}>
        <Words
          text="FAITH HARVEST CHURCH"
          delay={10}
          per={7}
          dur={26}
          rise={30}
          blur={14}
          style={{fontFamily: F.display, fontWeight: 600, fontSize: 104, letterSpacing: '0.06em', paddingLeft: '0.06em', color: P.ink, lineHeight: 1}}
        />
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 596 - CAP.label * 28, display: 'flex', justifyContent: 'center'}}>
        <Words text="Kohima" delay={38} per={5} dur={26} rise={16} blur={8} style={{...kicker(28), letterSpacing: '0.6em', paddingLeft: '0.6em', lineHeight: 1}} />
      </div>
      <Hairline width={150} delay={44} dur={28} origin="right" style={{position: 'absolute', left: 960 - 150 - 140, top: 606}} />
      <Hairline width={150} delay={44} dur={28} origin="left" style={{position: 'absolute', left: 960 + 140, top: 606}} />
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
      <Paper />
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
        <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: -10}}>
          <Img
            src={staticFile('img/mark_sk.png')}
            style={{
              width: 480,
              opacity: m * 0.9,
              transform: `scale(${0.95 + 0.05 * m})`,
              // the white mark printed in ink
              filter: `brightness(0) blur(${(1 - m) * 14}px)`,
            }}
          />
          <Hairline width={480} delay={30} dur={34} origin="center" style={{marginTop: 44}} />
          <Words
            text="FAITH HARVEST CHURCH"
            delay={42}
            per={4}
            dur={24}
            rise={14}
            blur={6}
            style={{...kicker(20), letterSpacing: '0.5em', paddingLeft: '0.5em', marginTop: 30}}
          />
          <Words text="Kohima, Nagaland" delay={58} per={5} dur={24} rise={12} blur={6} style={{...accent(36), color: P.ink2, marginTop: 16}} />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
