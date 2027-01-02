import React from 'react';
import {Composition} from 'remotion';
import {FILM_LEN, Film} from './Film';
import {FilmB} from './FilmB';
import {FilmB26} from './FilmB26';
import {FILM_LEN_26} from './timeline';
import {FilmRewind, REWIND_LEN} from './rewind/FilmRewind';
import {FilmT7} from './t7/FilmT7';
import {FilmV4, V4_LEN} from './v4/FilmV4';
import {FilmV6, V6_LEN} from './v6/FilmV6';
import {FilmV7, V7_LEN} from './v7/FilmV7';
import {FilmV5, V5_LEN} from './v5/FilmV5';

/* Two looks on one timeline: A "Cinematic Gold", B "Editorial Bold". */
export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="ShanKikon" component={Film} durationInFrames={FILM_LEN} fps={30000 / 1001} width={1920} height={1080} />
    <Composition id="ShanKikonB" component={FilmB} durationInFrames={FILM_LEN} fps={30000 / 1001} width={1920} height={1080} />
    {/* look B's titles on the church's 2026 cut, kept as it is (see ./FilmB26) */}
    <Composition id="ShanKikonB26" component={FilmB26} durationInFrames={FILM_LEN_26} fps={30000 / 1001} width={1920} height={1080} />
    {/* concept "Rewind", first cut: the story told from today backwards (see ./rewind) */}
    <Composition id="ShanKikonRewind" component={FilmRewind} durationInFrames={REWIND_LEN} fps={30000 / 1001} width={1920} height={1080} defaultProps={{look: 'b' as const}} />
    {/* the same cut in style 7, the History Timeline template's look (see ./rewind/Timeline.tsx) */}
    <Composition id="ShanKikonRewindT7" component={FilmRewind} durationInFrames={REWIND_LEN} fps={30000 / 1001} width={1920} height={1080} defaultProps={{look: 't7' as const}} />
    {/* the 2026 cut, its own voiceover and music, edited in style 7 (see ./t7) */}
    <Composition id="ShanKikonT7" component={FilmT7} durationInFrames={FILM_LEN_26} fps={30000 / 1001} width={1920} height={1080} />
    <Composition id="ShanKikonT7Cine" component={FilmT7} defaultProps={{cine: true}} durationInFrames={FILM_LEN_26} fps={30000 / 1001} width={1920} height={1080} />
    {/* V4: re-cut to the new soundtrack (3:44), Dzukou at the open, Kohima where it is named (see ./v4) */}
    <Composition id="ShanKikonV4" component={FilmV4} durationInFrames={V4_LEN} fps={30000 / 1001} width={1920} height={1080} />
    <Composition id="ShanKikonV4NoCards" component={FilmV4} defaultProps={{noCards: true, audio: 'v4/voiceover.mp3'}} durationInFrames={V4_LEN} fps={30000 / 1001} width={1920} height={1080} />
    <Composition id="ShanKikonV5" component={FilmV5} durationInFrames={V5_LEN} fps={30000 / 1001} width={1920} height={1080} />
    <Composition id="ShanKikonBold" component={FilmV6} durationInFrames={V6_LEN} fps={30000 / 1001} width={1920} height={1080} />
    <Composition id="ShanKikonNewVoice" component={FilmV7} durationInFrames={V7_LEN} fps={30000 / 1001} width={1920} height={1080} />
    <Composition id="ShanKikonV5NoCards" component={FilmV5} defaultProps={{noCards: true, audio: 'v5/voiceover.mp3'}} durationInFrames={V5_LEN} fps={30000 / 1001} width={1920} height={1080} />
  </>
);
