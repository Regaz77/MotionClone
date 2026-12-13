'use strict';
// Shan Kikon · Faith Harvest Church: style frame in Gilded Illumination. "What God began in a humble manner in a
// small room ... has now become a river of grace." A lit doorway on a Naga hill; a river of gold leaf leaves it and
// widens past five chapels on the ridges. Drawn with the demo's kit (lib.js, kit.js); the picture is ours.

const WW = 4800, WH = 2700, BRD = 120;
const ROOM = { x: 880, y: 1180 };          // the small room on the hill (door centre)
const RIVER = [[880, 1232], [960, 1330], [1120, 1420], [1060, 1560], [1180, 1700], [1520, 1790], [1980, 1830], [2480, 1880], [2980, 1850],
  [3440, 1920], [3840, 2040], [4200, 2130], [4560, 2190], [4900, 2230]];
const CHAPELS = [[1820, .85], [2420, .95], [3020, 1], [3640, 1.05], [4260, 1.1]];   // x and scale; each stands on the blue ridge
const PLQ = { x0: 1560, x1: 3240, y0: 2170, y1: 2560 };

function ridge(x0, x1, base, amps, seed) {          // a rounded Naga ridgeline: a few humps, each its own height
  const R = mulberry(seed), pts = [];
  const ph = amps.map(() => R() * TAU), fr = amps.map((_, i) => (i + 1) * (1.6 + R()) * TAU / (x1 - x0));
  for (let i = 0; i <= 90; i++) { const x = lerp(x0, x1, i / 90); let y = base; amps.forEach((a, k) => { y -= a * (.5 + .5 * Math.sin(fr[k] * (x - x0) + ph[k])); }); pts.push([x, y]); }
  return pts;
}
function drawRidge(g, pts, col, rimc, hi) {
  const p = polyPath([...pts, [WW + 200, WH + 200], [-200, WH + 200]], true);
  paint(g, p, col, rimc, 18, 2.6);
  if (hi) { hiLine(g, pts.slice(8, 30).map(q => [q[0], q[1] + 8]), 2.6, .55); pearlLine(g, pts.slice(48, 66).map(q => [q[0], q[1] + 12]), 28, 2.6, .65); }
  return pts;
}
const yOn = (pts, x) => { for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) return lerp(pts[i - 1][1], pts[i][1], (x - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0])); return pts[pts.length - 1][1]; };

