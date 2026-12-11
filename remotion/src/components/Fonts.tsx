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
  @font-face{
    font-family:'Cormorant'; font-style:normal; font-weight:500; font-display:block;
    src:url('${staticFile('fonts/Cormorant-500.woff2')}') format('woff2');
  }
  @font-face{
    font-family:'Cormorant'; font-style:normal; font-weight:600; font-display:block;
    src:url('${staticFile('fonts/Cormorant-600.woff2')}') format('woff2');
  }
  @font-face{
    font-family:'Cormorant'; font-style:normal; font-weight:700; font-display:block;
    src:url('${staticFile('fonts/Cormorant-700.woff2')}') format('woff2');
  }
  @font-face{
    font-family:'Cormorant'; font-style:italic; font-weight:500; font-display:block;
    src:url('${staticFile('fonts/Cormorant-500-Italic.woff2')}') format('woff2');
  }
  @font-face{
    font-family:'Cormorant'; font-style:italic; font-weight:600; font-display:block;
    src:url('${staticFile('fonts/Cormorant-600-Italic.woff2')}') format('woff2');
  }
  @font-face{
    font-family:'Inter'; font-style:normal; font-weight:100 900; font-display:block;
    src:url('${staticFile('fonts/Inter.woff2')}') format('woff2-variations'),
        url('${staticFile('fonts/Inter.woff2')}') format('woff2');
  }
  @font-face{
    font-family:'Bodoni Moda'; font-style:normal; font-weight:400 900; font-display:block;
    src:url('${staticFile('fonts/BodoniModa.woff2')}') format('woff2-variations'),
        url('${staticFile('fonts/BodoniModa.woff2')}') format('woff2');
  }
  @font-face{
    font-family:'Bodoni Moda'; font-style:italic; font-weight:400 900; font-display:block;
    src:url('${staticFile('fonts/BodoniModa-Italic.woff2')}') format('woff2-variations'),
        url('${staticFile('fonts/BodoniModa-Italic.woff2')}') format('woff2');
  }
  @font-face{
    font-family:'Montserrat'; font-style:normal; font-weight:100 900; font-display:block;
    src:url('${staticFile('fonts/Montserrat-wght.woff2')}') format('woff2-variations'),
        url('${staticFile('fonts/Montserrat-wght.woff2')}') format('woff2');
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
      document.fonts.load("500 80px 'Cormorant'"),
      document.fonts.load("600 80px 'Cormorant'"),
      document.fonts.load("700 80px 'Cormorant'"),
      document.fonts.load("italic 500 80px 'Cormorant'"),
      document.fonts.load("italic 600 80px 'Cormorant'"),
      document.fonts.load("600 30px 'Inter'"),
      document.fonts.load("200 30px 'Inter'"),
      document.fonts.load("600 80px 'Bodoni Moda'"),
      document.fonts.load("italic 500 80px 'Bodoni Moda'"),
      document.fonts.load("700 80px 'Montserrat'"),
      document.fonts.load("500 30px 'Montserrat'"),
    ])
      .catch(() => undefined)
      .then(() => continueRender(handle));
  }, [handle]);
  return <style>{FACES}</style>;
};
