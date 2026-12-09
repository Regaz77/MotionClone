import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Img,
  OffthreadVideo,
  Sequence,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import {C, E, F, G} from './theme';
import {inOut, maskInset} from './components/anim';
import {Fonts} from './components/Fonts';
import {FOOTAGE_FILTER, Flash, Grade, PlateCrop} from './components/Plate';
import {CornerMark} from './components/Furniture';
import {ChyronBand, ChyronText, LowerThird, StatBand} from './components/LowerThird';
import {MaskLine, Rule, headStyle} from './components/Type';
import {
  Caption,
  CoverImg,
  DarkPage,
  EditorialPage,
  IndexMark,
  PageIn,
  Paper,
  Tile,
} from './components/Pages';
import {ArchiveStrip, HeroTitle, Outro, PastorCard} from './components/Moments';

/* ==================================================================
 *  TIMELINE — every boundary is the original cut, to the frame.
 *  fps 30000/1001, 4298 frames, 143.41 s.
 * ================================================================== */
const T = {
  hero: [0, 70],
  page1: [70, 165],
  page2: [165, 256],
  pastor: [256, 325],
  archive: [325, 373],
  church: [373, 448],
  grace: [448, 549],
  power: [549, 581],
  bridge: [581, 641],
  evang: [641, 746],
  cong: [746, 1000],
  stat: [790, 1000],
  campus: [1000, 1149],
  branch: [1149, 1313],
  chyA: [1288, 2867],
  leader: [2459, 2543],
  chyB: [2980, 3585],
  tail: [3585, 4195],
  outro: [4195, 4298],
} as const;

/** Lower thirds — frame ranges measured off the original edit. */
type LT = {from: number; to: number; kicker?: string; lines: string[]};
const LOWER_THIRDS: LT[] = [
  {from: 1313, to: 1630, kicker: 'RAISING UP LABOURERS FOR THE HARVEST OF SOULS', lines: ['FAITH HARVEST BIBLE SCHOOL']},
  {from: 1676, to: 1908, kicker: 'TRAINING AND EQUIPPING LEADERS', lines: ['SCHOOL OF THE SUPERNATURAL']},
  {from: 1931, to: 2044, kicker: 'PASTOR', lines: ['SHAN KIKON']},
  {from: 2078, to: 2132, kicker: 'HIS MINISTRY IS CHARACTERISED BY', lines: ['HEALINGS']},
  {from: 2134, to: 2162, kicker: 'HIS MINISTRY IS CHARACTERISED BY', lines: ['DELIVERANCES']},
  {from: 2164, to: 2223, kicker: 'AND THE', lines: ['GIFTS OF THE SPIRIT']},
  {from: 2242, to: 2362, kicker: 'HE IS ALSO CALLED AND BLESSED BY GOD', lines: ['TO MINISTER TO THE NATIONS']},
  {from: 2365, to: 2395, lines: ['CONFERENCES']},
  {from: 2397, to: 2419, lines: ['REVIVAL MEETINGS']},
  {from: 2421, to: 2456, lines: ['CRUSADES']},
  {from: 2546, to: 2630, kicker: 'HIS APOSTOLIC GIFT HAS BEEN USED BY GOD', lines: ['TO IMPACT,EQUIP']},
  {from: 2639, to: 2839, kicker: 'AND RAISE UP', lines: ['HUNDREDS OF PASTORS', 'AND LEADERS']},
  {from: 3005, to: 3164, kicker: 'WHAT GOD BEGAN IN A HUMBLE MANNER IN 2002', lines: ['IN A SMALL ROOM']},
  {from: 3174, to: 3263, kicker: 'AND WHAT WAS PROPHESIED OVER', lines: ['20 YEARS BACK']},
  {from: 3266, to: 3332, kicker: 'HAS NOW BECOME', lines: ['A RIVER OF GRACE']},
  {from: 3342, to: 3404, kicker: 'THAT IS BLESSING', lines: ['THOUSANDS OF PEOPLE']},
  {from: 3410, to: 3443, lines: ['HUNDREDS OF CHURCHES']},
  {from: 3449, to: 3558, kicker: 'AND LEADERS', lines: ['IN SEVERAL NATIONS']},
];

/* ============================== pages ============================== */

