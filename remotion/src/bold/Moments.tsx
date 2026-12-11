import React from 'react';
import {AbsoluteFill, Freeze, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {E} from '../theme';
import {inOut} from '../components/anim';
import {DRONE_CUTS} from '../timeline';
import {Bar, Head, Label} from './Type';
import {B, M, PUNCH, graded, useGraded} from './look';
import {barSmear, edgeMask, smear, useDirBlur} from './blur';

/* ---------------------------------------------------------------- *
 *  OPENING — the church, held soft and dark behind; its name, huge,
 *  cut out of the same picture so the church shows through the letters.
 * ---------------------------------------------------------------- */
export const HeroB: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const k = inOut(f, 0, dur, E.soft);
  const up = inOut(f, 0, 10, E.out);
  const src = staticFile(useGraded('fix_open_b.mp4'));
  const move = `scale(${1.04 + 0.04 * k})`;
  return (
    <AbsoluteFill style={{overflow: 'hidden', backgroundColor: B.ink}}>
      <AbsoluteFill style={{opacity: up}}>
        <OffthreadVideo src={src} muted style={{width: 1920, height: 1080, transform: move, filter: 'brightness(0.42) saturate(0.7) blur(6px)'}} />
      </AbsoluteFill>
      {/* the knockout: sharp picture × white letters on black, laid over with screen */}
      <AbsoluteFill style={{isolation: 'isolate', mixBlendMode: 'screen', opacity: up}}>
        <OffthreadVideo src={src} muted style={{width: 1920, height: 1080, transform: move, filter: 'brightness(1.3) contrast(1.1) saturate(1.05)'}} />
        <AbsoluteFill style={{backgroundColor: '#000', mixBlendMode: 'multiply'}}>
          <div style={{position: 'absolute', left: M - 6, top: 236}}>
            <Head lines={['Faith', 'Harvest', 'Church']} size={250} lh={0.86} delay={4} per={4} dur={16} />
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
      <Bar w={90} h={8} delay={20} style={{left: M, top: 916}} />
      <div style={{position: 'absolute', left: M + 116, top: 906}}>
        <Label text="Kohima" size={26} tracking={0.5} delay={24} />
      </div>
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------------- *
 *  THE BUILDING OF THE CHURCH — the original section itself, frame for
 *  frame, at 90% on the dark ground; back to full frame as the aerial
 *  shot of the finished church arrives (local frame 49).
 * ---------------------------------------------------------------- */
export const ArchiveB: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const k = inOut(f, 0, 12, E.io) * (1 - inOut(f, 49, dur, E.io));
  const s = 1 - 0.1 * k;
  const w = 1920 * s;
  const h = 1080 * s;
  return (
    <AbsoluteFill style={{backgroundColor: B.ink}}>
      <div style={{position: 'absolute', left: (1920 - w) / 2, top: (1080 - h) / 2, width: w, height: h}}>
        <OffthreadVideo src={staticFile('orig_archive.mp4')} muted style={{width: w, height: h}} />
      </div>
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------------- *
 *  FINALE — the Jubilee from the air: three drone shots, hard cuts on
 *  the beat, each with a slow push.
 * ---------------------------------------------------------------- */
const DroneShotB: React.FC<{src: string; len: number; rate: number}> = ({src, len, rate}) => {
  const f = useCurrentFrame();
  const k = inOut(f, 0, len, E.soft);
  return (
    <AbsoluteFill style={{overflow: 'hidden', backgroundColor: B.ink}}>
      <OffthreadVideo src={staticFile(graded(src))} muted playbackRate={rate} style={{width: 1920, height: 1080, transform: `scale(${1 + 0.04 * k})`, filter: `${PUNCH} contrast(1.03)`}} />
    </AbsoluteFill>
  );
};

export const DronesB: React.FC = () => {
  let at = 0;
  return (
    <AbsoluteFill>
      {DRONE_CUTS.map((c) => {
        const from = at;
        at += c.len;
        return (
          <Sequence key={c.src} from={from} durationInFrames={c.len} layout="none">
            <DroneShotB {...c} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------------- *
 *  END MARK — the film is Pastor Shan Kikon's: the last drone frame held
 *  and pushing in, darkened, and his SK mark wiped on in the centre
 *  (motion-blurred, settling from a slight push), PASTOR / SHAN KIKON
 *  under it, the church and city last; then out to black.
 * ---------------------------------------------------------------- */
const SK_W = 470;
const SK_H = Math.round((SK_W * 263) / 616);

export const EndMarkB: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const k = inOut(f, 0, dur, E.soft);
  const floor = inOut(f, 0, 14, E.out);
  const out = 1 - inOut(f, dur - 16, dur - 1, E.in);
  const last = DRONE_CUTS[2];
  // the mark: wiped on left to right, its edge softened by its own travel
  const P = (t: number) => inOut(t, 3, 17, E.io);
  const reveal = edgeMask('x', 0, 0, P(f) * (SK_W + 40) - 20, smear((t) => P(t) * (SK_W + 40), f));
  const hard = reveal.maskImage ? {} : {clipPath: `inset(0 ${(1 - P(f)) * 100}% 0 0)`};
  const settle = inOut(f, 3, 34, E.out);
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      <AbsoluteFill style={{opacity: out}}>
        <Freeze frame={last.len - 1}>
          <AbsoluteFill style={{transform: `scale(${1.04 + 0.05 * k})`}}>
            <OffthreadVideo src={staticFile(graded(last.src))} muted playbackRate={last.rate} style={{width: 1920, height: 1080, filter: `${PUNCH} brightness(${1 - 0.45 * floor}) saturate(${1 - 0.3 * floor})`}} />
          </AbsoluteFill>
        </Freeze>
        <AbsoluteFill
          style={{
            opacity: floor,
            background: 'radial-gradient(62% 58% at 50% 46%, rgba(8,8,10,0.74) 0%, rgba(8,8,10,0.5) 55%, rgba(8,8,10,0.8) 100%)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: (1920 - SK_W) / 2,
            top: 238,
            width: SK_W,
            height: SK_H,
            transform: `scale(${1.06 - 0.06 * settle})`,
            ...hard,
            ...reveal,
          }}
        >
          <Img src={staticFile('img/mark_sk.png')} style={{width: SK_W, height: SK_H, display: 'block'}} />
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 506, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
          <Bar w={70} h={6} delay={14} dur={10} style={{position: 'relative'}} />
          <div style={{height: 26}} />
          <Label text="Pastor" size={26} tracking={0.5} delay={15} align="center" />
          <div style={{height: 14}} />
          <Head lines={['Shan Kikon']} size={150} align="center" delay={17} dur={16} />
          <div style={{height: 34}} />
          <Label text="Faith Harvest Church  ·  Kohima, Nagaland" size={22} tracking={0.32} color={B.soft} delay={28} align="center" />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------------- *
 *  WIPE — the one transition. A page arrives behind a hard edge moving
 *  left to right, a red bar riding it; it leaves the same way.
 * ---------------------------------------------------------------- */
export const Wipe: React.FC<{inDur: number; outAt?: number; outDur: number; children: React.ReactNode}> = ({inDur, outAt, outDur, children}) => {
  const f = useCurrentFrame();
  const P = (t: number) => inOut(t, 0, inDur, E.io);
  const Q = (t: number) => (outAt === undefined ? 0 : inOut(t, outAt, outAt + outDur, E.io));
  const p = P(f);
  const q = Q(f);
  const BAR = 26;
  const shift = (t: number) => (1 - P(t)) * -120 + Q(t) * 120;
  const edge = (k: (t: number) => number) => (t: number) => k(t) * (1920 + BAR) - BAR;
  const edgeIn = p > 0.001 && p < 0.999 ? edge(P)(f) : null;
  const edgeOut = q > 0.001 && q < 0.999 ? edge(Q)(f) : null;
  // motion blur: the page slides, its two edges sweep, the bar rides the edge
  const blur = useDirBlur(smear(shift, f), 0);
  const mask = edgeMask('x', q * 1920, smear((t) => Q(t) * 1920, f), p * 1920, smear((t) => P(t) * 1920, f));
  const hard = mask.maskImage ? {} : {clipPath: `inset(0 ${(1 - p) * 100}% 0 ${q * 100}%)`};
  return (
    <>
      <AbsoluteFill style={{...hard, ...mask}}>
        {blur.defs}
        <AbsoluteFill style={{transform: `translateX(${shift(f)}px)`, filter: blur.filter}}>{children}</AbsoluteFill>
      </AbsoluteFill>
      {edgeIn !== null ? <div style={{position: 'absolute', top: 0, bottom: 0, ...barSmear(edgeIn, BAR, smear(edge(P), f), B.red)}} /> : null}
      {edgeOut !== null ? <div style={{position: 'absolute', top: 0, bottom: 0, ...barSmear(edgeOut, BAR, smear(edge(Q), f), B.red)}} /> : null}
    </>
  );
};
