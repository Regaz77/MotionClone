import React from 'react';
import {AbsoluteFill, Audio, Freeze, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Fonts} from './components/Fonts';
import {CUT26_FROM, FILM_LEN_26, LEAD, LOWER_THIRDS, T, TAIL} from './timeline';
import {B, RawLook} from './bold/look';
import {CAM_SHOTS_2026, camera} from './bold/camera';
import {CaptionB, StatB} from './bold/Caption';
import {
  PageBranchB,
  PageCampusB,
  PageCityB,
  PageEvangelismB,
  PageGraceB,
  PageLeaderB,
  PageOriginsB,
  PagePowerB,
  PageSupernaturalB,
} from './bold/Pages';
import {ArchiveB, HeroB, Wipe} from './bold/Moments';

/* ==================================================================
 *  Look B on the church's 2026 cut (composition ShanKikonB26).
 *
 *  The cut is kept as it is: its clips in its order and timing, its
 *  colours, its music untouched, its own SK ending, 4327 frames. Look B
 *  lays its own titles and pages over it, the same as in ShanKikonB, at
 *  the same frames; inside RawLook they play the footage and photographs
 *  ungraded. Footage that holds still gets look B's slow push or pull
 *  (src/bold/camera.ts).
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
  <RawLook.Provider value>
  <AbsoluteFill style={{backgroundColor: B.ink}}>
    <Fonts />
    <Audio src={staticFile('audio26.m4a')} />

    <Sequence from={0} durationInFrames={FILM_LEN_26} layout="none">
      <Footage />
    </Sequence>

    {/* the original pastor scene and the building of the church, as they are */}
    <Sequence from={T.pastor[0]} durationInFrames={T.pastor[1] - T.pastor[0]} layout="none">
      {/* positioned, so it stands over the footage (an unpositioned box paints under it) */}
      <AbsoluteFill>
        <OffthreadVideo src={staticFile('orig_pastor.mp4')} muted style={{width: 1920, height: 1080}} />
      </AbsoluteFill>
    </Sequence>
    <Sequence from={T.archive[0]} durationInFrames={T.archive[1] - T.archive[0]} layout="none">
      <ArchiveB dur={T.archive[1] - T.archive[0]} />
    </Sequence>

    <PageB span={T.supernatural} lead={LEAD} tail={TAIL}>
      <PageSupernaturalB />
    </PageB>

    {LOWER_THIRDS.map((lt) => (
      <Sequence key={lt.from} from={lt.from} durationInFrames={lt.to - lt.from} layout="none">
        <CaptionB kicker={lt.kicker} lines={lt.lines} sub={lt.sub} dur={lt.to - lt.from} />
      </Sequence>
    ))}
    <Sequence from={T.stat[0]} durationInFrames={T.stat[1] - T.stat[0]} layout="none">
      <StatB dur={T.stat[1] - T.stat[0]} />
    </Sequence>

    <Sequence from={T.hero[0]} durationInFrames={T.hero[1] - T.hero[0]} layout="none">
      <HeroB dur={T.hero[1] - T.hero[0]} />
    </Sequence>

    <PageB span={T.origins} lead={LEAD} hold={WIPE}>
      <PageOriginsB />
    </PageB>
    <PageB span={T.city}>
      <PageCityB />
    </PageB>

    <PageB span={T.grace} lead={LEAD} hold={WIPE}>
      <PageGraceB />
    </PageB>
    <PageB span={T.power} tail={TAIL}>
      <PagePowerB />
    </PageB>

    <PageB span={T.evang} lead={LEAD} tail={TAIL}>
      <PageEvangelismB />
    </PageB>

    <PageB span={T.campus} lead={LEAD} hold={WIPE}>
      <PageCampusB />
    </PageB>
    <PageB span={T.branch} tail={TAIL}>
      <PageBranchB />
    </PageB>

    <PageB span={T.leader} lead={LEAD} tail={TAIL}>
      <PageLeaderB dur={T.leader[1] - T.leader[0] + LEAD + TAIL} />
    </PageB>
  </AbsoluteFill>
  </RawLook.Provider>
);
