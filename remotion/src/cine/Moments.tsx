import React from 'react';
import {AbsoluteFill, Freeze, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {E} from '../theme';
import {inOut} from '../components/anim';
import {CineGrade, Dust, Flare, Night} from './Light';
import {GoldRule, GoldWords, Glow, Kick, Streak} from './Gold';
import {FILM_FILTER, K} from './look';

/* ---------------------------------------------------------------- *
 *  OPENING — the church, held soft and dark; the name arrives in gold
 *  as a streak of light crosses it.
 * ---------------------------------------------------------------- */
export const Hero: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const k = inOut(f, 0, dur, E.soft);
  const up = inOut(f, 0, 16, E.out);
  return (
    <AbsoluteFill style={{overflow: 'hidden', backgroundColor: K.black}}>
      <AbsoluteFill style={{opacity: up}}>
        <OffthreadVideo
          src={staticFile('fix_open.mp4')}
          muted
          style={{
            width: 1920,
            height: 1080,
            transform: `scale(${1.05 + 0.05 * k})`,
            filter: `${FILM_FILTER} brightness(0.55) blur(${3.2 - 1.2 * k}px)`,
          }}
        />
        <CineGrade />
        {/* darkness gathers where the name will sit (and over the repaired title area) */}
        <AbsoluteFill style={{background: 'radial-gradient(52% 36% at 50% 50%, rgba(0,0,0,0.62) 0%, rgba(0,0,0,0.2) 60%, rgba(0,0,0,0) 100%)'}} />
      </AbsoluteFill>
      <Dust seed={11} count={34} opacity={0.8} />
      <Glow x={960} y={500} w={1100} h={420} amount={inOut(f, 8, 40, E.out)} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 430, display: 'flex', justifyContent: 'center'}}>
        <GoldWords text="FAITH HARVEST CHURCH" size={94} tracking={0.12} delay={8} per={5} dur={26} rise={20} blur={20} align="center" glintAt={36} />
      </div>
      <GoldRule width={300} diamond delay={30} dur={26} style={{position: 'absolute', left: 810, top: 582}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 616}}>
        <Kick text="Kohima" size={24} tracking={0.62} delay={40} dur={22} color={K.ivory} align="center" />
      </div>
      <Streak y={490} at={18} dur={44} peak={0.75} />
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------------- *
 *  THE BUILDING OF THE CHURCH — the original section itself, frame for
 *  frame, hung at 90% in the night with a fine gold line. It settles
 *  from full frame after the pastor scene and grows back to full frame
 *  as the aerial shot of the finished church arrives (local frame 49).
 * ---------------------------------------------------------------- */
