import React from 'react';
import {AbsoluteFill, Audio, Freeze, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Fonts} from '../components/Fonts';
import {inOut} from '../components/anim';
import {E} from '../theme';
import {RawLook} from '../bold/look';
import {CAM_SHOTS_2026, camera} from '../bold/camera';
import {CUT26_FROM, FILM_LEN_26} from '../timeline';
import {BRANCH_PRINTS, CAMPUS_PRINTS, Card, FilmTexture, Print, Prints, T7, useAged} from '../rewind/Timeline';
import {CineCard, CineGrade, Letterbox} from './Cine';

/* ==================================================================
 *  The church's 2026 cut in style 7, "History Timeline" (composition
 *  ShanKikonT7).
 *
 *  The cut's own soundtrack, its voiceover and music, plays untouched
 *  (old-film sound effects from earshot are only laid over it) and the
 *  film is exactly as long (4327 frames). The picture follows
 *  the cut's clips and timing; every title of the original script is a
 *  template card (one big figure, one lowercase line) at its moment, and
 *  each of the original's white pages becomes photographs sliding past
 *  as prints. Old film over everything (../rewind/Timeline.tsx).
 * ================================================================== */

type Crop = [number, number, number, number];
/** where the picture is trimmed: the side panel, and the burned-in attendance strip */
const PANEL: Crop = [296, 83, 1624, 914];
const STRIP: Crop = [196, 0, 1528, 860];
const CROPS: Array<{a: number; b: number; c: Crop}> = [
  {a: 390, b: 448, c: [0, 72, 1776, 999]},
  {a: 805, b: 1000, c: STRIP},
  // two shots whose left edge keeps a pale strip of the original's title bar: a little tighter, flush right
  {a: 1996, b: 2110, c: [360, 101, 1560, 878]},
  {a: 1356, b: 2848, c: PANEL},
  {a: 3264, b: 3298, c: [300, 85, 1620, 911]},
  {a: 3332, b: 3371, c: [300, 85, 1620, 911]},
];
const cropAt = (f: number) => CROPS.find((k) => f >= k.a && f < k.b)?.c;
const cover = (c?: Crop): React.CSSProperties => {
  if (!c) return {};
  const s = Math.max(1920 / c[2], 1080 / c[3]);
  return {transformOrigin: '0 0', transform: `translate(${-c[0] * s - (c[2] * s - 1920) / 2}px, ${-c[1] * s - (c[3] * s - 1080) / 2}px) scale(${s})`};
};

/** where the plate still carries a burned-in title of the original: hold a clean frame of the same shot */
const HOLDS: Array<{a: number; b: number; frame: number}> = [
  {a: 1948, b: 1950, frame: 1950}, // a ghost of PASTOR
  {a: 2140, b: 2148, frame: 2148}, // HIS MINISTRY IS CHARACTERISED BY / DELIVERANCES, and its bar
  {a: 2746, b: 2747, frame: 2745}, // a one-frame flash of AND RAISE UP / HUNDREDS OF PASTORS AND LEADERS
];
/** faint ghosts of the original's titles (HEALINGS, HIS MINISTRY) under moving hands: soften that spot */
const GHOSTS: Array<{a: number; b: number; r: Crop}> = [
  {a: 2059, b: 2080, r: [150, 600, 720, 380]},
];

/** a plate rectangle in the frame, through the crop's cover scale */
const onScreen = (r: Crop, c?: Crop): Crop => {
  if (!c) return r;
  const s = Math.max(1920 / c[2], 1080 / c[3]);
  return [(r[0] - c[0]) * s - (c[2] * s - 1920) / 2, (r[1] - c[1]) * s - (c[3] * s - 1080) / 2, r[2] * s, r[3] * s];
};

