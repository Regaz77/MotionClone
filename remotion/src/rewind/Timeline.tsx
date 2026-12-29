import React, {createContext, useContext} from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {inOut} from '../components/anim';
import {PlateCrop} from '../components/Plate';
import {E} from '../theme';

/* ==================================================================
 *  Style 7, "History Timeline": the look of the After Effects template
 *  the church sent (History Trailer and Timeline), rebuilt in code.
 *
 *  Old film: a warm faded grade, grain, gate weave and flicker, dust,
 *  scratches and drifting light leaks. Titles are cards: one big figure
 *  in Montserrat Bold, centred, with one short lowercase line under it
 *  between two hairlines. Photographs slide past in layers, as prints.
 * ================================================================== */
export const T7 = {
  paper: '#F3EADB',
  dark: '#15100B',
  font: "'Montserrat', 'Inter', sans-serif",
  grade: 'sepia(0.42) saturate(0.72) contrast(1.12) brightness(0.88)',
};

const rnd = (n: number) => {
  const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};

/** inside <CleanLook.Provider value>, footage plays clean: no old-film grade, weave or flicker (V6, the bold version) */
export const CleanLook = createContext(false);

/** grade + weave + flicker for the footage; `hard` is 0..1 (stronger while the years run) */
export const useAged = (hard = 0) => {
  const f = useCurrentFrame();
  const clean = useContext(CleanLook);
  if (clean) return {filter: 'none', translate: '0px 0px'};
  const fl = 1 + (rnd(f * 3.1) - 0.5) * (0.05 + 0.12 * hard);
  const wx = (rnd(f * 1.7) - 0.5) * (2 + 10 * hard);
  const wy = (rnd(f * 2.3) - 0.5) * (2 + 8 * hard);
  return {filter: `${T7.grade} brightness(${fl.toFixed(3)})`, translate: `${wx.toFixed(1)}px ${wy.toFixed(1)}px`};
};

/** dust, scratches, grain, light leaks and vignette over everything */
export const FilmTexture: React.FC<{hard?: number; leak?: number}> = ({hard = 0, leak = 0}) => {
  const f = useCurrentFrame();
  // scratches: a few hold for a handful of frames, wandering a little
  const scratches: React.ReactNode[] = [];
  const nS = 2 + Math.round(3 * hard);
  for (let i = 0; i < nS; i++) {
    const life = 6 + Math.floor(rnd(i * 7.3) * 10);
    const gen = Math.floor((f + i * 5) / life);
    const seed = gen * 31 + i * 101;
    if (rnd(seed) < 0.45 - 0.25 * hard) continue;
    const x = rnd(seed + 1) * 1920 + Math.sin(f * 0.6 + i) * 3;
    const light = rnd(seed + 2) > 0.4;
    scratches.push(
      <div
        key={'s' + i}
        style={{
          position: 'absolute',
          left: x,
          top: rnd(seed + 3) * -200,
          width: 1 + rnd(seed + 4) * 2,
          height: 700 + rnd(seed + 5) * 900,
          background: light ? 'rgba(255,248,230,0.32)' : 'rgba(20,12,4,0.38)',
          filter: 'blur(0.4px)',
        }}
      />,
    );
  }
  // dust: new specks every frame
  const dust: React.ReactNode[] = [];
  const nD = 5 + Math.round(10 * hard);
  for (let i = 0; i < nD; i++) {
    const seed = f * 977 + i * 13;
    if (rnd(seed) < 0.35) continue;
    const s = 2 + rnd(seed + 1) * 7;
    const hair = rnd(seed + 6) > 0.85;
    dust.push(
      <div
        key={'d' + i}
        style={{
          position: 'absolute',
          left: rnd(seed + 2) * 1920,
          top: rnd(seed + 3) * 1080,
          width: hair ? 1.5 : s,
          height: hair ? 18 + s * 4 : s * (0.6 + rnd(seed + 4) * 0.8),
          rotate: `${rnd(seed + 7) * 180}deg`,
          borderRadius: '50%',
          background: rnd(seed + 5) > 0.5 ? 'rgba(12,8,4,0.7)' : 'rgba(255,250,236,0.6)',
        }}
      />,
    );
  }
  const gx = Math.floor(rnd(f) * 512) - 256;
  const gy = Math.floor(rnd(f + 0.5) * 512) - 256;
  // two leaks drifting slowly, and a flare that `leak` (0..1) pushes up on the cuts
  const l1x = 20 + 60 * (0.5 + 0.5 * Math.sin(f / 97));
  const l2x = 80 - 50 * (0.5 + 0.5 * Math.sin(f / 131 + 2));
  const base = 0.22 + 0.1 * Math.sin(f / 23);
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill
        style={{
          mixBlendMode: 'screen',
          opacity: Math.min(1, base + 0.75 * leak),
          background: `radial-gradient(45% 70% at ${l1x}% 10%, rgba(255,120,30,0.55), rgba(255,80,20,0) 70%),
                       radial-gradient(40% 60% at ${l2x}% 95%, rgba(255,170,60,0.45), rgba(255,120,30,0) 70%)`,
        }}
      />
      <AbsoluteFill
        style={{
          mixBlendMode: 'screen',
          opacity: leak,
          background: 'linear-gradient(100deg, rgba(255,90,20,0) 10%, rgba(255,150,60,0.7) 45%, rgba(255,230,180,0.6) 55%, rgba(255,90,20,0) 85%)',
        }}
      />
      <AbsoluteFill style={{overflow: 'hidden'}}>
        <Img
          src={staticFile('img/grain.png')}
          style={{position: 'absolute', left: gx, top: gy, width: 2560, height: 2048, opacity: 0.16, mixBlendMode: 'overlay'}}
        />
      </AbsoluteFill>
      {scratches}
      {dust}
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(120% 105% at 50% 50%, rgba(0,0,0,0) 52%, rgba(30,16,6,0.45) 82%, rgba(12,6,2,0.8) 100%)',
        }}
      />
    </AbsoluteFill>
  );
};