/** 21.4–24.9 s — Evangelism and Missions. */
const EvangelismPage: React.FC<{dur: number}> = ({dur}) => {
  const outAt = dur - 16;
  const tiles: Array<[string, [number, number, number, number], number, 'up' | 'left']> = [
    ['img/ev3.jpg', [112, 360, 330, 608], 10, 'up'],
    ['img/ev2.jpg', [466, 360, 330, 608], 15, 'up'],
    ['img/ev1.jpg', [820, 360, 988, 292], 20, 'left'],
    ['img/ev5.jpg', [820, 676, 556, 292], 25, 'left'],
    ['img/ev4.jpg', [1400, 676, 408, 292], 30, 'up'],
  ];
  return (
    <DarkPage>
      <IndexMark n="05" dark delay={4} />
      <div style={{position: 'absolute', left: G.M, top: 150}}>
        <MaskLine delay={4} outAt={outAt} rise={26} dur={26}>
          <div style={headStyle(true, 80, 600)}>Evangelism</div>
        </MaskLine>
      </div>
      <div style={{position: 'absolute', left: G.M + 6, top: 268}}>
        <MaskLine delay={12} outAt={outAt + 2} rise={16} dur={24}>
          <div
            style={{
              fontFamily: F.display,
              fontWeight: 500,
              fontSize: 32,
              letterSpacing: '0.30em',
              color: C.accent,
            }}
          >
            and Missions
          </div>
        </MaskLine>
      </div>
      <div style={{position: 'absolute', right: G.M, top: 190}}>
        <Rule
          width={260}
          thickness={1}
          color="rgba(255,255,255,0.22)"
          delay={8}
          dur={30}
          outAt={outAt}
          origin="right"
        />
      </div>
      {tiles.map(([src, rect, d, dir]) => (
        <Tile key={src} rect={rect} delay={d} dir={dir} outAt={outAt}>
          <CoverImg src={src} filter="saturate(0.94) contrast(1.05)" />
        </Tile>
      ))}
    </DarkPage>
  );
};

/** 33.4–38.3 s — five campuses. The original's five plates, re-set on a grid. */
const CampusPage: React.FC<{dur: number}> = ({dur}) => {
  const outAt = dur - 16;
  const base = T.campus[0];
  const cells: Array<{
    crop: [number, number, number, number];
    rect: [number, number, number, number];
    d: number;
    dir: 'up' | 'left';
  }> = [
    {crop: [64, 199, 654, 370], rect: [112, 300, 560, 318], d: 8, dir: 'up'},
    {crop: [772, 204, 664, 362], rect: [696, 300, 700, 318], d: 13, dir: 'up'},
    {crop: [1491, 404, 392, 458], rect: [1420, 300, 388, 668], d: 18, dir: 'left'},
    {crop: [62, 642, 654, 380], rect: [112, 642, 560, 326], d: 23, dir: 'up'},
    {crop: [770, 650, 668, 372], rect: [696, 642, 700, 326], d: 28, dir: 'up'},
  ];
  return (
    <DarkPage>
      <IndexMark n="06" dark delay={4} />
      <Caption lines={['Today, the ministry extends to 5 campuses in Nagaland']} dur={dur} size={44} top={168} />
      {cells.map((c, i) => (
        <Tile key={i} rect={c.rect} delay={c.d} dir={c.dir} outAt={outAt}>
          <PlateCrop crop={c.crop} startFrom={base} cw={c.rect[2]} ch={c.rect[3]} />
        </Tile>
      ))}
    </DarkPage>
  );
};

/** 38.3–43.8 s — branch churches and mission works. */
const BranchPage: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const outAt = dur - 18;
  const W = 1340;
  const H = 724;
  const X = (1920 - W) / 2;
  const Y = 268;
  const push = 1 + 0.045 * inOut(f, 0, dur, E.soft);
  const leave = inOut(f, outAt, dur, E.in);
  return (
    <DarkPage>
      <IndexMark n="07" dark delay={4} />
      <Caption
        lines={['40 branch churches and mission works', 'in India, Nepal, and Myanmar.']}
        dur={dur}
        size={42}
        top={118}
      />
      <div
        style={{
          position: 'absolute',
          left: X - 26,
          top: Y - 26,
          width: W,
          height: H,
          border: '1px solid rgba(255,255,255,0.16)',
          opacity: inOut(f, 12, 46, E.out) * (1 - leave),
        }}
      />
      {[0, 1, 2].map((i) => {
        const p = inOut(f, 10 + i * 7, 10 + i * 7 + 32, E.io) * (1 - leave);
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: X + (W / 3) * i,
              top: Y,
              width: W / 3,
              height: H,
              overflow: 'hidden',
              clipPath: maskInset(Math.max(0.0001, p), i % 2 ? 'down' : 'up'),
              willChange: 'clip-path',
            }}
          >
            <Img
              src={staticFile('img/mosaic40.jpg')}
              style={{
                position: 'absolute',
                width: W,
                height: H,
                left: -(W / 3) * i,
                top: 0,
                transform: `scale(${push})`,
                transformOrigin: 'center',
              }}
            />
          </div>
        );
      })}
    </DarkPage>
  );
};

