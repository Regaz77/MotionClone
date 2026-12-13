// Shan Kikon · Faith Harvest Church: style frame in Paper-cut Lightbox. "Today, the ministry extends to 5 campuses
// in Nagaland." Night over the Naga hills in cut card; Kohima's lights on the ridge, five churches burning brighter
// than the town around them; the figure is a cut paper strip. Engine files (paper, stage, post, lib) are the demo's.
import * as THREE from 'three';
import { Pipe } from './post.js';
import { sheet, skyPanel, text } from './paper.js';
import { stage, aim } from './stage.js';
import { mulberry, TAU, ss, seg, clamp } from './lib.js';

const PAPER = '#9a9a9a', BASE = new THREE.Color(PAPER).r;
const tint = (m, hex, k = 1) => m.material.color.set(hex).multiplyScalar(k / BASE);
const cut = (x, fn) => { x.save(); x.globalCompositeOperation = 'destination-out'; x.fillStyle = '#000'; x.strokeStyle = '#000'; fn(); x.restore(); };
const band = (x, x0, x1, f, bottom = -.3) => { x.beginPath(); x.moveTo(x0, bottom); for (let u = x0; u <= x1 + .001; u += .002) x.lineTo(u, f(u)); x.lineTo(x1, bottom); x.closePath(); x.fill(); };
const hills = (base, amps, seed) => { const R = mulberry(seed), ph = amps.map(() => R() * TAU); return u => base + amps.reduce((s, [a, f], k) => s + a * (.5 + .5 * Math.sin(u * f + ph[k])), 0); };
function fir(x, u, b, h) { const w = h * .3; x.beginPath(); x.moveTo(u, b + h);
  for (let k = 0; k < 4; k++) { const t1 = (k + 1) / 4; x.lineTo(u + w * (.35 + .65 * t1), b + h * (1 - t1)); x.lineTo(u + w * .3 * (1 - t1) + w * .12, b + h * (1 - t1) + h * .04); }
  x.lineTo(u + h * .03, b - .01); x.lineTo(u - h * .03, b - .01);
  for (let k = 3; k >= 0; k--) { const t1 = (k + 1) / 4; x.lineTo(u - w * .3 * (1 - t1) - w * .12, b + h * (1 - t1) + h * .04); x.lineTo(u - w * (.35 + .65 * t1), b + h * (1 - t1)); }
  x.closePath(); x.fill(); }

