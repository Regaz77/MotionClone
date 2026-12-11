import React from 'react';
import {AbsoluteFill, OffthreadVideo, staticFile, useCurrentFrame} from 'remotion';
import {E} from '../theme';
import {inOut} from '../components/anim';
import {PlateCrop} from '../components/Plate';
import {Bar, Head, Ink, Label, Shot} from './Type';
import {B, M} from './look';

/* ==================================================================
 *  LOOK B ON THE 2026 CUT — titles where the cut has them.
 *
 *  Every line of text stands where the same words stand in the church's
 *  2026 cut: each line is placed by the top of its capitals and set to
 *  the same capital height, measured off the cut's own frames (the
 *  lower-third template: yellow bar x 246–339, y 642–945; text from
 *  x 437). The style is look B's: heavy condensed capitals, tracked
 *  labels, one red accent. The pages keep look B's black ground and
 *  photographs; the footage and photographs are shown as they are, with
 *  no grade or filter, and no shading is laid over the footage under the
 *  captions: a soft shadow carries the words instead.
 * ================================================================== */
type Rect = [number, number, number, number];

/** Archivo and Inter capital heights, in em (OS/2 sCapHeight). */
const CAP_HEAD = 0.686;
const CAP_LABEL = 0.7275;
/** where the top of the capitals falls inside each component's box, in em
 *  (hhea ascent/descent with Head's line height 0.88 and Label's 1.18) */
const TOP_HEAD = 0.088;
const TOP_LABEL = 0.2262;

export const SHADOW = '0 2px 14px rgba(0,0,0,0.55), 0 0 2px rgba(0,0,0,0.35)';

export type Line = {
  t: string;
  /** left edge, or the centre when align is 'center' */
  x: number;
  /** top of the capitals */
  cap: number;
  /** capital height */
  h: number;
  kind?: 'head' | 'label';
  align?: 'left' | 'center';
  tracking?: number;
  delay?: number;
  color?: string;
  /** largest width the line may take; it is set smaller to fit */
  maxW?: number;
};

const HEAD_EM = 0.47;
const fitSize = (l: Line) => {
  const raw = l.h / (l.kind === 'label' ? CAP_LABEL : CAP_HEAD);
  if (!l.maxW) return raw;
  const chars = l.t.replace(/[[\]]/g, '').length;
  const em = l.kind === 'label' ? 0.7 + (l.tracking ?? 0.22) : HEAD_EM;
  return Math.min(raw, l.maxW / (chars * em));
};

/** one line of text, its capitals at (x, cap) */
export const At26: React.FC<{l: Line; outAt?: number; outDur?: number; shadow?: boolean}> = ({l, outAt, outDur = 8, shadow = false}) => {
  const size = fitSize(l);
  const label = l.kind === 'label';
  const top = l.cap - (label ? TOP_LABEL : TOP_HEAD) * size;
  const center = l.align === 'center';
  return (
    <div style={{position: 'absolute', left: l.x, top, transform: center ? 'translateX(-50%)' : undefined}}>
      {label ? (
        <Label
          text={l.t}
          size={size}
          tracking={l.tracking ?? 0.22}
          delay={l.delay ?? 0}
          outAt={outAt}
          outDur={outDur}
          color={l.color ?? B.white}
          align={l.align}
          style={shadow ? {textShadow: SHADOW} : undefined}
        />
      ) : (
        <Head lines={[l.t]} size={size} delay={l.delay ?? 0} dur={14} outAt={outAt} outDur={outDur} color={l.color} align={l.align} shadow={shadow ? SHADOW : undefined} />
      )}
    </div>
  );
};

/* ------------------------------------------------------------------ *
 *  LOWER THIRDS — the cut's template, line for line.
 * ------------------------------------------------------------------ */
export const TX = 437;
const KICK: [number, number] = [732, 32];
const TITLE: [number, number] = [785, 61];

export type LT26 = {from: number; to: number; lines: Array<Omit<Line, 'x'>>};
const std = (from: number, to: number, kicker: string, title: string): LT26 => ({
  from,
  to,
  lines: [
    {t: kicker, cap: KICK[0], h: KICK[1], kind: 'label', tracking: 0.06},
    {t: title, cap: TITLE[0], h: TITLE[1]},
  ],
});
const one = (from: number, to: number, title: string): LT26 => ({from, to, lines: [{t: title, cap: 751, h: 61}]});

