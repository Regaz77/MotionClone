import React from 'react';
import {AbsoluteFill} from 'remotion';
import {PlateCrop} from '../components/Plate';
import {Night} from './Light';
import {GoldRule, GoldWords, Glow, Kick, Streak} from './Gold';
import {Photo, Rect} from './Photo';
import {K} from './look';
import {Caption} from './Caption';

/* ------------------------------------------------------------------ *
 *  Pages — every place the original edit replaced the picture with a
 *  graphic card. Same words, same order, same timing. Rebuilt as dark,
 *  lit pages: photographs hang in the night with a fine gold line, the
 *  words are revealed by light.
 * ------------------------------------------------------------------ */

const Abs: React.FC<{x: number; y: number; w?: number; center?: boolean; children: React.ReactNode}> = ({x, y, w, center, children}) => (
  <div
    style={{
      position: 'absolute',
      left: center ? x - (w ?? 1600) / 2 : x,
      top: y,
      width: center ? w ?? 1600 : w,
      display: 'flex',
      flexDirection: 'column',
      alignItems: center ? 'center' : 'flex-start',
    }}
  >
    {children}
  </div>
);

const MONO = 'grayscale(1) sepia(0.22) contrast(1.12) brightness(0.95)';
const WARM = 'saturate(0.9) contrast(1.08) sepia(0.06)';

/* ---- 2.7 s · "Started from a fellowship of 20 young men and women in 2002" ---- */
export const PageOrigins: React.FC = () => (
  <AbsoluteFill>
    <Night seed={2} />
    <Photo rect={[1030, 150, 740, 780]} src="img/ph_2002.jpg" filter={MONO} delay={4} dur={30} />
    <Glow x={480} y={520} w={1000} h={620} />
    <Abs x={150} y={292}>
      <GoldWords text="Started from a fellowship of" size={44} weight={500} italic fill="ivory" tracking={0.01} delay={10} per={3} dur={22} glintAt={null} />
    </Abs>
    <Abs x={146} y={368}>
      <GoldWords text="20 young men" size={104} delay={20} per={5} dur={24} />
    </Abs>
    <Abs x={146} y={488}>
      <GoldWords text="and women" size={104} delay={30} per={5} dur={24} />
    </Abs>
    <GoldRule width={420} origin="left" delay={50} dur={30} style={{position: 'absolute', left: 150, top: 640}} />
    <Abs x={146} y={672}>
      <GoldWords text="in 2002" size={120} weight={500} italic fill="ivory" tracking={0.02} delay={56} per={6} dur={26} rise={40} />
    </Abs>
    <Streak y={560} at={50} dur={40} peak={0.55} />
  </AbsoluteFill>
);

/* ---- 5.95 s · "in the City of Kohima, Nagaland" ---- */
export const PageCity: React.FC = () => (
  <AbsoluteFill>
    <Night seed={3} />
    <Photo rect={[150, 150, 780, 780]} delay={2} dur={30} dir="right" drift={0.08}>
      <PlateCrop crop={[44, 136, 628, 624]} startFrom={215} playbackRate={0.34} cw={780} ch={780} filter="contrast(1.08) saturate(0.9)" />
    </Photo>
    <Glow x={1370} y={520} w={900} h={520} />
    <Abs x={1370} y={388} w={900} center>
      <GoldWords text="in the City of" size={80} weight={500} italic fill="ivory" tracking={0.01} delay={12} per={4} dur={22} align="center" glintAt={null} />
    </Abs>
    <Abs x={1370} y={492} w={900} center>
      <GoldWords text="Kohima, Nagaland" size={92} delay={24} per={6} dur={26} align="center" />
    </Abs>
    <GoldRule width={380} diamond delay={46} dur={30} style={{position: 'absolute', left: 1370 - 190, top: 640}} />
    <Streak y={548} at={40} dur={40} peak={0.5} />
  </AbsoluteFill>
);

