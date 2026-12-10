import React from 'react';
import {AbsoluteFill, Freeze, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {E} from '../theme';
import {inOut} from '../components/anim';
import {DRONE_CUTS} from '../timeline';
import {Bar, Head, Label} from './Type';
import {B, FB, M, PUNCH, graded} from './look';
import {barSmear, edgeMask, smear, useDirBlur} from './blur';

/* ---------------------------------------------------------------- *
 *  OPENING — the church, held soft and dark behind; its name, huge,
 *  cut out of the same picture so the church shows through the letters.
 * ---------------------------------------------------------------- */
export const HeroB: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const k = inOut(f, 0, dur, E.soft);
  const up = inOut(f, 0, 10, E.out);
  const src = staticFile('fix_open_b.mp4');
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
 *  END MARK — the last drone frame held and pushing in, the name over
 *  it in heavy capitals, then out to black.
 * ---------------------------------------------------------------- */
export const EndMarkB: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const k = inOut(f, 0, dur, E.soft);
  const floor = inOut(f, 0, 14, E.out);
  const out = 1 - inOut(f, dur - 16, dur - 1, E.in);
  const last = DRONE_CUTS[2];
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      <AbsoluteFill style={{opacity: out}}>
        <Freeze frame={last.len - 1}>
          <AbsoluteFill style={{transform: `scale(${1.04 + 0.05 * k})`}}>
            <OffthreadVideo src={staticFile(graded(last.src))} muted playbackRate={last.rate} style={{width: 1920, height: 1080, filter: `${PUNCH} brightness(${1 - 0.25 * floor})`}} />
          </AbsoluteFill>
        </Freeze>
        <AbsoluteFill
          style={{
            opacity: floor,
            background: 'linear-gradient(0deg, rgba(8,8,10,0.92) 0%, rgba(8,8,10,0.45) 36%, rgba(8,8,10,0) 60%)',
          }}
        />
        <div style={{position: 'absolute', left: M - 4, top: 752}}>
          <Head lines={['Faith Harvest Church']} size={166} delay={8} dur={18} />
        </div>
        <Bar w={90} h={8} delay={22} style={{left: M, top: 932}} />
        <div style={{position: 'absolute', left: M + 116, top: 922}}>
          <Label text="Kohima, Nagaland" size={26} tracking={0.4} delay={26} />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------------- *
 *  CHROME — the chapter number top left (it rolls over as each chapter
 *  begins), the name top right.
 * ---------------------------------------------------------------- */
export const CHAPTERS_B: Array<[number, number]> = [
  [0, 1], [70, 2], [165, 3], [256, 4], [330, 5], [448, 6], [549, 7], [641, 8], [790, 9], [1000, 10],
  [1149, 11], [1313, 12], [1638, 13], [1931, 14], [2078, 15], [2242, 16], [2459, 17], [2546, 18], [3005, 19], [4195, 20],
];

const NUM: React.CSSProperties = {fontFamily: FB.label, fontWeight: 500, fontSize: 18, letterSpacing: '0.18em', color: 'rgba(255,255,255,0.78)', lineHeight: '22px'};

export const ChromeB: React.FC<{frame: number; opacity: number}> = ({frame, opacity}) => {
  let idx = 0;
  for (let i = 0; i < CHAPTERS_B.length; i++) if (frame >= CHAPTERS_B[i][0]) idx = i;
  const [at, n] = CHAPTERS_B[idx];
  const prev = idx > 0 ? CHAPTERS_B[idx - 1][1] : null;
  const p = idx > 0 ? inOut(frame, at, at + 10, E.out) : 1;
  const pad = (x: number) => String(x).padStart(2, '0');
  return (
    <div style={{position: 'absolute', inset: 0, opacity, pointerEvents: 'none'}}>
      <div style={{position: 'absolute', left: M, top: 64, display: 'flex', alignItems: 'center', gap: 12}}>
        <div style={{position: 'relative', height: 22, width: 28, overflow: 'hidden'}}>
          {prev !== null && p < 1 ? <div style={{...NUM, position: 'absolute', transform: `translateY(${-p * 100}%)`}}>{pad(prev)}</div> : null}
          <div style={{...NUM, position: 'absolute', transform: `translateY(${(1 - p) * 100}%)`}}>{pad(n)}</div>
        </div>
        <div style={{width: 28, height: 2, background: B.red}} />
      </div>
      <div style={{...NUM, position: 'absolute', right: M, top: 64}}>FAITH HARVEST CHURCH</div>
    </div>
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