export const ArchiveFramed: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const settle = inOut(f, 0, 12, E.io);
  const release = inOut(f, 49, dur, E.io);
  const k = settle * (1 - release);
  const s = 1 - 0.1 * k;
  const w = 1920 * s;
  const h = 1080 * s;
  const x = (1920 - w) / 2;
  const y = (1080 - h) / 2;
  return (
    <AbsoluteFill>
      <Night seed={12} />
      <div style={{position: 'absolute', left: x, top: y, width: w, height: h, boxShadow: k > 0.01 ? '0 40px 110px rgba(0,0,0,0.75)' : 'none'}}>
        <OffthreadVideo src={staticFile('orig_archive.mp4')} muted style={{width: w, height: h}} />
      </div>
      <div
        style={{
          position: 'absolute',
          left: x - 14,
          top: y - 14,
          width: w + 28,
          height: h + 28,
          border: `1px solid ${K.line}`,
          opacity: k,
        }}
      />
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------------- *
 *  FINALE — the Jubilee from the air. Three drone shots, each eased
 *  a little slower than life and cut on the beat, under the film grade.
 * ---------------------------------------------------------------- */
export const DRONE_CUTS: Array<{src: string; len: number; rate: number}> = [
  // source lengths 1.56 s, 5.48 s, 3.40 s at 25 fps → 3, 9 and 6 beats of 20 frames
  {src: 'drone1.mp4', len: 60, rate: 1.56 / (60 * 1001 / 30000)},
  {src: 'drone2.mp4', len: 180, rate: 5.48 / (180 * 1001 / 30000)},
  {src: 'drone3.mp4', len: 120, rate: 3.4 / (120 * 1001 / 30000)},
];
export const DRONES_LEN = DRONE_CUTS.reduce((a, c) => a + c.len, 0);

const DroneShot: React.FC<{src: string; len: number; rate: number}> = ({src, len, rate}) => {
  const f = useCurrentFrame();
  const k = inOut(f, 0, len, E.soft);
  return (
    <AbsoluteFill style={{overflow: 'hidden', backgroundColor: K.black}}>
      <OffthreadVideo
        src={staticFile(src)}
        muted
        playbackRate={rate}
        style={{width: 1920, height: 1080, transform: `scale(${1.0 + 0.035 * k})`, filter: 'contrast(1.1) saturate(1.04) brightness(0.95)'}}
      />
      <CineGrade strength={0.8} />
    </AbsoluteFill>
  );
};

export const Drones: React.FC = () => {
  let at = 0;
  return (
    <AbsoluteFill>
      {DRONE_CUTS.map((c) => {
        const from = at;
        at += c.len;
        return (
          <Sequence key={c.src} from={from} durationInFrames={c.len} layout="none">
            <DroneShot {...c} />
          </Sequence>
        );
      })}
      {DRONE_CUTS.slice(1).map((_, i) => {
        const cut = DRONE_CUTS.slice(0, i + 1).reduce((a, c) => a + c.len, 0);
        return <Flare key={i} at={cut} len={12} peak={0.45} />;
      })}
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------------- *
 *  END MARK — the last drone frame held, softening into the dark, and
 *  the mark and the name arriving in gold.
 * ---------------------------------------------------------------- */
export const EndMark: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const soft = inOut(f, 0, 40, E.soft);
  const m = inOut(f, 10, 44, E.out);
  const out = 1 - inOut(f, dur - 16, dur - 1, E.in);
  const last = DRONE_CUTS[2];
  return (
    <AbsoluteFill style={{backgroundColor: K.black}}>
      <AbsoluteFill style={{opacity: out}}>
        <Freeze frame={last.len - 1}>
          <AbsoluteFill style={{filter: `blur(${soft * 14}px) brightness(${1 - 0.62 * soft})`, transform: `scale(${1.035 + 0.03 * soft})`}}>
            <OffthreadVideo
              src={staticFile(last.src)}
              muted
              playbackRate={last.rate}
              style={{width: 1920, height: 1080, filter: 'contrast(1.1) saturate(1.04) brightness(0.95)'}}
            />
          </AbsoluteFill>
        </Freeze>
        <CineGrade />
        <AbsoluteFill style={{background: 'radial-gradient(60% 50% at 50% 55%, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0) 100%)'}} />
        <Dust seed={13} count={30} opacity={0.7} />
        <Glow x={960} y={560} w={1000} h={500} amount={m} />
        <div style={{position: 'absolute', left: 0, right: 0, top: 330, display: 'flex', justifyContent: 'center'}}>
          <Img
            src={staticFile('img/mark_sk.png')}
            style={{
              width: 300,
              opacity: m,
              transform: `scale(${0.94 + 0.06 * m})`,
              filter: `brightness(0) invert(0.86) sepia(0.6) saturate(2.4) hue-rotate(-4deg) blur(${(1 - m) * 12}px) drop-shadow(0 0 24px rgba(226,194,127,${0.35 * m}))`,
            }}
          />
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 590, display: 'flex', justifyContent: 'center'}}>
          <GoldWords text="FAITH HARVEST CHURCH" size={76} tracking={0.12} delay={30} per={4} dur={24} rise={16} align="center" glintAt={58} />
        </div>
        <GoldRule width={340} diamond delay={44} dur={26} style={{position: 'absolute', left: 960 - 170, top: 706}} />
        <div style={{position: 'absolute', left: 0, right: 0, top: 736, display: 'flex', justifyContent: 'center'}}>
          <GoldWords text="Kohima, Nagaland" size={44} weight={500} italic fill="ivory" delay={50} per={5} dur={24} align="center" glintAt={null} />
        </div>
        <Streak y={640} at={34} dur={44} peak={0.6} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