/** 82.1–84.8 s — leadership schools, rebuilt as a live four-up. */
const LeaderPage: React.FC<{dur: number}> = ({dur}) => {
  const base = T.leader[0];
  const outAt = dur - 14;
  const cells: Array<{
    crop: [number, number, number, number];
    rect: [number, number, number, number];
    d: number;
    dir: 'up' | 'left';
  }> = [
    {crop: [306, 62, 693, 266], rect: [112, 96, 836, 238], d: 3, dir: 'up'},
    {crop: [1046, 86, 863, 376], rect: [972, 96, 836, 238], d: 8, dir: 'left'},
    {crop: [376, 454, 623, 228], rect: [112, 358, 836, 238], d: 13, dir: 'up'},
    {crop: [1046, 614, 863, 366], rect: [972, 358, 836, 238], d: 18, dir: 'left'},
  ];
  return (
    <DarkPage>
      {cells.map((c, i) => (
        <Tile key={i} rect={c.rect} delay={c.d} dir={c.dir} outAt={outAt}>
          <PlateCrop crop={c.crop} startFrom={base} cw={c.rect[2]} ch={c.rect[3]} />
        </Tile>
      ))}
      <LowerThird lines={['LEADERSHIP', 'SCHOOLS']} dur={dur} />
    </DarkPage>
  );
};

/** A one-beat statement on paper — used where the original holds a title for
 *  under a second and a full editorial spread would never finish building. */
const StatementPage: React.FC<{index: string; head: string; tail: string; dur: number}> = ({
  index,
  head,
  tail,
  dur,
}) => {
  const f = useCurrentFrame();
  const outAt = Math.max(8, dur - 9);
  const track = inOut(f, 0, dur, E.out);
  return (
    <Paper>
      <IndexMark n={index} delay={1} />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          paddingLeft: G.M,
          paddingRight: G.M,
        }}
      >
        <MaskLine delay={1} outAt={outAt} outDur={8} rise={22} dur={11}>
          <div style={{...headStyle(false, 86, 600), letterSpacing: `${-0.012 - 0.006 * track}em`}}>
            {head}
          </div>
        </MaskLine>
        <Rule width={420} thickness={2} delay={5} dur={13} outAt={outAt} outDur={8} style={{marginTop: 30}} />
        <MaskLine delay={6} outAt={outAt} outDur={8} rise={14} dur={11}>
          <div
            style={{
              fontFamily: F.display,
              fontWeight: 500,
              fontSize: 36,
              letterSpacing: '0.30em',
              color: C.onPaper,
              marginTop: 28,
            }}
          >
            {tail}
          </div>
        </MaskLine>
      </div>
    </Paper>
  );
};

/* ================================ film ================================ */

