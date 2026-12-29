import React, {useEffect, useState} from 'react';
import {continueRender, delayRender, staticFile} from 'remotion';

/** V6's title faces (all open licences: OFL). The names are those tools/v6_titles.py measures with. */
export const FACE: Record<string, string> = {
  Anton: 'Anton',
  Bebas: 'BebasNeue',
  Black: 'ArchivoBlack',
  Barlow: 'BarlowCondensed-500',
  Brush: 'KaushanScript',
  Mono: 'Sacramento',
  League: 'LeagueGothic',
  Mont: 'Montserrat-900',
};

const CSS = Object.entries(FACE)
  .map(([n, file]) => `@font-face{font-family:'V6 ${n}'; font-display:block; src:url('${staticFile(`fonts/${file}.woff2`)}') format('woff2');}`)
  .join('\n');

export const FontsV6: React.FC = () => {
  const [handle] = useState(() => delayRender('v6 fonts'));
  useEffect(() => {
    Promise.all(Object.keys(FACE).map((n) => document.fonts.load(`80px 'V6 ${n}'`)))
      .catch(() => undefined)
      .then(() => continueRender(handle));
  }, [handle]);
  return <style>{CSS}</style>;
};
