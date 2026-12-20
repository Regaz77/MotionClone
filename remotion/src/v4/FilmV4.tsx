import React from 'react';
import {AbsoluteFill, Audio, Freeze, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import EDIT from './edit.json';
import CARD_Y from './card_y.json';
import {Fonts} from '../components/Fonts';
import {inOut} from '../components/anim';
import {E} from '../theme';
import {RawLook} from '../bold/look';
import {CAMPUS_PRINTS, FilmTexture, Print, Prints, T7, useAged} from '../rewind/Timeline';
import {CineCard, CineGrade} from '../t7/Cine';
import {cover, Footage} from '../t7/FilmT7';

/* ==================================================================
 *  V4 (composition ShanKikonV4): the film re-cut to the new soundtrack,
 *  the new script read over music (public/v4/voiceover.mp3, 3:44), in
 *  the cinematic style 7 of ShanKikonT7Cine.
 *
 *  It opens on the Dzukou valley; the Kohima drone shot plays where the
 *  reading first names Kohima; every shot and card is set on a word of
 *  the reading. The edit itself is data: tools/v4_edit.py writes
 *  ./edit.json (and checks that no footage plays twice), and the sound
 *  effects follow the same file (tools/build_sfx_t7.py, CUT=v4).
 * ================================================================== */

type Crop = [number, number, number, number];
type ShotT = {a: number; b: number; k: 'vid' | 'img' | 'old' | 'prints'; src?: string; start?: number; crop?: Crop; set?: string};
type CardT = {a: number; b: number; fig: string; lines: Array<[number, string]>; big?: boolean};
const SHOTS = EDIT.shots as ShotT[];
const CARDS = EDIT.cards as CardT[];
export const V4_LEN = EDIT.len;

const printSet = (name: string): Print[] => {
  const p = (EDIT.prints as Record<string, unknown>)[name];
  return p === 'CAMPUS_PRINTS' ? CAMPUS_PRINTS.slice(0, 3) : (p as Print[]);
};

/** one shot, frames local to it */
const Shot: React.FC<{s: ShotT; i: number}> = ({s, i}) => {
  const f = useCurrentFrame();
  const aged = useAged(0);
  const dur = s.b - s.a;
  const t = f / Math.max(1, dur - 1);
  if (s.k === 'prints') return <Prints prints={printSet(s.set!)} dur={dur} />;
  // the church cut's own footage, at its own speed, from a frame of its timeline
  if (s.k === 'old') return <Freeze frame={s.start! + f}><Footage /></Freeze>;
  const dir = i % 2 ? 1 : -1;
  const still = s.k === 'img';
  const z = still ? 1.05 + 0.07 * t : 1.01 + 0.04 * t;
  const style: React.CSSProperties = s.crop ? {width: 1920, height: 1080, ...cover(s.crop)} : {width: 1920, height: 1080, objectFit: 'cover'};
  return (
    <AbsoluteFill style={{overflow: 'hidden', backgroundColor: T7.dark, ...aged}}>
      <AbsoluteFill style={{scale: String(z), translate: still ? `${dir * (t - 0.5) * 36}px 0px` : undefined}}>
        {still ? <Img src={staticFile(s.src!)} style={style} /> : <OffthreadVideo src={staticFile(s.src!)} startFrom={s.start ?? 0} muted style={style} />}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** where a card sits (its drop below centre, px): kept off the faces (tools/place_cards.py, V4=1) */
const cardY = (c: CardT) => (CARD_Y as Record<string, number>)[String(c.a)] ?? 60;

/** old film over everything, a leak flaring as each card and each photograph scene arrives */
const FLARES = [...CARDS.map((c) => c.a), ...SHOTS.filter((s) => s.k === 'prints').map((s) => s.a)];
const Texture: React.FC = () => {
  const f = useCurrentFrame();
  let leak = 0;
  for (const c of FLARES) if (f >= c - 2 && f < c + 16) leak = Math.max(leak, 0.45 * (1 - Math.max(0, f - c) / 16));
  return <FilmTexture leak={leak} />;
};

const Fade: React.FC = () => {
  const f = useCurrentFrame();
  const opacity = Math.max(1 - inOut(f, 0, 12, E.out), inOut(f, V4_LEN - 20, V4_LEN - 1, E.io));
  return <AbsoluteFill style={{backgroundColor: '#000', opacity}} />;
};

export const FilmV4: React.FC<{noCards?: boolean; audio?: string}> = ({noCards = false, audio = 'v4/voiceover_sfx.m4a'}) => (
  <RawLook.Provider value>
    <AbsoluteFill style={{backgroundColor: T7.dark}}>
      <Fonts />
      {/* the new soundtrack, untouched, with style 7's effects laid over it */}
      <Audio src={staticFile(audio)} />

      {SHOTS.map((s, i) => (
        <Sequence key={s.a} from={s.a} durationInFrames={s.b - s.a} layout="none">
          <Shot s={s} i={i} />
        </Sequence>
      ))}

      <CineGrade />
      <Texture />

      {(noCards ? [] : CARDS).map((c) => (
        <Sequence key={'c' + c.a} from={c.a} durationInFrames={c.b - c.a} layout="none">
          <CineCard fig={c.fig} lines={c.lines.map(([t, l]) => [t - c.a, l] as [number, string])} dur={c.b - c.a} drop={cardY(c)} />
        </Sequence>
      ))}
      <Fade />
    </AbsoluteFill>
  </RawLook.Provider>
);
