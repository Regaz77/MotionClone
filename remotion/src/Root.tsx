import React from 'react';
import {Composition} from 'remotion';
import {Film} from './Film';

export const RemotionRoot: React.FC = () => (
  <Composition
    id="ShanKikon"
    component={Film}
    durationInFrames={4298}
    fps={30000 / 1001}
    width={1920}
    height={1080}
  />
);