/** fit the big figure to the frame width */
/** fit the big figure to the frame, with room to spare on the long ones */
export const figSize = (s: string) => Math.min(300, 1400 / Math.max(1, s.length * 0.72));

type Line = [number, string];
/**
 * A card: one big figure and a line under it. Frames are local to the card.
 * `year` overrides the figure (the rolling year); `lines` change the line at local frames.
 */
export const Card: React.FC<{
  fig: string;
  lines: Line[];
  dur: number;
  year?: number;
  scrim?: boolean;
  /** how far below the centre the card sits */
  drop?: number;
}> = ({fig, lines, dur, year, scrim = true, drop = 0}) => {
  const f = useCurrentFrame();
  const text = year !== undefined ? String(year) : fig;
  const size = figSize(year !== undefined ? '0000' : fig);
  // short cards open and close faster
  const kIn = Math.max(6, Math.min(16, dur * 0.3));
  const kOut = Math.max(4, Math.min(10, dur * 0.18));
  const on = inOut(f, 0, kIn * 0.9, E.out);
  const off = inOut(f, dur - kOut, dur, E.in);
  // the template's reveal: the figure opens from the centre out of a blur, a little large
  const open = inOut(f, 0, kIn, E.out);
  // a card may have no line at all
  const cur: Line = [...lines].reverse().find((l) => f >= l[0]) ?? lines[0] ?? [0, ''];
  const first = !lines.length || cur[0] === lines[0][0];
  const lineOn = inOut(f, cur[0] + (first ? kIn * 0.5 : 0), cur[0] + (first ? kIn * 1.4 : 6));
  const rule = cur[1] ? inOut(f, kIn * 0.4, kIn * 1.6, E.out) : 0;
  // the line keeps to one row: smaller when it is long
  const lineSize = Math.min(36, 1400 / Math.max(1, cur[1].length * 0.86));
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', opacity: 1 - off}}>
      {scrim ? (
        <AbsoluteFill style={{background: `radial-gradient(50% 40% at 50% ${52 + (drop / 1080) * 100}%, rgba(12,7,3,0.62), rgba(12,7,3,0) 100%)`, opacity: on}} />
      ) : null}
      <div style={{textAlign: 'center', translate: `0px ${drop + (1 - on) * 14}px`}}>
        <div
          style={{
            fontFamily: T7.font,
            fontWeight: 800,
            fontSize: size,
            lineHeight: 1,
            letterSpacing: '-0.01em',
            color: T7.paper,
            fontVariantNumeric: 'tabular-nums',
            whiteSpace: 'nowrap',
            scale: String(1.08 - 0.08 * open),
            filter: `blur(${(1 - open) * 14 + off * 10}px)`,
            clipPath: `inset(0% ${(1 - open) * 50}% 0% ${(1 - open) * 50}%)`,
            textShadow: '0 6px 40px rgba(0,0,0,0.5)',
          }}
        >
          {text}
        </div>
        <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 28, marginTop: size * 0.12}}>
          <div style={{height: 2, width: 90 * rule, background: T7.paper, opacity: 0.8}} />
          <div
            style={{
              fontFamily: T7.font,
              fontWeight: 600,
              fontSize: lineSize,
              letterSpacing: `${0.34 - 0.08 * lineOn}em`,
              color: T7.paper,
              opacity: lineOn,
              whiteSpace: 'nowrap',
              textShadow: '0 2px 16px rgba(0,0,0,0.6)',
            }}
          >
            {cur[1]}
          </div>
          <div style={{height: 2, width: 90 * rule, background: T7.paper, opacity: 0.8}} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