function drawSkyAndStars(g) {
  if (!g.__paint) { g.__paint = g.createPattern(PAINTC, 'repeat'); g.__paint.setTransform(new DOMMatrix().scale(1.1)); }
  g.fillStyle = g.__paint; g.fillRect(-200, -200, WW + 400, WH + 400);
  const gr = g.createLinearGradient(0, 0, 0, 1800); gr.addColorStop(0, 'rgba(8,10,48,.4)'); gr.addColorStop(1, 'rgba(80,110,200,.16)'); g.fillStyle = gr; g.fillRect(-200, -200, WW + 400, 2000);
  const R = mulberry(21);
  for (let i = 0; i < 150; i++) triad(g, 160 + R() * (WW - 320), 160 + R() * 1000, 2.6, .45, R() * TAU);
  for (let i = 0; i < 34; i++) { const x = 220 + R() * (WW - 440), y = 190 + R() * 820; if (Math.hypot(x - ROOM.x, y - ROOM.y) < 380) continue;
    drawStar(g, { x, y, r: 16 + R() * 22, n: R() < .3 ? 6 : 8, rot: R() }); }
}
function drawRoom(g) {   // the small room: a whitewashed house with a vermilion roof and a doorway of gold leaf (the light)
  const x = ROOM.x, b = ROOM.y + 52, w = 230, h = 150;
  const wall = P2(q => q.rect(x - w / 2, b - h, w, h)); paint(g, wall, '#efd9cc', '#b99482', 12, 2.6);
  const roof = P2(q => { q.moveTo(x - w / 2 - 26, b - h + 2); q.lineTo(x, b - h - 120); q.lineTo(x + w / 2 + 26, b - h + 2); q.closePath(); }); paint(g, roof, VERM, VERM_D, 10, 2.6);
  g.save(); g.clip(roof); g.strokeStyle = 'rgba(42,26,16,.4)'; g.lineWidth = 1.6; for (let k = 1; k < 5; k++) { g.beginPath(); g.moveTo(x - w / 2 - 26 + k * 24, b - h - k * 22); g.lineTo(x + w / 2 + 26 - k * 24, b - h - k * 22); g.stroke(); } g.restore();
  pearlLine(g, [[x - w / 2 - 18, b - h - 6], [x, b - h - 112], [x + w / 2 + 18, b - h - 6]], 15, 2.4, .85);
  const door = P2(q => { q.moveTo(x - 30, b); q.lineTo(x - 30, b - 64); q.arc(x, b - 64, 30, Math.PI, 0); q.lineTo(x + 30, b); q.closePath(); });
  leaf(g, door, [x - 30, b - 94, 60, 94], { lw: 2.4, rimW: 5 }); gpush(x, b - 46, 120, 1.3);
  for (const wx of [x - 78, x + 78]) { const wn = P2(q => q.rect(wx - 14, b - 104, 28, 34)); leaf(g, wn, [wx - 14, b - 104, 28, 34], { lw: 2 }); gpush(wx, b - 87, 60, 1); }
}
function drawChapel(g, x, b, s) {   // a small church on a ridge: nave, vermilion roof, gold door and a gold cross
  g.save(); g.translate(x, b); g.scale(s, s);
  const nave = P2(q => q.rect(-80, -110, 160, 110)); paint(g, nave, '#ebc8bc', '#a8735c', 10, 2.4);
  const roof = P2(q => { q.moveTo(-96, -108); q.lineTo(0, -190); q.lineTo(96, -108); q.closePath(); }); paint(g, roof, VERM, VERM_D, 9, 2.4);
  pearlLine(g, [[-88, -114], [0, -182], [88, -114]], 14, 2.2, .8);
  const cr = P2(q => { q.rect(-5, -262, 10, 72); q.rect(-24, -244, 48, 10); }); leaf(g, cr, [-24, -262, 48, 72], { lw: 1.8, rimW: 2 }); gpush(0, -230, 60, 1);
  const door = P2(q => { q.moveTo(-18, 0); q.lineTo(-18, -40); q.arc(0, -40, 18, Math.PI, 0); q.lineTo(18, 0); q.closePath(); }); leaf(g, door, [-18, -58, 36, 58], { lw: 1.8, rimW: 3 }); gpush(0, -30, 70, 1);
  g.restore();
}
function drawTree(g, x, b, r, col, cold) {
  const tr = P2(q => q.rect(x - 9, b - r * 1.2, 18, r * 1.2)); paint(g, tr, WOOD, WOOD_D, 5, 2);
  const cr = P2(q => q.arc(x, b - r * 1.5, r, 0, TAU)); paint(g, cr, col, cold, 12, 2.4);
  const R = mulberry(x | 0); for (let i = 0; i < 7; i++) { const a = R() * TAU, d = R() * r * .7; triad(g, x + Math.cos(a) * d, b - r * 1.5 + Math.sin(a) * d, 2.6, .85, R() * TAU); }
}
function drawRiverOfGold(g) {
  const pts = catmull(RIVER, 8), ws = pts.map((_, i) => lerp(26, 250, Math.pow(i / (pts.length - 1), 1.15)));
  const p = tubePath(pts, ws, true, false);
  leaf(g, p, [0, 1100, WW, 1300], { lw: 2.8, rimW: 9 });
  g.save(); g.clip(p); g.strokeStyle = 'rgba(100,54,6,.55)'; g.lineWidth = 2.2; g.lineCap = 'round';   // ripples punched into the leaf
  const L = arclen(pts); for (let s = 60; s < L[L.length - 1]; s += 54) { const q = alongPath(pts, L, s), wv = ws[q.i] * .5, off = (((s * 7) % 50) / 50 - .5) * wv; const nx = -Math.sin(q.a), ny = Math.cos(q.a);
    const x = q.x + nx * off, y = q.y + ny * off, k = 8 + wv * .08; g.beginPath(); g.moveTo(x - k, y + 3); g.quadraticCurveTo(x - k / 2, y - 6, x, y + 2); g.quadraticCurveTo(x + k / 2, y - 6, x + k, y + 3); g.stroke(); }
  g.restore();
  pearlLine(g, pts.slice(20).map(q => [q[0], q[1] - 2]), 34, 2.4, .5);
}
function drawPlaque(g) {
  const { x0, x1, y0, y1 } = PLQ, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, hw = (x1 - x0) / 2, hh = (y1 - y0) / 2, r = 40;
  const outer = P2(q => { q.moveTo(cx - hw + r, cy - hh); q.lineTo(cx + hw - r, cy - hh); q.arc(cx + hw - r, cy - hh + r, r, -Math.PI / 2, 0); q.lineTo(cx + hw, cy + hh - r); q.arc(cx + hw - r, cy + hh - r, r, 0, Math.PI / 2); q.lineTo(cx - hw + r, cy + hh); q.arc(cx - hw + r, cy + hh - r, r, Math.PI / 2, Math.PI); q.lineTo(cx - hw, cy - hh + r); q.arc(cx - hw + r, cy - hh + r, r, Math.PI, Math.PI * 1.5); q.closePath(); });
  g.save(); g.translate(8, 12); g.fillStyle = 'rgba(20,10,30,.35)'; g.fill(outer); g.restore();
  leaf(g, outer, [x0, y0, hw * 2, hh * 2], { lw: 3, rimW: 10 });
  const mid = P2(q => q.rect(x0 + 26, y0 + 26, hw * 2 - 52, hh * 2 - 52)); paint(g, mid, VERM, VERM_D, 8, 2.6);
  const inner = P2(q => q.rect(x0 + 44, y0 + 44, hw * 2 - 88, hh * 2 - 88));
  g.fillStyle = VELL; g.fill(inner); g.save(); g.clip(inner); g.globalAlpha = .45; g.fillStyle = g.createPattern(SPKC, 'repeat'); g.fillRect(x0, y0, hw * 2, hh * 2); g.restore();
  rimShade(g, inner, '#cdb88c', 14); ink(g, inner, 2.4); maskErase(g, inner);
  pearlLine(g, [[x0 + 35, y0 + 35], [x1 - 35, y0 + 35]], 22, 3.2, .9); pearlLine(g, [[x0 + 35, y1 - 35], [x1 - 35, y1 - 35]], 22, 3.2, .9);
  g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  g.font = 'italic 64px FellI'; g.fillStyle = '#6a4226'; g.fillText('what God began in a small room has now become', cx, cy - 50);
  const title = 'A River of Grace', ty = cy + 96; g.font = '150px Uncial';
  goldPat(g); g.fillStyle = g.__gp; g.fillText(title, cx, ty); g.fillStyle = 'rgba(255,240,180,.18)'; g.fillText(title, cx, ty);
  g.lineWidth = 2.4 * LWK; g.strokeStyle = 'rgba(70,36,6,.9)'; g.strokeText(title, cx, ty);
  if (MK) { MK.g.setTransform(MK.pre.multiply(g.getTransform())); MK.g.font = '150px Uncial'; MK.g.textAlign = 'center'; MK.g.fillStyle = '#fff'; MK.g.fillText(title, cx, ty); }
}

