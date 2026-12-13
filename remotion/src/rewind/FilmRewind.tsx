import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Fonts} from '../components/Fonts';
import {inOut} from '../components/anim';
import {E} from '../theme';
import {B, FB, M, RawLook} from '../bold/look';
import {CaptionB} from '../bold/Caption';
import {PageBranchB, PageCampusB} from '../bold/Pages';
import {Wipe} from '../bold/Moments';
import edit from './edit.json';
import {BRANCH_PRINTS, BUILD_PRINTS, CAMPUS_PRINTS, Card, FilmTexture, Prints, useAged} from './Timeline';

/* ==================================================================
 *  REWIND — first cut (composition ShanKikonRewind).
 *
 *  The same story told from today backwards: the church as it is in
 *  2026, then the tape runs back, the years counting down, and stops on
 *  a photograph of the small room in 2002. From there the story plays
 *  forward again until it catches up with today, and ends where it
 *  began, in the small room.
 *
 *  Everything is driven by ./edit.json. The picture is one track cut
 *  from the cleaned plates by tools/build_rewind.py, the sound one mix
 *  by tools/build_rewind_audio.py (temporary narration and music).
 *  Two looks on the same edit: look B's titles and pages on the
 *  ungraded footage (RawLook), and style 7, the History Timeline
 *  template's old film and big-figure cards (./Timeline.tsx).
 * ================================================================== */
type Look = 'b' | 't7';
const FPS = 30000 / 1001;
const fr = (s: number) => Math.round(s * FPS);
export const REWIND_LEN = fr(edit.length);

type ShotT = (typeof edit.shots)[number] & {push?: number[]; page?: string};
const SHOTS = edit.shots as ShotT[];
const span = (i: number): [number, number] => [fr(SHOTS[i].at), i + 1 < SHOTS.length ? fr(SHOTS[i + 1].at) : REWIND_LEN];

/** 1 while the years run (rewind, fast-forward), easing in and out */
const running = (f: number) => {
  const win = (a: number, b: number) => inOut(f, fr(a), fr(a) + 8) * (1 - inOut(f, fr(b) - 6, fr(b)));
  return Math.max(win(edit.rewind.at, edit.rewind.end), win(edit.ff.at, edit.ff.end));
};

/** the picture track, with a slow push or pull on the photographs that hold still */
const Footage: React.FC<{look: Look}> = ({look}) => {
  const f = useCurrentFrame();
  const aged = useAged(running(f));
  let z = 1;
  SHOTS.forEach((s, i) => {
    const [a, b] = span(i);
    if (s.push && f >= a && f < b) z = s.push[0] + (s.push[1] - s.push[0]) * ((f - a) / (b - a));
  });
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <OffthreadVideo
        src={staticFile('rewind_footage.mp4')}
        muted
        style={{width: 1920, height: 1080, scale: String(z), ...(look === 't7' ? aged : {})}}
      />
    </AbsoluteFill>
  );
};

/** tape texture while the years run: scanlines, a rolling tracking band, a little shake */
const Tape: React.FC<{dur: number; dir: -1 | 1}> = ({dur, dir}) => {
  const f = useCurrentFrame();
  const on = inOut(f, 0, 6) * (1 - inOut(f, dur - 4, dur));
  const band = ((f * 37 * -dir) % 1400 + 1400) % 1400 - 200;
  const jit = ((f * 7919) % 13) - 6;
  return (
    <AbsoluteFill style={{opacity: on, pointerEvents: 'none'}}>
      <AbsoluteFill
        style={{
          background: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.28) 0px, rgba(0,0,0,0.28) 2px, rgba(0,0,0,0) 2px, rgba(0,0,0,0) 5px)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: band,
          height: 70,
          translate: `${jit * 2}px 0px`,
          background: 'linear-gradient(180deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.16) 45%, rgba(255,255,255,0.05) 60%, rgba(255,255,255,0) 100%)',
          mixBlendMode: 'screen',
        }}
      />
      <AbsoluteFill style={{background: 'radial-gradient(120% 100% at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 100%)'}} />
      <div
        style={{
          position: 'absolute',
          left: M,
          top: 92,
          fontFamily: FB.label,
          fontWeight: 700,
          fontSize: 30,
          letterSpacing: '0.18em',
          color: B.white,
          opacity: f % 30 < 20 ? 1 : 0.35,
        }}
      >
        {dir < 0 ? '◀◀  REWIND' : '▶▶  FORWARD'}
      </div>
    </AbsoluteFill>
  );
};

