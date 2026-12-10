import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {E, F, P} from '../theme';
import {inOut} from './anim';
import {CAP} from './Paper';
import {Words, cap, kicker} from './Type';

/* ------------------------------------------------------------------ *
 *  THE CAPTION — Gallery.
 *
 *  Set exactly where the original's lower thirds stood: text from
 *  x=440, inside the band the original's yellow bar marked (y 647–946).
 *  The words sit on an ivory label with an ochre edge, like a museum
 *  label hung beside a picture. The label draws open from its edge,
 *  then the words rise onto it; it closes after them.
 * ------------------------------------------------------------------ */
const TX = 440;
const EDGE = 6;
const LABEL_X = TX - 40;

/** cap-tops for each arrangement the original used */
const layoutFor = (k: string | undefined, n: number, sub: boolean) => {
  if (sub) return {head: [729], kick: 807};
  if (k && n > 1) return {kick: 664, head: [716, 816]};
  if (k) return {kick: 735, head: [788]};
  if (n > 1) return {head: [716, 816]};
  return {head: [760]};
};

/** Shrink a line until it fits the width the original gave it. */
const fit = (text: string, size: number, perEm: number, max: number) =>
  Math.min(size, max / Math.max(1, text.length * perEm));

/** Cormorant caps measure ~0.64 em a letter, Inter tracked labels ~0.86 em. */
const HEAD_EM = 0.64;
const KICK_EM = 0.86;

