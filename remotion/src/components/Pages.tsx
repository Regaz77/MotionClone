import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {C, E, F, G} from '../theme';
import {inOut, maskInset} from './anim';
import {MaskLine, Rule, headStyle, kickerStyle} from './Type';
import {PlateCrop} from './Plate';

/* ------------------------------------------------------------------ *
 *  Page transition — a travelling panel wipe with an amber leading edge.
 *  Every section change in the film uses this one device.
 * ------------------------------------------------------------------ */
export const PageIn: React.FC<{
  dir?: 'left' | 'right' | 'up' | 'down';
  dur?: number;
  edge?: boolean;
  /**
   * Ground laid down fast, under the wipe. Used where the original edit still
   * has its own graphic on screen behind the hand-off: the page's own canvas
   * arrives first, then its content wipes on over it.
   */
  veil?: 'paper' | 'ink';
  children: React.ReactNode;
}> = ({dir = 'left', dur = 20, edge = true, veil, children}) => {
  const f = useCurrentFrame();
  const p = inOut(f, 0, dur, E.io);
  const v = (1 - p) * 100;
  const clip =
    dir === 'left'
      ? `inset(0% ${v}% 0% 0%)`
      : dir === 'right'
      ? `inset(0% 0% 0% ${v}%)`
      : dir === 'up'
      ? `inset(${v}% 0% 0% 0%)`
      : `inset(0% 0% ${v}% 0%)`;

  const horiz = dir === 'left' || dir === 'right';
  const pos = dir === 'left' ? `${p * 100}%` : dir === 'right' ? `${100 - p * 100}%` : undefined;
  const posV = dir === 'up' ? `${100 - p * 100}%` : dir === 'down' ? `${p * 100}%` : undefined;

  const veilBg =
    veil === 'paper'
      ? `linear-gradient(168deg, #F7F4ED 0%, ${C.paper} 46%, #E9E4DA 100%)`
      : veil === 'ink'
      ? 'radial-gradient(130% 110% at 14% 6%, #1A2130 0%, #0D121B 46%, #070A10 100%)'
      : undefined;

  return (
    <AbsoluteFill>
      {veilBg ? (
        <AbsoluteFill style={{background: veilBg, opacity: inOut(f, 0, 6, E.io)}} />
      ) : null}
      <AbsoluteFill style={{clipPath: clip, willChange: 'clip-path'}}>{children}</AbsoluteFill>
      {edge && p > 0.001 && p < 0.999 ? (
        <div
          style={
            horiz
              ? {position: 'absolute', top: 0, bottom: 0, left: pos, width: 3, backgroundColor: C.accent}
              : {position: 'absolute', left: 0, right: 0, top: posV, height: 3, backgroundColor: C.accent}
          }
        />
      ) : null}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ *
 *  Paper canvas — the "origins" act.
 * ------------------------------------------------------------------ */
export const Paper: React.FC<{ghost?: string; children: React.ReactNode}> = ({ghost, children}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{background: `linear-gradient(168deg, #F7F4ED 0%, ${C.paper} 46%, #E9E4DA 100%)`}}
    >
      {ghost ? (
        <div
          style={{
            position: 'absolute',
            left: 54,
            bottom: -62,
            fontFamily: F.display,
            fontWeight: 700,
            fontSize: 290,
            letterSpacing: '-0.04em',
            color: 'rgba(19,23,32,0.055)',
            transform: `translateX(${inOut(f, 0, 110, E.soft) * -40}px)`,
            whiteSpace: 'pre',
          }}
        >
          {ghost}
        </div>
      ) : null}
      {children}
    </AbsoluteFill>
  );
};

/** A framed image panel with the offset-frame motif and a slow drift. */
export const Panel: React.FC<{
  rect: [number, number, number, number];
  delay?: number;
  dir?: 'up' | 'down' | 'left' | 'right';
  dark?: boolean;
  drift?: number;
  children: React.ReactNode;
}> = ({rect, delay = 0, dir = 'up', dark = false, drift = 0.035, children}) => {
  const f = useCurrentFrame();
  const [x, y, w, h] = rect;
  const p = inOut(f, delay, delay + 30, E.io);
  const k = inOut(f, delay, delay + 240, E.soft);
  return (
    <>
      <div
        style={{
          position: 'absolute',
          left: x - 26,
          top: y - 26,
          width: w,
          height: h,
          border: `1px solid ${dark ? 'rgba(255,255,255,0.18)' : C.onPaperFaint}`,
          opacity: inOut(f, delay + 6, delay + 42, E.out),
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: x,
          top: y,
          width: w,
          height: h,
          overflow: 'hidden',
          clipPath: maskInset(p, dir),
          willChange: 'clip-path',
          backgroundColor: dark ? C.ink2 : C.paper2,
        }}
      >
        <div
          style={{
            width: '100%',
            height: '100%',
            transform: `scale(${1 + drift * k})`,
            transformOrigin: 'center',
          }}
        >
          {children}
        </div>
      </div>
    </>
  );
};

export const CoverImg: React.FC<{src: string; filter?: string}> = ({src, filter}) => (
  <Img
    src={staticFile(src)}
    style={{width: '100%', height: '100%', objectFit: 'cover', filter}}
  />
);