export type Print = {src?: string; file?: string; crop?: [number, number, number, number]; startFrom?: number; w: number; h: number; y: number; rot: number; speed: number; x0: number; depth: number};

/** prints sliding past in three layers on a dark ground */
export const Prints: React.FC<{prints: Print[]; dur: number}> = ({prints, dur}) => {
  const f = useCurrentFrame();
  const aged = useAged(0);
  return (
    <AbsoluteFill style={{backgroundColor: T7.dark, overflow: 'hidden'}}>
      <AbsoluteFill style={{background: 'radial-gradient(70% 80% at 50% 45%, #3A2A1A 0%, #15100B 100%)'}} />
      {[...prints]
        .sort((a, b) => a.depth - b.depth)
        .map((p, i) => {
          const x = p.x0 - p.speed * f;
          const enter = inOut(f, i * 2, i * 2 + 14, E.out);
          const leave = inOut(f, dur - 8, dur, E.in);
          const dim = 0.55 + 0.45 * p.depth;
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: x,
                top: p.y,
                width: p.w,
                height: p.h,
                padding: 14,
                background: T7.paper,
                rotate: `${p.rot}deg`,
                boxShadow: '0 20px 50px rgba(0,0,0,0.55)',
                opacity: enter * (1 - leave),
                filter: `brightness(${dim}) blur(${(1 - p.depth) * 2.5}px)`,
                translate: aged.translate,
              }}
            >
              <div style={{width: '100%', height: '100%', overflow: 'hidden', filter: T7.grade}}>
                {p.crop ? (
                  <PlateCrop src={p.file} crop={p.crop} startFrom={p.startFrom ?? 0} cw={p.w - 28} ch={p.h - 28} filter="none" />
                ) : (
                  <Img src={staticFile(p.src!)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
                )}
              </div>
            </div>
          );
        })}
    </AbsoluteFill>
  );
};

/** the campus photographs from the original's campus page */
// from 1002: before it, the plate still shows the old 3000+ Weekly Attendance page under these crops
export const CAMPUS_PRINTS: Print[] = [
  {crop: [64, 199, 654, 370], startFrom: 1002, w: 620, h: 370, y: 120, rot: -3, speed: 2.2, x0: 120, depth: 0.5},
  {crop: [772, 204, 664, 362], startFrom: 1002, w: 700, h: 410, y: 560, rot: 2, speed: 3.4, x0: 380, depth: 0.9},
  {crop: [1491, 404, 392, 458], startFrom: 1002, w: 380, h: 470, y: 90, rot: 4, speed: 2.6, x0: 1050, depth: 0.7},
  {crop: [62, 642, 654, 380], startFrom: 1002, w: 600, h: 370, y: 600, rot: -2, speed: 3.0, x0: 1250, depth: 0.8},
];

/** branch churches and mission works */
export const BRANCH_PRINTS: Print[] = [
  {src: 'img/mosaic40.jpg', w: 1100, h: 610, y: 240, rot: -1.5, speed: 1.2, x0: 420, depth: 0.45},
  {src: 'img/ev3.jpg', w: 320, h: 500, y: 520, rot: -4, speed: 2.8, x0: 1250, depth: 0.95},
  {src: 'img/ev5.jpg', w: 640, h: 270, y: 760, rot: 2, speed: 3.6, x0: 100, depth: 0.9},
  {src: 'img/ev4.jpg', w: 420, h: 330, y: 70, rot: -3, speed: 2.4, x0: 60, depth: 0.75},
];

/** the church being built */
export const BUILD_PRINTS: Print[] = [
  {src: 'img/con1.jpg', w: 760, h: 430, y: 110, rot: -2.5, speed: 5, x0: 160, depth: 0.7},
  {src: 'img/con4.jpg', w: 700, h: 400, y: 560, rot: 2, speed: 7, x0: 760, depth: 0.95},
  {src: 'img/con7.jpg', w: 420, h: 410, y: 160, rot: 3.5, speed: 6, x0: 1150, depth: 0.85},
  {src: 'img/con2.jpg', w: 620, h: 290, y: 640, rot: -1.5, speed: 4, x0: -40, depth: 0.55},
];
