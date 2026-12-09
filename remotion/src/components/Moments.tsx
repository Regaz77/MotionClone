import React from 'react';
import {AbsoluteFill, Img, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {C, E, F, G} from '../theme';
import {inOut, maskInset} from './anim';
import {MaskLine, Rule, headStyle, kickerStyle} from './Type';
import {PlateCrop} from './Plate';

/* ---------------------------------------------------------------- *
 *  Opening hero title, centred over the establishing shot.
 * ---------------------------------------------------------------- */
export const HeroTitle: React.FC<{
  head: string;
  sub: string;
  dur: number;
  headSize?: number;
}> = ({head, sub, dur, headSize = 86}) => {
  const f = useCurrentFrame();
  const outAt = dur - 20;
  const track = inOut(f, 8, 64, E.out);
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(84% 62% at 50% 54%, rgba(4,6,10,0.52) 0%, rgba(4,6,10,0.18) 58%, rgba(4,6,10,0) 100%)',
          opacity: inOut(f, 0, 24, E.out) * (1 - inOut(f, outAt, dur, E.in)),
        }}
      />
      <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
        <Rule width={300} thickness={2} delay={6} dur={34} outAt={outAt} origin="center" style={{marginBottom: 40}} />
        <MaskLine delay={10} outAt={outAt} rise={30} dur={30}>
          <div
            style={{
              ...headStyle(true, headSize, 700),
              letterSpacing: `${0.10 - 0.082 * track}em`,
              textShadow: '0 6px 46px rgba(0,0,0,0.55)',
            }}
          >
            {head}
          </div>
        </MaskLine>
        <MaskLine delay={22} outAt={outAt + 3} rise={16} dur={26}>
          <div
            style={{
              ...kickerStyle(true),
              fontSize: 25,
              letterSpacing: '0.56em',
              color: C.onInk,
              marginTop: 32,
              paddingLeft: '0.56em',
            }}
          >
            {sub}
          </div>
        </MaskLine>
      </div>
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------------- *
 *  Centred name card over a cinematic band (the pastor beat).
 * ---------------------------------------------------------------- */
export const NameCard: React.FC<{head: string; sub: string; dur: number}> = ({head, sub, dur}) => {
  const outAt = dur - 18;
  const f = useCurrentFrame();
  const track = inOut(f, 6, 56, E.out);
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 96,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      }}
    >
      <Rule width={220} thickness={2} delay={4} dur={30} outAt={outAt} origin="center" style={{marginBottom: 30}} />
      <MaskLine delay={8} outAt={outAt} rise={26} dur={28}>
        <div
          style={{
            ...headStyle(false, 70, 700),
            letterSpacing: `${0.08 - 0.064 * track}em`,
          }}
        >
          {head}
        </div>
      </MaskLine>
      <MaskLine delay={18} outAt={outAt + 2} rise={14} dur={24}>
        <div style={{...kickerStyle(false), fontSize: 21, letterSpacing: '0.40em', marginTop: 24, paddingLeft: '0.40em'}}>
          {sub}
        </div>
      </MaskLine>
    </div>
  );
};

/* ---------------------------------------------------------------- *
 *  Archive strip — the build of the church, told in fast frames.
 * ---------------------------------------------------------------- */
export const ArchiveShot: React.FC<{src: string; dur: number; dir: number}> = ({src, dur, dir}) => {
  const f = useCurrentFrame();
  const p = inOut(f, 0, 8, E.io);
  const k = f / Math.max(1, dur);
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          clipPath: maskInset(p, dir > 0 ? 'left' : 'right'),
          willChange: 'clip-path',
        }}
      >
        <Img
          src={staticFile(src)}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transform: `scale(${1.04 + 0.05 * k}) translateX(${dir * (1 - k) * 10}px)`,
            filter: 'saturate(0.86) contrast(1.08) brightness(0.97)',
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

export const ArchiveStrip: React.FC<{shots: string[]; starts: number[]; total: number}> = ({
  shots,
  starts,
  total,
}) => (
  <AbsoluteFill style={{backgroundColor: C.ink}}>
    {shots.map((s, i) => {
      // each frame holds until the next one has wiped fully across it
      const until = i === shots.length - 1 ? total : starts[i + 1] + 9;
      return (
        <Sequence key={i} from={starts[i]} durationInFrames={until - starts[i]} layout="none">
          <ArchiveShot src={s} dur={until - starts[i]} dir={i % 2 === 0 ? 1 : -1} />
        </Sequence>
      );
    })}
  </AbsoluteFill>
);

/* ---------------------------------------------------------------- *
 *  End mark.
 * ---------------------------------------------------------------- */
