'use strict';
// Shan Kikon · Faith Harvest Church: style frame in Archive Light Table. The church's own photographs on a backlit
// table: the 2002 photograph, five campus photographs in a row, and a service photograph under the loupe with its
// reading, 3000+ weekly attendance. Every object is a real frame from the church's footage; labels quote the script.
// Canvas 2D after the style's own recipe (light table, backlit prints, loupe with pincushion and RGB fringes, one signal colour).
const W = 1920, H = 1080, SS = 2;                       // the table is drawn at 2× so the loupe has real detail to magnify
const ORANGE = '#ff5a1f', INK = '#15171a';
const cv = document.getElementById('c'); cv.width = W; cv.height = H; const ctx = cv.getContext('2d', { willReadFrequently: true });
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const img = s => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('missing ' + s)); i.src = s; });
function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

const TABLE = [70, 60, 1780, 960];                      // the lit glass, inside an aluminium frame, on a dark desk
// objects: centre, rotation (deg), width on screen; the photographs keep their true proportions
const OBJ = {
  p2002: { src: 'obj/ph_2002.jpg', c: [330, 330], r: -3.5, w: 390 },
  att: { src: 'obj/attendance.jpg', c: [1080, 360], r: 1.2, w: 820 },
  c1: { src: 'obj/campus1.jpg', c: [260, 780], r: -1.5, w: 300 }, c2: { src: 'obj/campus2.jpg', c: [600, 792], r: 1, w: 300 },
  c3: { src: 'obj/campus3.jpg', c: [880, 778], r: -.5, w: 190 }, c4: { src: 'obj/campus4.jpg', c: [1170, 792], r: 1.5, w: 300 },
  c5: { src: 'obj/campus5.jpg', c: [1510, 780], r: -1, w: 300 },
};
const LOUPE = { c: [1130, 470], R: 180, mag: 2.5, k: .16 };   // lands on the congregation