/* ---- 15.4 s · "Through a radical message of / of GRACE and FAITH" ---- */
export const PageGrace: React.FC = () => (
  <AbsoluteFill>
    <Night seed={4} />
    <Photo rect={[1030, 130, 740, 820]} src="img/ph_grace_print.jpg" filter={MONO} delay={4} dur={30} />
    <Glow x={480} y={540} w={1000} h={640} />
    <Abs x={150} y={318}>
      <GoldWords text="Through a radical message of" size={50} weight={500} italic fill="ivory" tracking={0.01} delay={12} per={3} dur={22} glintAt={null} />
    </Abs>
    <Abs x={146} y={404}>
      <div style={{display: 'flex', alignItems: 'baseline', gap: 26}}>
        <GoldWords text="of" size={64} weight={500} italic fill="ivory" delay={26} dur={22} glintAt={null} />
        <GoldWords text="GRACE" size={132} tracking={0.06} delay={30} dur={26} />
      </div>
    </Abs>
    <Abs x={146} y={556}>
      <div style={{display: 'flex', alignItems: 'baseline', gap: 26}}>
        <GoldWords text="and" size={64} weight={500} italic fill="ivory" delay={40} dur={22} glintAt={null} />
        <GoldWords text="FAITH" size={132} tracking={0.06} delay={44} dur={26} />
      </div>
    </Abs>
    <GoldRule width={460} origin="left" delay={62} dur={30} style={{position: 'absolute', left: 150, top: 740}} />
    <Streak y={600} at={60} dur={40} peak={0.55} />
  </AbsoluteFill>
);

/* ---- 18.6 s · "The Manifestation of the Power of God" (a one-second beat) ---- */
export const PagePower: React.FC = () => (
  <AbsoluteFill>
    <Night seed={5} />
    <Photo rect={[990, 170, 780, 740]} src="img/ph_power.jpg" filter={WARM} dur={16} />
    <Glow x={480} y={500} w={1000} h={560} />
    <Abs x={146} y={392}>
      <GoldWords text="The Manifestation" size={84} delay={2} per={3} dur={14} rise={24} blur={12} glintAt={22} />
    </Abs>
    <Abs x={150} y={500}>
      <GoldWords text="of the Power of God" size={54} weight={500} italic fill="ivory" tracking={0.02} delay={6} per={2} dur={13} rise={18} glintAt={null} />
    </Abs>
    <GoldRule width={380} origin="left" delay={14} dur={18} style={{position: 'absolute', left: 150, top: 600}} />
  </AbsoluteFill>
);

/* ---- 21.8 s · "Evangelism and Missions" — five photographs as one wall ---- */
const EV: Array<[string, number, number, number, number, number]> = [
  ['img/ev1.jpg', 0, 0, 497, 200, 8],
  ['img/ev2.jpg', 500, 0, 239, 400, 13],
  ['img/ev3.jpg', 0, 203, 240, 395, 18],
  ['img/ev4.jpg', 243, 203, 254, 197, 23],
  ['img/ev5.jpg', 243, 403, 496, 195, 28],
];
export const PageEvangelism: React.FC = () => {
  const s = 1.36;
  const ox = 130;
  const oy = (1080 - 598 * s) / 2;
  return (
    <AbsoluteFill>
      <Night seed={6} />
      {EV.map(([src, x, y, w, h, d], i) => (
        <Photo key={i} rect={[ox + x * s + 8, oy + y * s + 8, w * s - 16, h * s - 16]} src={src} filter={WARM} delay={d} dur={26} line={false} dir={i % 2 ? 'up' : 'left'} />
      ))}
      <div
        style={{position: 'absolute', left: ox - 14, top: oy - 14, width: 739 * s + 28, height: 598 * s + 28, border: `1px solid ${K.line}`}}
      />
      <Glow x={1500} y={520} w={760} h={600} />
      <Abs x={1505} y={360} w={700} center>
        <GoldWords text="Evangelism" size={108} delay={14} per={4} dur={26} align="center" />
      </Abs>
      <GoldRule width={340} diamond delay={34} dur={28} style={{position: 'absolute', left: 1505 - 170, top: 516}} />
      <Abs x={1505} y={556} w={700} center>
        <GoldWords text="and Missions" size={68} weight={500} italic fill="ivory" delay={38} per={6} dur={24} align="center" glintAt={null} />
      </Abs>
      <Streak y={480} at={40} dur={40} peak={0.5} />
    </AbsoluteFill>
  );
};

