import React from 'react';
import {AbsoluteFill, Audio, Freeze, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Fonts} from './components/Fonts';
import {PastorOriginal} from './components/PastorOriginal';
import {Grain} from './cine/Light';
import {CUT26_FROM, Cut, DRONES_LEN, END_LEN, END_MARK, FINALE, LEAD, LOWER_THIRDS, PANEL, T, TAIL, panelFor} from './timeline';
import {B, PUNCH} from './bold/look';
import {CAM_SHOTS, CAM_SHOTS_2026, camera} from './bold/camera';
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
import {ArchiveB, DronesB, EndMarkB, HeroB, Wipe} from './bold/Moments';

/* ==================================================================
 *  Look B, "Editorial Bold". Same timeline as look A (./timeline):
 *  same cuts, same titles at the same moments, same drone finale and
 *  music. Pages arrive and leave through the one wipe.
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

export const FilmB: React.FC<{cut?: Cut}> = ({cut = 'v1'}) => {
  const frame = useCurrentFrame();
  const c = panelFor(frame, cut);
  const s = 1920 / (1920 - PANEL * c);
  const cam = camera(frame, cut === '2026' ? CAM_SHOTS_2026 : CAM_SHOTS);
  const plateStyle = {width: 1920, height: 1080, filter: PUNCH};

  return (
    <AbsoluteFill style={{backgroundColor: B.ink}}>
      <Fonts />
      <Audio src={staticFile(cut === '2026' ? 'audio_ext26.m4a' : 'audio_ext.m4a')} />

      {/* ---- the cleaned footage, edge to edge, 1:1 with the original cut ---- */}
      <Sequence from={0} durationInFrames={FINALE} layout="none">
        <AbsoluteFill style={{overflow: 'hidden'}}>
          <div style={{width: 1920, height: 1080, transformOrigin: '0 50%', transform: `translateX(${-PANEL * c * s}px) scale(${s})`}}>
            <div style={{width: 1920, height: 1080, transformOrigin: `50% ${cam.oy * 100}%`, transform: `translateX(${cam.x}px) scale(${cam.z})`}}>
              {cut === '2026' ? (
                <>
                  <Sequence durationInFrames={CUT26_FROM} layout="none">
                    <OffthreadVideo src={staticFile('plate_b.mp4')} muted style={plateStyle} />
                  </Sequence>
                  <Sequence from={CUT26_FROM} layout="none">
                    <OffthreadVideo src={staticFile('plate26_b.mp4')} muted style={plateStyle} />
                  </Sequence>
                </>
              ) : (
                <OffthreadVideo src={staticFile('plate_b.mp4')} muted style={plateStyle} />
              )}
            </div>
          </div>
          <AbsoluteFill style={{background: 'radial-gradient(120% 100% at 50% 45%, rgba(0,0,0,0) 60%, rgba(0,0,0,0.32) 100%)'}} />
        </AbsoluteFill>
      </Sequence>

      <Sequence from={T.pastor[0]} durationInFrames={T.pastor[1] - T.pastor[0]} layout="none">
        <PastorOriginal dur={T.pastor[1] - T.pastor[0]} />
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

      <Sequence from={FINALE} durationInFrames={DRONES_LEN} layout="none">
        <DronesB />
      </Sequence>
      <Sequence from={END_MARK} durationInFrames={END_LEN} layout="none">
        <EndMarkB dur={END_LEN} />
      </Sequence>

      <Grain amount={0.035} />
    </AbsoluteFill>
  );
};