export const LOWER_THIRDS_26: LT26[] = [
  {from: 1313, to: 1630, lines: [
    {t: 'Faith Harvest Bible School', cap: 728, h: 45},
    {t: 'Raising up labourers for the harvest of souls', cap: 805, h: 27, kind: 'label', tracking: 0.04},
  ]},
  {from: 1676, to: 1908, lines: [
    {t: 'School of the Supernatural', cap: 728, h: 45},
    {t: 'Training and equipping leaders', cap: 805, h: 27, kind: 'label', tracking: 0.04},
  ]},
  {from: 1931, to: 2044, lines: [
    {t: 'Pastor', cap: 728, h: 45, kind: 'label', tracking: 0.04},
    {t: 'Shan Kikon', cap: 790, h: 61},
  ]},
  std(2078, 2132, 'His ministry is characterised by', 'Healings'),
  std(2134, 2162, 'His ministry is characterised by', 'Deliverances'),
  std(2164, 2223, 'And the', 'Gifts of the Spirit'),
  std(2242, 2362, 'He is also called and blessed by God', 'To minister to the nations'),
  one(2365, 2395, 'Conferences'),
  one(2397, 2419, 'Revival meetings'),
  one(2421, 2456, 'Crusades'),
  {from: 2546, to: 2630, lines: [
    {t: 'His apostolic gift has been used by God', cap: 729, h: 32, kind: 'label', tracking: 0.06},
    {t: 'To impact, equip', cap: 792, h: 61},
  ]},
  {from: 2639, to: 2839, lines: [
    {t: 'And raise up', cap: 660, h: 31, kind: 'label', tracking: 0.06},
    {t: 'Hundreds of pastors', cap: 713, h: 61},
    {t: 'and leaders', cap: 815, h: 61},
  ]},
  std(3005, 3164, 'What God began in a humble manner in 2002', 'In a small room'),
  std(3174, 3263, 'And what was prophesied over', '20 years back'),
  std(3266, 3332, 'Has now become', 'A river of grace'),
  std(3342, 3404, 'That is blessing', 'Thousands of people'),
  one(3410, 3443, 'Hundreds of churches'),
  std(3449, 3558, 'And leaders', 'In several nations'),
];

