/* ------------------------------------------------------------------
 *  CAMERA — a slow push or pull on the footage shots that hold still
 *  (found by frame difference over the plate). Each move runs cut to
 *  cut at a constant speed, so it reads as a camera on a slider and
 *  never as an animation that starts and stops.
 *
 *  'in' and 'out' alternate shot by shot. 'top' pushes in from the top
 *  edge: on the attendance shots the burned-in strip stays under the
 *  ink floor.
 * ------------------------------------------------------------------ */
type Move = 'in' | 'out' | 'top';
type CamShot = {a: number; b: number; move: Move; amp: number; pan: number};

const amp = (len: number) => Math.min(0.07, 0.025 + 0.0004 * len);
const shot = (a: number, b: number, move: Move, pan = 0, z = amp(b - a)): CamShot => ({a, b, move, amp: z, pan});

/** the run of nine 20-frame stills before the drone finale */
const STILLS = [3941, 3961, 3981, 4001, 4021, 4041, 4061, 4081, 4099, 4119];

export const CAM_SHOTS: CamShot[] = [
  shot(821, 887, 'top'),
  shot(887, 1001, 'top'),
  shot(1312, 1373, 'in'),
  shot(1373, 1429, 'out'),
  shot(1948, 1996, 'in'),
  shot(2364, 2400, 'out'),
  shot(2745, 2758, 'in'),
  shot(2758, 2778, 'out'),
  shot(2778, 2799, 'in'),
  shot(2820, 2848, 'out'),
  shot(2848, 2898, 'in'),
  shot(3095, 3120, 'in'),
  shot(3120, 3147, 'out'),
  shot(3147, 3192, 'in'),
  shot(3192, 3264, 'out'),
  ...STILLS.slice(0, -1).map((a, i) => shot(a, STILLS[i + 1], i % 2 ? 'out' : 'in', i % 2 ? -18 : 18, 0.05)),
  shot(4119, 4137, 'out', 0, 0.04),
  shot(4172, 4195, 'in', 0, 0.04),
];

/**
 * The camera on the plate at frame f: a scale about the frame centre
 * (or about the top edge for 'top') and a sideways drift in px.
 */
export const camera = (f: number): {z: number; x: number; oy: number} => {
  for (const s of CAM_SHOTS) {
    if (f < s.a || f >= s.b) continue;
    const k = (f - s.a) / (s.b - s.a - 1 || 1);
    const p = s.move === 'out' ? 1 - k : k;
    // a sideways drift needs a little zoom in hand so no edge shows
    const base = s.pan ? Math.abs(s.pan) / 960 + 0.004 : 0;
    return {z: 1 + base + s.amp * p, x: s.pan * (k - 0.5), oy: s.move === 'top' ? 0 : 0.5};
  }
  return {z: 1, x: 0, oy: 0.5};
};
