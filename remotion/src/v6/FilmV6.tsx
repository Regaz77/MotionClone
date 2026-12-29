import React from 'react';
import {AbsoluteFill, Audio, Freeze, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import EDIT from './edit.json';
import {FontsV6} from './fonts';
import {inOut} from '../components/anim';
import {E} from '../theme';
import {RawLook} from '../bold/look';
import {PlateCrop} from '../components/Plate';
import {CleanLook} from '../rewind/Timeline';
import {cover, Footage} from '../t7/FilmT7';
import {Globe} from '../v5/FilmV5';

/* ==================================================================
 *  V6 (composition ShanKikonBold): V5's film, picture for picture and
 *  word for word, in the manner of the client's conference promo: clean
 *  coloured pictures that darken under big kinetic titles and light up
 *  between them, posters cut out of the city and the hills, rings,
 *  strips, scripts, fast blurred cuts. No old film.
 *
 *  Everything is data: tools/v6_titles.py takes src/v5/edit.json and
 *  writes ./edit.json (each caption's design, its letters' places, and
 *  how the picture comes in at every shot).
 * ================================================================== */

type Crop = [number, number, number, number];
type ShotT = {
  a: number;
  b: number;
  k: 'vid' | 'img' | 'old' | 'prints' | 'globe' | 'archive';
  src?: string;
  start?: number;
  crop?: Crop;
  set?: string;
  raw?: boolean;
  soft?: boolean;
  hold?: boolean;
  fit?: boolean;
  /** how it comes in */
  tr: 'cut' | 'flash' | 'pushl' | 'pushr' | 'pushu' | 'zoom' | 'dip';
};
type PrintT = {src?: string; file?: string; crop?: Crop; start?: number; w: number; h: number; x: number; y: number; rot: number; dx: number; depth: number};
type WordT = {t: string; f: number; x: number; w: number; g: number[]; c: string; hl?: boolean};
type LineT = {
  font: string;
  size: number;
  h: number;
  w: number;
  x: number;
  y: number;
  top: number;
  anim: string;
  slant?: number;
  hollow?: boolean;
  bar?: {c: string; px: number; py: number};
  words: WordT[];
};
type TitleT = {
  a: number;
  out: number;
  k: string;
  x: number;
  y: number;
  w: number;
  h: number;
  s: number;
  hit: number;
  /** no letter before this frame: the title before it is still leaving the same place */
  go?: number;
  box: [number, number, number, number];
  lines: LineT[];
  rot?: number;
  skx?: number;
  art?: 'hills' | 'city';
  ringat?: string;
  /** a side of the picture softened for the whole of these frames (writing behind the letters) */
  side?: 'l' | 'r';
  panel?: [number, number];
};

const SHOTS = EDIT.shots as unknown as ShotT[];
const TITLES = EDIT.titles as unknown as TitleT[];
const PRINTS = EDIT.prints as unknown as Record<string, PrintT[]>;
export const V6_LEN = EDIT.len;

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const rnd = (n: number) => {
  const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};
const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const mix = (a: string, b: string, u: number) => {
  const p = hex(a);
  const q = hex(b);
  return `rgb(${p.map((v, i) => Math.round(v + (q[i] - v) * clamp(u))).join(',')})`;
};
/** gradient stops falling from `a` to nothing along a smoothstep: no visible edge */
const melt = (from: number, to: number, a: number, rgb: string) =>
  Array.from({length: 13}, (_, i) => {
    const u = i / 12;
    return `rgba(${rgb},${(a * (1 - u * u * (3 - 2 * u))).toFixed(4)}) ${(from + (to - from) * u).toFixed(2)}%`;
  }).join(', ');

/* ------------------------------------------------------------------ colour */

/** the stage light of each stretch of the film: one colour from the top left, one from the bottom right */
const LIGHT: Array<[from: number, a: string, b: string]> = [
  [0, '#12B5C9', '#1C5BE8'],
  [225, '#7B2FF2', '#E0218A'],
  [334, '#1C5BE8', '#B02AE0'],
  [618, '#12B5C9', '#F08A1C'],
  [923, '#E0218A', '#4B35F0'],
  [1206, '#E8112D', '#5A1AB8'],
  [1522, '#4B35F0', '#E0218A'],
  [1778, '#F0441C', '#C01A78'],
  [1913, '#12A0C9', '#6A35F0'],
  [2392, '#E0218A', '#4B35F0'],
  [2752, '#12B5C9', '#4B35F0'],
  [3092, '#7B2FF2', '#E0218A'],
  [3239, '#1C7BE8', '#12B5C9'],
  [3653, '#7B2FF2', '#E0218A'],
  [4115, '#E8112D', '#7B2FF2'],
  [4591, '#F0441C', '#C01A78'],
  [4906, '#12B5C9', '#4B35F0'],
  [5193, '#E8112D', '#E0218A'],
  [5307, '#1C5BE8', '#B02AE0'],
  [5710, '#7B2FF2', '#E0218A'],
  [5979, '#12B5C9', '#1C5BE8'],
  [6396, '#F0441C', '#C01A78'],
  [6735, '#12A0C9', '#6A35F0'],
  [6943, '#E0218A', '#4B35F0'],
];

const Light: React.FC = () => {
  const f = useCurrentFrame();
  const [, a, b] = [...LIGHT].reverse().find((l) => f >= l[0])!;
  const drift = Math.sin(f / 70) * 6;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill style={{background: `linear-gradient(${125 + drift}deg, ${a} 0%, rgba(128,128,128,0.5) 50%, ${b} 100%)`, mixBlendMode: 'soft-light', opacity: 0.5}} />
      <AbsoluteFill
        style={{
          background: `radial-gradient(1100px 900px at ${4 + drift / 3}% 0%, ${melt(0, 100, 0.25, hex(a).join(','))}), radial-gradient(1200px 900px at ${97 - drift / 3}% 100%, ${melt(0, 100, 0.25, hex(b).join(','))})`,
          mixBlendMode: 'screen',
        }}
      />
      <AbsoluteFill style={{background: 'radial-gradient(118% 105% at 50% 48%, rgba(4,4,12,0) 52%, rgba(4,4,12,0.55) 100%)'}} />
    </AbsoluteFill>
  );
};

