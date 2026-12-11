import {createContext, useContext} from 'react';

/* ------------------------------------------------------------------ *
 *  Look B — "Editorial Bold"
 *
 *  The footage carries the film, edge to edge and punchy. Type is
 *  heavy condensed grotesque capitals (Archivo 850, width 68) in white,
 *  with a single red accent; small labels in tracked Inter. Pages are
 *  near-black with hard-edged photographs. Every change of page is one
 *  move: a hard-edged wipe, left to right, with a red edge.
 * ------------------------------------------------------------------ */
export const B = {
  ink: '#0B0B0D',
  ink2: '#141417',
  white: '#FFFFFF',
  soft: 'rgba(255,255,255,0.82)',
  faint: 'rgba(255,255,255,0.62)',
  red: '#E0322B',
};

export const FB = {
  head: "'Archivo', 'Inter', sans-serif",
  label: "'Inter', sans-serif",
};

/** Margin of the whole layout. */
export const M = 120;

/** The footage grade: a little more contrast and colour, nothing else. */
export const PUNCH = 'contrast(1.08) saturate(1.06)';
export const MONO_B = 'grayscale(1) contrast(1.18) brightness(0.98)';
export const WARM_B = 'contrast(1.06) saturate(1.04)';

/** Archivo 850 at width 68, in capitals: average advance per character, in em. */
export const HEAD_EM = 0.5;
export const fitHead = (lines: string[], base: number, max: number) => {
  const longest = Math.max(...lines.map((l) => l.replace(/[[\]]/g, '').length));
  return Math.min(base, Math.floor(max / (longest * HEAD_EM)));
};

/** Look B plays the graded copies of the footage (tools/grade_b.sh). */
export const graded = (src: string) => src.replace(/\.mp4$/, '_b.mp4');

/**
 * Raw footage: inside <RawLook.Provider value>, look B's titles and pages
 * play the ungraded footage and photographs with no colour filter (the
 * 2026 cut, which keeps the church's own colours).
 */
export const RawLook = createContext(false);
export const useRaw = () => useContext(RawLook);
/** a graded file name, or the raw one when the look is raw */
export const useGraded = (src: string) => (useRaw() ? src.replace(/_b\.mp4$/, '.mp4') : src);