export const Outro: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const reveal = inOut(f, 6, 40, E.io);
  const settle = inOut(f, 6, 70, E.out);
  const rule = inOut(f, 26, 64, E.io);
  const fade = 1 - inOut(f, dur - 12, dur - 1, E.in);
  return (
    <AbsoluteFill
      style={{
        background: 'radial-gradient(90% 90% at 50% 46%, #11161F 0%, #05070B 62%, #000000 100%)',
        alignItems: 'center',
        justifyContent: 'center',
        opacity: fade,
      }}
    >
      <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
        <div style={{overflow: 'hidden', clipPath: maskInset(reveal, 'left')}}>
          <Img
            src={staticFile('img/mark_sk.png')}
            style={{
              width: 560,
              transform: `scale(${0.96 + 0.04 * settle})`,
              filter: 'drop-shadow(0 10px 60px rgba(0,0,0,0.6))',
            }}
          />
        </div>
        <div style={{height: 1, width: 560 * rule, backgroundColor: 'rgba(255,255,255,0.22)', marginTop: 44}} />
        <div
          style={{
            marginTop: 30,
            opacity: inOut(f, 40, 74, E.out),
            fontFamily: F.micro,
            fontWeight: 500,
            fontSize: 19,
            letterSpacing: '0.52em',
            color: 'rgba(255,255,255,0.72)',
            paddingLeft: '0.52em',
          }}
        >
          FAITH HARVEST CHURCH
        </div>
      </div>
      <div style={{position: 'absolute', bottom: 92, opacity: inOut(f, 52, 84, E.out)}}>
        <div style={{...kickerStyle(true), fontSize: 15, letterSpacing: '0.40em', color: C.onInkFaint}}>
          KOHIMA · NAGALAND
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------------- *
 *  Pastor card.
 *
 *  The original cut laid its own title straight across the speaker's
 *  frame, so the only unobstructed read of this shot is the band above
 *  the burned type. It is used here as a wide monochrome plate with the
 *  name set beneath it — the same words, given room.
 * ---------------------------------------------------------------- */
export const PastorCard: React.FC<{
  kicker: string;
  head: string;
  sub: string;
  dur: number;
  startFrom: number;
  playbackRate?: number;
  src?: string;
}> = ({kicker, head, sub, dur, startFrom, playbackRate = 0.65, src}) => {
  const f = useCurrentFrame();
  const outAt = dur - 16;
  const reveal = inOut(f, 2, 32, E.io);
  const drift = inOut(f, 0, dur, E.soft);
  const track = inOut(f, 10, 60, E.out);

  const X = 200;
  const Y = 168;
  const W = 1520;
  const H = 438;

  return (
    <AbsoluteFill
      style={{
        background: 'radial-gradient(120% 110% at 50% 4%, #19202D 0%, #0C1119 50%, #06080D 100%)',
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: X - 26,
          top: Y - 26,
          width: W,
          height: H,
          border: '1px solid rgba(255,255,255,0.16)',
          opacity: inOut(f, 8, 44, E.out) * (1 - inOut(f, outAt, dur, E.in)),
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: X,
          top: Y,
          width: W,
          height: H,
          overflow: 'hidden',
          clipPath: maskInset(Math.max(0.0001, reveal - inOut(f, outAt, dur, E.in)), 'up'),
          willChange: 'clip-path',
          backgroundColor: '#0C1119',
        }}
      >
        <div style={{width: '100%', height: '100%', transform: `scale(${1 + 0.05 * drift})`}}>
          <PlateCrop
            crop={[700, 200, 920, 265]}
            startFrom={startFrom}
            playbackRate={playbackRate}
            cw={W}
            ch={H}
            src={src}
            filter="grayscale(1) contrast(1.14) brightness(1.04)"
          />
        </div>
        {/* edge falloff: keeps the eye on the subject */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(90deg, rgba(8,10,15,0.72) 0%, rgba(8,10,15,0) 26%,' +
              ' rgba(8,10,15,0) 68%, rgba(8,10,15,0.70) 100%)',
          }}
        />
      </div>

      <div style={{position: 'absolute', left: X, top: Y + H + 70}}>
        <MaskLine delay={14} outAt={outAt} rise={12} dur={20}>
          <div style={{...kickerStyle(true), fontSize: 22, letterSpacing: '0.44em'}}>{kicker}</div>
        </MaskLine>
        <MaskLine delay={19} outAt={outAt} rise={28} dur={26}>
          <div
            style={{
              ...headStyle(true, 96, 700),
              letterSpacing: `${0.06 - 0.05 * track}em`,
              marginTop: 22,
            }}
          >
            {head}
          </div>
        </MaskLine>
      </div>
      <div style={{position: 'absolute', right: 200, top: Y + H + 112, textAlign: 'right'}}>
        <MaskLine delay={28} outAt={outAt + 2} rise={16} dur={24}>
          <div
            style={{
              fontFamily: F.display,
              fontWeight: 500,
              fontSize: 30,
              letterSpacing: '0.12em',
              color: C.onInkMute,
            }}
          >
            {sub}
          </div>
        </MaskLine>
        <div style={{display: 'flex', justifyContent: 'flex-end', marginTop: 22}}>
          <Rule width={240} thickness={2} delay={34} dur={28} outAt={outAt} origin="right" />
        </div>
      </div>
    </AbsoluteFill>
  );
};