const GRADE = 'contrast(1.1) saturate(1.12) brightness(1.02)';
const GRADE_BW = 'grayscale(1) contrast(1.42) brightness(1.08)';

/* ------------------------------------------------------------------ frames: V5's prints as rounded pictures that slide in */

const Frames: React.FC<{prints: PrintT[]; dur: number; bw?: boolean; nodes?: React.ReactNode[]; ground?: string}> = ({prints, dur, bw, nodes, ground}) => {
  const f = useCurrentFrame();
  const t = f / Math.max(1, dur - 1);
  const back = ground ?? prints.find((p) => p.src)?.src;
  return (
    <AbsoluteFill style={{backgroundColor: '#07070D', overflow: 'hidden'}}>
      {back ? <Img src={staticFile(back)} style={{position: 'absolute', left: -120, top: -80, width: 2160, height: 1240, objectFit: 'cover', filter: 'blur(38px) saturate(1.3) brightness(0.34)'}} /> : null}
      {[...prints]
        .map((p, i) => ({p, i}))
        .sort((a, b) => a.p.depth - b.p.depth)
        .map(({p, i}) => {
          const enter = inOut(f, i * 3, i * 3 + 15, E.out);
          const leave = inOut(f, dur - 7, dur, E.in);
          const side = i % 2 ? -1 : 1;
          const x = side * 520 * (1 - enter) - side * 420 * leave;
          const blur = Math.abs(x) * 0.07;
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: p.x + p.dx * t,
                top: p.y,
                width: p.w,
                height: p.h,
                borderRadius: 30,
                overflow: 'hidden',
                translate: `${x.toFixed(1)}px 0px`,
                scale: String(0.985 + 0.035 * t),
                boxShadow: '0 30px 80px rgba(0,0,0,0.62), 0 0 0 2px rgba(255,255,255,0.10)',
                opacity: clamp(enter * 1.6) * (1 - leave),
                filter: `${bw ? GRADE_BW : GRADE} blur(${blur.toFixed(1)}px)`,
              }}
            >
              {nodes ? (
                nodes[i]
              ) : p.crop ? (
                <PlateCrop src={p.file} crop={p.crop} startFrom={p.start ?? 0} cw={p.w} ch={p.h} filter="none" />
              ) : (
                <Img src={staticFile(p.src!)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
              )}
            </div>
          );
        })}
    </AbsoluteFill>
  );
};

