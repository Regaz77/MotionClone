import React from 'react';
import {Composition} from 'remotion';
import {FILM_LEN, Film} from './Film';
import {FilmB} from './FilmB';

/* Two looks on one timeline: A "Cinematic Gold", B "Editorial Bold". */
export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="ShanKikon" component={Film} durationInFrames={FILM_LEN} fps={30000 / 1001} width={1920} height={1080} />
    <Composition id="ShanKikonB" component={FilmB} durationInFrames={FILM_LEN} fps={30000 / 1001} width={1920} height={1080} />
  </>
);
