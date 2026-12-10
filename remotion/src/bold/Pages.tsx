import React from 'react';
import {AbsoluteFill} from 'remotion';
import {PlateCrop} from '../components/Plate';
import {Bar, Head, Ink, Label, Shot} from './Type';
import {B, M, MONO_B, WARM_B} from './look';
import {CaptionB} from './Caption';

/* ------------------------------------------------------------------ *
 *  Pages, look B. Same words, same order, same timing as the original's
 *  graphic cards. Photographs bleed off the edge of the frame; the words
 *  stand beside them in heavy capitals.
 * ------------------------------------------------------------------ */
type Rect = [number, number, number, number];

const At: React.FC<{x: number; y: number; children: React.ReactNode}> = ({x, y, children}) => (
  <div style={{position: 'absolute', left: x, top: y}}>{children}</div>
);

/** Look A's cell layouts sit on a 150 px margin; look B's on 120. */
const wide = ([x, y, w, h]: Rect): Rect => {
  const k = (1920 - 2 * M) / (1920 - 300);
  return [M + (x - 150) * k, y, w * k, h];
};

/* ---- "Started from a fellowship of 20 young men and women in 2002" ---- */
export const PageOriginsB: React.FC = () => (
  <AbsoluteFill>
    <Ink />
    <Shot rect={[960, 0, 960, 1080]} src="img/ph_2002.jpg" filter={MONO_B} delay={2} dur={14} dir="right" />
    <At x={M} y={292}>
      <Label text="Started from a fellowship of" size={26} color={B.soft} delay={8} />
    </At>
    <At x={M - 4} y={346}>
      <Head lines={['20 young men', 'and women']} size={132} delay={12} per={4} />
    </At>
    <Bar w={90} h={8} delay={30} style={{left: M, top: 618}} />
    <At x={M - 4} y={660}>
      <Head lines={['in [2002]']} size={190} delay={34} dur={16} />
    </At>
  </AbsoluteFill>
);

/* ---- "in the City of Kohima, Nagaland" ---- */
export const PageCityB: React.FC = () => (
  <AbsoluteFill>
    <Ink />
    <Shot rect={[0, 0, 960, 1080]} delay={0} dur={14} dir="left" drift={0.08}>
      <PlateCrop src="plate_b.mp4" crop={[44, 136, 628, 624]} startFrom={215} playbackRate={0.34} cw={960} ch={1080} filter="contrast(1.1) saturate(1.05)" />
    </Shot>
    <At x={1080} y={372}>
      <Label text="in the City of" size={26} color={B.soft} delay={10} />
    </At>
    <At x={1076} y={424}>
      <Head lines={['Kohima,', 'Nagaland']} size={170} delay={14} per={5} />
    </At>
    <Bar w={90} h={8} delay={34} style={{left: 1080, top: 760}} />
  </AbsoluteFill>
);

/* ---- "Through a radical message of / of GRACE and FAITH" ---- */
const SmallWord: React.FC<{text: string; delay: number}> = ({text, delay}) => (
  <Label text={text} size={46} tracking={0.12} color={B.red} weight={700} delay={delay} style={{marginRight: 24, marginBottom: 22}} />
);
export const PageGraceB: React.FC = () => (
  <AbsoluteFill>
    <Ink />
    <Shot rect={[960, 0, 960, 1080]} src="img/ph_grace_print.jpg" filter={MONO_B} delay={2} dur={14} dir="right" />
    <At x={M} y={262}>
      <Label text="Through a radical message of" size={26} color={B.soft} delay={8} />
    </At>
    <At x={M} y={318}>
      <div style={{display: 'flex', alignItems: 'flex-end'}}>
        <SmallWord text="of" delay={14} />
        <Head lines={['Grace']} size={220} delay={16} dur={16} />
      </div>
    </At>
    <At x={M} y={528}>
      <div style={{display: 'flex', alignItems: 'flex-end'}}>
        <SmallWord text="and" delay={24} />
        <Head lines={['Faith']} size={220} delay={26} dur={16} />
      </div>
    </At>
    <Bar w={90} h={8} delay={40} style={{left: M, top: 776}} />
  </AbsoluteFill>
);

