import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {C, G} from '../theme';
import {Nave} from './Nave';
import {Portal, Rect} from './Portal';
import {PlateCrop} from './Plate';
import {Hairline, Words, accent, head, lead} from './Type';
import {ChyronText, Floor} from './LowerThird';

/* ------------------------------------------------------------------ *
 *  Designed pages — every place the original edit replaced the picture
 *  with a graphic card. Same words, same order, same timing; rebuilt in
 *  the Nave language. Exits are not animated: each page is consumed by
 *  the doorway that opens through it (see Door).
 * ------------------------------------------------------------------ */

const cover = (src: string, filter?: string): React.ReactNode => (
  <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover', filter}} />
);

/** Left- or right-hand text column, vertically centred. */
const Column: React.FC<{left: number; width: number; children: React.ReactNode}> = ({left, width, children}) => (
  <div
    style={{
      position: 'absolute',
      left,
      top: 0,
      bottom: 0,
      width,
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
    }}
  >
    {children}
  </div>
);

/* ---- 2.7 s · "Started from a fellowship of 20 young men and women in 2002" ---- */
export const PageOrigins: React.FC = () => (
  <AbsoluteFill>
    <Nave offset={40} />
    <Portal rect={[820, 0, 1100, 1080]} feather={{l: 0.44}}>
      {cover('img/ph_2002.jpg', 'grayscale(1) sepia(0.3) contrast(1.1) brightness(1.04)')}
    </Portal>
    <Column left={G.M} width={880}>
      <Words text="Started from a fellowship of" delay={16} per={3} dur={22} rise={22} blur={10} style={lead(44)} />
      <Words text="20 young men and women" delay={26} per={4} dur={24} style={{...head(74), marginTop: 22}} />
      <Hairline width={440} delay={52} dur={34} style={{marginTop: 34}} />
      <Words text="in 2002" delay={60} per={5} dur={26} rise={44} blur={18} style={{...accent(138), marginTop: 22}} />
    </Column>
  </AbsoluteFill>
);

/* ---- 5.95 s · "in the City of Kohima, Nagaland" ---- */
export const PageCity: React.FC = () => (
  <AbsoluteFill>
    <Nave offset={170} />
    <Portal rect={[0, 0, 1100, 1080]} feather={{r: 0.44}}>
      <PlateCrop crop={[44, 136, 628, 624]} startFrom={223} playbackRate={0.34} cw={1100} ch={1080} />
    </Portal>
    <Column left={1020} width={840}>
      <Words text="in the City of" delay={16} per={4} dur={22} style={lead(60)} />
      <Words text="Kohima, Nagaland" delay={28} per={6} dur={26} rise={40} blur={16} style={{...head(94), marginTop: 20}} />
      <Hairline width={420} delay={58} dur={34} style={{marginTop: 38}} />
    </Column>
  </AbsoluteFill>
);

