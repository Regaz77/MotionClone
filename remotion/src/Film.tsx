import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {E, P} from './theme';
import {inOut} from './components/anim';
import {Fonts} from './components/Fonts';
import {FOOTAGE_FILTER, Grade} from './components/Plate';
import {CornerMark, visibility} from './components/Furniture';
import {ChyronText, StatFloor} from './components/LowerThird';
import {Door} from './components/Door';
import {
  PageBranch,
  PageCampus,
  PageCity,
  PageEvangelism,
  PageGrace,
  PageLeader,
  PageSupernatural,
  PageOrigins,
  PagePower,
} from './components/Pages';
import {ArchiveStrip, Hero, Outro} from './components/Moments';
import {PastorOriginal} from './components/PastorOriginal';

/* ==================================================================
 *  TIMELINE
 *  Every boundary is the original cut, to the frame.
 *  1920×1080 · 30000/1001 fps · 4298 frames · 143.41 s
 *
 *  A page that follows footage opens its doorway LEAD frames before the
 *  original cut, over footage that is still clean; a page that is
 *  followed by footage stays on for TAIL frames while a doorway opens
 *  through it onto the picture. Pages that follow pages need neither.
 * ================================================================== */
const LEAD = 14;
const TAIL = 14;

const T = {
  hero: [0, 70],
  origins: [70, 165],
  city: [165, 256],
  pastor: [256, 330],
  archive: [330, 373],
  grace: [448, 549],
  power: [549, 581],
  evang: [641, 746],
  stat: [790, 1000],
  campus: [1000, 1149],
  branch: [1149, 1313],
  leader: [2459, 2543],
  tail: [3575, 4195],
  outro: [4195, 4298],
} as const;

/** One page, placed on the timeline with its doorway(s). */
const Page: React.FC<{
  span: readonly [number, number];
  lead?: number;
  tail?: number;
  openDur?: number;
  children: React.ReactNode;
}> = ({span, lead = 0, tail = 0, openDur = 16, children}) => {
  const from = span[0] - lead;
  const dur = span[1] + tail - from;
  return (
    <Sequence from={from} durationInFrames={dur} layout="none">
      <Door openDur={openDur} closeAt={tail ? span[1] - from : undefined} closeDur={tail}>
        {children}
      </Door>
    </Sequence>
  );
};

