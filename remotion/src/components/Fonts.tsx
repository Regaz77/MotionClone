import React from 'react';
import {staticFile} from 'remotion';

/** Self-hosted variable fonts — no network at render time. */
export const Fonts: React.FC = () => (
  <style>{`
    @font-face{
      font-family:'Archivo';
      src:url('${staticFile('fonts/Archivo-400.woff2')}') format('woff2-variations');
      font-weight:100 900; font-stretch:62.5% 125%; font-style:normal; font-display:block;
    }
    @font-face{
      font-family:'Inter';
      src:url('${staticFile('fonts/Inter-400.woff2')}') format('woff2-variations');
      font-weight:100 900; font-style:normal; font-display:block;
    }
    *{ -webkit-font-smoothing:antialiased; text-rendering:geometricPrecision; }
  `}</style>
);