/** the cut's footage (cleaned plates), with the cut's slow camera moves, aged */
const Footage: React.FC = () => {
  const f = useCurrentFrame();
  const cam = camera(f, CAM_SHOTS_2026);
  const aged = useAged(0);
  const style = {width: 1920, height: 1080, ...cover(cropAt(f))};
  return (
    <AbsoluteFill style={{overflow: 'hidden', ...aged}}>
      <div style={{width: 1920, height: 1080, transformOrigin: `50% ${cam.oy * 100}%`, transform: `translateX(${cam.x}px) scale(${cam.z})`}}>
        <Sequence durationInFrames={CUT26_FROM} layout="none">
          <OffthreadVideo src={staticFile('plate.mp4')} muted style={style} />
        </Sequence>
        <Sequence from={CUT26_FROM} layout="none">
          <OffthreadVideo src={staticFile('plate26.mp4')} muted style={style} />
        </Sequence>
        {HOLDS.map((h) => (
          <Sequence key={h.a} from={h.a} durationInFrames={h.b - h.a} layout="none">
            <AbsoluteFill>
              <Freeze frame={0}>
                <OffthreadVideo src={staticFile('plate.mp4')} startFrom={h.frame} muted style={style} />
              </Freeze>
            </AbsoluteFill>
          </Sequence>
        ))}
        {GHOSTS.map((g, i) => {
          const spot = onScreen(g.r, cropAt(g.a));
          return (
            <Sequence key={i} from={g.a} durationInFrames={g.b - g.a} layout="none">
              <AbsoluteFill
                style={{
                  WebkitMaskImage: 'radial-gradient(closest-side, #000 55%, transparent 100%)',
                  WebkitMaskRepeat: 'no-repeat',
                  WebkitMaskSize: `${spot[2]}px ${spot[3]}px`,
                  WebkitMaskPosition: `${spot[0]}px ${spot[1]}px`,
                }}
              >
                <OffthreadVideo src={staticFile('plate.mp4')} startFrom={g.a} muted style={{...style, filter: 'blur(24px)'}} />
              </AbsoluteFill>
            </Sequence>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/** a stretch of other footage in place of a page: the plate from `start`, cropped */
type ClipT = {len: number; start: number; crop?: Crop; file?: string; rate?: number; push?: [number, number]; hold?: boolean};
const Clip: React.FC<ClipT> = ({start, crop, file = 'plate.mp4', rate, push, len, hold}) => {
  const f = useCurrentFrame();
  const aged = useAged(0);
  const z = push ? push[0] + (push[1] - push[0]) * (f / Math.max(1, len - 1)) : 1;
  const video = <OffthreadVideo src={staticFile(file)} startFrom={start} playbackRate={rate} muted style={{width: 1920, height: 1080, ...cover(crop)}} />;
  return (
    <AbsoluteFill style={{overflow: 'hidden', backgroundColor: T7.dark, ...aged}}>
      <div style={{width: 1920, height: 1080, scale: String(z)}}>{hold ? <Freeze frame={0}>{video}</Freeze> : video}</div>
    </AbsoluteFill>
  );
};

/* ---- the prints that stand in for the original's pages ---- */
const P = (o: Partial<Print> & {w: number; h: number; y: number; x0: number}): Print => ({rot: 0, speed: 2.5, depth: 0.8, ...o});
const ORIGINS: Print[] = [
  P({file: 'plate26.mp4', crop: [0, 0, 1920, 1080], startFrom: 196, w: 900, h: 520, y: 300, x0: 560, rot: -1.5, speed: 1.4, depth: 0.95}),
  P({src: 'img/ph_2002.jpg', w: 520, h: 520, y: 80, x0: 120, rot: 3, speed: 2.2, depth: 0.65}),
  P({file: 'plate26.mp4', crop: [0, 0, 1920, 1080], startFrom: 252, w: 560, h: 330, y: 660, x0: 1350, rot: -3, speed: 2.8, depth: 0.6}),
];
const CITY: Print[] = [
  P({crop: [0, 120, 630, 825], startFrom: 222, w: 520, h: 680, y: 190, x0: 1180, rot: 2.5, speed: 1.6, depth: 0.95}),
  P({crop: [0, 0, 1920, 1080], startFrom: 30, w: 820, h: 470, y: 110, x0: 160, rot: -2, speed: 2.2, depth: 0.6}),
  P({crop: [0, 0, 1920, 1080], startFrom: 400, w: 640, h: 360, y: 640, x0: 420, rot: 1.5, speed: 2.8, depth: 0.75}),
];
const BUILD: Print[] = [
  P({src: 'img/con1.jpg', w: 760, h: 430, y: 110, x0: 160, rot: -2.5, speed: 4, depth: 0.7}),
  P({src: 'img/con4.jpg', w: 700, h: 400, y: 560, x0: 760, rot: 2, speed: 6, depth: 0.95}),
  P({src: 'img/con7.jpg', w: 420, h: 410, y: 160, x0: 1150, rot: 3.5, speed: 5, depth: 0.85}),
  P({src: 'img/con2.jpg', w: 620, h: 290, y: 640, x0: -40, rot: -1.5, speed: 3, depth: 0.55}),
  P({src: 'img/con8.jpg', w: 560, h: 260, y: 40, x0: 1500, rot: -2, speed: 3.5, depth: 0.5}),
];
const GRACE: Print[] = [
  P({src: 'img/ph_grace.jpg', w: 560, h: 620, y: 230, x0: 700, rot: -2, speed: 1.4, depth: 0.95}),
  P({file: 'plate26.mp4', crop: [0, 0, 1920, 1080], startFrom: 200, w: 620, h: 360, y: 100, x0: 80, rot: 2.5, speed: 2.4, depth: 0.6}),
  P({file: 'plate26.mp4', crop: [0, 0, 1920, 1080], startFrom: 310, w: 600, h: 340, y: 640, x0: 1300, rot: -3, speed: 2.8, depth: 0.65}),
];
const POWER: Print[] = [
  P({src: 'img/ph_power.jpg', w: 820, h: 480, y: 280, x0: 560, rot: 1.5, speed: 2.4, depth: 0.95}),
  P({file: 'plate26.mp4', crop: [0, 0, 1920, 1080], startFrom: 230, w: 560, h: 330, y: 80, x0: 120, rot: -3, speed: 3.2, depth: 0.6}),
];
const EVANG: Print[] = [
  P({src: 'img/ev1.jpg', w: 760, h: 320, y: 100, x0: 520, rot: -2, speed: 2.6, depth: 0.85}),
  P({src: 'img/ev2.jpg', w: 330, h: 540, y: 380, x0: 180, rot: 3, speed: 2.2, depth: 0.7}),
  P({src: 'img/ev3.jpg', w: 340, h: 540, y: 420, x0: 1420, rot: -3.5, speed: 3.2, depth: 0.95}),
  P({src: 'img/ev5.jpg', w: 700, h: 280, y: 720, x0: 620, rot: 1.5, speed: 3.6, depth: 0.9}),
  P({src: 'img/ev4.jpg', w: 420, h: 330, y: 60, x0: 1380, rot: 2.5, speed: 2, depth: 0.55}),
];
const SUPER: Print[] = [
  P({src: 'img/sup_left.jpg', w: 820, h: 520, y: 160, x0: 180, rot: -2, speed: 1.8, depth: 0.9}),
  P({src: 'img/sup_right.jpg', w: 600, h: 520, y: 400, x0: 1120, rot: 2.5, speed: 2.6, depth: 0.95}),
];
const LEADER: Print[] = [
  P({crop: [306, 62, 693, 266], startFrom: 2445, w: 760, h: 330, y: 90, x0: 140, rot: -2, speed: 2.4, depth: 0.7}),
  P({crop: [1046, 86, 836, 364], startFrom: 2445, w: 700, h: 330, y: 120, x0: 1020, rot: 2, speed: 3, depth: 0.85}),
  P({crop: [376, 454, 623, 228], startFrom: 2445, w: 720, h: 300, y: 620, x0: 240, rot: 1.5, speed: 2, depth: 0.6}),
  P({crop: [1046, 614, 836, 356], startFrom: 2445, w: 680, h: 330, y: 600, x0: 1100, rot: -2.5, speed: 3.4, depth: 0.95}),
];

/** the original's pages and the pastor scene, and what stands in for them */
const SCENES: Array<{a: number; b: number; prints?: Print[]; clip?: ClipT[]}> = [
  // the opening: the building shot has the old title and "NAGALAND" faded into its glass, so
  // the film opens on the clean aerial of the church instead, slowed, with a slow push
  {a: 0, b: 70, clip: [{len: 70, start: 392, crop: [0, 72, 1776, 999], rate: 0.8, push: [1, 1.06]}]},
  {a: 70, b: 165, prints: ORIGINS},
  {a: 165, b: 256, prints: CITY},
  // the pastor scene: two clean shots of him preaching, from later in the film
  {a: 256, b: 330, clip: [{len: 42, start: 1904, crop: PANEL}, {len: 32, start: 1994, crop: PANEL}]},
  {a: 330, b: 390, prints: BUILD},
  {a: 448, b: 549, prints: GRACE},
  {a: 549, b: 587, prints: POWER},
  {a: 641, b: 746, prints: EVANG},
  {a: 1000, b: 1149, prints: CAMPUS_PRINTS},
  {a: 1149, b: 1356, prints: BRANCH_PRINTS},
  {a: 1662, b: 1764, prints: SUPER},
  {a: 2459, b: 2543, prints: LEADER},
  // the cut's light-leak transition into the 2002 photo still carries its old title
  // ("WHAT… IN A SMALL ROOM", the bar, the name in the corner): hold the first clean frame
  {a: 3005, b: 3009, clip: [{len: 4, start: 3009 - CUT26_FROM, file: 'plate26.mp4', hold: true}]},
];

/** the original script, card by card, at the original's frames */
type C = {a: number; b: number; fig: string; lines: Array<[number, string]>};
const CARDS: C[] = [
  {a: 4, b: 70, fig: 'FAITH HARVEST', lines: [[4, 'church · kohima']]},
  {a: 72, b: 118, fig: '20', lines: [[72, 'started from a fellowship of'], [92, 'young men and women']]},
  {a: 118, b: 165, fig: '2002', lines: [[118, 'where it all started']]},
  {a: 167, b: 256, fig: 'KOHIMA', lines: [[167, 'in the city of'], [212, 'nagaland']]},
  {a: 258, b: 330, fig: 'SHAN KIKON', lines: [[258, 'pastor']]},
  {a: 332, b: 390, fig: 'GREW', lines: [[332, 'the church'], [362, 'rapidly']]},
  {a: 450, b: 549, fig: 'GRACE', lines: [[450, 'through a radical message of'], [495, 'and faith']]},
  {a: 550, b: 587, fig: 'POWER', lines: [[550, 'the manifestation of the'], [568, 'of god']]},
  {a: 643, b: 746, fig: 'EVANGELISM', lines: [[643, 'and missions']]},
  {a: 800, b: 1000, fig: '3000+', lines: [[800, 'weekly attendance']]},
  {a: 1002, b: 1149, fig: '5 CAMPUSES', lines: [[1002, 'today, the ministry extends to'], [1040, 'in nagaland']]},
  {a: 1151, b: 1356, fig: '60 BRANCH CHURCHES', lines: [[1151, 'and mission works'], [1280, 'in india, nepal and myanmar']]},
  {a: 1358, b: 1654, fig: 'BIBLE SCHOOL', lines: [[1358, 'faith harvest'], [1494, 'raising up labourers for the harvest of souls']]},
  {a: 1664, b: 1908, fig: 'SUPERNATURAL', lines: [[1664, 'school of the'], [1798, 'training and equipping leaders']]},
  {a: 1931, b: 2044, fig: 'SHAN KIKON', lines: [[1931, 'pastor']]},
  {a: 2078, b: 2132, fig: 'HEALINGS', lines: [[2078, 'his ministry is characterised by']]},
  {a: 2134, b: 2162, fig: 'DELIVERANCES', lines: [[2134, 'his ministry is characterised by']]},
  {a: 2164, b: 2223, fig: 'GIFTS', lines: [[2164, 'and the'], [2192, 'of the spirit']]},
  {a: 2242, b: 2362, fig: 'NATIONS', lines: [[2242, 'he is also called and anointed by god'], [2300, 'to minister to the']]},
  {a: 2365, b: 2395, fig: 'CONFERENCES', lines: []},
  {a: 2397, b: 2419, fig: 'REVIVAL', lines: [[2397, 'meetings']]},
  {a: 2421, b: 2456, fig: 'CRUSADES', lines: []},
  {a: 2461, b: 2543, fig: 'LEADERSHIP', lines: [[2461, 'schools']]},
  {a: 2546, b: 2630, fig: 'IMPACT', lines: [[2546, 'his apostolic gift has been used by god'], [2590, 'and to equip']]},
  {a: 2639, b: 2839, fig: 'HUNDREDS', lines: [[2639, 'and raise up'], [2740, 'of pastors and leaders']]},
  {a: 3005, b: 3164, fig: '2002', lines: [[3005, 'what god began in a humble manner'], [3085, 'in a small room']]},
  {a: 3174, b: 3263, fig: '20 YEARS', lines: [[3174, 'and what was prophesied over'], [3215, 'back']]},
  {a: 3266, b: 3332, fig: 'A RIVER OF GRACE', lines: [[3266, 'has now become']]},
  {a: 3342, b: 3404, fig: 'THOUSANDS', lines: [[3342, 'that is blessing'], [3375, 'of people']]},
  {a: 3410, b: 3443, fig: 'HUNDREDS', lines: [[3410, 'of churches']]},
  {a: 3449, b: 3558, fig: 'NATIONS', lines: [[3449, 'and leaders in several']]},
];

/** old film over everything, a leak flaring as each card and each scene arrives */
const FLARES = [...CARDS.map((c) => c.a), ...SCENES.map((s) => s.a)];
const Texture: React.FC = () => {
  const f = useCurrentFrame();
  let leak = 0;
  for (const c of FLARES) if (f >= c - 2 && f < c + 16) leak = Math.max(leak, 0.45 * (1 - Math.max(0, f - c) / 16));
  return <FilmTexture leak={leak} />;
};

const Fade: React.FC = () => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{backgroundColor: '#000', opacity: inOut(f, FILM_LEN_26 - 20, FILM_LEN_26 - 1, E.io)}} />;
};

/** `cine`: the cinematic pass (src/t7/Cine.tsx), composition ShanKikonT7Cine */
export const FilmT7: React.FC<{cine?: boolean}> = ({cine = false}) => (
  <RawLook.Provider value>
    <AbsoluteFill style={{backgroundColor: T7.dark}}>
      <Fonts />
      {/* the cut's soundtrack, untouched, with style 7's effects laid over it (tools/build_sfx_t7.py) */}
      <Audio src={staticFile(cine ? 'audio26_sfx_t7c.m4a' : 'audio26_sfx_t7.m4a')} />
      <Footage />

      {SCENES.map((s) => (
        <Sequence key={s.a} from={s.a} durationInFrames={s.b - s.a} layout="none">
          {s.prints ? <Prints prints={s.prints} dur={s.b - s.a} /> : null}
          {s.clip
            ? s.clip.map((k, i) => {
                const from = s.clip!.slice(0, i).reduce((n, q) => n + q.len, 0);
                return (
                  <Sequence key={i} from={from} durationInFrames={k.len} layout="none">
                    <Clip {...k} />
                  </Sequence>
                );
              })
            : null}
        </Sequence>
      ))}

      {cine ? <CineGrade /> : null}
      <Texture />

      {CARDS.map((c) => (
        <Sequence key={c.a} from={c.a} durationInFrames={c.b - c.a} layout="none">
          {cine ? (
            <CineCard fig={c.fig} lines={c.lines.map(([t, l]) => [t - c.a, l] as [number, string])} dur={c.b - c.a} drop={60} />
          ) : (
            <Card fig={c.fig} lines={c.lines.map(([t, l]) => [t - c.a, l] as [number, string])} dur={c.b - c.a} drop={110} />
          )}
        </Sequence>
      ))}
      {cine ? <Letterbox /> : null}
      <Fade />
    </AbsoluteFill>
  </RawLook.Provider>
);