/* ---- 8.8 s · "PASTOR SHAN KIKON — The Church grew rapidly" ---- */
export const PagePastor: React.FC = () => (
  <AbsoluteFill>
    <Nave offset={260} />
    <Portal rect={[240, 70, 1440, 540]} feather={{l: 0.2, r: 0.2, t: 0.12, b: 0.32}}>
      <PlateCrop
        crop={[700, 200, 920, 265]}
        src="fix_pastor.mp4"
        startFrom={30}
        playbackRate={0.65}
        cw={1440}
        ch={540}
        filter="grayscale(1) contrast(1.12) brightness(1.06)"
      />
    </Portal>
    <div style={{position: 'absolute', left: 0, right: 0, top: 650, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
      <Words
        text="PASTOR SHAN KIKON"
        delay={18}
        per={7}
        dur={26}
        rise={36}
        blur={16}
        style={{fontFamily: "'Archivo', sans-serif", fontVariationSettings: "'wdth' 115", fontWeight: 700, fontSize: 84, letterSpacing: '0.02em', color: C.ivory, lineHeight: 1.05}}
      />
      <Hairline width={340} delay={42} dur={28} origin="center" style={{marginTop: 28}} />
      <Words text="The Church grew rapidly" delay={44} per={5} dur={24} rise={24} blur={12} style={{...accent(50), marginTop: 26}} />
    </div>
  </AbsoluteFill>
);

/* ---- 15.4 s · "Through a radical message of / of GRACE and FAITH" ---- */
export const PageGrace: React.FC = () => (
  <AbsoluteFill>
    <Nave offset={380} />
    <Portal rect={[820, 0, 1100, 1080]} feather={{l: 0.44}}>
      {cover('img/ph_grace.jpg', 'grayscale(1) sepia(0.25) contrast(1.12) brightness(1.04)')}
    </Portal>
    <Column left={G.M} width={900}>
      <Words text="Through a radical message of" delay={16} per={3} dur={22} rise={22} blur={10} style={lead(52)} />
      <Words text="of GRACE and FAITH" delay={30} per={6} dur={26} rise={42} blur={16} style={{...head(86), marginTop: 22}} />
      <Hairline width={440} delay={60} dur={34} style={{marginTop: 38}} />
    </Column>
  </AbsoluteFill>
);

/* ---- 18.6 s · "The Manifestation of the Power" (a one-second beat) ---- */
export const PagePower: React.FC = () => (
  <AbsoluteFill>
    <Nave offset={520} />
    <Portal rect={[860, 0, 1060, 1080]} dur={16} feather={{l: 0.42}}>
      {cover('img/ph_power.jpg', 'saturate(0.9) contrast(1.06)')}
    </Portal>
    <Column left={G.M} width={880}>
      <Words text="The Manifestation" delay={6} per={2} dur={13} rise={26} blur={10} style={head(82)} />
      <Hairline width={400} delay={12} dur={16} style={{marginTop: 28}} />
      <Words text="of the Power" delay={14} per={3} dur={14} rise={28} blur={10} style={{...accent(88), marginTop: 18}} />
    </Column>
  </AbsoluteFill>
);

/* ---- 21.8 s · "Evangelism and Missions" — five panes bleeding off the right edge ---- */
const EV: Array<[string, number, number, number, number, number]> = [
  // src, x, y, w, h (in source-mosaic units), delay
  ['img/ev1.jpg', 0, 0, 497, 200, 12],
  ['img/ev2.jpg', 500, 0, 239, 400, 17],
  ['img/ev3.jpg', 0, 203, 240, 395, 22],
  ['img/ev4.jpg', 243, 203, 254, 197, 27],
  ['img/ev5.jpg', 243, 403, 496, 195, 32],
];

export const PageEvangelism: React.FC = () => {
  const f = useCurrentFrame();
  const s = 1.6;
  const mw = 739 * s;
  const mh = 598 * s;
  const rect: Rect = [840, 0, 1080, 1080];
  return (
    <AbsoluteFill>
      <Nave offset={640} />
      <Portal rect={rect} feather={{l: 0.16}} drift={0.03}>
        <div style={{position: 'absolute', left: 60, top: (rect[3] - mh) / 2, width: mw, height: mh}}>
          {EV.map(([src, x, y, w, h, d], i) => {
            const p = Math.max(0, Math.min(1, (f - d) / 22));
            const e = 1 - Math.pow(1 - p, 3);
            return (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  left: x * s + 4,
                  top: y * s + 4,
                  width: w * s - 8,
                  height: h * s - 8,
                  overflow: 'hidden',
                  clipPath: `inset(${(1 - e) * 100}% 0 0 0)`,
                }}
              >
                <Img
                  src={staticFile(src)}
                  style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1.12 - 0.12 * e})`, filter: 'saturate(0.95) contrast(1.05)'}}
                />
              </div>
            );
          })}
        </div>
      </Portal>
      <Column left={G.M} width={700}>
        <Words text="Evangelism" delay={14} per={4} dur={26} rise={44} blur={16} style={head(112)} />
        <Hairline width={380} delay={34} dur={30} style={{marginTop: 30}} />
        <Words text="and Missions" delay={38} per={6} dur={26} rise={30} blur={12} style={{...accent(76), marginTop: 18}} />
      </Column>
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
      <Nave offset={760} intensity={0.8} />
      <div style={{position: 'absolute', left: G.M, top: 118}}>
        <Words text="Today, the ministry extends to 5 campuses in Nagaland" delay={10} per={3} dur={22} rise={26} blur={10} style={lead(54)} />
        <Hairline width={420} delay={30} dur={30} style={{marginTop: 24}} />
      </div>
      {cells.map((c, i) => (
        <Portal key={i} rect={c.rect} delay={c.d} dur={28} radius={3} drift={0.04}>
          <PlateCrop crop={c.crop} startFrom={base - 14} cw={c.rect[2]} ch={c.rect[3]} />
        </Portal>
      ))}
    </AbsoluteFill>
  );
};

/* ---- 38.6 s · "40 branch churches and mission works in India, Nepal, and Myanmar." ---- */
export const PageBranch: React.FC = () => (
  <AbsoluteFill>
    <Nave offset={900} intensity={0.8} />
    <div style={{position: 'absolute', left: G.M, top: 100}}>
      <Words text="40 branch churches and mission works" delay={10} per={3} dur={22} rise={26} blur={10} style={lead(48)} />
      <Words text="in India, Nepal, and Myanmar." delay={22} per={3} dur={22} rise={26} blur={10} style={{...lead(48), marginTop: 2}} />
    </div>
    <Portal rect={[0, 250, 1920, 830]} feather={{t: 0.14, l: 0.05, r: 0.05}} drift={0.045}>
      {cover('img/mosaic40.jpg')}
    </Portal>
  </AbsoluteFill>
);

/* ---- 82.2 s · "LEADERSHIP SCHOOLS" — a four-up over the floor ---- */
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
      <Nave offset={1000} intensity={0.7} />
      {cells.map((c, i) => (
        <Portal key={i} rect={c.rect} delay={c.d} dur={26} radius={3} drift={0.04}>
          <PlateCrop crop={c.crop} startFrom={base - 14} cw={c.rect[2]} ch={c.rect[3]} />
        </Portal>
      ))}
      <Floor dur={dur + 200} fadeOut={1} />
      <ChyronText lines={['LEADERSHIP', 'SCHOOLS']} dur={dur + 200} />
    </AbsoluteFill>
  );
};

/* ---- 54.7 s · the original's two-photo card under "SCHOOL OF THE SUPERNATURAL" ----
 * The caption itself is drawn by the film's lower-third layer, above this page. */
export const PageSupernatural: React.FC = () => {
  const cells: Array<{src: string; rect: Rect; d: number}> = [
    {src: 'img/sup_left.jpg', rect: [150, 130, 860, 540], d: 16},
    {src: 'img/sup_right.jpg', rect: [1070, 130, 700, 670], d: 21},
  ];
  return (
    <AbsoluteFill>
      <Nave offset={1240} intensity={0.75} />
      {cells.map((c, i) => (
        <Portal key={i} rect={c.rect} delay={c.d} dur={26} radius={3} drift={0.05}>
          {cover(c.src, 'saturate(0.92) contrast(1.05)')}
        </Portal>
      ))}
    </AbsoluteFill>
  );
};