export const ChyronText: React.FC<{
  kicker?: string;
  lines: string[];
  dur: number;
  /** the original set these as a lighter title over a bold subtitle */
  sub?: boolean;
}> = ({kicker: k, lines, dur, sub = false}) => {
  const f = useCurrentFrame();
  const quick = dur < 46;
  const per = quick ? 2 : 4;
  const wdur = quick ? 11 : 22;
  const outDur = quick ? 7 : 12;
  const outAt = Math.max(wdur + 4, dur - outDur - (quick ? 1 : 2));
  const L = layoutFor(k, lines.length, sub);

  const headSize = (t: string) => (sub ? fit(t, 80, HEAD_EM, 1100) : fit(t, 96, HEAD_EM, 1380));
  const kickSize = (t: string) => fit(t, 27, KICK_EM, 1180);
  const sizes = lines.map(headSize);
  const ks = k ? kickSize(k) : 0;

  // label extents: from the first cap-top to below the last baseline
  const capH = (s: number) => 0.625 * s;
  const tops = [...L.head, ...(k ? [L.kick!] : [])];
  const bottoms = [
    ...L.head.map((t, i) => t + capH(sizes[i])),
    ...(k ? [L.kick! + 0.7275 * ks] : []),
  ];
  const top = Math.min(...tops) - 34;
  const bottom = Math.max(...bottoms) + 34;
  const widest = Math.max(
    ...lines.map((l, i) => l.length * HEAD_EM * sizes[i]),
    k ? k.length * KICK_EM * ks : 0,
  );
  const width = TX - LABEL_X + widest + 56;

  // the label opens from its ochre edge, and closes back into it
  const open = inOut(f, 0, quick ? 7 : 14, E.io);
  const close = inOut(f, outAt + 4, outAt + 4 + outDur, E.in);
  const lv = Math.max(0, open - close);

  const headStyle = (i: number): React.CSSProperties => ({
    ...cap(sizes[i], sub ? 600 : 700),
    lineHeight: 1,
    whiteSpace: 'nowrap',
  });
  const kickStyle: React.CSSProperties = {
    ...kicker(ks),
    fontWeight: sub ? 650 : 600,
    letterSpacing: '0.2em',
    lineHeight: 1,
    whiteSpace: 'nowrap',
  };
  const at = (capTop: number, size: number, label: boolean): React.CSSProperties => ({
    position: 'absolute',
    left: TX,
    top: capTop - (label ? CAP.label : CAP.display) * size,
  });

  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div
        style={{
          position: 'absolute',
          left: LABEL_X,
          top,
          width,
          height: bottom - top,
          background: P.label,
          boxShadow: '0 22px 60px rgba(0,0,0,0.26)',
          clipPath: `inset(-80px ${(1 - lv) * 100}% -80px 0)`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: LABEL_X,
          top,
          width: EDGE,
          height: bottom - top,
          background: P.ochre,
          transform: `scaleY(${Math.min(1, lv * 1.4)})`,
          transformOrigin: '50% 100%',
        }}
      />
      {k ? (
        <div style={at(L.kick!, ks, true)}>
          <Words
            text={k}
            delay={sub ? (quick ? 3 : 10) : quick ? 2 : 6}
            per={quick ? 1 : 2}
            dur={wdur}
            rise={12}
            blur={6}
            outAt={outAt}
            outDur={outDur}
            style={kickStyle}
          />
        </div>
      ) : null}
      {lines.map((l, i) => (
        <div key={i} style={at(L.head[i], sizes[i], false)}>
          <Words
            text={l}
            delay={(k && !sub ? (quick ? 3 : 10) : quick ? 2 : 6) + i * (quick ? 3 : 8)}
            per={per}
            dur={wdur}
            rise={quick ? 16 : 26}
            blur={quick ? 6 : 10}
            outAt={outAt + i * 2}
            outDur={outDur}
            style={headStyle(i)}
          />
        </div>
      ))}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ *
 *  The "3000+ / Weekly Attendance" beat. The original burned a
 *  full-width white strip across the bottom from y≈861; here it is a
 *  warm paper strip from y=850, with the figure and its label set where
 *  the original set them: centred, figure over label.
 * ------------------------------------------------------------------ */
export const StatFloor: React.FC<{value: string; label: string; dur: number}> = ({value, label, dur}) => {
  const f = useCurrentFrame();
  const n = Math.round(inOut(f, 18, 66, E.out) * 3000);
  const shown = f < 66 ? `${n}` : value;
  const band = inOut(f, 0, 16, E.io);
  const line = inOut(f, 6, 40, E.io);
  const wv = inOut(f, 24, 46, E.out);
  const NUM = 106;
  const LAB = 62;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {/* held to the last frame: the burned strip only leaves the picture at ~f995 */}
      <div
        style={{
          position: 'absolute', left: 0, right: 0, top: 850, bottom: 0,
          background: `linear-gradient(180deg, ${P.paperHi} 0%, ${P.paper} 100%)`,
          boxShadow: '0 -18px 50px rgba(0,0,0,0.18)',
          clipPath: `inset(${(1 - band) * 100}% 0 0 0)`,
        }}
      />
      <div
        style={{
          position: 'absolute', left: 0, right: 0, top: 850, height: 2,
          transform: `scaleX(${line})`,
          background: `linear-gradient(90deg, rgba(160,106,44,0) 0%, ${P.ochre} 30%, ${P.ochre} 70%, rgba(160,106,44,0) 100%)`,
        }}
      />
      <div style={{position: 'absolute', left: 0, right: 0, top: 871 - CAP.display * NUM, display: 'flex', justifyContent: 'center'}}>
        <div
          style={{
            fontFamily: F.display,
            fontWeight: 700,
            fontSize: NUM,
            lineHeight: 1,
            color: P.ink,
            fontVariantNumeric: 'lining-nums tabular-nums',
            opacity: inOut(f, 14, 34, E.out),
            transform: `translateY(${(1 - inOut(f, 14, 40, E.out)) * 24}px)`,
            filter: `blur(${(1 - inOut(f, 14, 40, E.out)) * 10}px)`,
          }}
        >
          {shown}
        </div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 952 - CAP.display * LAB, display: 'flex', justifyContent: 'center'}}>
        <Words
          text={label}
          delay={26}
          per={5}
          dur={22}
          rise={18}
          blur={8}
          style={{fontFamily: F.display, fontWeight: 600, fontSize: LAB, lineHeight: 1, letterSpacing: '0.02em', color: P.ink, opacity: wv > 0 ? 1 : 0}}
        />
      </div>
    </AbsoluteFill>
  );
};