export const Film: React.FC = () => {
  const frame = useCurrentFrame();
  const open = inOut(frame, 0, 18, E.out);

  return (
    <AbsoluteFill style={{backgroundColor: C.ink}}>
      <Fonts />
      <Audio src={staticFile('audio.m4a')} />

      {/* ---- the cleaned footage bed, 1:1 with the original cut ---- */}
      <Sequence from={0} durationInFrames={T.outro[0]} layout="none">
        <AbsoluteFill style={{overflow: 'hidden'}}>
          <OffthreadVideo
            src={staticFile('plate.mp4')}
            muted
            style={{width: 1920, height: 1080, filter: FOOTAGE_FILTER}}
          />
        </AbsoluteFill>
        <Grade strength={0.95} grain={0.045} />
      </Sequence>

      {/* ---- 01 · opening title ------------------------------------
           The establishing shot carried the original's own burned title
           across the glass. It is repaired here and held soft, so the
           new title opens on a rack-focus into the building. */}
      <Sequence from={T.hero[0]} durationInFrames={T.hero[1]} layout="none">
        <HeroPlate dur={T.hero[1]} />
        <HeroTitle head="FAITH HARVEST CHURCH" sub="Kohima" dur={T.hero[1]} />
      </Sequence>

      {/* ---- 02 · origins ---- */}
      <Sequence from={T.page1[0]} durationInFrames={T.page1[1] - T.page1[0]} layout="none">
        <PageIn dir="left" dur={20} veil="paper">
          <EditorialPage
            index="01"
            kicker="Started from a fellowship of"
            head={'20 young men\nand women'}
            tail="in 2002"
            img="img/ph_2002.jpg"
            imgFilter="grayscale(1) contrast(1.08) brightness(1.02)"
            panelRect={[1040, 150, 768, 780]}
            textLeft={G.M}
            textWidth={820}
            headSize={64}
            ghost="2002"
            dur={T.page1[1] - T.page1[0]}
          />
        </PageIn>
      </Sequence>

      {/* ---- 03 · the city ---- */}
      <Sequence from={T.page2[0]} durationInFrames={T.page2[1] - T.page2[0]} layout="none">
        <PageIn dir="left" dur={20}>
          <EditorialPage
            index="02"
            head="in the City of"
            tail="Kohima, Nagaland"
            panelRect={[112, 130, 660, 820]}
            textLeft={900}
            textWidth={840}
            headSize={66}
            ghost="KOHIMA"
            dur={T.page2[1] - T.page2[0]}
          >
            <PlateCrop crop={[44, 136, 628, 624]} startFrom={223} playbackRate={0.34} cw={660} ch={820} />
          </EditorialPage>
        </PageIn>
      </Sequence>

      {/* ---- 04 · pastor ---- */}
      <Sequence from={T.pastor[0]} durationInFrames={T.pastor[1] - T.pastor[0]} layout="none">
        <PageIn dir="up" dur={18}>
          <PastorCard
            kicker="PASTOR"
            head="SHAN KIKON"
            sub="The Church grew rapidly"
            dur={T.pastor[1] - T.pastor[0]}
            src="fix_pastor.mp4"
            startFrom={30}
            playbackRate={0.65}
          />
        </PageIn>
      </Sequence>

      {/* ---- 05 · built ---- */}
      <Sequence from={T.archive[0]} durationInFrames={T.archive[1] - T.archive[0]} layout="none">
        <ArchiveStrip
          shots={[
            'img/con1.jpg', 'img/con2.jpg', 'img/con3.jpg', 'img/con4.jpg',
            'img/con5.jpg', 'img/con6.jpg', 'img/con7.jpg', 'img/con8.jpg',
          ]}
          starts={[-8, 7, 14, 19, 25, 33, 38, 43]}
          total={T.archive[1] - T.archive[0]}
        />
        <Grade strength={0.8} grain={0.055} />
        <Flash at={0} len={6} peak={0.4} />
      </Sequence>

      {/* ---- 06 · the finished church (footage release) ---- */}
      <Sequence from={T.church[0]} durationInFrames={T.church[1] - T.church[0]} layout="none">
        <Flash at={0} len={8} peak={0.3} />
        <CornerMark />
      </Sequence>

      {/* ---- 07 · grace and faith ---- */}
      <Sequence from={T.grace[0]} durationInFrames={T.grace[1] - T.grace[0]} layout="none">
        <PageIn dir="left" dur={20}>
          <EditorialPage
            index="03"
            head={'Through a radical\nmessage of'}
            tail="of GRACE and FAITH"
            img="img/ph_grace.jpg"
            imgFilter="grayscale(1) contrast(1.1)"
            panelRect={[1060, 100, 748, 880]}
            textLeft={G.M}
            textWidth={860}
            headSize={60}
            ghost="GRACE"
            dur={T.grace[1] - T.grace[0]}
          />
        </PageIn>
      </Sequence>

      {/* ---- 08 · the manifestation (a one-second beat: fast, no panel) ---- */}
      <Sequence from={T.power[0]} durationInFrames={T.power[1] - T.power[0]} layout="none">
        <PageIn dir="right" dur={9}>
          <StatementPage
            index="04"
            head="The Manifestation"
            tail="of the Power"
            dur={T.power[1] - T.power[0]}
          />
        </PageIn>
      </Sequence>

      {/* ---- 09 · bridge ---- */}
      <Sequence from={T.bridge[0]} durationInFrames={T.bridge[1] - T.bridge[0]} layout="none">
        <Flash at={0} len={7} peak={0.32} />
        <CornerMark />
      </Sequence>

      {/* ---- 10 · evangelism and missions ---- */}
      <Sequence from={T.evang[0]} durationInFrames={T.evang[1] - T.evang[0]} layout="none">
        <PageIn dir="up" dur={22} veil="ink">
          <EvangelismPage dur={T.evang[1] - T.evang[0]} />
        </PageIn>
      </Sequence>

      {/* ---- 11 · congregation + weekly attendance ---- */}
      <Sequence from={T.cong[0]} durationInFrames={T.cong[1] - T.cong[0]} layout="none">
        <CornerMark />
      </Sequence>
      <Sequence from={T.stat[0]} durationInFrames={T.stat[1] - T.stat[0]} layout="none">
        <StatBand value="3000+" label="Weekly Attendance" dur={T.stat[1] - T.stat[0]} />
      </Sequence>

      {/* ---- 12 · five campuses ---- */}
      <Sequence from={T.campus[0]} durationInFrames={T.campus[1] - T.campus[0]} layout="none">
        <PageIn dir="left" dur={20} veil="ink">
          <CampusPage dur={T.campus[1] - T.campus[0]} />
        </PageIn>
      </Sequence>

      {/* ---- 13 · branch churches ---- */}
      <Sequence from={T.branch[0]} durationInFrames={T.branch[1] - T.branch[0]} layout="none">
        <PageIn dir="right" dur={20} veil="ink">
          <BranchPage dur={T.branch[1] - T.branch[0]} />
        </PageIn>
      </Sequence>

      {/* ---- 14 · the ministry — two chyron chapters over live footage ---- */}
      <Sequence from={T.chyA[0]} durationInFrames={T.chyA[1] - T.chyA[0]} layout="none">
        <ChyronBand dur={T.chyA[1] - T.chyA[0]} />
      </Sequence>
      <Sequence from={T.chyB[0]} durationInFrames={T.chyB[1] - T.chyB[0]} layout="none">
        <ChyronBand dur={T.chyB[1] - T.chyB[0]} />
      </Sequence>
      <Sequence from={T.chyA[0]} durationInFrames={T.tail[1] - T.chyA[0]} layout="none">
        <CornerMark />
      </Sequence>
      {LOWER_THIRDS.map((lt) => (
        <Sequence key={lt.from} from={lt.from} durationInFrames={lt.to - lt.from} layout="none">
          <ChyronText kicker={lt.kicker} lines={lt.lines} dur={lt.to - lt.from} />
        </Sequence>
      ))}

      {/* leadership schools sits inside the chapter as a full page */}
      <Sequence from={T.leader[0]} durationInFrames={T.leader[1] - T.leader[0]} layout="none">
        <PageIn dir="up" dur={16} veil="ink">
          <LeaderPage dur={T.leader[1] - T.leader[0]} />
        </PageIn>
      </Sequence>

      {/* ---- 15 · end mark ---- */}
      <Sequence from={T.outro[0]} durationInFrames={T.outro[1] - T.outro[0]} layout="none">
        <Outro dur={T.outro[1] - T.outro[0]} />
      </Sequence>

      {open < 1 ? <AbsoluteFill style={{backgroundColor: '#000', opacity: 1 - open}} /> : null}
    </AbsoluteFill>
  );
};

/** Repaired opening plate, held soft under the title. */
const HeroPlate: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const k = inOut(f, 0, dur, E.soft);
  const blur = 8.4 - 3.4 * k;
  const bright = 0.66 + 0.1 * k;
  return (
    <AbsoluteFill style={{overflow: 'hidden', backgroundColor: C.ink}}>
      <OffthreadVideo
        src={staticFile('fix_open.mp4')}
        muted
        style={{
          width: 1920,
          height: 1080,
          transform: `scale(${1.06 + 0.02 * k})`,
          filter: `blur(${blur}px) saturate(0.78) contrast(1.05) brightness(${bright})`,
        }}
      />
    </AbsoluteFill>
  );
};
