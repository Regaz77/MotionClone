import React, {useEffect, useRef, useState} from 'react';
import {
  AbsoluteFill,
  Audio,
  continueRender,
  delayRender,
  Freeze,
  Img,
  OffthreadVideo,
  Sequence,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import EDIT from './edit.json';
import {Fonts} from '../components/Fonts';
import {inOut} from '../components/anim';
import {E} from '../theme';
import {RawLook} from '../bold/look';
import {PlateCrop} from '../components/Plate';
import {FilmTexture, T7, useAged} from '../rewind/Timeline';
import {CineGrade} from '../t7/Cine';
import {cover, Footage} from '../t7/FilmT7';

/* ==================================================================
 *  V5 (composition ShanKikonV5): the film cut to the third soundtrack
 *  (public/v5/voiceover.mp3, 4:17), with a new opening in the manner of
 *  the church's reference opening: the first lines' words appear one by
 *  one as they are read, over a dawn sky, Dzukou, the pastor, the laying
 *  on of hands, a globe with the nations, two prints of 2002 and Kohima.
 *
 *  The edit is data: tools/v5_edit.py writes ./edit.json (and checks no
 *  footage plays twice and no photograph appears twice); the effects
 *  follow the same file (tools/build_sfx_t7.py, CUT=v5).
 * ================================================================== */

type Crop = [number, number, number, number];
type ShotT = {
  a: number;
  b: number;
  k: 'vid' | 'img' | 'old' | 'prints' | 'sky' | 'globe' | 'archive';
  src?: string;
  start?: number;
  crop?: Crop;
  set?: string;
  /** a finished clip played as it is: no grade, no grain, no movement */
  raw?: boolean;
  /** a gentler push-in, no drift: for a photograph whose subject is close to its edge */
  soft?: boolean;
  /** a frame of the church's cut held, as the shot before it ends: no push-in, no drift */
  hold?: boolean;
  /** the whole width shown, all but still (a photograph with writing across it) */
  fit?: boolean;
};
type PrintT = {src?: string; file?: string; crop?: Crop; start?: number; w: number; h: number; x: number; y: number; rot: number; dx: number; depth: number};
type WordT = {f: number; t: string; gold?: boolean; hl?: boolean};
type RowT = {y: number; s: 's' | 'm' | 'b'; size?: number; words: WordT[]; x: number};
/** a caption: its rows of words; `side` puts it on a blurred side of the picture, `shade` darkens behind it */
type TitleT = {a: number; out: number; rows: RowT[]; side?: 'l' | 'r'; panel?: [number, number]; shade?: [number, number]};

const SHOTS = EDIT.shots as ShotT[];
const TITLES = EDIT.titles as TitleT[];
export const V5_LEN = EDIT.len;
/** the opening ends where the pastor's name is first read */
const OPENING_END = 923;

const GOLD = '#E8C27E';
// the opening is graded lighter than the rest, as in the reference: its colour kept
const OPEN_GRADE = 'sepia(0.16) saturate(0.95) contrast(1.06) brightness(0.96)';

/* ------------------------------------------------------------------ prints */

/** large prints filling the dark ground, drifting a little */
const PrintsV5: React.FC<{prints: PrintT[]; dur: number}> = ({prints, dur}) => {
  const f = useCurrentFrame();
  const aged = useAged(0);
  const t = f / Math.max(1, dur - 1);
  return (
    <AbsoluteFill style={{backgroundColor: T7.dark, overflow: 'hidden'}}>
      <AbsoluteFill style={{background: 'radial-gradient(70% 80% at 50% 45%, #3A2A1A 0%, #15100B 100%)'}} />
      {[...prints]
        .map((p, i) => ({p, i}))
        .sort((a, b) => a.p.depth - b.p.depth)
        .map(({p, i}) => {
          const enter = inOut(f, i * 3, i * 3 + 16, E.out);
          const leave = inOut(f, dur - 8, dur, E.in);
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: p.x + p.dx * t,
                top: p.y + 24 * (1 - enter),
                width: p.w,
                height: p.h,
                padding: 14,
                background: T7.paper,
                rotate: `${p.rot}deg`,
                scale: String(1 + 0.03 * t),
                boxShadow: '0 24px 60px rgba(0,0,0,0.6)',
                opacity: enter * (1 - leave),
                filter: `brightness(${0.6 + 0.4 * p.depth})`,
                translate: aged.translate,
              }}
            >
              <div style={{width: '100%', height: '100%', overflow: 'hidden', filter: T7.grade}}>
                {p.crop ? (
                  <PlateCrop src={p.file} crop={p.crop} startFrom={p.start ?? 0} cw={p.w - 28} ch={p.h - 28} filter="none" />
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

/* ------------------------------------------------------------------ the dawn */

const rnd = (n: number) => {
  const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};

/** a night sky over a sea of cloud; a sun rises out of it at the horizon, its rays opening */
const Sky: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const t = f / dur;
  const sun = inOut(f, 4, dur, E.soft); // 0..1: the sun's strength
  const SX = 960;
  const SY = 742;
  const core = 3 + 13 * sun;
  const stars = Array.from({length: 90}, (_, i) => ({x: rnd(i) * 1920, y: rnd(i + 99) * 560, r: 0.6 + rnd(i + 7) * 1.3, a: 0.25 + rnd(i + 3) * 0.6}));
  return (
    <AbsoluteFill style={{backgroundColor: '#03050A', overflow: 'hidden'}}>
      {/* the sky: deep navy, warming at the horizon as the sun comes */}
      <AbsoluteFill
        style={{background: `linear-gradient(180deg, #03050A 0%, #070C17 38%, #0E1626 58%, rgb(${40 + 50 * sun},${30 + 26 * sun},${36 + 6 * sun}) 70%, #0A0D14 82%, #05070B 100%)`}}
      />
      {stars.map((s, i) => (
        <div
          key={i}
          style={{position: 'absolute', left: s.x, top: s.y, width: s.r * 2, height: s.r * 2, borderRadius: '50%', background: '#fff', opacity: s.a * (1 - 0.6 * sun) * (0.7 + 0.3 * Math.sin(f * 0.2 + i))}}
        />
      ))}
      {/* the glow of the sun behind the clouds */}
      <AbsoluteFill
        style={{background: `radial-gradient(${520 + 600 * sun}px ${180 + 220 * sun}px at ${SX}px ${SY}px, rgba(255,150,70,${0.25 + 0.45 * sun}), rgba(160,70,40,${0.12 + 0.2 * sun}) 45%, rgba(0,0,0,0) 100%)`}}
      />
      {/* rays */}
      <div
        style={{
          position: 'absolute',
          left: SX - 700,
          top: SY - 700,
          width: 1400,
          height: 1400,
          borderRadius: '50%',
          background: `repeating-conic-gradient(from ${f * 0.25}deg, rgba(255,210,150,0.0) 0deg, rgba(255,210,150,${0.1 + 0.16 * sun}) 1.4deg, rgba(255,210,150,0) 4deg, rgba(255,210,150,0) 9deg)`,
          WebkitMaskImage: `radial-gradient(closest-side, rgba(0,0,0,1) ${4 + 6 * sun}%, rgba(0,0,0,0) ${22 + 40 * sun}%)`,
          maskImage: `radial-gradient(closest-side, rgba(0,0,0,1) ${4 + 6 * sun}%, rgba(0,0,0,0) ${22 + 40 * sun}%)`,
          mixBlendMode: 'screen',
        }}
      />
      {/* the anamorphic streak */}
      <div
        style={{
          position: 'absolute',
          left: SX - 900,
          top: SY - 2,
          width: 1800,
          height: 4,
          background: `linear-gradient(90deg, rgba(255,170,90,0), rgba(255,190,120,${0.25 + 0.5 * sun}) 50%, rgba(255,170,90,0))`,
          filter: 'blur(1.5px)',
          mixBlendMode: 'screen',
        }}
      />
      {/* the sun */}
      <div
        style={{
          position: 'absolute',
          left: SX - core * 6,
          top: SY - core * 6,
          width: core * 12,
          height: core * 12,
          borderRadius: '50%',
          background: `radial-gradient(closest-side, rgba(255,255,245,1) ${100 / 6}%, rgba(255,215,150,0.9) ${100 / 4.5}%, rgba(255,150,70,0.35) 55%, rgba(255,120,50,0) 100%)`,
          mixBlendMode: 'screen',
        }}
      />
      {/* the clouds: a sea of cloud below the horizon, its tops catching the sun, thin wisps above */}
      <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}}>
        <defs>
          <filter id="v5sea" x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.0019 0.0105" numOctaves={6} seed={11} />
            <feColorMatrix type="matrix" values="0 0 0 0 0.13  0 0 0 0 0.155  0 0 0 0 0.21  0 0 0 3.2 -1.35" />
          </filter>
          <filter id="v5wisp" x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.0012 0.016" numOctaves={5} seed={4} />
            <feColorMatrix type="matrix" values="0 0 0 0 0.12  0 0 0 0 0.15  0 0 0 0 0.22  0 0 0 2.6 -1.25" />
          </filter>
          <linearGradient id="v5seafade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity={0} />
            <stop offset="0.08" stopColor="#fff" stopOpacity={1} />
          </linearGradient>
          <mask id="v5seamask">
            <rect x={0} y={SY - 14} width={1920} height={1080} fill="url(#v5seafade)" />
          </mask>
          <linearGradient id="v5wispfade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity={0} />
            <stop offset="0.6" stopColor="#fff" stopOpacity={0.8} />
            <stop offset="1" stopColor="#fff" stopOpacity={0} />
          </linearGradient>
          <mask id="v5wispmask">
            <rect x={0} y={SY - 300} width={1920} height={300} fill="url(#v5wispfade)" />
          </mask>
          <radialGradient id="v5seasun" cx={SX} cy={SY} r={900} gradientUnits="userSpaceOnUse" gradientTransform={`translate(${SX} ${SY}) scale(1 0.32) translate(${-SX} ${-SY})`}>
            <stop offset="0" stopColor={`rgba(255,170,100,${0.55 + 0.35 * sun})`} />
            <stop offset="0.35" stopColor={`rgba(200,110,70,${0.18 + 0.2 * sun})`} />
            <stop offset="1" stopColor="rgba(0,0,0,0)" />
          </radialGradient>
        </defs>
        <g mask="url(#v5wispmask)">
          <rect x={-200 - 50 * t} y={0} width={2400} height={1080} filter="url(#v5wisp)" />
        </g>
        <g mask="url(#v5seamask)">
          <rect x={0} y={SY - 20} width={1920} height={1100 - SY} fill="#080B12" />
          <rect x={-300 + 45 * t} y={0} width={2600} height={1080} filter="url(#v5sea)" />
          <rect x={0} y={SY - 20} width={1920} height={1100 - SY} fill="url(#v5seasun)" style={{mixBlendMode: 'screen'}} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ the globe */

const RAD = Math.PI / 180;
const KOHIMA: [number, number] = [25.67, 94.11];
// out from Nagaland to the nations of the world: near ones first, then far, some over the horizon
const DESTS: Array<[number, number]> = [
  [28.61, 77.21], // Delhi
  [27.72, 85.32], // Kathmandu
  [16.84, 96.17], // Yangon
  [1.35, 103.82], // Singapore
  [39.9, 116.4], // Beijing
  [25.2, 55.27], // Dubai
  [35.68, 139.69], // Tokyo
  [-1.29, 36.82], // Nairobi
  [55.76, 37.62], // Moscow
  [-33.87, 151.21], // Sydney
  [51.51, -0.13], // London
  [-33.92, 18.42], // Cape Town
  [40.71, -74.01], // New York (behind the earth)
  [-23.55, -46.63], // São Paulo (behind the earth)
];

type Tex = {w: number; h: number; day: Uint8ClampedArray; night: Uint8ClampedArray};
let TEX: Tex | null = null;
const loadImg = (src: string) =>
  new Promise<HTMLImageElement>((res, rej) => {
    const im = new Image();
    im.crossOrigin = 'anonymous';
    im.onload = () => res(im);
    im.onerror = rej;
    im.src = src;
  });
const pixels = (im: HTMLImageElement, w: number, h: number) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d')!;
  g.drawImage(im, 0, 0, w, h);
  return g.getImageData(0, 0, w, h).data;
};
const useTex = () => {
  const [tex, setTex] = useState<Tex | null>(TEX);
  const [handle] = useState(() => (TEX ? null : delayRender('globe textures')));
  useEffect(() => {
    if (TEX) return;
    Promise.all([loadImg(staticFile('v5/earth_atmos_2048.jpg')), loadImg(staticFile('v5/earth_lights_2048.png'))])
      .then(([d, n]) => {
        TEX = {w: 2048, h: 1024, day: pixels(d, 2048, 1024), night: pixels(n, 2048, 1024)};
        setTex(TEX);
        if (handle !== null) continueRender(handle);
      })
      .catch((e) => {
        console.error(e);
        if (handle !== null) continueRender(handle);
      });
  }, [handle]);
  return tex;
};

/** the earth, India facing, golden arcs going out from Kohima to the nations (`arc`: other colours for them, r,g,b) */
export const Globe: React.FC<{dur: number; arc?: (i: number) => string}> = ({dur, arc}) => {
  const f = useCurrentFrame();
  const tex = useTex();
  const ref = useRef<HTMLCanvasElement>(null);
  const CX = 1330;
  const CY = 548;
  const R = 430;
  const lon0 = 74 + 10 * (f / dur);
  const lat0 = 16;
  const zoom = 1 + 0.04 * (f / dur);
  useEffect(() => {
    const cv = ref.current;
    if (!cv || !tex) return;
    const g = cv.getContext('2d')!;
    const W = 1920;
    const H = 1080;
    const r = R * zoom;
    const img = g.createImageData(W, H);
    const out = img.data;
    const cl = Math.cos(lat0 * RAD);
    const sl = Math.sin(lat0 * RAD);
    // the sun, up and to the left, a little in front
    const sun = [-0.55, 0.5, 0.67];
    const x0 = Math.max(0, Math.floor(CX - r));
    const x1 = Math.min(W, Math.ceil(CX + r));
    const y0 = Math.max(0, Math.floor(CY - r));
    const y1 = Math.min(H, Math.ceil(CY + r));
    for (let py = y0; py < y1; py++) {
      const ny = -(py - CY) / r;
      for (let px = x0; px < x1; px++) {
        const nx = (px - CX) / r;
        const d2 = nx * nx + ny * ny;
        if (d2 > 1) continue;
        const nz = Math.sqrt(1 - d2);
        // rotate the view vector back to the earth's frame (tilt by lat0, then turn by lon0)
        const y = ny * cl + nz * sl;
        const z = -ny * sl + nz * cl;
        const lat = Math.asin(Math.max(-1, Math.min(1, y)));
        const lon = Math.atan2(nx, z) / RAD + lon0;
        let u = ((lon + 180) / 360) % 1;
        if (u < 0) u += 1;
        const v = 0.5 - lat / Math.PI;
        const tx = Math.min(tex.w - 1, Math.floor(u * tex.w));
        const ty = Math.min(tex.h - 1, Math.floor(v * tex.h));
        const ti = (ty * tex.w + tx) * 4;
        const lit = Math.max(0, nx * sun[0] + ny * sun[1] + nz * sun[2]);
        const day = 0.18 + 0.95 * Math.pow(lit, 0.8);
        const night = Math.max(0, 1 - lit * 2.2) * 1.1;
        const rim = Math.pow(1 - nz, 3);
        const o = (py * W + px) * 4;
        out[o] = Math.min(255, tex.day[ti] * day + tex.night[ti] * night * 1.0 + 70 * rim);
        out[o + 1] = Math.min(255, tex.day[ti + 1] * day + tex.night[ti + 1] * night * 0.8 + 130 * rim);
        out[o + 2] = Math.min(255, tex.day[ti + 2] * day + tex.night[ti + 2] * night * 0.5 + 255 * rim);
        // a soft edge
        const edge = Math.min(1, (1 - Math.sqrt(d2)) * r * 0.8);
        out[o + 3] = 255 * edge;
      }
    }
    g.clearRect(0, 0, W, H);
    g.putImageData(img, 0, 0);
    // the arcs: great circles lifted off the surface, drawn out one after another
    const proj = (lat: number, lon: number, alt = 0): [number, number, number] => {
      const la = lat * RAD;
      const lo = (lon - lon0) * RAD;
      const ex = Math.cos(la) * Math.sin(lo);
      const ey = Math.sin(la);
      const ez = Math.cos(la) * Math.cos(lo);
      // tilt forward by lat0
      const vy = ey * cl - ez * sl;
      const vz = ey * sl + ez * cl;
      const k = r * (1 + alt);
      return [CX + ex * k, CY - vy * k, vz];
    };
    const toVec = (lat: number, lon: number) => [Math.cos(lat * RAD) * Math.cos(lon * RAD), Math.cos(lat * RAD) * Math.sin(lon * RAD), Math.sin(lat * RAD)];
    const fromVec = (p: number[]): [number, number] => [Math.asin(p[2]) / RAD, Math.atan2(p[1], p[0]) / RAD];
    g.lineCap = 'round';
    // a point is hidden when it is behind the earth and inside its disc
    const seen = ([x, y, vz]: [number, number, number]) => vz > 0 || Math.hypot(x - CX, y - CY) > r;
    DESTS.forEach((dst, i) => {
      const a = toVec(...KOHIMA);
      const b = toVec(...dst);
      const ang = Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])));
      const s = 4 + Math.round(i * 3.2);
      // far nations take longer to reach and the line rises higher
      const p = inOut(f, s, s + 14 + Math.round(16 * (ang / Math.PI)), E.io);
      if (p <= 0) return;
      const lift = 0.05 + 0.32 * (ang / Math.PI);
      const N = 60;
      const pts: Array<[number, number, number]> = [];
      for (let k = 0; k <= N * p; k++) {
        const t = k / N;
        // spherical interpolation, so long routes stay great circles
        const so = Math.sin(ang);
        const wa = so < 1e-6 ? 1 - t : Math.sin((1 - t) * ang) / so;
        const wb = so < 1e-6 ? t : Math.sin(t * ang) / so;
        const [la, lo] = fromVec([a[0] * wa + b[0] * wb, a[1] * wa + b[1] * wb, a[2] * wa + b[2] * wb]);
        pts.push(proj(la, lo, lift * Math.sin(Math.PI * t)));
      }
      for (const [w, col] of [
        [arc ? 9 : 7, arc ? `rgba(${arc(i)},0.28)` : 'rgba(255,190,90,0.18)'],
        [arc ? 3.4 : 2.4, arc ? `rgba(${arc(i)},0.98)` : 'rgba(255,214,140,0.95)'],
      ] as Array<[number, string]>) {
        g.strokeStyle = col;
        g.lineWidth = w;
        g.beginPath();
        let on = false;
        pts.forEach((q) => {
          if (!seen(q)) {
            on = false;
            return;
          }
          if (on) g.lineTo(q[0], q[1]);
          else g.moveTo(q[0], q[1]);
          on = true;
        });
        g.stroke();
      }
      if (p >= 1 && seen(proj(...dst))) {
        const [x, y] = proj(...dst);
        const pulse = 0.5 + 0.5 * Math.sin((f - s) * 0.35);
        g.fillStyle = `rgba(255,220,150,${0.35 + 0.4 * pulse})`;
        g.beginPath();
        g.arc(x, y, 7 + 4 * pulse, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = '#FFE6B0';
        g.beginPath();
        g.arc(x, y, 3.2, 0, Math.PI * 2);
        g.fill();
      }
    });
    // Kohima
    const [kx, ky] = proj(...KOHIMA);
    g.fillStyle = 'rgba(255,200,120,0.5)';
    g.beginPath();
    g.arc(kx, ky, 12, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#FFF2D0';
    g.beginPath();
    g.arc(kx, ky, 4.5, 0, Math.PI * 2);
    g.fill();
  }, [tex, f, lon0, zoom, dur]);
  const stars = Array.from({length: 140}, (_, i) => ({x: rnd(i + 5) * 1920, y: rnd(i + 301) * 1080, r: 0.5 + rnd(i + 11) * 1.2, a: 0.2 + rnd(i + 13) * 0.6}));
  const r = R * zoom;
  return (
    <AbsoluteFill style={{background: 'radial-gradient(90% 90% at 65% 50%, #0B1424 0%, #050810 60%, #020308 100%)', overflow: 'hidden'}}>
      {stars.map((s, i) => (
        <div key={i} style={{position: 'absolute', left: s.x, top: s.y, width: s.r * 2, height: s.r * 2, borderRadius: '50%', background: '#fff', opacity: s.a}} />
      ))}
      {/* the atmosphere's glow */}
      <div
        style={{
          position: 'absolute',
          left: CX - r * 1.25,
          top: CY - r * 1.25,
          width: r * 2.5,
          height: r * 2.5,
          borderRadius: '50%',
          background: `radial-gradient(closest-side, rgba(70,140,255,0) ${(1 / 1.25) * 100 - 1}%, rgba(90,160,255,0.45) ${(1 / 1.25) * 100}%, rgba(60,120,255,0.12) ${(1.08 / 1.25) * 100}%, rgba(40,90,220,0) 100%)`,
        }}
      />
      <canvas ref={ref} width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}} />
      {/* the sun's glare at the limb, top left */}
      <div
        style={{
          position: 'absolute',
          left: CX - r * 0.62 - 260,
          top: CY - r * 0.82 - 260,
          width: 520,
          height: 520,
          borderRadius: '50%',
          background: 'radial-gradient(closest-side, rgba(255,240,210,0.9), rgba(255,200,130,0.35) 22%, rgba(255,170,90,0) 100%)',
          mixBlendMode: 'screen',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: CX - r * 0.62 - 700,
          top: CY - r * 0.82 - 2,
          width: 1400,
          height: 4,
          background: 'linear-gradient(90deg, rgba(255,190,120,0), rgba(255,220,170,0.7) 50%, rgba(255,190,120,0))',
          filter: 'blur(1.5px)',
          mixBlendMode: 'screen',
        }}
      />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ 2002 */

/** two prints of 2002 on the dark ground */
const Archive: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const aged = useAged(0);
  const t = f / Math.max(1, dur - 1);
  const leave = inOut(f, dur - 8, dur, E.in);
  const pair = (items: Array<{node: React.ReactNode; x: number; y: number; w: number; h: number; rot: number; dx: number}>, on: number, off: number) =>
    items.map((p, i) => {
      const enter = inOut(f, on + i * 3, on + i * 3 + 16, E.out);
      const gone = off < 0 ? 0 : inOut(f, off, off + 10, E.in);
      return (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: p.x + p.dx * t,
            top: p.y + 26 * (1 - enter),
            width: p.w,
            height: p.h,
            padding: 14,
            background: T7.paper,
            rotate: `${p.rot}deg`,
            scale: String(1 + 0.025 * t),
            boxShadow: '0 24px 60px rgba(0,0,0,0.6)',
            opacity: enter * (1 - gone) * (1 - leave),
            translate: aged.translate,
          }}
        >
          <div style={{width: '100%', height: '100%', overflow: 'hidden', filter: 'grayscale(1) sepia(0.25) contrast(1.08) brightness(0.95)'}}>{p.node}</div>
        </div>
      );
    });
  const imgNode = (src: string) => <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />;
  return (
    <AbsoluteFill style={{backgroundColor: T7.dark, overflow: 'hidden'}}>
      <AbsoluteFill style={{background: 'radial-gradient(75% 70% at 50% 40%, #3A2A1A 0%, #1A130C 60%, #0E0A06 100%)'}} />
      {pair(
        [
          {node: imgNode('img/ph_2002.jpg'), x: 330, y: 70, w: 620, h: 600, rot: -2.5, dx: -20},
          {
            // the church's own 2002 footage, held on its one clean frame
            node: (
              <Freeze frame={0}>
                <PlateCrop src="plate26.mp4" crop={[360, 60, 1240, 1020]} startFrom={112} cw={592} ch={572} filter="none" />
              </Freeze>
            ),
            x: 1000,
            y: 90,
            w: 620,
            h: 600,
            rot: 3,
            dx: -28,
          },
        ],
        0,
        -1,
      )}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ shots */

const imgCrop = (c: Crop): React.CSSProperties => ({
  position: 'absolute',
  width: 1920 / c[2],
  height: 1080 / c[3],
  left: (-c[0] * 1920) / c[2],
  top: (-c[1] * 1080) / c[3],
  objectFit: 'cover',
});

/** one shot, frames local to it */
const Shot: React.FC<{s: ShotT; i: number}> = ({s, i}) => {
  const f = useCurrentFrame();
  const aged = useAged(0);
  const dur = s.b - s.a;
  const t = f / Math.max(1, dur - 1);
  if (s.k === 'prints') return <PrintsV5 prints={(EDIT.prints as unknown as Record<string, PrintT[]>)[s.set!]} dur={dur} />;
  if (s.k === 'sky') return <Sky dur={dur} />;
  if (s.k === 'globe') return <Globe dur={dur} />;
  if (s.k === 'archive') return <Archive dur={dur} />;
  if (s.k === 'old') return <Freeze frame={s.start! + f}><Footage /></Freeze>;
  if (s.raw) return <OffthreadVideo src={staticFile(s.src!)} startFrom={s.start ?? 0} muted style={{width: 1920, height: 1080}} />;
  const dir = i % 2 ? 1 : -1;
  const still = s.k === 'img';
  const z = s.fit ? 1.004 + 0.008 * t : s.hold ? 1.05 : s.soft ? 1.02 + 0.03 * t : still ? 1.05 + 0.07 * t : 1.01 + 0.04 * t;
  const look = s.a < OPENING_END ? {...aged, filter: OPEN_GRADE} : aged;
  let style: React.CSSProperties = {width: 1920, height: 1080, objectFit: 'cover'};
  if (s.crop && still) style = imgCrop(s.crop);
  else if (s.crop) style = {width: 1920, height: 1080, ...cover(s.crop)};
  return (
    <AbsoluteFill style={{overflow: 'hidden', backgroundColor: T7.dark, ...look}}>
      <AbsoluteFill style={{scale: String(z), translate: still && !s.soft && !s.hold && !s.fit ? `${dir * (t - 0.5) * 36}px 0px` : undefined}}>
        {still ? <Img src={staticFile(s.src!)} style={style} /> : <OffthreadVideo src={staticFile(s.src!)} startFrom={s.start ?? 0} muted style={style} />}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ the opening's words */

const SIZE = {s: 33, m: 52, b: 88};

/** gradient stops falling from `a` to nothing between two places (%), along a smoothstep: no visible edge */
const melt = (from: number, to: number, a: number, rgb = '6,8,10') =>
  Array.from({length: 13}, (_, i) => {
    const u = i / 12;
    return `rgba(${rgb},${(a * (1 - u * u * (3 - 2 * u))).toFixed(4)}) ${(from + (to - from) * u).toFixed(2)}%`;
  }).join(', ');

/**
 * The dark side of a picture that carries its caption. It is there for the whole of its pictures (`panel`), so
 * it never comes in or leaves on its own; the blur (a blurred copy of the same shots, not a backdrop filter, which
 * leaves ghosts here) and the dark both melt away before the middle, clear of the speaker. Drawn under the grade.
 */
const SidePanel: React.FC<{side: 'l' | 'r'; span: [number, number]}> = ({side, span}) => {
  const deg = side === 'l' ? 90 : 270;
  const mask = `linear-gradient(${deg}deg, ${melt(16, 46, 1, '0,0,0')})`;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill style={{maskImage: mask, WebkitMaskImage: mask}}>
        <AbsoluteFill style={{filter: 'blur(16px)'}}>
          {SHOTS.map((s, i) =>
            s.a < span[1] && s.b > span[0] ? (
              <Sequence key={s.a} from={s.a - span[0]} durationInFrames={s.b - s.a} layout="none">
                <Shot s={s} i={i} />
              </Sequence>
            ) : null,
          )}
        </AbsoluteFill>
      </AbsoluteFill>
      <AbsoluteFill style={{background: `linear-gradient(${deg}deg, ${melt(10, 56, 0.82)})`}} />
    </AbsoluteFill>
  );
};

/** the soft dark behind the centred captions: one caption's melts into the next one's, never dipping between */
const Shades: React.FC = () => {
  const f = useCurrentFrame();
  const R = 11;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {TITLES.filter((t) => t.shade && f > t.a - R && f < t.out + R).map((t) => {
        const ys = t.rows.map((r) => r.y);
        const h = Math.max(150, Math.max(...ys) - Math.min(...ys) + 190) * 1.25;
        const p = inOut(f, t.a - R, t.a + R, E.io) * (1 - inOut(f, t.out - R, t.out + R, E.io));
        return <AbsoluteFill key={t.a} style={{opacity: p, background: `radial-gradient(1000px ${h}px at ${t.shade![0]}px ${t.shade![1]}px, ${melt(0, 100, 0.6)})`}} />;
      })}
    </AbsoluteFill>
  );
};
/** one caption: its words come out of a blur as each is read; the whole leaves together */
const Title: React.FC<{t: TitleT}> = ({t}) => {
  const f = useCurrentFrame() + t.a;
  const off = inOut(f, t.out - 9, t.out, E.in);
  return (
    <AbsoluteFill style={{opacity: 1 - off}}>
      {t.rows.map((r, i) => {
        const size = r.size ?? SIZE[r.s];
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: r.x - 900,
              width: 1800,
              top: r.y - size / 2,
              textAlign: 'center',
              fontFamily: T7.font,
              fontWeight: r.s === 's' ? 600 : 800,
              fontSize: size,
              lineHeight: 1,
              letterSpacing: r.s === 's' ? '0.34em' : r.s === 'm' ? '0.03em' : '0.04em',
              whiteSpace: 'nowrap',
              color: '#F6F1E7',
              textShadow: '0 2px 18px rgba(0,0,0,0.72), 0 0 3px rgba(0,0,0,0.45)',
            }}
          >
            {r.words.map((w, k) => {
              const p = inOut(f, w.f, w.f + 10, E.out);
              return (
                <span
                  key={k}
                  style={{
                    display: 'inline-block',
                    marginRight: k < r.words.length - 1 ? (r.s === 's' ? '0.62em' : '0.32em') : 0,
                    opacity: p,
                    filter: `blur(${(1 - p) * 10}px)`,
                    translate: `0px ${(1 - p) * 8}px`,
                    color: w.gold || w.hl ? GOLD : undefined,
                    // a highlighted word: gold with a warm glow
                    ...(w.hl ? {textShadow: '0 0 22px rgba(232,194,126,0.55), 0 2px 18px rgba(0,0,0,0.72)'} : {}),
                  }}
                >
                  {w.t}
                </span>
              );
            })}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ the film */

const FLARES = [...SHOTS.filter((s) => s.k === 'prints' || s.k === 'archive').map((s) => s.a)];
const Texture: React.FC = () => {
  const f = useCurrentFrame();
  let leak = 0;
  for (const c of FLARES) if (f >= c - 2 && f < c + 16) leak = Math.max(leak, 0.45 * (1 - Math.max(0, f - c) / 16));
  return <FilmTexture leak={leak} />;
};

const Fade: React.FC = () => {
  const f = useCurrentFrame();
  const opacity = Math.max(1 - inOut(f, 0, 14, E.out), inOut(f, V5_LEN - 20, V5_LEN - 1, E.io));
  return <AbsoluteFill style={{backgroundColor: '#000', opacity}} />;
};

export const FilmV5: React.FC<{noCards?: boolean; audio?: string}> = ({noCards = false, audio = 'v5/voiceover_sfx.m4a'}) => (
  <RawLook.Provider value>
    <AbsoluteFill style={{backgroundColor: T7.dark}}>
      <Fonts />
      {/* the new soundtrack, untouched, with style 7's effects laid over it */}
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

      <CineGrade />
      <Texture />
      {/* finished clips (the church's opening) sit above the grade and the grain, as they were made */}
      {SHOTS.map((s, i) =>
        s.raw ? (
          <Sequence key={s.a} from={s.a} durationInFrames={s.b - s.a} layout="none">
            <Shot s={s} i={i} />
          </Sequence>
        ) : null,
      )}

      {noCards ? null : <Shades />}
      {(noCards ? [] : TITLES).map((t) => (
        <Sequence key={'t' + t.a} from={t.a} durationInFrames={t.out - t.a} layout="none">
          <Title t={t} />
        </Sequence>
      ))}
      <Fade />
    </AbsoluteFill>
  </RawLook.Provider>
);
