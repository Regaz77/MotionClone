/** ------------------------------------------------------------------
 *  SHAN KIKON — "Nave"
 *  A church-nave world: light falls in tall columns, a corridor of arches
 *  recedes into depth, footage lives in arched windows, and scenes open
 *  through arch-shaped irises. Midnight, ivory and champagne gold.
 *  ------------------------------------------------------------------ */

export const C = {
  night: '#04060A',
  midnight: '#0A0F1A',
  indigo: '#101828',
  steel: '#1B2740',

  ivory: '#F4EFE4',
  ivory2: 'rgba(244,239,228,0.74)',
  ivory3: 'rgba(244,239,228,0.42)',
  ivory4: 'rgba(244,239,228,0.16)',

  gold: '#D9B46C',
  goldHi: '#F3DDA8',
  goldLo: '#8F7036',
  hair: 'rgba(217,180,108,0.62)',
  hair2: 'rgba(217,180,108,0.26)',
};

/** ------------------------------------------------------------------
 *  "Gallery" — the v5 look. Warm paper-white pages, charcoal serif,
 *  ochre details; photographs hang as framed prints. Captions over
 *  footage sit on an ivory label.
 *  ------------------------------------------------------------------ */
export const P = {
  paper: '#F3EEE6',
  paperHi: '#F8F4EE',
  paperLo: '#E9E1D4',
  frame: '#FBF8F3',
  label: 'rgba(244,239,231,0.95)',
  ink: '#1E1B17',
  ink2: 'rgba(30,27,23,0.74)',
  ink3: 'rgba(30,27,23,0.36)',
  ochre: '#A06A2C',
  ochreHi: '#C68A3E',
  shadow: '0 34px 80px rgba(70,50,30,0.22), 0 3px 8px rgba(70,50,30,0.12)',
};

export const F = {
  /** Gallery: titles and statements */
  display: "'Cormorant', 'Cormorant Garamond', Georgia, serif",
  /** Gallery: small tracked labels */
  label: "'Inter', 'Helvetica Neue', Arial, sans-serif",
  /** statements, sentences, numerals */
  serif: "'Fraunces', 'Iowan Old Style', Georgia, serif",
  /** captions, names, small caps work — set wide with font-variation 'wdth' */
  sans: "'Archivo', 'Helvetica Neue', Arial, sans-serif",
};

/** Layout grid — 1920×1080 */
export const G = {W: 1920, H: 1080, M: 150, VX: 960, VY: 560};

type Bez = [number, number, number, number];

/** Motion language — every move in the film uses one of these four. */
export const E = {
  /** arrivals: quick, long settle */
  out: [0.16, 1, 0.3, 1] as Bez,
  /** departures: accelerate away */
  in: [0.55, 0, 1, 0.45] as Bez,
  /** irises, doors, anything that opens */
  io: [0.76, 0, 0.24, 1] as Bez,
  /** slow drift for light and imagery */
  soft: [0.4, 0, 0.2, 1] as Bez,
};

/** The film's six chapters, as the first frame of each. */
export const CHAPTERS = [0, 373, 641, 1000, 1313, 2980] as const;
export const FILM_END = 4195;