function drawTable(g) {
  g.fillStyle = '#121316'; g.fillRect(0, 0, W, H);
  const [x, y, w, h] = TABLE;
  const fr = g.createLinearGradient(0, y - 22, 0, y + h + 22); fr.addColorStop(0, '#9aa0a8'); fr.addColorStop(.5, '#6c7078'); fr.addColorStop(1, '#8a9098');
  g.fillStyle = fr; g.beginPath(); g.roundRect(x - 22, y - 22, w + 44, h + 44, 10); g.fill();
  const lt = g.createRadialGradient(x + w / 2, y + h / 2, 80, x + w / 2, y + h / 2, w * .62); lt.addColorStop(0, '#f7f9fb'); lt.addColorStop(.75, '#eef2f6'); lt.addColorStop(1, '#d9dee5');
  g.fillStyle = lt; g.fillRect(x, y, w, h);
  const R = mulberry(4); for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${R() < .5 ? '255,255,255' : '170,178,190'},${.05 + R() * .06})`; g.fillRect(x + R() * w, y + R() * h, 1.2, 1.2); }   // diffuser
  g.strokeStyle = 'rgba(40,44,52,.35)'; g.lineWidth = 1; g.strokeRect(x + .5, y + .5, w - 1, h - 1);
}
function drawPrint(g, o) {   // a photographic print, backlit: dense in the image, its paper edge glowing warm
  const h = o.w * o.im.height / o.im.width; o.h = h;
  g.save(); g.translate(o.c[0], o.c[1]); g.rotate(o.r * Math.PI / 180);
  g.shadowColor = 'rgba(255,240,215,.55)'; g.shadowBlur = 14; g.fillStyle = '#fbf6ec'; g.fillRect(-o.w / 2 - 12, -h / 2 - 12, o.w + 24, h + 24); g.shadowBlur = 0;
  g.fillStyle = 'rgba(214,196,160,.25)'; g.fillRect(-o.w / 2 - 12, -h / 2 - 12, o.w + 24, h + 24);
  g.filter = 'contrast(1.04) brightness(.97)'; g.drawImage(o.im, -o.w / 2, -h / 2, o.w, h); g.filter = 'none';
  g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 1; g.strokeRect(-o.w / 2, -h / 2, o.w, h);
  g.restore();
}
function loupe(T) {   // inside the lens each pixel maps back to the table through the magnification, with pincushion and RGB fringes
  const { c, R, mag, k } = LOUPE, x0 = c[0] - R, y0 = c[1] - R, d = 2 * R;
  const src = T.getContext('2d').getImageData(0, 0, T.width, T.height), s = src.data, TW = T.width;
  const out = ctx.getImageData(x0, y0, d, d), o = out.data;
  const sample = (X, Y, ch) => { X = Math.max(0, Math.min(TW - 1, X * SS)); Y = Math.max(0, Math.min(T.height - 1, Y * SS)); const xi = X | 0, yi = Y | 0, fx = X - xi, fy = Y - yi, i = (yi * TW + xi) * 4 + ch;
    return (s[i] * (1 - fx) + s[i + 4] * fx) * (1 - fy) + (s[i + TW * 4] * (1 - fx) + s[i + TW * 4 + 4] * fx) * fy; };
  for (let j = 0; j < d; j++) for (let i = 0; i < d; i++) {
    const dx = i - R, dy = j - R, r = Math.hypot(dx, dy) / R; if (r > 1) continue;
    const p = (j * d + i) * 4;
    for (let ch = 0; ch < 3; ch++) { const kk = k * (1 + (ch - 1) * .06), f = (1 + kk * r * r) / mag; o[p + ch] = sample(c[0] + dx * f, c[1] + dy * f, ch); }
    const vig = 1 - .18 * Math.pow(r, 6); o[p] *= vig; o[p + 1] *= vig; o[p + 2] *= vig;
  }
  ctx.putImageData(out, x0, y0);
  // ring: black barrel with a bevel highlight; a clear acrylic skirt glowing at its foot
  ctx.save();
  const sk = ctx.createRadialGradient(c[0], c[1], R + 10, c[0], c[1], R + 62); sk.addColorStop(0, 'rgba(255,255,255,.0)'); sk.addColorStop(.75, 'rgba(255,255,255,.35)'); sk.addColorStop(1, 'rgba(200,215,235,0)');
  ctx.fillStyle = sk; ctx.beginPath(); ctx.arc(c[0], c[1], R + 62, 0, Math.PI * 2); ctx.arc(c[0], c[1], R + 10, 0, Math.PI * 2, true); ctx.fill();
  ctx.lineWidth = 20; ctx.strokeStyle = '#0d0e10'; ctx.beginPath(); ctx.arc(c[0], c[1], R + 10, 0, Math.PI * 2); ctx.stroke();
  const bv = ctx.createLinearGradient(c[0] - R, c[1] - R, c[0] + R, c[1] + R); bv.addColorStop(0, 'rgba(255,255,255,.55)'); bv.addColorStop(.5, 'rgba(255,255,255,.05)'); bv.addColorStop(1, 'rgba(255,255,255,.25)');
  ctx.lineWidth = 2.5; ctx.strokeStyle = bv; ctx.beginPath(); ctx.arc(c[0], c[1], R + 18, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.arc(c[0], c[1], R + 1, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}
// marks: one signal colour; labels hang from an anchor ring on a leader; readings sit in a dark plate
function ring(p, r) { ctx.strokeStyle = ORANGE; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, Math.PI * 2); ctx.stroke(); ctx.fillStyle = ORANGE; ctx.beginPath(); ctx.arc(p[0], p[1], 3.5, 0, Math.PI * 2); ctx.fill(); }
function leader(a, b) { ctx.strokeStyle = ORANGE; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
function tag(x, y, mono, sans, align = 'left') {
  ctx.textAlign = align; ctx.textBaseline = 'alphabetic';
  ctx.font = '500 30px Mono'; ctx.fillStyle = INK; ctx.fillText(mono, x, y);
  ctx.font = '500 24px Inter'; ctx.fillStyle = '#3a3d44'; ctx.fillText(sans, x, y + 32);
}
function reading(x, y, label, value, source) {
  ctx.font = '500 96px Mono'; const vw = ctx.measureText(value).width; ctx.font = '600 22px Inter'; const lw = ctx.measureText(label).width;
  const w = Math.max(vw, lw) + 64, h = 214;
  ctx.fillStyle = 'rgba(14,15,17,.78)'; ctx.beginPath(); ctx.roundRect(x, y, w, h, 3); ctx.fill();
  ctx.fillStyle = ORANGE; ctx.fillRect(x, y, 3, h);
  ctx.textAlign = 'left'; ctx.fillStyle = 'rgba(246,246,242,.75)'; ctx.font = '600 22px Inter'; ctx.fillText(label, x + 32, y + 44);
  ctx.fillStyle = '#f6f6f2'; ctx.font = '500 96px Mono'; ctx.fillText(value, x + 28, y + 148);
  ctx.fillStyle = 'rgba(246,246,242,.6)'; ctx.font = '500 19px Mono'; ctx.fillText(source, x + 32, y + 190);
  return [x, y, w, h];
}

let T;
function render() {
  const g = T.getContext('2d'); g.setTransform(SS, 0, 0, SS, 0, 0);
  drawTable(g); Object.values(OBJ).forEach(o => drawPrint(g, o));
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(T, 0, 0, W, H);
  // table marks (outside the lens)
  ring([OBJ.p2002.c[0] + 120, OBJ.p2002.c[1] + 120], 16); leader([OBJ.p2002.c[0] + 120, OBJ.p2002.c[1] + 136], [OBJ.p2002.c[0] + 120, 600]);
  tag(OBJ.p2002.c[0] + 134, 600, '2002', 'where it all started');
  ctx.strokeStyle = ORANGE; ctx.lineWidth = 2; const cy = 918; ctx.beginPath(); ctx.moveTo(150, cy - 14); ctx.lineTo(150, cy); ctx.lineTo(1670, cy); ctx.lineTo(1670, cy - 14); ctx.stroke();
  ctx.fillStyle = ORANGE; ctx.beginPath(); ctx.arc(910, cy, 4, 0, Math.PI * 2); ctx.fill(); ctx.fillRect(909, cy, 2, 18); tag(910, cy + 52, '5 CAMPUSES', 'in nagaland', 'center');
  loupe(T);
  leader([LOUPE.c[0] + LOUPE.R * .74, LOUPE.c[1] + LOUPE.R * .5], [1450, 600]);
  reading(1450, 470, 'WEEKLY ATTENDANCE', '3000+', 'intro film · 00:29');
  // grain
  const R = mulberry(9); ctx.globalAlpha = .05; for (let i = 0; i < 9000; i++) { ctx.fillStyle = R() < .5 ? '#000' : '#fff'; ctx.fillRect(R() * W, R() * H, 1, 1); } ctx.globalAlpha = 1;
  const v = ctx.createRadialGradient(W / 2, H / 2, H * .45, W / 2, H / 2, H * 1.05); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.28)'); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
}
(async () => {
  await Promise.all([document.fonts.load('500 40px Mono', '0'), document.fonts.load('500 30px Inter', 'a')]);
  for (const o of Object.values(OBJ)) o.im = await img(o.src);
  T = mk(W * SS, H * SS);
  window.DUR = 6; window.render = render; window.TEXTS = () => [];
  render(); window.READY = true;
})();
