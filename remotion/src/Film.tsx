import React from 'react';
import {AbsoluteFill, Audio, Freeze, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {E} from './theme';
import {inOut} from './components/anim';
import {Fonts} from './components/Fonts';
import {visibility} from './components/Furniture';
import {PastorOriginal} from './components/PastorOriginal';
import {FILM_FILTER, K} from './cine/look';
import {CineGrade, Flare, Grain} from './cine/Light';
import {Caption, Stat} from './cine/Caption';
import {
  PageBranch,
  PageCampus,
  PageCity,
  PageEvangelism,
  PageGrace,
  PageLeader,
  PageOrigins,
  PagePower,
  PageSupernatural,
} from './cine/Pages';
import {ArchiveFramed, Drones, DRONES_LEN, EndMark, Hero} from './cine/Moments';

/* ==================================================================
 *  TIMELINE — "Cinematic Gold"
 *  1920×1080 · 30000/1001 fps
 *
 *  Up to frame 4195 every boundary is the original cut, to the frame.
 *  Then the finale: the three Jubilee drone shots (360 frames, 18 beats),
 *  then the end mark (the original's last 103 frames). The music is the
 *  original track with 18 beats repeated at frame 4119 (see
 *  tools/build_finale.sh), so the end mark plays on the original ending.
 *
 *  A page that follows footage fades up through a flare of light over
 *  LEAD frames before the cut, while the footage is still clean; a page
 *  followed by footage fades away over TAIL frames after it. A page that
 *  follows a page fades up over the previous one, which is held still.
 * ================================================================== */
const LEAD = 14;
const TAIL = 14;

const T = {
  hero: [0, 70],
  origins: [70, 165],
  city: [165, 256],
  pastor: [256, 330],
  archive: [330, 390],
  grace: [448, 549],
  power: [549, 587],
  evang: [641, 746],
  stat: [790, 1000],
  campus: [1000, 1149],
  branch: [1149, 1313],
  supernatural: [1638, 1740],
  leader: [2459, 2543],
  footageEnd: [0, 4195],
} as const;

const FINALE = T.footageEnd[1];
const END_MARK = FINALE + DRONES_LEN;
const END_LEN = 103;
export const FILM_LEN = END_MARK + END_LEN;

/** One page on the timeline, faded in and out through light. */
const Page: React.FC<{
  span: readonly [number, number];
  lead?: number;
  tail?: number;
  hold?: number;
  children: React.ReactNode;
}> = ({span, lead = 0, tail = 0, hold = 0, children}) => {
  const from = span[0] - lead;
  const dur = span[1] + tail + hold - from;
  return (
    <Sequence from={from} durationInFrames={dur} layout="none">
      <PageFade inDur={lead || 10} outAt={tail ? span[1] - from : undefined} outDur={tail}>
        {hold ? (
          <Freeze frame={span[1] - from - 1} active={(f) => f >= span[1] - from - 1}>
            {children}
          </Freeze>
        ) : (
          children
        )}
      </PageFade>
    </Sequence>
  );
};

const PageFade: React.FC<{inDur: number; outAt?: number; outDur: number; children: React.ReactNode}> = ({inDur, outAt, outDur, children}) => {
  const f = useCurrentFrame();
  const a = inOut(f, 0, inDur, E.io);
  const b = outAt === undefined ? 0 : inOut(f, outAt, outAt + outDur, E.io);
  return (
    <AbsoluteFill style={{opacity: a * (1 - b), transform: `scale(${1.025 - 0.025 * a + 0.02 * b})`}}>{children}</AbsoluteFill>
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

/**
 * The original's dark left-hand panel (x 0–293) runs under most of the
 * ministry chapter. There the picture is trimmed to x ≥ 296 and enlarged
 * to fill the frame (≈9% of the height is lost top and bottom); across
 * the cuts to and from full-width footage it eases between the two.
 */
const PANEL = 296;
const PANEL_SPANS: Array<[number, number]> = [
  [1313, 2848],
  [3005, 3557],
];
const panel = (f: number) =>
  Math.max(0, ...PANEL_SPANS.map(([a, b]) => inOut(f, a - 10, a, E.io) * (1 - inOut(f, b, b + 10, E.io))));

/** Where the film passes through light. */
const FLARES: Array<[number, number?, number?]> = [
  [63, 18, 0.65],
  [168, 14, 0.5],
  [256, 12, 0.5],
  [441, 18, 0.6],
  [552, 12, 0.5],
  [594, 16, 0.6],
  [634, 18, 0.6],
  [753, 16, 0.6],
  [993, 18, 0.6],
  [1152, 14, 0.5],
  [1320, 16, 0.6],
  [1631, 18, 0.6],
  [1747, 16, 0.6],
  [2452, 18, 0.6],
  [2550, 16, 0.6],
  [FINALE, 16, 0.7],
  [END_MARK, 20, 0.55],
];

/* ================================ film ================================ */

export const Film: React.FC = () => {
  const frame = useCurrentFrame();
  const c = panel(frame);
  const s = 1920 / (1920 - PANEL * c);
  const mark = visibility(frame, [84, FINALE], [[T.pastor[0] - 4, T.archive[1] + 4]]);

  return (
    <AbsoluteFill style={{backgroundColor: K.black}}>
      <Fonts />
      <Audio src={staticFile('audio_ext.m4a')} />

      {/* ---- the cleaned footage, edge to edge, 1:1 with the original cut ---- */}
      <Sequence from={0} durationInFrames={FINALE} layout="none">
        <AbsoluteFill style={{overflow: 'hidden'}}>
          <OffthreadVideo
            src={staticFile('plate.mp4')}
            muted
            style={{
              width: 1920,
              height: 1080,
              transformOrigin: '0 50%',
              transform: `translateX(${-PANEL * c * s}px) scale(${s})`,
              filter: FILM_FILTER,
            }}
          />
          <CineGrade />
        </AbsoluteFill>
      </Sequence>

      {/* the original pastor scene — its own wipe in, its own cut out — with light laid over it */}
      <Sequence from={T.pastor[0]} durationInFrames={T.pastor[1] - T.pastor[0]} layout="none">
        <PastorOriginal dur={T.pastor[1] - T.pastor[0]} />
      </Sequence>
      {/* the original building-of-the-church section, framed in the night */}
      <Sequence from={T.archive[0]} durationInFrames={T.archive[1] - T.archive[0]} layout="none">
        <ArchiveFramed dur={T.archive[1] - T.archive[0]} />
      </Sequence>

      {/* ---- the two-photo page under "SCHOOL OF THE SUPERNATURAL" (its caption rides above) ---- */}
      <Page span={T.supernatural} lead={LEAD} tail={TAIL}>
        <PageSupernatural />
      </Page>

      {/* ---- captions over footage ---- */}
      {LOWER_THIRDS.map((lt) => (
        <Sequence key={lt.from} from={lt.from} durationInFrames={lt.to - lt.from} layout="none">
          <Caption kicker={lt.kicker} lines={lt.lines} sub={lt.sub} dur={lt.to - lt.from} />
        </Sequence>
      ))}
      <Sequence from={T.stat[0]} durationInFrames={T.stat[1] - T.stat[0]} layout="none">
        <Stat value="3000+" label="Weekly Attendance" dur={T.stat[1] - T.stat[0]} />
      </Sequence>

      {/* ---- 01 · opening ---- */}
      <Sequence from={T.hero[0]} durationInFrames={T.hero[1] - T.hero[0]} layout="none">
        <Hero dur={T.hero[1] - T.hero[0]} />
      </Sequence>

      {/* ---- 02–04 · origins ---- */}
      <Page span={T.origins} lead={LEAD} hold={12}>
        <PageOrigins />
      </Page>
      <Page span={T.city}>
        <PageCity />
      </Page>

      {/* ---- 07–08 · grace, and the power ---- */}
      <Page span={T.grace} lead={LEAD} hold={12}>
        <PageGrace />
      </Page>
      <Page span={T.power} tail={TAIL}>
        <PagePower />
      </Page>

      {/* ---- 10 · evangelism and missions ---- */}
      <Page span={T.evang} lead={LEAD} tail={TAIL}>
        <PageEvangelism />
      </Page>

      {/* ---- 12–13 · campuses and branches ---- */}
      <Page span={T.campus} lead={LEAD} hold={12}>
        <PageCampus />
      </Page>
      <Page span={T.branch} tail={TAIL}>
        <PageBranch />
      </Page>

      {/* ---- 14 · leadership schools ---- */}
      <Page span={T.leader} lead={LEAD} tail={TAIL}>
        <PageLeader dur={T.leader[1] - T.leader[0] + LEAD + TAIL} />
      </Page>

      {/* ---- 15 · finale: the Jubilee from the air ---- */}
      <Sequence from={FINALE} durationInFrames={DRONES_LEN} layout="none">
        <Drones />
      </Sequence>
      <Sequence from={END_MARK} durationInFrames={END_LEN} layout="none">
        <EndMark dur={END_LEN} />
      </Sequence>

      {/* the light the film passes through */}
      {FLARES.map(([at, len, peak]) => (
        <Flare key={at} at={at} len={len} peak={peak} />
      ))}

      {/* the mark, top right, in gold */}
      <div style={{position: 'absolute', top: 54, right: 96, opacity: mark * 0.85, display: 'flex', alignItems: 'center', gap: 14}}>
        <div style={{width: 2, height: 20, background: K.gold}} />
        <Img
          src={staticFile('img/mark_wordmark.png')}
          style={{height: 20, filter: 'brightness(0) invert(0.88) sepia(0.55) saturate(2.2) hue-rotate(-4deg) drop-shadow(0 1px 6px rgba(0,0,0,0.6))'}}
        />
      </div>

      <Grain amount={0.045} />
    </AbsoluteFill>
  );
};
