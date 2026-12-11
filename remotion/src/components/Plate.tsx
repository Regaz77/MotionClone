import React from 'react';
import {AbsoluteFill, OffthreadVideo, staticFile, useCurrentFrame, Img} from 'remotion';
import {C} from '../theme';
import {inOut} from './anim';
import {useGraded, useRaw} from '../bold/look';

export const PLATE = () => staticFile('plate.mp4');

/** Consistent colour treatment applied to every piece of footage. */
export const FOOTAGE_FILTER =
  'saturate(0.90) contrast(1.07) brightness(0.965)';

type CropRect = [number, number, number, number]; // x,y,w,h in 1920×1080 source space

/**
 * A rectangle of the cleaned plate, scaled to cover a box of cw×ch.
 * `startFrom` is the absolute plate frame shown at this sequence's local frame 0.
 */
export const PlateCrop: React.FC<{
  crop: CropRect;
  startFrom: number;
  cw: number;
  ch: number;
  /** extra zoom applied on top of cover, for a slow push */
  zoom?: number;
  offsetX?: number;
  offsetY?: number;
  playbackRate?: number;
  filter?: string;
  src?: string;
  style?: React.CSSProperties;
}> = ({crop, startFrom, cw, ch, zoom = 1, offsetX = 0, offsetY = 0, playbackRate, filter, src, style}) => {
  const raw = useRaw();
  const file = useGraded(src ?? 'plate.mp4');
  const [x, y, w, h] = crop;
  const s = Math.max(cw / w, ch / h) * zoom;
  const left = -x * s + (cw - w * s) / 2 + offsetX;
  const top = -y * s + (ch - h * s) / 2 + offsetY;
  return (
    <div style={{width: cw, height: ch, overflow: 'hidden', position: 'relative', ...style}}>
      <OffthreadVideo
        src={staticFile(file)}
        startFrom={startFrom}
        muted
        playbackRate={playbackRate}
        transparent={false}
        style={{
          position: 'absolute',
          width: 1920 * s,
          height: 1080 * s,
          left,
          top,
          filter: raw ? 'none' : filter ?? FOOTAGE_FILTER,
        }}
      />
    </div>
  );
};

/** Full-bleed cleaned footage with the house grade. */
export const FullPlate: React.FC<{
  startFrom: number;
  zoom?: number;
  zoomTo?: number;
  durationInFrames?: number;
  playbackRate?: number;
  panX?: number;
}> = ({startFrom, zoom = 1, zoomTo, durationInFrames = 1, playbackRate, panX = 0}) => {
  const f = useCurrentFrame();
  const z = zoomTo === undefined ? zoom : zoom + (zoomTo - zoom) * (f / Math.max(1, durationInFrames));
  return (
    <AbsoluteFill style={{overflow: 'hidden', backgroundColor: C.night}}>
      <OffthreadVideo
        src={PLATE()}
        startFrom={startFrom}
        muted
        playbackRate={playbackRate}
        style={{
          width: 1920,
          height: 1080,
          transform: `scale(${z}) translateX(${panX}px)`,
          filter: FOOTAGE_FILTER,
        }}
      />
    </AbsoluteFill>
  );
};

/** Vignette + split-tone + grain. One texture over the whole film. */
export const Grade: React.FC<{strength?: number; grain?: number}> = ({
  strength = 1,
  grain = 0.05,
}) => {
  const f = useCurrentFrame();
  const gx = ((f * 37) % 512) - 256;
  const gy = ((f * 53) % 512) - 256;
  return (
    <>
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(118% 96% at 50% 44%, rgba(40,26,12,0) 48%, rgba(40,26,12,0.24) 80%, rgba(40,26,12,0.46) 100%)',
          opacity: strength,
          pointerEvents: 'none',
        }}
      />
      <AbsoluteFill
        style={{
          background:
            'linear-gradient(180deg, rgba(20,34,54,0.16) 0%, rgba(0,0,0,0) 38%, rgba(0,0,0,0) 62%, rgba(32,20,8,0.14) 100%)',
          mixBlendMode: 'soft-light',
          opacity: strength,
          pointerEvents: 'none',
        }}
      />
      <AbsoluteFill style={{overflow: 'hidden', pointerEvents: 'none'}}>
        <Img
          src={staticFile('img/grain.png')}
          style={{
            position: 'absolute',
            left: gx,
            top: gy,
            width: 2560,
            height: 2048,
            opacity: grain,
            mixBlendMode: 'overlay',
            imageRendering: 'pixelated',
          }}
        />
      </AbsoluteFill>
    </>
  );
};

/** Short light-leak / exposure lift used to punctuate a cut. */
export const Flash: React.FC<{at: number; len?: number; peak?: number; color?: string}> = ({
  at,
  len = 7,
  peak = 0.5,
  color = '#FFFFFF',
}) => {
  const f = useCurrentFrame();
  const o = inOut(f, at, at + 2) * (1 - inOut(f, at + 2, at + len));
  if (o <= 0.001) return null;
  return (
    <AbsoluteFill
      style={{backgroundColor: color, opacity: o * peak, mixBlendMode: 'screen', pointerEvents: 'none'}}
    />
  );
};