/** 2002: its photograph and the church's own footage of that year, held on its one clean frame */
const Archive: React.FC<{dur: number}> = ({dur}) => (
  <Frames
    dur={dur}
    bw
    ground="img/ph_2002.jpg"
    prints={[
      {x: 316, y: 56, w: 640, h: 628, rot: 0, dx: -16, depth: 0.9},
      {x: 986, y: 56, w: 640, h: 628, rot: 0, dx: -24, depth: 1},
    ]}
    nodes={[
      <Img key="a" src={staticFile('img/ph_2002.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover'}} />,
      <Freeze key="b" frame={0}>
        <PlateCrop src="plate26.mp4" crop={[360, 60, 1240, 1020]} startFrom={112} cw={640} ch={628} filter="none" />
      </Freeze>,
    ]}
  />
);

/* ------------------------------------------------------------------ shots */

const imgCrop = (c: Crop): React.CSSProperties => ({
  position: 'absolute',
  width: 1920 / c[2],
  height: 1080 / c[3],
  left: (-c[0] * 1920) / c[2],
  top: (-c[1] * 1080) / c[3],
  objectFit: 'cover',
});

/** the picture itself, with V5's framing and slow moves */
const Picture: React.FC<{s: ShotT; i: number}> = ({s, i}) => {
  const f = useCurrentFrame();
  const dur = s.b - s.a;
  const t = f / Math.max(1, dur - 1);
  if (s.k === 'old')
    return (
      <Freeze frame={s.start! + f}>
        <Footage />
      </Freeze>
    );
  const dir = i % 2 ? 1 : -1;
  const still = s.k === 'img';
  const z = s.fit ? 1.004 + 0.008 * t : s.hold ? 1.05 : s.soft ? 1.02 + 0.03 * t : still ? 1.05 + 0.07 * t : 1.01 + 0.04 * t;
  let style: React.CSSProperties = {width: 1920, height: 1080, objectFit: 'cover'};
  if (s.crop && still) style = imgCrop(s.crop);
  else if (s.crop) style = {width: 1920, height: 1080, ...cover(s.crop)};
  return (
    <AbsoluteFill style={{scale: String(z), translate: still && !s.soft && !s.hold && !s.fit ? `${dir * (t - 0.5) * 36}px 0px` : undefined}}>
      {still ? <Img src={staticFile(s.src!)} style={style} /> : <OffthreadVideo src={staticFile(s.src!)} startFrom={s.start ?? 0} muted style={style} />}
    </AbsoluteFill>
  );
};

const IN = 8;
const OUT = 4;
const DIR = {pushl: [1, 0], pushr: [-1, 0], pushu: [0, 1]} as const;

