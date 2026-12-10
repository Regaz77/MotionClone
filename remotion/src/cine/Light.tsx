import React from 'react';
import {AbsoluteFill, Img, random, staticFile, useCurrentFrame} from 'remotion';
import {E} from '../theme';
import {inOut} from '../components/anim';
import {K} from './look';

/* ------------------------------------------------------------------ *
 *  NIGHT — the ground of every page: a warm, near-black velvet lit from
 *  above-left, crossed by slow beams of light with dust turning in them.
 * ------------------------------------------------------------------ */
export const Night: React.FC<{seed?: number}> = ({seed = 1}) => {
  const f = useCurrentFrame();
  const sway = Math.sin((f + seed * 40) / 90);
  return (
    <AbsoluteFill style={{backgroundColor: K.black, overflow: 'hidden'}}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(70% 80% at ${30 + sway * 3}% 22%, rgba(92,62,28,0.55) 0%, rgba(40,26,12,0.35) 40%, rgba(5,4,3,0) 75%)`,
        }}
      />
      <AbsoluteFill
        style={{background: 'radial-gradient(60% 60% at 80% 90%, rgba(30,40,52,0.35) 0%, rgba(5,4,3,0) 70%)'}}
      />
      {/* beams */}
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: 260 + i * 430 + sway * 26 * (i % 2 ? -1 : 1),
            top: -260,
            width: 150 + i * 40,
            height: 1700,
            transform: `rotate(${24 - i * 3}deg)`,
            transformOrigin: 'top center',
            background: 'linear-gradient(180deg, rgba(255,222,160,0.16) 0%, rgba(255,222,160,0.05) 45%, rgba(255,222,160,0) 80%)',
            filter: 'blur(28px)',
            opacity: 0.55 + 0.25 * Math.sin((f + i * 50) / 70),
            mixBlendMode: 'screen',
          }}
        />
      ))}
      <Dust seed={seed} />
      <AbsoluteFill
        style={{background: 'radial-gradient(115% 100% at 50% 45%, rgba(0,0,0,0) 50%, rgba(0,0,0,0.55) 85%, rgba(0,0,0,0.85) 100%)'}}
      />
    </AbsoluteFill>
  );
};

/** Motes of dust drifting through the light. Deterministic per seed. */
export const Dust: React.FC<{seed?: number; count?: number; opacity?: number}> = ({seed = 1, count = 46, opacity = 1}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity}}>
      {Array.from({length: count}).map((_, i) => {
        const r = (k: string) => random(`${seed}-${i}-${k}`);
        const x0 = r('x') * 1920;
        const y0 = r('y') * 1080;
        const sp = 0.15 + r('s') * 0.45;
        const size = 1.2 + r('z') * 3.2;
        const x = (x0 + f * sp * (r('d') > 0.5 ? 1 : -1) + Math.sin((f + r('p') * 300) / 60) * 14 + 1920) % 1920;
        const y = (y0 - f * sp * 0.6 + 1080) % 1080;
        const tw = 0.35 + 0.65 * Math.abs(Math.sin((f + r('t') * 200) / (30 + r('u') * 40)));
        // brighter inside the beams (upper-left half)
        const lit = Math.max(0.15, 1 - (x / 1920) * 0.6 - (y / 1080) * 0.5);
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x,
              top: y,
              width: size,
              height: size,
              borderRadius: '50%',
              background: 'rgba(255,232,186,0.9)',
              boxShadow: `0 0 ${size * 3}px rgba(255,214,140,0.6)`,
              opacity: tw * lit * 0.55,
              filter: size > 3.6 ? 'blur(1.2px)' : undefined,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/** Film grade over footage: cool shadows, warm highlights, a deep vignette. */
export const CineGrade: React.FC<{strength?: number}> = ({strength = 1}) => (
  <AbsoluteFill style={{pointerEvents: 'none', opacity: strength}}>
    <AbsoluteFill
      style={{
        background: 'linear-gradient(135deg, rgba(10,52,68,0.55) 0%, rgba(10,30,40,0.12) 45%, rgba(190,110,40,0.32) 100%)',
        mixBlendMode: 'soft-light',
      }}
    />
    <AbsoluteFill
      style={{
        background: 'radial-gradient(120% 100% at 50% 45%, rgba(0,0,0,0) 46%, rgba(0,0,0,0.38) 78%, rgba(0,0,0,0.72) 100%)',
      }}
    />
  </AbsoluteFill>
);

/** Moving film grain over the whole picture. */
export const Grain: React.FC<{amount?: number}> = ({amount = 0.05}) => {
  const f = useCurrentFrame();
  const gx = ((f * 37) % 512) - 256;
  const gy = ((f * 53) % 512) - 256;
  return (
    <AbsoluteFill style={{overflow: 'hidden', pointerEvents: 'none'}}>
      <Img
        src={staticFile('img/grain.png')}
        style={{position: 'absolute', left: gx - 200, top: gy - 200, width: 2560, height: 2048, opacity: amount, mixBlendMode: 'overlay'}}
      />
    </AbsoluteFill>
  );
};

/**
 * FLARE — the film's transition. A bloom of warm light swells to a peak
 * at `at` and falls away, with a streak across the middle of the frame.
 * Whatever is changing underneath changes inside the light.
 */
export const Flare: React.FC<{at: number; len?: number; peak?: number}> = ({at, len = 18, peak = 0.75}) => {
  const f = useCurrentFrame();
  const t = (f - (at - len / 2)) / len;
  if (t <= 0 || t >= 1) return null;
  const a = Math.pow(Math.sin(t * Math.PI), 1.6) * peak;
  const cx = 30 + t * 40;
  return (
    <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'screen'}}>
      <AbsoluteFill
        style={{
          opacity: a,
          background: `radial-gradient(70% 55% at ${cx}% 48%, rgba(255,236,200,0.95) 0%, rgba(255,190,110,0.55) 30%, rgba(160,90,30,0.15) 60%, rgba(0,0,0,0) 80%)`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 538,
          height: 4,
          opacity: a,
          background: 'linear-gradient(90deg, rgba(200,222,255,0) 0%, rgba(220,235,255,0.95) 50%, rgba(200,222,255,0) 100%)',
          filter: 'blur(1.5px)',
        }}
      />
      <AbsoluteFill style={{opacity: a * 0.35, backgroundColor: 'rgba(255,240,220,1)'}} />
    </AbsoluteFill>
  );
};

/** A slow push applied to footage or stills: 0..1 over `dur`. */
export const push = (f: number, dur: number) => inOut(f, 0, dur, E.soft);