function drawWorld(g) {
  DIM = .35; GP = [];
  drawSkyAndStars(g);
  drawRidge(g, ridge(-200, WW + 200, 1520, [260, 140, 70], 3), PALE_LIL[0], PALE_LIL[1], false);
  const mid = drawRidge(g, ridge(-200, WW + 200, 1780, [240, 120, 60], 8), '#5f93b8', '#38668a', true);
  // Kohima's hill: the room stands on its crown
  const hill = P2(q => { q.moveTo(180, 1900); q.bezierCurveTo(420, 1500, 640, 1240, 880, 1232); q.bezierCurveTo(1130, 1240, 1360, 1460, 1700, 1900); q.closePath(); });
  paint(g, hill, VERDI, VERDI_D, 20, 2.6); hiLine(g, [[560, 1400], [700, 1290], [860, 1250]], 2.6, .6);
  const front = drawRidge(g, ridge(-200, WW + 200, 1960, [150, 90, 40], 13).map(q => [q[0], Math.max(q[1], 1720)]), VERD, VERD_D, true);
  drawRiverOfGold(g);
  drawRoom(g);
  CHAPELS.forEach(([x, s]) => drawChapel(g, x, Math.min(yOn(mid, x) + 36, yOn(front, x) - 4), s));
  [[1260, 1880, 64], [1880, 1920, 56], [2640, 1900, 70], [3300, 1990, 60], [3960, 2110, 66], [620, 1880, 58]].forEach(([x, b, r], i) => drawTree(g, x, b, r, i % 2 ? '#3a7a44' : VERDI, VERD_D));
  const fore = polyPath([[-200, 2120], [600, 2080], [1500, 2140], [2400, 2160], [3400, 2150], [4400, 2240], [WW + 200, 2260], [WW + 200, WH + 200], [-200, WH + 200]], true);
  paint(g, fore, '#2a6136', VERD_D, 18, 2.6);
  const R = mulberry(8);
  for (let i = 0; i < 260; i++) { const x = 140 + R() * (WW - 280), y = 2180 + R() * 380; if (x > PLQ.x0 - 30 && x < PLQ.x1 + 30 && y > PLQ.y0 - 30) continue;
    if (R() < .45) { triad(g, x, y, 2.6, .85, R() * TAU); continue; }
    const c = [WHITE, VERM_L, ROSE, '#9ec1e6'][(R() * 4) | 0], r = 4.5 + R() * 3; g.fillStyle = c; for (let k = 0; k < 5; k++) { const an = k * 1.2566; g.beginPath(); g.arc(x + Math.cos(an) * r, y + Math.sin(an) * r, r * .6, 0, TAU); g.fill(); } }
  drawPlaque(g);
  drawBorder(g, 1);
}
const PALE_LIL = ['#cbc1de', '#9a8fb7'];