/** a shot between its two cuts: it leaves the way the next one comes in, so the two read as one movement */
const Shot: React.FC<{s: ShotT; i: number}> = ({s, i}) => {
  const f = useCurrentFrame();
  const dur = s.b - s.a;
  if (s.raw)
    return (
      <AbsoluteFill>
        <OffthreadVideo src={staticFile(s.src!)} startFrom={s.start ?? 0} muted style={{width: 1920, height: 1080}} />
      </AbsoluteFill>
    );
  if (s.k === 'prints') return <Frames prints={PRINTS[s.set!]} dur={dur} />;
  if (s.k === 'archive') return <Archive dur={dur} />;
  const next = SHOTS[i + 1]?.tr ?? 'cut';
  // how far from rest: 1 at the cut, 0 while the shot is seen
  const a = 1 - inOut(f, 0, IN, E.out);
  const b = Math.pow(clamp((f - (dur - OUT)) / OUT), 2);
  let x = 0;
  let y = 0;
  let z = 1;
  let bx = 0;
  let by = 0;
  let soft = 0;
  let glow = 0;
  let dark = 0;
  const leg = (tr: ShotT['tr'], u: number, sign: 1 | -1) => {
    if (u <= 0) return;
    if (tr === 'pushl' || tr === 'pushr' || tr === 'pushu') {
      const [dx, dy] = DIR[tr];
      x += sign * dx * 190 * u;
      y += sign * dy * 110 * u;
      z += 0.22 * u;
      bx += Math.abs(dx) * 46 * u;
      by += Math.abs(dy) * 40 * u;
    } else if (tr === 'zoom') {
      z += (sign > 0 ? 0.2 : 0.12) * u;
      soft += 9 * u;
    } else if (tr === 'flash') {
      soft += 16 * u;
      glow += (sign > 0 ? 0.85 : 0.5) * u;
      z += 0.06 * u;
    } else if (tr === 'dip') {
      dark += u;
    }
  };
  leg(s.tr, a, 1);
  leg(next, b, -1);
  const id = `v6b${s.a}-${React.useId().replace(/\W/g, '')}`;
  const moving = bx + by > 0.4;
  const filter = `${GRADE}${glow > 0.01 ? ` brightness(${(1 + 1.1 * glow).toFixed(3)})` : ''}${soft > 0.3 ? ` blur(${soft.toFixed(1)}px)` : ''}${moving ? ` url(#${id})` : ''}`;
  return (
    <AbsoluteFill style={{overflow: 'hidden', backgroundColor: '#05050A'}}>
      {moving ? (
        <svg width={0} height={0} style={{position: 'absolute'}}>
          <filter id={id} x="-10%" y="-10%" width="120%" height="120%">
            <feGaussianBlur stdDeviation={`${bx.toFixed(1)} ${by.toFixed(1)}`} />
          </filter>
        </svg>
      ) : null}
      <AbsoluteFill style={{filter, translate: `${x.toFixed(1)}px ${y.toFixed(1)}px`, scale: z.toFixed(4)}}>
        {s.k === 'globe' ? (
          <Globe dur={dur} arc={(k) => ['70,192,242', '150,120,240', '232,66,150'][k % 3]} />
        ) : (
          <Picture s={s} i={i} />
        )}
      </AbsoluteFill>
      {glow > 0.01 ? <AbsoluteFill style={{background: '#FFF6EA', opacity: 0.62 * glow}} /> : null}
      {dark > 0.01 ? <AbsoluteFill style={{background: '#000', opacity: dark}} /> : null}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ the dark under the titles */

/** a side of the picture out of focus, melting into it before the speaker: a blurred copy of the same shots */
const SidePanel: React.FC<{side: 'l' | 'r'; span: [number, number]}> = ({side, span}) => {
  const deg = side === 'l' ? 90 : 270;
  const mask = `linear-gradient(${deg}deg, ${melt(24, 50, 1, '0,0,0')})`;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill style={{maskImage: mask, WebkitMaskImage: mask}}>
        <AbsoluteFill style={{filter: 'blur(22px)'}}>
          {SHOTS.map((s, i) =>
            s.a < span[1] && s.b > span[0] ? (
              <Sequence key={s.a} from={s.a - span[0]} durationInFrames={s.b - s.a} layout="none">
                <Shot s={s} i={i} />
              </Sequence>
            ) : null,
          )}
        </AbsoluteFill>
      </AbsoluteFill>
      <AbsoluteFill style={{background: `linear-gradient(${deg}deg, ${melt(8, 58, 0.84, '4,4,12')})`}} />
    </AbsoluteFill>
  );
};

/** the dark behind a title comes in from the edge it stands at, across the whole frame, so that it never reads as a patch */
const shadeOf = (t: TitleT): string => {
  const [x0, y0, x1, y1] = t.box;
  const ink = '4,4,12';
  if (y1 > 940) return `linear-gradient(0deg, ${melt(4, Math.min(92, ((1080 - y0 + 330) / 1080) * 100), 0.84, ink)})`;
  if (y0 < 150) return `linear-gradient(180deg, ${melt(4, Math.min(92, ((y1 + 330) / 1080) * 100), 0.8, ink)})`;
  if (x0 < 130 && x1 < 1300) return `linear-gradient(90deg, ${melt(6, Math.min(84, ((x1 + 300) / 1920) * 100), 0.84, ink)})`;
  if (x1 > 1780 && x0 > 620) return `linear-gradient(270deg, ${melt(6, Math.min(84, ((1920 - x0 + 300) / 1920) * 100), 0.84, ink)})`;
  return `radial-gradient(1500px 860px at ${(x0 + x1) / 2}px ${(y0 + y1) / 2}px, ${melt(0, 100, 0.6, ink)})`;
};

/** the picture goes down as a title lands and comes up again as it leaves */
const Dim: React.FC = () => {
  const f = useCurrentFrame();
  let all = 0;
  for (const t of TITLES) {
    if (f < t.a - 8 || f > t.out + 10) continue;
    const p = inOut(f, t.a - 6, t.a + 12, E.soft) * (1 - inOut(f, t.out - 10, t.out + 8, E.soft));
    all = Math.max(all, p * 0.2);
  }
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill style={{background: '#04040C', opacity: all}} />
      {TITLES.filter((t) => f > t.a - 9 && f < t.out + 9 && t.k !== 'burst' && !t.panel).map((t) => (
        <AbsoluteFill key={t.a} style={{opacity: inOut(f, t.a - 8, t.a + 8, E.io) * (1 - inOut(f, t.out - 8, t.out + 8, E.io)), background: shadeOf(t)}} />
      ))}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ letters */

const PINKS = ['#F04E72', '#F9A386'];
const LEAVE = 7;

/** one line of a title: every letter on its own, from the first to the last; leaving from the last to the first */
const Line: React.FC<{l: LineT; f: number; out: number; go: number}> = ({l, f, out, go}) => {
  const total = l.words.reduce((n, w) => n + w.t.length, 0);
  let n = 0;
  const base: React.CSSProperties = {position: 'absolute', lineHeight: 1, whiteSpace: 'pre', fontFamily: `'V6 ${l.font}'`, fontSize: l.size};
  const small = l.h < 70;
  const shadow = small ? '0 2px 14px rgba(0,0,0,0.75), 0 0 3px rgba(0,0,0,0.4)' : '0 6px 34px rgba(0,0,0,0.5)';
  const bar = l.bar;
  let strip: React.ReactNode = null;
  if (bar) {
    // a hairline draws across, then opens into the strip
    const s = l.words[0].f - 8;
    const draw = inOut(f, s, s + 8, E.io);
    const open = inOut(f, s + 5, s + 13, E.out) * (1 - inOut(f, out - 6, out, E.in));
    const h = 4 + (l.h + 2 * bar.py - 4) * open;
    const shut = 1 - inOut(f, out - 2, out + 3, E.in);
    strip = (
      <div style={{position: 'absolute', left: l.x - bar.px, top: l.y + l.h / 2 - h / 2, width: (l.w + 2 * bar.px) * draw * shut, height: h, background: bar.c, boxShadow: '0 12px 40px rgba(0,0,0,0.35)'}} />
    );
  }
  return (
    <>
      {strip}
      {l.words.map((w, wi) => {
        const len = w.t.length;
        const st = Math.min(1, 7 / len);
        const first = n;
        const s = Math.max(w.f - 5, go + first * 0.3);
        n += len;
        if (f < s) return null;
        if (l.anim === 'write') {
          // a pen line: uncovered as it is written
          const p = inOut(f, s, s + 5 + len * 1.1, E.soft);
          const q = clamp((f - (out - LEAVE + (1 - (first + len) / total) * 3)) / 4);
          return (
            <div
              key={wi}
              style={{...base, left: l.x + w.x, top: l.top, color: w.c, textShadow: '0 2px 16px rgba(0,0,0,0.8), 0 0 2px rgba(255,255,255,0.5)', WebkitTextStroke: '1.6px #fff', opacity: 1 - q, clipPath: `inset(-60% ${(100 - 130 * p).toFixed(1)}% -60% -30%)`}}
            >
              {w.t}
            </div>
          );
        }
        return [...w.t].map((ch, k) => {
          const u = clamp((f - s - k * st) / 6);
          if (u <= 0) return null;
          const p = 1 - Math.pow(1 - u, 3);
          const order = (total - 1 - (first + k)) / Math.max(1, total);
          const q = clamp((f - (out - LEAVE + order * 4)) / 5);
          let x = l.x + w.x + w.g[k];
          let y = 0;
          let op = clamp(u * 2);
          let blur = 0;
          let color = w.c;
          let tf = '';
          const extra: React.CSSProperties = {};
          if (w.c === 'pink') color = mix(PINKS[0], PINKS[1], (w.x + w.g[k]) / Math.max(1, l.w));
          switch (l.anim) {
            case 'rise':
              y = l.h * 0.55 * (1 - p);
              blur = 7 * (1 - p);
              break;
            case 'fade':
              x += (k + 1) * l.size * 0.09 * (1 - p);
              break;
            case 'drop':
              x += (k + 1) * l.size * 0.05 * (1 - p);
              y = l.h * 0.16 * (1 - p);
              op = p;
              break;
            case 'type':
              y = l.h * 0.2 * (1 - p);
              break;
            case 'outline': {
              const fill = clamp((f - s - 4 - k * st) / 5);
              if (fill < 1) {
                extra.WebkitTextStroke = `${Math.max(2, l.size * 0.016).toFixed(1)}px rgba(255,255,255,${(1 - 0.9 * fill).toFixed(2)})`;
                color = `rgba(${w.c === '#FFFFFF' ? '255,255,255' : hex(w.c).join(',')},${(fill * fill).toFixed(3)})`;
              }
              x += l.size * 0.12 * (1 - p);
              break;
            }
            case 'blur':
              blur = 22 * (1 - p);
              x += (x - l.x - l.w / 2) * 0.12 * (1 - p);
              tf = `scale(${(1 + 0.25 * (1 - p)).toFixed(3)})`;
              break;
            case 'sweep': {
              const v = (f - s - 5 - k * st) / 5;
              color = v < 0.5 ? mix('#F4533A', '#F02A9C', v * 2) : mix('#F02A9C', w.c, v * 2 - 1);
              y = l.h * 0.1 * (1 - p);
              break;
            }
            case 'flip':
              tf = `scaleY(${(0.05 + 0.95 * p).toFixed(3)})`;
              blur = 3 * (1 - p);
              break;
            case 'mix':
              y = (k % 2 ? -1 : 1) * l.h * 0.5 * (1 - p);
              blur = 6 * (1 - p);
              break;
            case 'up':
              y = l.h * 0.4 * (1 - p);
              blur = 9 * (1 - p);
              break;
            case 'slide':
              x += 190 * (1 - p);
              blur = 9 * (1 - p);
              break;
          }
          if (l.hollow) {
            extra.WebkitTextStroke = `${Math.max(2.5, l.size * 0.014).toFixed(1)}px #fff`;
            color = 'rgba(255,255,255,0)';
          }
          if (l.slant) tf += ` skewX(${l.slant}deg)`;
          return (
            <span
              key={`${wi}-${k}`}
              style={{
                ...base,
                ...extra,
                left: x,
                top: l.top + y + (small ? 0 : l.h * 0.12 * q),
                color,
                opacity: op * (1 - q),
                textShadow: l.hollow || bar || (l.anim === 'outline' && u < 1) ? undefined : w.hl ? '0 0 34px rgba(245,162,27,0.55), 0 6px 34px rgba(0,0,0,0.5)' : shadow,
                filter: blur > 0.4 ? `blur(${blur.toFixed(1)}px)` : undefined,
                transform: tf || undefined,
              }}
            >
              {ch}
            </span>
          );
        });
      })}
    </>
  );
};

const Lockup: React.FC<{t: TitleT; f: number; only?: (l: LineT) => boolean}> = ({t, f, only}) => {
  // the whole of it goes on growing a little while it is read
  const z = 1 + 0.025 * clamp((f - t.a) / Math.max(1, t.out - t.a));
  return (
    <div style={{position: 'absolute', left: t.x - t.w / 2, top: t.y - t.h / 2, width: t.w, height: t.h, transformOrigin: '50% 50%', transform: `scale(${z.toFixed(4)}) rotate(${t.rot ?? 0}deg) skewX(${t.skx ?? 0}deg)`}}>
      {t.lines.map((l, i) => (!only || only(l) ? <Line key={i} l={l} f={f} out={t.out} go={t.go ?? 0} /> : null))}
    </div>
  );
};

/* ------------------------------------------------------------------ rings */

const Rings: React.FC<{t: TitleT; f: number}> = ({t, f}) => {
  const globe = t.ringat === 'globe';
  const s = (globe ? t.hit : t.a) - 3;
  const g = inOut(f, s, s + 16, E.out) * (1 - 0.35 * inOut(f, t.out - 8, t.out + 2, E.in));
  const open = inOut(f, s + 7, s + 20, E.io) * (1 - inOut(f, t.out - 9, t.out - 2, E.io));
  const op = clamp((f - s) / 4) * (1 - clamp((f - (t.out - 4)) / 6));
  if (op <= 0) return null;
  const cx = globe ? 1330 : t.x - t.w * 0.16;
  const cy = globe ? 548 : t.y;
  const r1 = globe ? 484 : Math.max(250 * t.s, t.h * 0.62);
  const rings: Array<[number, number, number]> = [
    [r1, 7, 40],
    [r1 * (globe ? 1.1 : 1.24), 9, 33],
  ];
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, opacity: op}}>
      <defs>
        <linearGradient id={`rg${t.a}`} x1="0.85" y1="0" x2="0.35" y2="1">
          <stop offset="0" stopColor="#46C0F2" />
          <stop offset="0.5" stopColor="#8F8BE6" />
          <stop offset="1" stopColor="#D8498F" />
        </linearGradient>
      </defs>
      {rings.map(([r, w, gap], i) => {
        const R = r * (0.12 + 0.88 * (i ? g * g : g)) * (1 + 0.0006 * (f - s));
        // it opens towards the letters; around the globe, to the left, where the year stands
        const half = (gap * (globe ? 0.55 : 1) * open * Math.PI) / 180;
        const c = 2 * Math.PI * R;
        const turn = globe ? 180 : 0;
        return (
          <circle key={i} cx={cx} cy={cy} r={R} fill="none" stroke={`url(#rg${t.a})`} strokeWidth={w} strokeDasharray={`${c - 2 * half * R} ${2 * half * R}`} transform={`rotate(${turn + (half * 180) / Math.PI} ${cx} ${cy})`} />
        );
      })}
    </svg>
  );
};

