/** ------------------------------------------------------------------
 *  "Cinematic Gold" — look A.
 *
 *  Footage plays edge to edge under a film grade (cool shadows, warm
 *  highlights, a deep vignette). Titles are set in Bodoni Moda with a
 *  gold-metal fill and are revealed by light: words rise out of a blur,
 *  a glint runs across them, an anamorphic streak crosses the frame.
 *  Pages are dark and warm — a velvet night with slow beams of light and
 *  dust — and photographs hang in it with a fine gold line around them.
 *  Every cut between worlds passes through a flare of warm light.
 *  ------------------------------------------------------------------ */

export const K = {
  black: '#050403',
  night: '#0A0806',
  umber: '#1C130A',
  ivory: '#F1E8D6',
  ivory2: 'rgba(241,232,214,0.78)',
  ivory3: 'rgba(241,232,214,0.45)',
  gold: '#E2C27F',
  goldHi: '#FBF0D2',
  goldLo: '#8E6428',
  line: 'rgba(226,194,127,0.62)',
  line2: 'rgba(226,194,127,0.28)',
};

/** vertical metal fill for display type */
export const GOLD_FILL = 'linear-gradient(180deg, #FCF2D6 0%, #EDCF8E 34%, #C9994E 60%, #9A6E2E 84%, #B8893F 100%)';
/** ivory fill with a breath of gold at the foot, for statements that should not shout */
export const IVORY_FILL = 'linear-gradient(180deg, #FFFBF2 0%, #F1E8D6 55%, #D9C49A 100%)';

export const FK = {
  display: "'Bodoni Moda', 'Didot', 'Bodoni 72', Georgia, serif",
  label: "'Inter', 'Helvetica Neue', Arial, sans-serif",
};

/** The picture grade applied to all cleaned footage. */
export const FILM_FILTER = 'contrast(1.1) saturate(0.88) brightness(0.92)';