let FR, FRg, MC, MCg, OCCd = null;
function render(t) {
  const c = { x: WW / 2, y: WH / 2, z: W / WW, r: 0 }, M = camMatrix(c); setZoom(c.z);
  FRg.reset(); FRg.__gp = FRg.__sp = FRg.__paint = FRg.__gf = FRg.__gff = null;
  MCg.setTransform(1, 0, 0, 1, 0, 0); MCg.clearRect(0, 0, W, H); MK = { g: MCg, pre: new DOMMatrix(), col: '#fff' };
  FRg.setTransform(M); drawWorld(FRg);
  FRg.setTransform(1, 0, 0, 1, 0, 0); FRg.save(); FRg.globalCompositeOperation = 'multiply'; FRg.globalAlpha = .14; FRg.fillStyle = FRg.createPattern(GRAINC, 'repeat'); FRg.fillRect(0, 0, W, H); FRg.restore();
  MK = null;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(FR, 0, 0);
  // the light: from the doorway of the small room, and a band crossing the river as the story reaches the nations
  const band = lerp(1400, 3900, clamp(t / 6));
  const lights = [{ type: 'r', x: ROOM.x, y: ROOM.y, r: 1100, a: 1.25 }, { type: 'b', x: band, y: 1800, nx: .9, ny: -.44, w: 300, a: 1.05 }];
  ctx.setTransform(M); ctx.globalCompositeOperation = 'screen';
  const rg = ctx.createRadialGradient(ROOM.x, ROOM.y, 0, ROOM.x, ROOM.y, 520); rg.addColorStop(0, 'rgba(255,190,110,.3)'); rg.addColorStop(1, 'rgba(200,140,80,0)'); ctx.fillStyle = rg; ctx.fillRect(ROOM.x - 520, ROOM.y - 520, 1040, 1040);
  ctx.globalCompositeOperation = 'source-over'; ctx.setTransform(1, 0, 0, 1, 0, 0);
  glintPass(M, lights, .12); glowPass(.6); flashes(M, lights);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const v = ctx.createRadialGradient(W * .5, H * .45, H * .42, W / 2, H / 2, H * 1.05); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(40,20,5,.24)'); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
}
(async () => {
  await Promise.all(['150px Uncial', '40px Fell', 'italic 40px FellI'].map(f => document.fonts.load(f, 'a')));
  GOLDC = makeGold(); GOLDF = makeGoldFine(512, 3, 1); GOLDFF = makeGoldFine(1024, 9, 1.6); SPKC = makeSpk(); GRAINC = makeGrain(); PAINTC = makePaint();
  FR = cnv(W, H); FRg = FR.getContext('2d'); MC = cnv(W, H); MCg = MC.getContext('2d', { willReadFrequently: true });
  window.DUR = 6; window.render = render; window.TEXTS = () => [];
  render(Q.get('t') ? +Q.get('t') : 3); window.READY = true;
})();
