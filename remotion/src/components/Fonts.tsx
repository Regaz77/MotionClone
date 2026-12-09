import React, {useEffect, useState} from 'react';
import {continueRender, delayRender, staticFile} from 'remotion';

const FACES = `
  @font-face{
    font-family:'Fraunces'; font-style:normal; font-weight:100 900; font-display:block;
    src:url('${staticFile('fonts/Fraunces.woff2')}') format('woff2-variations'),
        url('${staticFile('fonts/Fraunces.woff2')}') format('woff2');
  }
  @font-face{
    font-family:'Fraunces'; font-style:italic; font-weight:100 900; font-display:block;
    src:url('${staticFile('fonts/Fraunces-Italic.woff2')}') format('woff2-variations'),
        url('${staticFile('fonts/Fraunces-Italic.woff2')}') format('woff2');
  }
  @font-face{
    font-family:'Archivo'; font-style:normal; font-weight:100 900; font-stretch:62% 125%; font-display:block;
    src:url('${staticFile('fonts/Archivo-wdth.woff2')}') format('woff2-variations'),
        url('${staticFile('fonts/Archivo-wdth.woff2')}') format('woff2');
  }
  *{ -webkit-font-smoothing:antialiased; text-rendering:geometricPrecision; }
`;

/** Self-hosted variable fonts. Rendering waits until every face is decoded. */
export const Fonts: React.FC = () => {
  const [handle] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all([
      document.fonts.load("600 80px 'Fraunces'"),
      document.fonts.load("italic 500 80px 'Fraunces'"),
      document.fonts.load("700 40px 'Archivo'"),
    ])
      .catch(() => undefined)
      .then(() => continueRender(handle));
  }, [handle]);
  return <style>{FACES}</style>;
};
