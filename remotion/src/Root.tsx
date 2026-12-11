import React from 'react';
import {Composition} from 'remotion';
import {FILM_LEN, Film} from './Film';
import {FilmB} from './FilmB';
import {FilmB26} from './FilmB26';
import {FILM_LEN_26} from './timeline';

/* Two looks on one timeline: A "Cinematic Gold", B "Editorial Bold". */
export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="ShanKikon" component={Film} durationInFrames={FILM_LEN} fps={30000 / 1001} width={1920} height={1080} />
    <Composition id="ShanKikonB" component={FilmB} durationInFrames={FILM_LEN} fps={30000 / 1001} width={1920} height={1080} />
    {/* look B's titles on the church's 2026 cut, kept as it is (see ./FilmB26) */}
    <Composition id="ShanKikonB26" component={FilmB26} durationInFrames={FILM_LEN_26} fps={30000 / 1001} width={1920} height={1080} />
  </>
);