/** a lower third: the red bar where the cut's bar stands, the lines where its lines stand */
export const Caption26: React.FC<{lines: Array<Omit<Line, 'x'>>; dur: number; delay?: number}> = ({lines, dur, delay = 0}) => {
  const tt = Math.min(1, dur / 60);
  const outAt = dur - (dur > 30 ? 9 : 6);
  const outDur = dur > 30 ? 9 : 6;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <Bar w={12} h={303} vertical delay={delay} dur={12 * tt} outAt={outAt} outDur={outDur} style={{left: 327, top: 642}} />
      {lines.map((l, i) => (
        <At26 key={i} l={{...l, x: TX, delay: delay + (l.kind === 'label' ? 4 : 6 + 3 * i) * tt}} outAt={outAt} outDur={outDur} shadow />
      ))}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ *
 *  OPENING — the church as it is; its name where the cut has it.
 * ------------------------------------------------------------------ */
export const Hero26: React.FC<{dur: number}> = ({dur}) => {
  const out = dur - 8;
  return (
    <AbsoluteFill>
      <OffthreadVideo src={staticFile('fix_open.mp4')} muted style={{width: 1920, height: 1080}} />
      <At26 l={{t: 'Faith Harvest Church', x: 958, cap: 476, h: 66, align: 'center', delay: 4}} outAt={out} shadow />
      <At26 l={{t: 'Kohima', x: 946, cap: 584, h: 34, kind: 'label', tracking: 0.5, align: 'center', delay: 14}} outAt={out} shadow />
    </AbsoluteFill>
  );
};

/* ---- "Started from a fellowship of 20 young men and women in 2002" ---- */
export const PageOrigins26: React.FC = () => (
  <AbsoluteFill>
    <Ink />
    <Shot rect={[960, 0, 960, 1080]} src="img/ph_2002.jpg" delay={2} dur={14} dir="right" />
    <At26 l={{t: 'Started from a fellowship of', x: 144, cap: 362, h: 22, kind: 'label', delay: 8}} />
    <At26 l={{t: '20 young men and women', x: 136, cap: 410, h: 36, delay: 12, maxW: 780}} />
    <Bar w={90} h={8} delay={24} style={{left: 144, top: 504}} />
    <At26 l={{t: 'in [2002]', x: 144, cap: 560, h: 50, delay: 28}} />
  </AbsoluteFill>
);

/* ---- "in the City of Kohima, Nagaland" ---- */
export const PageCity26: React.FC = () => (
  <AbsoluteFill>
    <Ink />
    <Shot rect={[0, 0, 960, 1080]} delay={0} dur={14} dir="left" drift={0.08}>
      <PlateCrop src="plate.mp4" crop={[44, 136, 628, 624]} startFrom={215} playbackRate={0.34} cw={960} ch={1080} filter="none" />
    </Shot>
    <At26 l={{t: 'in the City of', x: 1318, cap: 420, h: 62, align: 'center', delay: 10, maxW: 900}} />
    <At26 l={{t: 'Kohima, Nagaland', x: 1318, cap: 536, h: 34, kind: 'label', tracking: 0.2, align: 'center', delay: 16, maxW: 900}} />
  </AbsoluteFill>
);

/* ---- "Through a radical message of / of GRACE and FAITH" ---- */
export const PageGrace26: React.FC = () => (
  <AbsoluteFill>
    <Ink />
    <Shot rect={[960, 0, 960, 1080]} src="img/ph_grace_print.jpg" delay={2} dur={14} dir="right" />
    <At26 l={{t: 'Through a radical message of', x: 88, cap: 458, h: 36, delay: 8, maxW: 840}} />
    <At26 l={{t: 'of grace and faith', x: 96, cap: 516, h: 22, kind: 'label', tracking: 0.4, delay: 16, maxW: 840}} />
    <Bar w={90} h={8} delay={26} style={{left: 96, top: 570}} />
  </AbsoluteFill>
);

/* ---- "The Manifestation of the Power of God" (a one-second beat) ---- */
export const PagePower26: React.FC = () => (
  <AbsoluteFill>
    <Ink />
    <Shot rect={[960, 0, 960, 1080]} src="img/ph_power.jpg" delay={0} dur={10} dir="right" />
    <At26 l={{t: 'The Manifestation', x: 88, cap: 360, h: 54, delay: 1, maxW: 840}} />
    <At26 l={{t: 'of the Power of God', x: 100, cap: 444, h: 30, kind: 'label', tracking: 0.16, delay: 6, maxW: 840}} />
  </AbsoluteFill>
);

/* ---- "Evangelism and Missions" — five photographs as one wall ---- */
const EV: Array<[string, number, number, number, number, number]> = [
  ['img/ev1.jpg', 0, 0, 497, 200, 4],
  ['img/ev2.jpg', 500, 0, 239, 400, 7],
  ['img/ev3.jpg', 0, 203, 240, 395, 10],
  ['img/ev4.jpg', 243, 203, 254, 197, 13],
  ['img/ev5.jpg', 243, 403, 496, 195, 16],
];
export const PageEvangelism26: React.FC = () => {
  // the wall stops short of the words, which stand at x 1196 as in the cut
  const s = 1.42;
  const ox = M;
  const oy = (1080 - 598 * s) / 2;
  return (
    <AbsoluteFill>
      <Ink />
      {EV.map(([src, x, y, w, h, d], i) => (
        <Shot key={i} rect={[ox + x * s + 5, oy + y * s + 5, w * s - 10, h * s - 10]} src={src} delay={d} dur={14} dir={i % 2 ? 'up' : 'left'} />
      ))}
      <At26 l={{t: 'Evangelism', x: 1196, cap: 104, h: 80, delay: 12, maxW: 680}} />
      <Bar w={90} h={8} delay={24} style={{left: 1200, top: 210}} />
      <At26 l={{t: 'and Missions', x: 1196, cap: 940, h: 40, kind: 'label', tracking: 0.3, delay: 26, maxW: 700}} />
    </AbsoluteFill>
  );
};

/* ---- "3000+ Weekly Attendance": the footage as it is; a floor of ink
 *  takes the place of the cut's white band, and the words stand where
 *  the cut has them, centred under the picture ---- */
export const Stat26: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const floor = inOut(f, 0, 6, E.out);
  const n = Math.round(inOut(f, 6, 44, E.out) * 3000);
  const out = dur - 8;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill
        style={{
          opacity: floor,
          background: `linear-gradient(180deg, rgba(11,11,13,0) 0%, rgba(11,11,13,0) 76%, ${B.ink} 79.5%, ${B.ink} 100%)`,
        }}
      />
      <At26 l={{t: `${n}[+]`, x: 940, cap: 874, h: 66, align: 'center', delay: 4}} outAt={out} />
      <At26 l={{t: 'Weekly Attendance', x: 960, cap: 954, h: 46, kind: 'label', tracking: 0.3, align: 'center', delay: 38}} outAt={out} />
    </AbsoluteFill>
  );
};