/** Lower thirds — frame ranges measured off the original edit. */
type LT = {from: number; to: number; kicker?: string; lines: string[]; sub?: boolean};
const LOWER_THIRDS: LT[] = [
  {from: 1313, to: 1630, kicker: 'RAISING UP LABOURERS FOR THE HARVEST OF SOULS', lines: ['FAITH HARVEST BIBLE SCHOOL'], sub: true},
  {from: 1676, to: 1908, kicker: 'TRAINING AND EQUIPPING LEADERS', lines: ['SCHOOL OF THE SUPERNATURAL'], sub: true},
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

/** Frames where a paper page fills the picture (the corner mark prints in ink there). */
const PAPER: Array<[number, number]> = [
  [T.origins[0] - LEAD, T.city[1]],
  [T.grace[0] - LEAD, T.power[1] + TAIL],
  [T.evang[0] - LEAD, T.evang[1] + TAIL],
  [T.campus[0] - LEAD, T.branch[1] + TAIL],
  [1638 - LEAD, 1740 + TAIL],
  [T.leader[0] - LEAD, T.leader[1] + TAIL],
];
const onPaper = (f: number) =>
  Math.max(0, ...PAPER.map(([a, b]) => inOut(f, a + 4, a + 14, E.io) * (1 - inOut(f, b - 12, b - 2, E.io))));

/* ================================ film ================================ */

export const Film: React.FC = () => {
  const frame = useCurrentFrame();
  const open = inOut(frame, 0, 18, E.out);
  // the original pastor scene carries its own mark: ours steps out before it
  const furniture = visibility(frame, [84, T.tail[1]], [[T.pastor[0] - 4, T.archive[1] + TAIL]]);

  const archShots = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => `img/con${n}.jpg`);

  return (
    <AbsoluteFill style={{backgroundColor: P.paper}}>
      <Fonts />
      <Audio src={staticFile('audio.m4a')} />

      {/* ---- the cleaned footage bed, 1:1 with the original cut ---- */}
      <Sequence from={0} durationInFrames={T.outro[0]} layout="none">
        <AbsoluteFill style={{overflow: 'hidden'}}>
          <OffthreadVideo src={staticFile('plate.mp4')} muted style={{width: 1920, height: 1080, filter: FOOTAGE_FILTER}} />
        </AbsoluteFill>
      </Sequence>

      {/* ---- the original's two-photo card, rebuilt; captions ride above it ---- */}
      <Page span={[1638, 1740]} lead={LEAD} tail={TAIL}>
        <PageSupernatural />
      </Page>

      {/* ---- captions: under the pages, so every doorway reveals them ---- */}
      {LOWER_THIRDS.map((lt) => (
        <Sequence key={lt.from} from={lt.from} durationInFrames={lt.to - lt.from} layout="none">
          <ChyronText kicker={lt.kicker} lines={lt.lines} sub={lt.sub} dur={lt.to - lt.from} />
        </Sequence>
      ))}
      <Sequence from={T.stat[0]} durationInFrames={T.stat[1] - T.stat[0]} layout="none">
        <StatFloor value="3000+" label="Weekly Attendance" dur={T.stat[1] - T.stat[0]} />
      </Sequence>

      {/* ---- 01 · opening ---- */}
      <Sequence from={T.hero[0]} durationInFrames={T.hero[1] - T.hero[0]} layout="none">
        <Hero />
      </Sequence>

      {/* ---- 02–04 · origins ---- */}
      <Page span={T.origins} lead={LEAD}>
        <PageOrigins />
      </Page>
      <Page span={T.city}>
        <PageCity />
      </Page>
      {/* the original scene itself — its own wipe in, its own cut out — with light laid over it */}
      <Sequence from={T.pastor[0]} durationInFrames={T.pastor[1] - T.pastor[0]} layout="none">
        <PastorOriginal dur={T.pastor[1] - T.pastor[0]} />
      </Sequence>

      {/* ---- 05 · the building of the church ---- */}
      <Page span={T.archive} tail={TAIL} openDur={10}>
        <ArchiveStrip
          shots={archShots}
          starts={[-13, 2, 9, 14, 20, 28, 33, 38]}
          total={T.archive[1] - T.archive[0] + TAIL}
        />
      </Page>

      {/* ---- 07–08 · grace, and the power ---- */}
      <Page span={T.grace} lead={LEAD}>
        <PageGrace />
      </Page>
      <Page span={T.power} tail={TAIL} openDur={10}>
        <PagePower />
      </Page>

      {/* ---- 10 · evangelism and missions ---- */}
      <Page span={T.evang} lead={LEAD} tail={TAIL}>
        <PageEvangelism />
      </Page>

      {/* ---- 12–13 · campuses and branches ---- */}
      <Page span={T.campus} lead={LEAD}>
        <PageCampus />
      </Page>
      <Page span={T.branch} tail={TAIL}>
        <PageBranch />
      </Page>

      {/* ---- 14 · leadership schools sits inside the ministry chapter ---- */}
      <Page span={T.leader} lead={LEAD} tail={TAIL}>
        <PageLeader dur={T.leader[1] - T.leader[0] + LEAD + TAIL} />
      </Page>

      {/* ---- 15 · end mark ---- */}
      <Sequence from={T.outro[0]} durationInFrames={T.outro[1] - T.outro[0]} layout="none">
        <Outro dur={T.outro[1] - T.outro[0]} />
      </Sequence>

      {/* one grade over everything */}
      <Grade strength={0.42 - 0.22 * Math.max(onPaper(frame), visibility(frame, [T.pastor[0] - 6, T.pastor[1] + 14]))} grain={0.035} />

      {/* the mark, top right */}
      <AbsoluteFill style={{pointerEvents: 'none'}}>
        <CornerMark opacity={furniture} ink={onPaper(frame)} />
      </AbsoluteFill>

      {open < 1 ? <AbsoluteFill style={{backgroundColor: P.paper, opacity: 1 - open}} /> : null}
    </AbsoluteFill>
  );
};