/* ---- "The Manifestation of the Power of God" (a one-second beat) ---- */
export const PagePowerB: React.FC = () => (
  <AbsoluteFill>
    <Ink />
    <Shot rect={[960, 0, 960, 1080]} src="img/ph_power.jpg" filter={WARM_B} delay={0} dur={10} dir="right" />
    <At x={M - 4} y={378}>
      <Head lines={['The', 'Manifestation']} size={112} delay={1} per={3} dur={10} />
    </At>
    <Bar w={90} h={8} delay={8} dur={8} style={{left: M, top: 604}} />
    <At x={M} y={636}>
      <Label text="of the Power of God" size={34} tracking={0.16} delay={6} dur={10} />
    </At>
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
export const PageEvangelismB: React.FC = () => {
  const s = 1.5;
  const ox = M;
  const oy = (1080 - 598 * s) / 2;
  return (
    <AbsoluteFill>
      <Ink />
      {EV.map(([src, x, y, w, h, d], i) => (
        <Shot key={i} rect={[ox + x * s + 5, oy + y * s + 5, w * s - 10, h * s - 10]} src={src} filter={WARM_B} delay={d} dur={14} dir={i % 2 ? 'up' : 'left'} />
      ))}
      <At x={1300} y={420}>
        <Head lines={['Evangelism']} size={98} delay={12} dur={16} />
      </At>
      <Bar w={90} h={8} delay={24} style={{left: 1304, top: 540}} />
      <At x={1304} y={574}>
        <Label text="and Missions" size={34} tracking={0.16} delay={26} />
      </At>
    </AbsoluteFill>
  );
};

/* ---- "Today, the ministry extends to 5 campuses in Nagaland" ---- */
export const PageCampusB: React.FC = () => {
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
      <At x={M} y={100}>
        <Label text="Today, the ministry extends to" size={26} color={B.soft} delay={4} />
      </At>
      <At x={M - 4} y={148}>
        <Head lines={['[5] campuses in Nagaland']} size={128} delay={8} dur={16} />
      </At>
      {cells.map((c, i) => (
        <Shot key={i} rect={c.rect} delay={c.d} dur={14} dir={i % 2 ? 'up' : 'left'}>
          <PlateCrop src="plate_b.mp4" crop={c.crop} startFrom={base - 14} cw={c.rect[2]} ch={c.rect[3]} filter="contrast(1.1) saturate(1.04)" />
        </Shot>
      ))}
    </AbsoluteFill>
  );
};

/* ---- "40 branch churches and mission works in India, Nepal, and Myanmar." ---- */
export const PageBranchB: React.FC = () => (
  <AbsoluteFill>
    <Ink />
    <At x={M - 4} y={74}>
      <Head lines={['[40] branch churches and mission works']} size={94} delay={6} dur={16} />
    </At>
    <At x={M} y={176}>
      <Label text="in India, Nepal, and Myanmar." size={26} color={B.soft} delay={16} />
    </At>
    <Shot rect={[M, 240, 1920 - 2 * M, 840]} src="img/mosaic40.jpg" filter={WARM_B} delay={4} dur={16} dir="up" drift={0.06} />
  </AbsoluteFill>
);

/* ---- "LEADERSHIP SCHOOLS" — four pieces of footage, the caption over them ---- */
export const PageLeaderB: React.FC<{dur: number}> = ({dur}) => {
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
          <PlateCrop src="plate_b.mp4" crop={c.crop} startFrom={base - 14} cw={c.rect[2]} ch={c.rect[3]} filter="contrast(1.1) saturate(1.04)" />
        </Shot>
      ))}
      <CaptionB lines={['Leadership', 'Schools']} dur={dur + 200} delay={18} scrim={false} />
    </AbsoluteFill>
  );
};

/* ---- the original's two-photo card under "SCHOOL OF THE SUPERNATURAL" ---- */
export const PageSupernaturalB: React.FC = () => {
  const cells: Array<{src: string; rect: Rect; d: number}> = [
    {src: 'img/sup_left.jpg', rect: wide([150, 110, 880, 560]), d: 8},
    {src: 'img/sup_right.jpg', rect: wide([1060, 110, 710, 560]), d: 12},
  ];
  return (
    <AbsoluteFill>
      <Ink />
      {cells.map((c, i) => (
        <Shot key={i} rect={c.rect} src={c.src} filter={WARM_B} delay={c.d} dur={14} dir={i ? 'up' : 'left'} />
      ))}
    </AbsoluteFill>
  );
};
