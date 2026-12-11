import React from 'react';
import {AbsoluteFill, Audio, Freeze, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Fonts} from './components/Fonts';
import {CUT26_FROM, FILM_LEN_26, LEAD, T, TAIL} from './timeline';
import {B} from './bold/look';
import {CAM_SHOTS_2026, camera} from './bold/camera';
import {
  Caption26,
  Hero26,
  LOWER_THIRDS_26,
  PageBranch26,
  PageCampus26,
  PageCity26,
  PageEvangelism26,
  PageGrace26,
  PageLeader26,
  PageOrigins26,
  PagePower26,
  PageSupernatural26,
  Stat26,
} from './bold/Pages26';
import {ArchiveB, Wipe} from './bold/Moments';

/* ==================================================================
 *  Look B on the church's 2026 cut (composition ShanKikonB26).
 *
 *  The cut is kept as it is: its clips in its order and timing, its
 *  colours, its music untouched, its own SK ending, 4327 frames. Look B
 *  lays its titles and pages over it, every line of text where the cut
 *  has the same words (src/bold/Pages26.tsx). Footage that holds still
 *  gets look B's slow push or pull (src/bold/camera.ts).
 * ================================================================== */
const WIPE = 12;

const PageB: React.FC<{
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
      <Wipe inDur={lead || WIPE} outAt={tail ? span[1] - from : undefined} outDur={tail}>
        {hold ? (
          <Freeze frame={span[1] - from - 1} active={(f) => f >= span[1] - from - 1}>
            {children}
          </Freeze>
        ) : (
          children
        )}
      </Wipe>
    </Sequence>
  );
};

/** the cut's footage, cleaned of its burned-in titles, with the camera on the shots that hold still */
const Footage: React.FC = () => {
  const frame = useCurrentFrame();
  const cam = camera(frame, CAM_SHOTS_2026);
  const style = {width: 1920, height: 1080};
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <div style={{width: 1920, height: 1080, transformOrigin: `50% ${cam.oy * 100}%`, transform: `translateX(${cam.x}px) scale(${cam.z})`}}>
        <Sequence durationInFrames={CUT26_FROM} layout="none">
          <OffthreadVideo src={staticFile('plate.mp4')} muted style={style} />
        </Sequence>
        <Sequence from={CUT26_FROM} layout="none">
          <OffthreadVideo src={staticFile('plate26.mp4')} muted style={style} />
        </Sequence>
      </div>
    </AbsoluteFill>
  );
};

export const FilmB26: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: B.ink}}>
    <Fonts />
    <Audio src={staticFile('audio26.m4a')} />

    <Sequence from={0} durationInFrames={FILM_LEN_26} layout="none">
      <Footage />
    </Sequence>

    {/* the original pastor scene and the building of the church, as they are */}
    <Sequence from={T.pastor[0]} durationInFrames={T.pastor[1] - T.pastor[0]} layout="none">
      <OffthreadVideo src={staticFile('orig_pastor.mp4')} muted style={{width: 1920, height: 1080}} />
    </Sequence>
    <Sequence from={T.archive[0]} durationInFrames={T.archive[1] - T.archive[0]} layout="none">
      <ArchiveB dur={T.archive[1] - T.archive[0]} />
    </Sequence>

    <PageB span={T.supernatural} lead={LEAD} tail={TAIL}>
      <PageSupernatural26 />
    </PageB>

    {LOWER_THIRDS_26.map((lt) => (
      <Sequence key={lt.from} from={lt.from} durationInFrames={lt.to - lt.from} layout="none">
        <Caption26 lines={lt.lines} dur={lt.to - lt.from} />
      </Sequence>
    ))}
    <Sequence from={T.stat[0]} durationInFrames={T.stat[1] - T.stat[0]} layout="none">
      <Stat26 dur={T.stat[1] - T.stat[0]} />
    </Sequence>

    <Sequence from={T.hero[0]} durationInFrames={T.hero[1] - T.hero[0]} layout="none">
      <Hero26 dur={T.hero[1] - T.hero[0]} />
    </Sequence>

    <PageB span={T.origins} lead={LEAD} hold={WIPE}>
      <PageOrigins26 />
    </PageB>
    <PageB span={T.city}>
      <PageCity26 />
    </PageB>

    <PageB span={T.grace} lead={LEAD} hold={WIPE}>
      <PageGrace26 />
    </PageB>
    <PageB span={T.power} tail={TAIL}>
      <PagePower26 />
    </PageB>

    <PageB span={T.evang} lead={LEAD} tail={TAIL}>
      <PageEvangelism26 />
    </PageB>

    <PageB span={T.campus} lead={LEAD} hold={WIPE}>
      <PageCampus26 />
    </PageB>
    <PageB span={T.branch} tail={TAIL}>
      <PageBranch26 />
    </PageB>

    <PageB span={T.leader} lead={LEAD} tail={TAIL}>
      <PageLeader26 dur={T.leader[1] - T.leader[0] + LEAD + TAIL} />
    </PageB>
  </AbsoluteFill>
);