/* ------------------------------------------------------------------ the poster */

const POSTER = {city: {lift: 288, sink: 26}, hills: {lift: 118, sink: 42}};

/** the picture bursts into a two-colour poster of itself: red rays, the word rising from behind the skyline */
const Burst: React.FC<{t: TitleT; f: number}> = ({t, f}) => {
  const big = t.lines.reduce((m, l) => (l.h > m.h ? l : m));
  const s = Math.max(t.a, big.words[0].f - 13);
  const end = t.out - 2;
  const wordFoot = t.y - t.h / 2 + big.y + big.h;
  const art = POSTER[t.art!];
  const p = inOut(f, s, s + 13, E.out);
  const q = inOut(f, end - 5, end + 4, E.in);
  const on = f >= s && f <= end + 4;
  const cx = 960;
  const cy = wordFoot - big.h * 0.4;
  const ray = inOut(f, s + 6, s + 18, E.out) * (1 - inOut(f, end - 10, end - 3, E.in));
  const step = Math.floor(f / 3);
  const rays = Array.from({length: 17}, (_, i) => {
    const ang = Math.PI + (Math.PI * (i + 0.5)) / 17 + (rnd(i * 5.1) - 0.5) * 0.06;
    const L = 1250 * ray;
    const N = 13;
    let d = '';
    for (let k = 0; k <= N; k++) {
      const r = 60 + (L * k) / N;
      const off = k === 0 ? 0 : (rnd(i * 31 + k * 7 + step * 13) - 0.5) * (18 + 26 * (k / N));
      d += `${k ? 'L' : 'M'}${(cx + Math.cos(ang) * r - Math.sin(ang) * off).toFixed(0)} ${(cy + Math.sin(ang) * r + Math.cos(ang) * off).toFixed(0)}`;
    }
    return d;
  });
  const rise = (1 - inOut(f, big.words[0].f - 6, big.words[0].f + 8, E.out)) + 1.4 * inOut(f, end - 10, end - 3, E.in);
  const strip = (l: LineT) => Boolean(l.bar);
  const z = 1 + 0.05 * clamp((f - s) / Math.max(1, end - s));
  return (
    <AbsoluteFill>
      {on ? <AbsoluteFill style={{background: '#050409', opacity: 0.8 * p * (1 - q)}} /> : null}
      {on ? (
        <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}}>
          {ray > 0.01 ? rays.map((d, i) => <path key={i} d={d} stroke="#F0243A" strokeWidth={17} strokeLinejoin="miter" fill="none" />) : null}
        </svg>
      ) : null}
      <AbsoluteFill style={{translate: `0px ${(rise * 330).toFixed(1)}px`, opacity: on && f < end - 3 ? 1 : 0}}>
        <Lockup t={{...t, lines: t.lines.map((l) => ({...l, anim: 'none'}))}} f={Math.min(f, t.out - LEAVE - 1)} only={(l) => l === l && l.h === big.h} />
      </AbsoluteFill>
      {on ? (
        <AbsoluteFill
          style={{
            translate: `0px ${(wordFoot - art.lift - art.sink + 560 * (1 - p) + 640 * q).toFixed(1)}px`,
            scale: String(z * (1.12 - 0.12 * p)),
            transformOrigin: '50% 20%',
          }}
        >
          <Img src={staticFile(`v6/poster_${t.art}.png`)} style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080}} />
        </AbsoluteFill>
      ) : null}
      <Lockup t={t} f={f} only={(l) => l.h !== big.h && !strip(l)} />
      <Lockup t={t} f={f} only={strip} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ the film */

