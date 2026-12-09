/** ------------------------------------------------------------------
 *  SHAN KIKON — broadcast package
 *  Design tokens: one palette, one type pair, one motion language.
 *  ------------------------------------------------------------------ */

export const C = {
  ink:        '#090C11',
  ink2:       '#111823',
  inkSoft:    'rgba(9,12,17,0.72)',
  paper:      '#F3F0E9',
  paper2:     '#E8E3D9',
  white:      '#FFFFFF',
  accent:     '#E2A33C',
  accentDeep: '#B8801F',
  onInk:      'rgba(255,255,255,0.94)',
  onInkMute:  'rgba(255,255,255,0.58)',
  onInkFaint: 'rgba(255,255,255,0.26)',
  onPaper:    '#131720',
  onPaperMute:'rgba(19,23,32,0.56)',
  onPaperFaint:'rgba(19,23,32,0.18)',
};

export const F = {
  display: "'Archivo', 'Helvetica Neue', Arial, sans-serif",
  micro:   "'Inter', 'Helvetica Neue', Arial, sans-serif",
};

/** Layout grid — 1920×1080, 96px margin, 12 columns, 32px gutter */
export const G = {
  W: 1920,
  H: 1080,
  M: 112,
  col: (n: number) => (1920 - 112 * 2 - 32 * 11) * (n / 12) + 32 * (n - 1) / 1,
};

/** Motion language — every entrance and exit uses one of these. */
export const E = {
  /** signature entrance: fast settle, long tail */
  out:  [0.16, 1, 0.3, 1] as [number, number, number, number],
  /** exits: accelerate away */
  in:   [0.55, 0, 1, 0.45] as [number, number, number, number],
  /** travelling masks / wipes */
  io:   [0.76, 0, 0.24, 1] as [number, number, number, number],
  /** gentle drift for imagery */
  soft: [0.4, 0, 0.2, 1] as [number, number, number, number],
};

/** Standard beats (frames @ 29.97) */
export const B = {
  in: 22,      // standard entrance
  inFast: 14,
  out: 13,     // standard exit
  stagger: 5,  // line-to-line stagger
};