/** a white hit on a cut */
const Hit: React.FC<{len?: number; peak?: number}> = ({len = 8, peak = 0.85}) => {
  const f = useCurrentFrame();
  const o = (1 - inOut(f, 1, len, E.out)) * peak;
  return <AbsoluteFill style={{backgroundColor: '#fff', opacity: o, pointerEvents: 'none'}} />;
};

type Cnt = {at: number; to: number; year?: number; roll?: number[]};
/** the year in the top right: shown on today and on 2002, rolling between them */
const Counter: React.FC = () => {
  const f = useCurrentFrame();
  const c = (edit.counter as Cnt[]).find((k) => f >= fr(k.at) && f < fr(k.to));
  if (!c) return null;
  const a = fr(c.at);
  const b = fr(c.to);
  let year = c.year ?? 0;
  if (c.roll) {
    const p = (f - a) / (b - a);
    const eased = c.roll[1] < c.roll[0] ? Math.pow(p, 1.8) : 1 - Math.pow(1 - p, 1.6);
    year = Math.round(c.roll[0] + (c.roll[1] - c.roll[0]) * Math.min(1, eased * 1.04));
  }
  // fades only where the counter starts or stops being on screen
  const prev = (edit.counter as Cnt[]).some((k) => fr(k.to) === a);
  const next = (edit.counter as Cnt[]).some((k) => fr(k.at) === b);
  const o = (prev ? 1 : inOut(f, a, a + 10)) * (next ? 1 : 1 - inOut(f, b - 10, b, E.in));
  return (
    <div style={{position: 'absolute', right: M, top: 70, opacity: o, textAlign: 'right'}}>
      <div style={{height: 8, width: 64, background: B.red, marginLeft: 'auto', marginBottom: 14}} />
      <div
        style={{
          fontFamily: FB.head,
          fontWeight: 850,
          fontStretch: '88%',
          fontSize: 132,
          lineHeight: 0.9,
          color: B.white,
          fontVariantNumeric: 'tabular-nums',
          textShadow: '0 4px 30px rgba(0,0,0,0.45)',
        }}
      >
        {year}
      </div>
    </div>
  );
};

const PAGES: Record<string, React.FC> = {campus: PageCampusB, branch: PageBranchB};
const WIPE = 12;

const Fade: React.FC = () => {
  const f = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const o = inOut(f, durationInFrames - fr(1.5), durationInFrames - 1, E.io);
  return <AbsoluteFill style={{backgroundColor: '#000', opacity: o}} />;
};

const SETS = {build: BUILD_PRINTS, campus: CAMPUS_PRINTS, branch: BRANCH_PRINTS};
const CUTS = SHOTS.map((s) => fr(s.at));
const BIG = [fr(edit.rewind.end), fr(edit.ff.end)];

/** old film over everything: harder while the years run, a light leak flaring on each cut */
const T7Texture: React.FC = () => {
  const f = useCurrentFrame();
  let leak = 0;
  for (const c of CUTS) if (f >= c && f < c + 14) leak = Math.max(leak, 0.3 * (1 - (f - c) / 14));
  for (const c of BIG) if (f >= c - 2 && f < c + 22) leak = Math.max(leak, 1 - Math.max(0, f - c) / 22);
  return <FilmTexture hard={running(f)} leak={leak} />;
};