/** Small editorial index mark. */
export const IndexMark: React.FC<{n: string; dark?: boolean; delay?: number}> = ({
  n,
  dark = false,
  delay = 0,
}) => {
  const f = useCurrentFrame();
  const p = inOut(f, delay, delay + 26, E.out);
  return (
    <div
      style={{
        position: 'absolute',
        left: G.M,
        top: 112,
        display: 'flex',
        alignItems: 'center',
        gap: 14,
        opacity: p,
      }}
    >
      <div style={{width: 26 * p, height: 1, backgroundColor: C.accent}} />
      <div
        style={{
          fontFamily: F.micro,
          fontWeight: 600,
          fontSize: 15,
          letterSpacing: '0.34em',
          color: dark ? C.onInkMute : C.onPaperMute,
        }}
      >
        {n}
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ *
 *  Editorial statement page: image panel one side, statement the other.
 * ------------------------------------------------------------------ */
export const EditorialPage: React.FC<{
  index: string;
  kicker?: string;
  head: string;
  tail?: string;
  img?: string;
  imgFilter?: string;
  panelRect: [number, number, number, number];
  textLeft: number;
  textWidth: number;
  headSize?: number;
  ghost?: string;
  dur: number;
  children?: React.ReactNode;
}> = ({
  index,
  kicker,
  head,
  tail,
  img,
  imgFilter,
  panelRect,
  textLeft,
  textWidth,
  headSize = 62,
  ghost,
  dur,
  children,
}) => {
  const outAt = Math.max(10, dur - 16);
  return (
    <Paper ghost={ghost}>
      <IndexMark n={index} delay={6} />
      <Panel rect={panelRect} delay={2} dir="up">
        {children ?? (img ? <CoverImg src={img} filter={imgFilter} /> : null)}
      </Panel>

      <div style={{position: 'absolute', left: textLeft, top: 0, bottom: 0, width: textWidth, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
        {kicker ? (
          <MaskLine delay={14} outAt={outAt} rise={12} dur={20}>
            <div style={{...kickerStyle(false), fontSize: 19, marginBottom: 26}}>{kicker}</div>
          </MaskLine>
        ) : null}
        <MaskLine delay={18} outAt={outAt} rise={28} dur={26}>
          <div style={{...headStyle(false, headSize, 600), whiteSpace: 'pre-wrap'}}>{head}</div>
        </MaskLine>
        <Rule width={textWidth * 0.52} thickness={2} delay={28} dur={30} outAt={outAt} style={{marginTop: 34}} />
        {tail ? (
          <MaskLine delay={34} outAt={outAt} rise={16} dur={24}>
            <div
              style={{
                fontFamily: F.display,
                fontWeight: 500,
                fontSize: 34,
                letterSpacing: '0.30em',
                color: C.onPaper,
                marginTop: 32,
                whiteSpace: 'pre',
              }}
            >
              {tail}
            </div>
          </MaskLine>
        ) : null}
      </div>
    </Paper>
  );
};

/* ------------------------------------------------------------------ *
 *  Dark caption page used for the mosaic beats.
 * ------------------------------------------------------------------ */
export const DarkPage: React.FC<{children: React.ReactNode}> = ({children}) => (
  <AbsoluteFill
    style={{
      background:
        'radial-gradient(130% 110% at 14% 6%, #1A2130 0%, #0D121B 46%, #070A10 100%)',
    }}
  >
    {children}
  </AbsoluteFill>
);

export const Caption: React.FC<{
  lines: string[];
  dur: number;
  size?: number;
  top?: number;
}> = ({lines, dur, size = 44, top = 116}) => {
  const outAt = Math.max(10, dur - 16);
  return (
    <div style={{position: 'absolute', left: G.M, top, right: G.M}}>
      <Rule width={120} thickness={2} delay={2} dur={24} outAt={outAt} style={{marginBottom: 26}} />
      {lines.map((l, i) => (
        <MaskLine key={i} delay={8 + i * 6} outAt={outAt + i * 2} rise={22} dur={24}>
          <div
            style={{
              ...headStyle(true, size, 500),
              lineHeight: 1.22,
              whiteSpace: 'pre',
            }}
          >
            {l}
          </div>
        </MaskLine>
      ))}
    </div>
  );
};

/** Grid tile with a masked reveal, used by the mosaic pages. */
export const Tile: React.FC<{
  rect: [number, number, number, number];
  delay: number;
  dir?: 'up' | 'down' | 'left' | 'right';
  outAt?: number;
  children: React.ReactNode;
}> = ({rect, delay, dir = 'up', outAt, children}) => {
  const f = useCurrentFrame();
  const [x, y, w, h] = rect;
  const p = inOut(f, delay, delay + 26, E.io);
  const q = outAt === undefined ? 0 : inOut(f, outAt, outAt + 14, E.in);
  const k = inOut(f, delay, delay + 260, E.soft);
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: w,
        height: h,
        overflow: 'hidden',
        clipPath: maskInset(Math.max(0.0001, p - q), dir),
        willChange: 'clip-path',
        backgroundColor: '#0C1119',
      }}
    >
      <div style={{width: '100%', height: '100%', transform: `scale(${1 + 0.05 * k})`}}>
        {children}
      </div>
    </div>
  );
};

/** Convenience: a plate crop that fills a tile. */
export const TileVideo: React.FC<{
  crop: [number, number, number, number];
  startFrom: number;
  w: number;
  h: number;
}> = ({crop, startFrom, w, h}) => (
  <PlateCrop crop={crop} startFrom={startFrom} cw={w} ch={h} />
);