const Title: React.FC<{t: TitleT; from: number}> = ({t, from}) => {
  const f = useCurrentFrame() + from;
  if (t.k === 'burst') return <Burst t={t} f={f} />;
  return (
    <AbsoluteFill>
      {t.k === 'ring' ? <Rings t={t} f={f} /> : null}
      <Lockup t={t} f={f} />
    </AbsoluteFill>
  );
};

const Fade: React.FC = () => {
  const f = useCurrentFrame();
  const opacity = Math.max(1 - inOut(f, 0, 14, E.out), inOut(f, V6_LEN - 20, V6_LEN - 1, E.io));
  return <AbsoluteFill style={{backgroundColor: '#000', opacity}} />;
};

export const FilmV6: React.FC<{noCards?: boolean; audio?: string}> = ({noCards = false, audio = 'v6/voiceover_sfx.m4a'}) => (
  <RawLook.Provider value>
    <CleanLook.Provider value>
      <AbsoluteFill style={{backgroundColor: '#05050A'}}>
        <FontsV6 />
        <Audio src={staticFile(audio)} />
        {SHOTS.map((s, i) =>
          s.raw ? null : (
            <Sequence key={s.a} from={s.a} durationInFrames={s.b - s.a} layout="none">
              <Shot s={s} i={i} />
            </Sequence>
          ),
        )}
        {(noCards ? [] : TITLES.filter((t) => t.panel)).map((t) => (
          <Sequence key={'p' + t.a} from={t.panel![0]} durationInFrames={t.panel![1] - t.panel![0]} layout="none">
            <SidePanel side={t.side!} span={t.panel!} />
          </Sequence>
        ))}
        <Light />
        {noCards ? null : <Dim />}
        {/* the church's own opening clip plays as it was made */}
        {SHOTS.map((s, i) =>
          s.raw ? (
            <Sequence key={s.a} from={s.a} durationInFrames={s.b - s.a} layout="none">
              <Shot s={s} i={i} />
            </Sequence>
          ) : null,
        )}
        {(noCards ? [] : TITLES).map((t) => (
          <Sequence key={'t' + t.a} from={t.a - 3} durationInFrames={t.out - t.a + 7} layout="none">
            <Title t={t} from={t.a - 3} />
          </Sequence>
        ))}
        <Fade />
      </AbsoluteFill>
    </CleanLook.Provider>
  </RawLook.Provider>
);
