import {E} from './theme';
import {inOut} from './components/anim';

/* ==================================================================
 *  TIMELINE — shared by both looks
 *  1920×1080 · 30000/1001 fps
 *
 *  Up to frame 4195 every boundary is the original cut, to the frame.
 *  Then the finale: the three Jubilee drone shots (360 frames, 18 beats),
 *  then the end mark (the original's last 103 frames). The music is the
 *  original track with 18 beats repeated at frame 4119 (see
 *  tools/build_finale.sh), so the end mark plays on the original ending.
 *
 *  A page that follows footage fades up through a flare of light over
 *  LEAD frames before the cut, while the footage is still clean; a page
 *  followed by footage fades away over TAIL frames after it. A page that
 *  follows a page fades up over the previous one, which is held still.
 * ================================================================== */
/* The finale: three Jubilee drone shots, cut on the beat. */
export const DRONE_CUTS: Array<{src: string; len: number; rate: number}> = [
  // source lengths 1.56 s, 5.48 s, 3.40 s at 25 fps → 3, 9 and 6 beats of 20 frames
  {src: 'drone1.mp4', len: 60, rate: 1.56 / (60 * 1001 / 30000)},
  {src: 'drone2.mp4', len: 180, rate: 5.48 / (180 * 1001 / 30000)},
  {src: 'drone3.mp4', len: 120, rate: 3.4 / (120 * 1001 / 30000)},
];
export const DRONES_LEN = DRONE_CUTS.reduce((a, c) => a + c.len, 0);

export const LEAD = 14;
export const TAIL = 14;

export const T = {
  hero: [0, 70],
  origins: [70, 165],
  city: [165, 256],
  pastor: [256, 330],
  archive: [330, 390],
  grace: [448, 549],
  power: [549, 587],
  evang: [641, 746],
  stat: [790, 1000],
  campus: [1000, 1149],
  branch: [1149, 1313],
  supernatural: [1638, 1740],
  leader: [2459, 2543],
  footageEnd: [0, 4195],
} as const;

export const FINALE = T.footageEnd[1];
export const END_MARK = FINALE + DRONES_LEN;
export const END_LEN = 103;
export const FILM_LEN = END_MARK + END_LEN;

/** Lower thirds — frame ranges measured off the original edit. */
export type LT = {from: number; to: number; kicker?: string; lines: string[]; sub?: boolean};
export const LOWER_THIRDS: LT[] = [
  {from: 1313, to: 1630, kicker: 'RAISING UP LABOURERS FOR THE HARVEST OF SOULS', lines: ['FAITH HARVEST BIBLE SCHOOL'], sub: true},
  {from: 1676, to: 1908, kicker: 'TRAINING AND EQUIPPING LEADERS', lines: ['SCHOOL OF THE SUPERNATURAL'], sub: true},
  {from: 1931, to: 2044, kicker: 'PASTOR', lines: ['SHAN KIKON']},
  {from: 2078, to: 2132, kicker: 'HIS MINISTRY IS CHARACTERISED BY', lines: ['HEALINGS']},
  {from: 2134, to: 2162, kicker: 'HIS MINISTRY IS CHARACTERISED BY', lines: ['DELIVERANCES']},
  {from: 2164, to: 2223, kicker: 'AND THE', lines: ['GIFTS OF THE SPIRIT']},
  {from: 2242, to: 2362, kicker: 'HE IS ALSO CALLED AND ANOINTED BY GOD', lines: ['TO MINISTER TO THE NATIONS']},
  {from: 2365, to: 2395, lines: ['CONFERENCES']},
  {from: 2397, to: 2419, lines: ['REVIVAL MEETINGS']},
  {from: 2421, to: 2456, lines: ['CRUSADES']},
  {from: 2546, to: 2630, kicker: 'HIS APOSTOLIC GIFT HAS BEEN USED BY GOD', lines: ['TO IMPACT,EQUIP']},
  {from: 2639, to: 2839, kicker: 'AND RAISE UP', lines: ['HUNDREDS OF PASTORS', 'AND LEADERS']},
  {from: 3005, to: 3164, kicker: 'WHAT GOD BEGAN IN A HUMBLE MANNER IN 2002', lines: ['IN A SMALL ROOM']},
  {from: 3174, to: 3263, kicker: 'AND WHAT WAS PROPHESIED OVER', lines: ['20 YEARS BACK']},
  {from: 3266, to: 3332, kicker: 'HAS NOW BECOME', lines: ['A RIVER OF GRACE']},
  {from: 3342, to: 3404, kicker: 'THAT IS BLESSING', lines: ['THOUSANDS OF PEOPLE']},
  {from: 3410, to: 3443, lines: ['HUNDREDS OF CHURCHES']},
  {from: 3449, to: 3558, kicker: 'AND LEADERS', lines: ['IN SEVERAL NATIONS']},
];

/**
 * The original's dark left-hand panel (x 0–293) runs under most of the
 * ministry chapter. There the picture is trimmed to x ≥ 296 and enlarged
 * to fill the frame (≈9% of the height is lost top and bottom); across
 * the cuts to and from full-width footage it eases between the two.
 */
export const PANEL = 296;
export const PANEL_SPANS: Array<[number, number]> = [
  [1313, 2848],
  [3005, 3557],
];
export const panel = (f: number) =>
  Math.max(0, ...PANEL_SPANS.map(([a, b]) => inOut(f, a - 10, a, E.io) * (1 - inOut(f, b, b + 10, E.io))));

/* ==================================================================
 *  THE 2026 CUT — composition ShanKikonB26 (src/FilmB26.tsx)
 *
 *  The church's own re-cut, kept as it is: identical to the original up
 *  to frame 2898, then the old 2002 photographs full frame and new
 *  prayer-line footage; the stills before the end are 11 frames each and
 *  it ends on its own SK logo over the stage. Its music plays untouched,
 *  and the film is exactly as long as the cut: 4327 frames. No drone
 *  finale, no grade. Up to 2898 the film plays public/plate.mp4; from
 *  2898 public/plate26.mp4 (tools/build_plate_2026.py).
 * ================================================================== */
export const CUT26_FROM = 2898;
export const FILM_LEN_26 = 4327;
/** the cut's last shots: the stage, then its own SK logo (4196 to the end) */
export const SK_END_26 = 4196;
