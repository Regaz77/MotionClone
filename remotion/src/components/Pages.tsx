import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {P} from '../theme';
import {CAP, Paper} from './Paper';
import {Portal, Rect} from './Portal';
import {PlateCrop} from './Plate';
import {Hairline, Words, accent, head, kicker, lead} from './Type';
import {ChyronText} from './LowerThird';

/* ------------------------------------------------------------------ *
 *  Designed pages — every place the original edit replaced the picture
 *  with a graphic card. Same words, same order, same timing; rebuilt in
 *  the Gallery language: warm paper, photographs hung as framed prints,
 *  charcoal serif with ochre details. Exits are not animated: each page
 *  is consumed by the doorway that opens through it (see Door).
 *
 *  Every line is placed by the top of its capitals, at the position the
 *  same words held in the original edit (measured off its frames).
 * ------------------------------------------------------------------ */

const cover = (src: string, filter?: string): React.ReactNode => (
  <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover', filter}} />
);

const At: React.FC<{
  x: number;
  cap: number;
  size: number;
  label?: boolean;
  center?: boolean;
  children: React.ReactNode;
}> = ({x, cap, size, label = false, center = false, children}) => (
  <div
    style={{
      position: 'absolute',
      left: x,
      top: cap - (label ? CAP.label : CAP.display) * size,
      transform: center ? 'translateX(-50%)' : undefined,
      display: 'flex',
      flexDirection: 'column',
      alignItems: center ? 'center' : 'flex-start',
    }}
  >
    {children}
  </div>
);

const one = (st: React.CSSProperties): React.CSSProperties => ({...st, lineHeight: 1, whiteSpace: 'nowrap'});

/** tracked Inter line in ochre */
const spaced = (size: number, track: number): React.CSSProperties => ({
  ...kicker(size),
  letterSpacing: `${track}em`,
  lineHeight: 1,
  whiteSpace: 'nowrap',
});

const MONO = 'grayscale(1) sepia(0.16) contrast(1.06)';

/* ---- 2.7 s · "Started from a fellowship of 20 young men and women in 2002" ---- */
export const PageOrigins: React.FC = () => (
  <AbsoluteFill>
    <Paper />
    <Portal rect={[1000, 140, 800, 790]} delay={6} dur={30}>
      {cover('img/ph_2002.jpg', MONO)}
    </Portal>
    <At x={142} cap={367} size={37}>
      <Words text="Started from a fellowship of" delay={16} per={3} dur={22} rise={22} blur={10} style={one({...lead(37), letterSpacing: '0.06em', color: P.ink2})} />
    </At>
    <At x={142} cap={412} size={67}>
      <Words text="20 young men and women" delay={26} per={4} dur={24} style={one(head(67))} />
    </At>
    <Hairline width={440} delay={52} dur={34} style={{position: 'absolute', left: 142, top: 512}} />
    <At x={142} cap={555} size={98}>
      <Words text="in 2002" delay={60} per={5} dur={26} rise={44} blur={18} style={one({...accent(98), letterSpacing: '0.1em'})} />
    </At>
  </AbsoluteFill>
);

/* ---- 5.95 s · "in the City of Kohima, Nagaland" ---- */
export const PageCity: React.FC = () => (
  <AbsoluteFill>
    <Paper />
    <Portal rect={[110, 130, 820, 820]} delay={4} dur={30} drift={0.04}>
      <PlateCrop crop={[44, 136, 628, 624]} startFrom={215} playbackRate={0.34} cw={792} ch={792} />
    </Portal>
    <At x={1322} cap={422} size={78} center>
      <Words text="in the City of" delay={16} per={4} dur={22} style={one(head(78))} />
    </At>
    <At x={1322} cap={541} size={30} label center>
      <Words text="Kohima, Nagaland" delay={28} per={6} dur={26} rise={30} blur={12} style={{...spaced(30, 0.32), paddingLeft: '0.32em'}} />
    </At>
    <Hairline width={360} origin="center" delay={58} dur={34} style={{position: 'absolute', left: 1322 - 180, top: 612}} />
  </AbsoluteFill>
);