/* ---- 33.5 s · "Today, the ministry extends to 5 campuses in Nagaland" ---- */
export const PageCampus: React.FC = () => {
  const base = 1000;
  const cells: Array<{crop: Rect; rect: Rect; d: number}> = [
    {crop: [64, 199, 654, 370], rect: [150, 330, 540, 300], d: 22},
    {crop: [772, 204, 664, 362], rect: [720, 330, 670, 300], d: 26},
    {crop: [1491, 404, 392, 458], rect: [1420, 330, 350, 630], d: 30},
    {crop: [62, 642, 654, 380], rect: [150, 660, 540, 300], d: 34},
    {crop: [770, 650, 668, 372], rect: [720, 660, 670, 300], d: 38},
  ];
  return (
    <AbsoluteFill>
      <Night seed={7} />
      <Abs x={150} y={92}>
        <GoldWords text="Today, the ministry extends to" size={52} weight={500} italic fill="ivory" tracking={0.01} delay={6} per={3} dur={22} glintAt={null} />
      </Abs>
      <Abs x={146} y={160}>
        <GoldWords text="5 campuses in Nagaland" size={92} delay={16} per={4} dur={24} />
      </Abs>
      <GoldRule width={1620} origin="left" delay={30} dur={40} style={{position: 'absolute', left: 150, top: 296}} />
      {cells.map((c, i) => (
        <Photo key={i} rect={c.rect} delay={c.d} dur={26} line={false} dir={i % 2 ? 'up' : 'left'}>
          <PlateCrop crop={c.crop} startFrom={base - 14} cw={c.rect[2]} ch={c.rect[3]} filter="contrast(1.08) saturate(0.9)" />
        </Photo>
      ))}
    </AbsoluteFill>
  );
};

/* ---- 38.6 s · "40 branch churches and mission works in India, Nepal, and Myanmar." ---- */
export const PageBranch: React.FC = () => (
  <AbsoluteFill>
    <Night seed={8} />
    <Abs x={146} y={70}>
      <GoldWords text="40 branch churches and mission works" size={76} delay={8} per={3} dur={22} />
    </Abs>
    <Abs x={150} y={160}>
      <GoldWords text="in India, Nepal, and Myanmar." size={50} weight={500} italic fill="ivory" tracking={0.01} delay={22} per={3} dur={22} glintAt={null} />
    </Abs>
    <Photo rect={[150, 270, 1620, 740]} src="img/mosaic40.jpg" filter={WARM} delay={6} dur={34} drift={0.05} />
    <Streak y={130} at={34} dur={40} peak={0.45} />
  </AbsoluteFill>
);

/* ---- 82.2 s · "LEADERSHIP SCHOOLS" — four pieces of footage, the caption over them ---- */
export const PageLeader: React.FC<{dur: number}> = ({dur}) => {
  const base = 2459;
  const cells: Array<{crop: Rect; rect: Rect; d: number}> = [
    {crop: [306, 62, 693, 266], rect: [150, 80, 800, 300], d: 16},
    {crop: [1046, 86, 836, 364], rect: [1000, 80, 770, 300], d: 20},
    {crop: [376, 454, 623, 228], rect: [150, 410, 800, 262], d: 24},
    {crop: [1046, 614, 836, 356], rect: [1000, 410, 770, 262], d: 28},
  ];
  return (
    <AbsoluteFill>
      <Night seed={9} />
      {cells.map((c, i) => (
        <Photo key={i} rect={c.rect} delay={c.d} dur={26} line={false} dir={i % 2 ? 'up' : 'left'}>
          <PlateCrop crop={c.crop} startFrom={base - 14} cw={c.rect[2]} ch={c.rect[3]} filter="contrast(1.08) saturate(0.9)" />
        </Photo>
      ))}
      <Caption lines={['LEADERSHIP', 'SCHOOLS']} dur={dur + 200} delay={20} scrim={false} />
    </AbsoluteFill>
  );
};

/* ---- 54.7 s · the original's two-photo card under "SCHOOL OF THE SUPERNATURAL" ---- */
export const PageSupernatural: React.FC = () => {
  const cells: Array<{src: string; rect: Rect; d: number}> = [
    {src: 'img/sup_left.jpg', rect: [150, 110, 880, 560], d: 14},
    {src: 'img/sup_right.jpg', rect: [1060, 110, 710, 560], d: 19},
  ];
  return (
    <AbsoluteFill>
      <Night seed={10} />
      {cells.map((c, i) => (
        <Photo key={i} rect={c.rect} src={c.src} filter={WARM} delay={c.d} dur={26} dir={i ? 'up' : 'left'} />
      ))}
    </AbsoluteFill>
  );
};

export {Kick};