type CardT = {at: number; to: number; fig: string; lines: (string | number)[][]; roll?: number[]; scrim?: boolean};
const T7Card: React.FC<{c: CardT}> = ({c}) => {
  const f = useCurrentFrame();
  const a = fr(c.at);
  const lines = c.lines.map((l) => [fr(Number(l[0])) - a, String(l[1])] as [number, string]);
  let year: number | undefined;
  if (c.roll) {
    const [t0, t1, y0, y1] = c.roll;
    const p = Math.min(1, Math.max(0, (f + a - fr(t0)) / (fr(t1) - fr(t0))));
    const eased = y1 < y0 ? Math.pow(p, 1.8) : 1 - Math.pow(1 - p, 1.6);
    year = Math.round(y0 + (y1 - y0) * Math.min(1, eased * 1.04));
  }
  return <Card fig={c.fig} lines={lines} dur={fr(c.to) - a} year={year} scrim={c.scrim ?? true} />;
};

const LookT7: React.FC = () => (
  <>
    {edit.t7.prints.map((p) => (
      <Sequence key={p.at} from={fr(p.at)} durationInFrames={fr(p.to) - fr(p.at)} layout="none">
        <Prints prints={SETS[p.set as keyof typeof SETS]} dur={fr(p.to) - fr(p.at)} />
      </Sequence>
    ))}
    <T7Texture />
    {(edit.t7.cards as CardT[]).map((c) => (
      <Sequence key={c.at} from={fr(c.at)} durationInFrames={fr(c.to) - fr(c.at)} layout="none">
        <T7Card c={c} />
      </Sequence>
    ))}
  </>
);

export const FilmRewind: React.FC<{look?: Look}> = ({look = 'b'}) => {
  const rw = [fr(edit.rewind.at), fr(edit.rewind.end)];
  const ff = [fr(edit.ff.at), fr(edit.ff.end)];
  return (
    <RawLook.Provider value>
      <AbsoluteFill style={{backgroundColor: B.ink}}>
        <Fonts />
        <Audio src={staticFile(look === 't7' ? 'rewind_mix_t7.m4a' : 'rewind_mix.m4a')} />
        <Footage look={look} />

        {look === 't7' ? <LookT7 /> : null}
        {look === 'b' ? <LookB rw={rw} ff={ff} /> : null}
        <Fade />
      </AbsoluteFill>
    </RawLook.Provider>
  );
};

const LookB: React.FC<{rw: number[]; ff: number[]}> = ({rw, ff}) => (
  <>
        {SHOTS.map((s, i) => {
          if (!s.page) return null;
          const [a, b] = span(i);
          const Page = PAGES[s.page];
          return (
            <Sequence key={i} from={a} durationInFrames={b - a} layout="none">
              <Wipe inDur={WIPE} outDur={0}>
                <Page />
              </Wipe>
            </Sequence>
          );
        })}

        <Sequence from={rw[0]} durationInFrames={rw[1] - rw[0]} layout="none">
          <Tape dur={rw[1] - rw[0]} dir={-1} />
        </Sequence>
        <Sequence from={rw[1]} durationInFrames={10} layout="none">
          <Hit />
        </Sequence>
        <Sequence from={ff[0]} durationInFrames={ff[1] - ff[0]} layout="none">
          <Tape dur={ff[1] - ff[0]} dir={1} />
        </Sequence>
        <Sequence from={ff[1]} durationInFrames={8} layout="none">
          <Hit len={7} peak={0.6} />
        </Sequence>

        {edit.titles.map((t) => (
          <Sequence key={t.at} from={fr(t.at)} durationInFrames={fr(t.to) - fr(t.at)} layout="none">
            <CaptionB kicker={t.kicker} lines={t.lines} sub={'sub' in t ? Boolean(t.sub) : false} dur={fr(t.to) - fr(t.at)} />
          </Sequence>
        ))}

        <Counter />
  </>
);