/* ---- 15.4 s · "Through a radical message of / of GRACE and FAITH" ---- */
export const PageGrace: React.FC = () => (
  <AbsoluteFill>
    <Paper />
    <Portal rect={[840, 120, 740, 840]} delay={6} dur={30}>
      {cover('img/ph_grace_print.jpg', MONO)}
    </Portal>
    <At x={95} cap={461} size={50}>
      <Words text="Through a radical message of" delay={16} per={3} dur={22} rise={22} blur={10} style={one(head(50))} />
    </At>
    <At x={95} cap={523} size={24} label>
      <Words text="of GRACE and FAITH" delay={30} per={6} dur={26} rise={24} blur={12} style={spaced(24, 0.5)} />
    </At>
    <Hairline width={420} delay={60} dur={34} style={{position: 'absolute', left: 95, top: 588}} />
  </AbsoluteFill>
);

/* ---- 18.6 s · "The Manifestation of the Power of God" (a one-second beat) ---- */
export const PagePower: React.FC = () => (
  <AbsoluteFill>
    <Paper />
    <Portal rect={[880, 200, 920, 600]} dur={16}>
      {cover('img/ph_power.jpg', 'saturate(0.88) sepia(0.06) contrast(1.04)')}
    </Portal>
    <At x={90} cap={364} size={96}>
      <Words text="The Manifestation" delay={6} per={2} dur={13} rise={26} blur={10} style={one(head(96))} />
    </At>
    <At x={90} cap={454} size={45}>
      <Words text="of the Power of God" delay={12} per={3} dur={14} rise={20} blur={8} style={one({...accent(45), letterSpacing: '0.04em'})} />
    </At>
  </AbsoluteFill>
);

/* ---- 21.8 s · "Evangelism and Missions" — five prints hung as a wall ---- */
const EV: Array<[string, number, number, number, number, number]> = [
  // src, x, y, w, h (in source-mosaic units), delay
  ['img/ev1.jpg', 0, 0, 497, 200, 10],
  ['img/ev2.jpg', 500, 0, 239, 400, 15],
  ['img/ev3.jpg', 0, 203, 240, 395, 20],
  ['img/ev4.jpg', 243, 203, 254, 197, 25],
  ['img/ev5.jpg', 243, 403, 496, 195, 30],
];

export const PageEvangelism: React.FC = () => {
  const s = 1.4;
  const ox = 80;
  const oy = (1080 - 598 * s) / 2;
  return (
    <AbsoluteFill>
      <Paper />
      {EV.map(([src, x, y, w, h, d], i) => (
        <Portal key={i} rect={[ox + x * s + 9, oy + y * s + 9, w * s - 18, h * s - 18]} delay={d} dur={26} border={10} drift={0.04}>
          {cover(src, 'saturate(0.92) sepia(0.05) contrast(1.04)')}
        </Portal>
      ))}
      <At x={1507} cap={85} size={108} center>
        <Words text="Evangelism" delay={14} per={4} dur={26} rise={44} blur={16} style={one(head(108))} />
      </At>
      <Hairline width={380} origin="center" delay={34} dur={30} style={{position: 'absolute', left: 1507 - 190, top: 205}} />
      <At x={1507} cap={954} size={72} center>
        <Words text="and Missions" delay={38} per={6} dur={26} rise={30} blur={12} style={one({...accent(72), letterSpacing: '0.06em'})} />
      </At>
    </AbsoluteFill>
  );
};