const Q = new URLSearchParams(location.search), SSAA = +(Q.get('ssaa') || 2);
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(SSAA); renderer.setSize(1920, 1080, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.VSMShadowMap;
renderer.toneMapping = THREE.NoToneMapping; renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
const pipe = new Pipe(renderer, 1920, 1080, SSAA);
await Promise.all([document.fonts.load('700 40px Cormorant', 'C'), document.fonts.load('italic 500 40px CormorantI', 'n')]);

// —— the box: a cool night ladder, warm light only in the windows ——
const S = stage({ light: [.0, -.035, -.12], lightR: .22, lightCol: '#ffd6a0', key: 1.1, keyCol: '#c8d4ff', amb: .22, ambCol: '#5a6ca8', floor: .3, keyPos: [-.05, .3, .3], keyTarget: [0, -.03, -.09], keyAngle: 1.0 });
const { U } = S;
S.add(skyPanel({ w: 1.0, h: .5, z: -.142, stops: [[0, '#0a1330'], [.5, '#121f46'], [.85, '#22365f'], [1, '#2f4672']], stars: 320, starMinY: -.03 }));
const far = S.add(sheet({ U, w: .9, h: .4, z: -.13, trans: .85, ppm: 2400, draw: x => { x.fillStyle = PAPER; band(x, -.45, .45, hills(-.01, [[.03, 9], [.016, 23], [.006, 61]], 2)); } }));
const far2 = S.add(sheet({ U, w: .9, h: .4, z: -.12, trans: .7, ppm: 2400, draw: x => { x.fillStyle = PAPER; band(x, -.45, .45, hills(-.035, [[.028, 12], [.012, 31], [.004, 80]], 5)); } }));

// Kohima's ridge: a hillside town of small lit houses, and five churches (gable, spire, tall lit windows)
const RIDGE = hills(-.07, [[.03, 7], [.012, 19]], 9);
const CH = [-.17, -.085, .005, .095, .18].map((u, i) => [u + .01 * Math.sin(i * 7), .9 + .12 * (i % 2)]);
const R = mulberry(31), HOUSES = [];
for (let i = 0; i < 90; i++) { const u = -.36 + R() * .72; if (CH.some(([c]) => Math.abs(c - u) < .022)) continue; HOUSES.push([u, RIDGE(u) - .003 - R() * .016, .6 + R() * .6]); }
function house(x, u, y, s, glow) { const w = .009 * s, h = .007 * s;
  if (!glow) { x.fillRect(u - w / 2, y, w, h); x.beginPath(); x.moveTo(u - w * .62, y + h); x.lineTo(u, y + h + w * .45); x.lineTo(u + w * .62, y + h); x.closePath(); x.fill(); }
  else x.fillRect(u - w * .25, y + h * .25, w * .22, h * .38); }
function church(x, u, y, s, glow) { const w = .016 * s, h = .012 * s;
  if (!glow) { x.fillRect(u - w / 2, y, w, h); x.beginPath(); x.moveTo(u - w * .62, y + h); x.lineTo(u, y + h + w * .55); x.lineTo(u + w * .62, y + h); x.closePath(); x.fill();
    x.fillRect(u + w * .18, y + h, w * .2, h * .9); x.beginPath(); x.moveTo(u + w * .14, y + h * 1.9); x.lineTo(u + w * .28, y + h * 2.55); x.lineTo(u + w * .42, y + h * 1.9); x.closePath(); x.fill();
    x.fillRect(u + w * .275, y + h * 2.5, w * .015 + .0003, h * .55); x.fillRect(u + w * .225, y + h * 2.82, w * .11, h * .07 + .0002); }
  for (const dx of [-.28, 0, .28]) { x.beginPath(); x.moveTo(u + dx * w - w * .07, y + h * .18); x.lineTo(u + dx * w - w * .07, y + h * .62); x.arc(u + dx * w, y + h * .62, w * .07, Math.PI, 0, true); x.lineTo(u + dx * w + w * .07, y + h * .18); x.closePath(); glow ? x.fill() : null; }
}
const ridge = S.add(sheet({ U, w: .9, h: .4, z: -.1, trans: .55, glow: 2.6, glowCol: '#ffbe68', ppm: 5200, glowRes: 1,
  draw: x => { x.fillStyle = PAPER; band(x, -.45, .45, RIDGE);
    for (const [u, y, s] of HOUSES) house(x, u, y, s, false);
    for (const [u, s] of CH) church(x, u, RIDGE(u) - .006, s, false);
    x.save(); x.fillStyle = '#c8a070'; for (const [u, y, s] of HOUSES) house(x, u, y, s, true); for (const [u, s] of CH) church(x, u, RIDGE(u) - .006, s, true); x.restore(); },
  glowDraw: g => { g.fillStyle = '#000'; g.fillRect(-.45, -.2, .9, .4); g.fillStyle = 'rgba(255,255,255,.55)'; for (const [u, y, s] of HOUSES) house(g, u, y, s, true); g.fillStyle = '#fff'; for (const [u, s] of CH) church(g, u, RIDGE(u) - .006, s, true); } }));
const near = S.add(sheet({ U, w: .9, h: .4, z: -.075, trans: .3, ppm: 2600, draw: x => { x.fillStyle = PAPER; const f = hills(-.104, [[.014, 5], [.006, 17]], 12); band(x, -.45, .45, f);
  const Rf = mulberry(44); for (let u = -.44; u < .44; u += .012 + Rf() * .02) fir(x, u, f(u) - .002, .012 + Rf() * .014); } }));
const front = S.add(sheet({ U, w: .9, h: .4, z: -.045, trans: .05, ppm: 2600, shadow: false, draw: x => { x.fillStyle = PAPER; band(x, -.45, .45, u => -.124 + .005 * Math.sin(u * 13));
  const Rf = mulberry(71); for (const u of [-.235, -.205, -.18, .19, .215, .24]) fir(x, u, -.122, .05 + Rf() * .03); } }));
// the figure: a cream paper strip in the sky, cut letters dark; "in nagaland" a smaller strip under it
const strip = S.add(sheet({ U, w: .2, h: .06, y: .072, z: -.112, trans: .3, shadow: true, ppm: 9000, finish: { rim: .3, under: .22 }, draw: c => {
  c.fillStyle = '#e4d3ad'; c.fillRect(-.088, -.0005, .176, .03);
  // Cormorant's figures are old-style: the 5 is set on its own, raised to the capitals
  c.save(); c.font = '700 20.5px Cormorant'; const w5 = c.measureText('5').width / 1000, wc = c.measureText('CAMPUSES').width / 1000, gap = .006, x0 = -(w5 + gap + wc) / 2; c.restore();
  text(c, '5', x0 + w5 / 2, .0182, .0205, 'Cormorant', { fill: '#141b38', weight: 700 });
  text(c, 'CAMPUSES', x0 + w5 + gap + wc / 2, .0143, .0205, 'Cormorant', { fill: '#141b38', weight: 700 });
  c.fillStyle = '#e4d3ad'; c.fillRect(-.036, -.0205, .072, .0145);
  text(c, 'in nagaland', 0, -.0134, .0102, 'CormorantI', { fill: '#141b38', weight: 'italic 500' }); } }));
tint(far, '#6a86c2'); tint(far2, '#52699f'); tint(ridge, '#3f5a92'); tint(near, '#1d2a55'); tint(front, '#0e1532'); tint(strip, '#e4d3ad', 1);

window.DUR = 6;
window.render = t => {
  const k = ss(seg(t, 0, 6));
  aim(S.cam, [-.005 + .01 * k, -.012, .46 - .02 * k, 0, -.006, -.09], t, { hand: .0006 });
  pipe.shot(S.scene, S.cam, { focus: .46 - .02 * k + .1, aper: 12, maxCoc: 10, bloom: { strength: .34, radius: .5, threshold: 1.1 } }, pipe.rtA);
  pipe.final({ expo: 1.0, vig: .45, sat: 1.04, contrast: .12, lift: [0, .004, .02], gain: [1, 1, 1], mixB: 0, fade: 1 });
};
window.render(3);
window.READY = true;