/* ---- "Today, the ministry extends to 5 campuses in Nagaland" ---- */
const wide = ([x, y, w, h]: Rect): Rect => {
  const k = (1920 - 2 * M) / (1920 - 300);
  return [M + (x - 150) * k, y, w * k, h];
};
export const PageCampus26: React.FC = () => {
  const base = 1000;
  const cells: Array<{crop: Rect; rect: Rect; d: number}> = [
    {crop: [64, 199, 654, 370], rect: wide([150, 330, 540, 300]), d: 14},
    {crop: [772, 204, 664, 362], rect: wide([720, 330, 670, 300]), d: 17},
    {crop: [1491, 404, 392, 458], rect: wide([1420, 330, 350, 630]), d: 20},
    {crop: [62, 642, 654, 380], rect: wide([150, 660, 540, 300]), d: 23},
    {crop: [770, 650, 668, 372], rect: wide([720, 660, 670, 300]), d: 26},
  ];
  return (
    <AbsoluteFill>
      <Ink />
      <At26 l={{t: 'Today, the ministry extends to [5] campuses in Nagaland', x: 64, cap: 84, h: 48, delay: 6, maxW: 1790}} />
      {cells.map((c, i) => (
        <Shot key={i} rect={c.rect} delay={c.d} dur={14} dir={i % 2 ? 'up' : 'left'}>
          <PlateCrop src="plate.mp4" crop={c.crop} startFrom={base - 14} cw={c.rect[2]} ch={c.rect[3]} filter="none" />
        </Shot>
      ))}
    </AbsoluteFill>
  );
};

/* ---- "40 branch churches and mission works in India, Nepal, and Myanmar." ---- */
export const PageBranch26: React.FC = () => (
  <AbsoluteFill>
    <Ink />
    <At26 l={{t: '[40] branch churches and mission works', x: 60, cap: 36, h: 52, delay: 6, maxW: 1800}} />
    <At26 l={{t: 'in India, Nepal, and Myanmar.', x: 64, cap: 112, h: 40, kind: 'label', tracking: 0.12, delay: 16, maxW: 1800}} />
    <Shot rect={[M, 240, 1920 - 2 * M, 840]} src="img/mosaic40.jpg" delay={4} dur={16} dir="up" drift={0.06} />
  </AbsoluteFill>
);

/* ---- "LEADERSHIP SCHOOLS" — four pieces of footage, the caption where the cut has it ---- */
export const PageLeader26: React.FC<{dur: number}> = ({dur}) => {
  const base = 2459;
  const cells: Array<{crop: Rect; rect: Rect; d: number}> = [
    {crop: [306, 62, 693, 266], rect: wide([150, 80, 800, 300]), d: 14},
    {crop: [1046, 86, 836, 364], rect: wide([1000, 80, 770, 300]), d: 17},
    {crop: [376, 454, 623, 228], rect: wide([150, 410, 800, 262]), d: 20},
    {crop: [1046, 614, 836, 356], rect: wide([1000, 410, 770, 262]), d: 23},
  ];
  return (
    <AbsoluteFill>
      <Ink />
      {cells.map((c, i) => (
        <Shot key={i} rect={c.rect} delay={c.d} dur={14} dir={i % 2 ? 'up' : 'left'}>
          <PlateCrop src="plate.mp4" crop={c.crop} startFrom={base - 14} cw={c.rect[2]} ch={c.rect[3]} filter="none" />
        </Shot>
      ))}
      <Caption26
        lines={[
          {t: 'Leadership', cap: 712, h: 64},
          {t: 'Schools', cap: 810, h: 64},
        ]}
        dur={dur + 200}
        delay={18}
      />
    </AbsoluteFill>
  );
};

/* ---- the original's two-photo card under "SCHOOL OF THE SUPERNATURAL" ---- */
export const PageSupernatural26: React.FC = () => {
  const cells: Array<{src: string; rect: Rect; d: number}> = [
    {src: 'img/sup_left.jpg', rect: wide([150, 110, 880, 560]), d: 8},
    {src: 'img/sup_right.jpg', rect: wide([1060, 110, 710, 560]), d: 12},
  ];
  return (
    <AbsoluteFill>
      <Ink />
      {cells.map((c, i) => (
        <Shot key={i} rect={c.rect} src={c.src} delay={c.d} dur={14} dir={i ? 'up' : 'left'} />
      ))}
    </AbsoluteFill>
  );
};