/* ---- 33.5 s · "Today, the ministry extends to 5 campuses in Nagaland" ---- */
export const PageCampus: React.FC = () => {
  const base = 1000;
  const cells: Array<{crop: Rect; rect: Rect; d: number}> = [
    {crop: [64, 199, 654, 370], rect: [150, 290, 540, 320], d: 22},
    {crop: [772, 204, 664, 362], rect: [714, 290, 680, 320], d: 26},
    {crop: [1491, 404, 392, 458], rect: [1418, 290, 352, 678], d: 30},
    {crop: [62, 642, 654, 380], rect: [150, 634, 540, 334], d: 34},
    {crop: [770, 650, 668, 372], rect: [714, 634, 680, 334], d: 38},
  ];
  return (
    <AbsoluteFill>
      <Paper />
      <At x={67} cap={87} size={67}>
        <Words text="Today, the ministry extends to 5 campuses in Nagaland" delay={10} per={3} dur={22} rise={26} blur={10} style={one(lead(67))} />
      </At>
      <Hairline width={420} delay={30} dur={30} style={{position: 'absolute', left: 67, top: 176}} />
      {cells.map((c, i) => (
        <Portal key={i} rect={c.rect} delay={c.d} dur={28} border={10} drift={0.04}>
          <PlateCrop crop={c.crop} startFrom={base - 14} cw={c.rect[2] - 20} ch={c.rect[3] - 20} />
        </Portal>
      ))}
    </AbsoluteFill>
  );
};

/* ---- 38.6 s · "40 branch churches and mission works in India, Nepal, and Myanmar." ---- */
export const PageBranch: React.FC = () => (
  <AbsoluteFill>
    <Paper />
    <At x={64} cap={37} size={67}>
      <Words text="40 branch churches and mission works" delay={10} per={3} dur={22} rise={26} blur={10} style={one(lead(67))} />
    </At>
    <At x={64} cap={108} size={67}>
      <Words text="in India, Nepal, and Myanmar." delay={22} per={3} dur={22} rise={26} blur={10} style={one(lead(67))} />
    </At>
    <Portal rect={[170, 236, 1580, 800]} delay={8} dur={32} drift={0.035}>
      {cover('img/mosaic40.jpg', 'saturate(0.94) sepia(0.04)')}
    </Portal>
  </AbsoluteFill>
);

/* ---- 82.2 s · "LEADERSHIP SCHOOLS" — four prints, the caption label over them ---- */
export const PageLeader: React.FC<{dur: number}> = ({dur}) => {
  const base = 2459;
  const cells: Array<{crop: Rect; rect: Rect; d: number}> = [
    {crop: [306, 62, 693, 266], rect: [150, 70, 836, 352], d: 16},
    {crop: [1046, 86, 863, 376], rect: [1010, 70, 760, 352], d: 20},
    {crop: [376, 454, 623, 228], rect: [150, 446, 836, 330], d: 24},
    {crop: [1046, 614, 863, 366], rect: [1010, 446, 760, 330], d: 28},
  ];
  return (
    <AbsoluteFill>
      <Paper />
      {cells.map((c, i) => (
        <Portal key={i} rect={c.rect} delay={c.d} dur={26} border={10} drift={0.04}>
          <PlateCrop crop={c.crop} startFrom={base - 14} cw={c.rect[2] - 20} ch={c.rect[3] - 20} />
        </Portal>
      ))}
      <ChyronText lines={['LEADERSHIP', 'SCHOOLS']} dur={dur + 200} />
    </AbsoluteFill>
  );
};

/* ---- 54.7 s · the original's two-photo card under "SCHOOL OF THE SUPERNATURAL" ----
 * The caption itself is drawn by the film's lower-third layer, above this page. */
export const PageSupernatural: React.FC = () => {
  const cells: Array<{src: string; rect: Rect; d: number}> = [
    {src: 'img/sup_left.jpg', rect: [150, 120, 860, 550], d: 16},
    {src: 'img/sup_right.jpg', rect: [1070, 120, 700, 550], d: 21},
  ];
  return (
    <AbsoluteFill>
      <Paper />
      {cells.map((c, i) => (
        <Portal key={i} rect={c.rect} delay={c.d} dur={26} drift={0.05}>
          {cover(c.src, 'saturate(0.92) sepia(0.05) contrast(1.04)')}
        </Portal>
      ))}
    </AbsoluteFill>
  );
};
