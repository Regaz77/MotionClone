'use strict';
// Copied from Lemo-Opuscar styles/gilded-illumination/demo (world.js, film.js), MIT, Lemomo (LemoLab).
let PAINTC;
function makePaint() {   // ground ultramarine as paint: granular, deep, matte
  const s = 512, c = cnv(s, s), g = c.getContext('2d'); g.drawImage(GRAINC, 0, 0);
  const im = g.getImageData(0, 0, s, s), d = im.data, A = [20, 30, 98], B = [58, 82, 176];
  for (let i = 0; i < d.length; i += 4) { const v = d[i] / 255, u = clamp(v * 1.15 - .1); d[i] = lerp(A[0], B[0], u); d[i + 1] = lerp(A[1], B[1], u); d[i + 2] = lerp(A[2], B[2], u); }
  g.putImageData(im, 0, 0); return c;
}
function paint(g, path, fill, rim, rimW, lw = 2.4) {   // flat pigment: fill, inner darker band, ink line; covers gold behind it
  g.fillStyle = fill; g.fill(path); if (rim) rimShade(g, path, rim, rimW || 10);
  ink(g, path, lw); maskErase(g, path);
}

function drawStar(g, s) {
  const p = P2(q => star8(q, s.x, s.y, s.r, s.n === 6 ? .5 : .42, s.rot, s.n));
  g.save(); g.translate(3, 4); g.fillStyle = 'rgba(6,10,40,.55)'; g.fill(p); g.restore();   // raised (gesso) gold casts a small shadow
  leaf(g, p, [s.x - s.r, s.y - s.r, s.r * 2, s.r * 2], { lw: 1.8, rimW: 3 });
  if (s.r > 26) { g.fillStyle = 'rgba(92,48,4,.6)'; for (let k = 0; k < 10; k++) { const a = k / 10 * TAU; g.beginPath(); g.arc(s.x + Math.cos(a) * s.r * .26, s.y + Math.sin(a) * s.r * .26, 1.6, 0, TAU); g.fill(); } }
  gpush(s.x, s.y, s.r * 3.2, .9);
}
function drawBorder(g, k = 1) {
  if (k <= 0) return;
  const b = BRD, segL = 300;
  g.save();
  const outer = P2(q => { q.rect(-10, -10, WW + 20, WH + 20); q.rect(b, b, WW - 2 * b, WH - 2 * b); });
  const clipG = P2(q => { const L = k * WW * .52, Lh = k * WH * .52; q.rect(-10, -10, L + 10, b + 10); q.rect(WW - L, -10, L + 10, b + 10); q.rect(-10, WH - b, L + 10, b + 10); q.rect(WW - L, WH - b, L + 10, b + 10);
    q.rect(-10, -10, b + 10, Lh + 10); q.rect(-10, WH - Lh, b + 10, Lh + 10); q.rect(WW - b, -10, b + 10, Lh + 10); q.rect(WW - b, WH - Lh, b + 10, Lh + 10); });
  g.clip(clipG); g.clip(outer, 'evenodd');
  const segs = [];
  for (let x = b; x < WW - b; x += segL) segs.push([x, 0, Math.min(segL, WW - b - x), b, 'h']), segs.push([x, WH - b, Math.min(segL, WW - b - x), b, 'h']);
  for (let y = b; y < WH - b; y += segL) segs.push([0, y, b, Math.min(segL, WH - b - y), 'v']), segs.push([WW - b, y, b, Math.min(segL, WH - b - y), 'v']);
  segs.forEach(([sx, sy, sw, sh, o]) => {
    const idx = o === 'h' ? Math.round((sx - b) / segL) : Math.round((sy - b) / segL), col = idx % 2 ? [VERM, VERM_D] : [ULTRA, ULTRA_D];
    const p = P2(q => q.rect(sx, sy, sw, sh)); g.fillStyle = col[0]; g.fill(p); rimShade(g, p, col[1], 12); maskErase(g, p);
    g.strokeStyle = 'rgba(255,252,238,.88)'; g.lineWidth = 3.4; g.lineCap = 'round'; g.beginPath();
    if (o === 'h') { const cy = sy + sh / 2; for (let x = sx + 20; x <= sx + sw - 20; x += 4) { const u = (x - sx) / 60 * TAU; const yy = cy + Math.sin(u) * 16; x === sx + 20 ? g.moveTo(x, yy) : g.lineTo(x, yy); } }
    else { const cx = sx + sw / 2; for (let y = sy + 20; y <= sy + sh - 20; y += 4) { const u = (y - sy) / 60 * TAU; const xx = cx + Math.sin(u) * 16; y === sy + 20 ? g.moveTo(xx, y) : g.lineTo(xx, y); } }
    g.stroke(); g.fillStyle = 'rgba(255,252,238,.9)';
    for (let j = 0; j < 10; j++) { const u = (j + .5) / 10; const dx = o === 'h' ? sx + sw * u : sx + sw / 2 + (j % 2 ? 30 : -30), dy = o === 'h' ? sy + sh / 2 + (j % 2 ? 30 : -30) : sy + sh * u; g.beginPath(); g.arc(dx, dy, 4.5, 0, TAU); g.fill(); }
    ink(g, p, 2.4);
  });
  for (let x = b; x <= WW - b; x += segL) for (const yy of [b / 2, WH - b / 2]) { const c = P2(q => star8(q, x, yy, 32, .45)); leaf(g, c, [x - 32, yy - 32, 64, 64], { lw: 2.2 }); gpush(x, yy, 80, .8); }
  for (let y = b; y <= WH - b; y += segL) for (const xx of [b / 2, WW - b / 2]) { const c = P2(q => star8(q, xx, y, 32, .45)); leaf(g, c, [xx - 32, y - 32, 64, 64], { lw: 2.2 }); gpush(xx, y, 80, .8); }
  for (const [cx, cy] of [[b / 2, b / 2], [WW - b / 2, b / 2], [b / 2, WH - b / 2], [WW - b / 2, WH - b / 2]]) {
    const sq = P2(q => q.rect(cx - b / 2, cy - b / 2, b, b)); leaf(g, sq, [cx - b / 2, cy - b / 2, b, b], { lw: 2.6, rimW: 8 });
    const qf = P2(q => { for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; q.moveTo(cx + Math.cos(a) * 22 + 20, cy + Math.sin(a) * 22); q.arc(cx + Math.cos(a) * 22, cy + Math.sin(a) * 22, 20, 0, TAU); } });
    g.fillStyle = ULTRA; g.fill(qf); ink(g, qf, 2.2); maskErase(g, qf);
    const dot = P2(q => q.arc(cx, cy, 12, 0, TAU)); leaf(g, dot, [cx - 12, cy - 12, 24, 24], { lw: 1.8 }); gpush(cx, cy, 90, 1);
    pearls(g, cx, cy, 48, 16, 3, .9);
  }
  g.restore();
  const fil = (inset, w) => { const L = k * WW * .52, Lh = k * WH * .52; const p = new Path2D();
    const e = inset; p.moveTo(e, e + Lh); p.lineTo(e, e); p.lineTo(e + L, e); p.moveTo(WW - e - L, e); p.lineTo(WW - e, e); p.lineTo(WW - e, e + Lh);
    p.moveTo(WW - e, WH - e - Lh); p.lineTo(WW - e, WH - e); p.lineTo(WW - e - L, WH - e); p.moveTo(e + L, WH - e); p.lineTo(e, WH - e); p.lineTo(e, WH - e - Lh); leafCord(g, p, w, { ink: 3 }); };
  fil(8, 13); fil(b - 2, 11);
}

// ---------------------------------------------------------------- the end plaque in the lower border: frame, title in bole → gilded → flash, two lines
// ---------------------------------------------------------------- light
function lightAt(lights, x, y) {
  let v = 0; for (const L of lights) {
    if (L.type === 'r') { const d = Math.hypot(x - L.x, y - L.y) / L.r; if (d < 1) v += L.a * Math.pow(1 - d, 1.4); }
    else if (L.type === 'b') { const d = ((x - L.x) * L.nx + (y - L.y) * L.ny) / L.w; v += L.a * Math.exp(-d * d); }
    else if (L.type === 'o') { const d = (Math.hypot(x - L.x, y - L.y) - L.rad) / L.w; v += L.a * Math.exp(-d * d); }
  } return v;
}
// per pixel: where the mask says gold, find the leaf square (world grid, or a screen grid for leaf drawn in screen space),
// its tilt, and add light: squares facing the light flash, the others stay darker. The leaf's own texture is brightened
// (multiplied), so a lit square still shows its mottle and seams instead of turning into flat yellow.
const SCR_LS = .6;   // screen leaf: 1 px = 1 unit
function glintPass(M, lights, amb) {
  if (!lights.length && amb <= 0) { if (GWD) GWD.fill(0); return; }
  const md = MCg.getImageData(0, 0, W, H).data, img = ctx.getImageData(0, 0, W, H), fd = img.data;
  if (!GW) { GW = cnv(W / 4, H / 4); GWg = GW.getContext('2d'); GWD = new Float32Array(W / 4 * H / 4); GWI = GWg.createImageData(W / 4, H / 4); }
  GWD.fill(0); const QW = W / 4;
  const inv = M.inverse(), ia = inv.a, ib = inv.b, ic = inv.c, id = inv.d, ie = inv.e, iff = inv.f;
  const Ls = lights.map(L => ({ ...L, r2: L.r ? L.r * L.r : 0 }));
  let ci = 1e9, cj = 1e9, nx = 1, ny = 0, th = 0, fam = 0, tone = 0, ox = 0;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const p = (y * W + x) * 4, A = md[p + 3]; if (A < 6) continue;
      const wx = ia * x + ic * y + ie, wy = ib * x + id * y + iff, scr = md[p + 1] < 128;
      const fx = scr ? x / SCR_LS : wx, fy = scr ? y / SCR_LS : wy;
      const j = Math.floor(fy / LS), ro = rowOff(j), i = Math.floor((fx + ro) / LS), gk = scr ? .6 : 1;
      if (i !== ci || j !== cj) { ci = i; cj = j; ox = ro; th = leafTilt(i, j); nx = Math.cos(th); ny = Math.sin(th); const fa = .5 + .5 * Math.cos(th - .9); fam = fa * fa * fa * fa; tone = leafTone(i, j); }
      // the leaf is not flat: each square is a little cupped along its tilt
      const lu = (fx + ox) / LS - i - .5, lv = fy / LS - j - .5, cup = 1 + .55 * (lu * nx + lv * ny);
      let R = amb * (.55 + .55 * fam);
      for (let k = 0; k < Ls.length; k++) { const L = Ls[k];
        if (L.type === 'r') { const dx = wx - L.x, dy = wy - L.y, d2 = dx * dx + dy * dy; if (d2 >= L.r2) continue; const d = Math.sqrt(d2), v = L.a * Math.pow(1 - d / L.r, 1.4);
          let f = .5 + .5 * (dx * nx + dy * ny) / (d + 1e-3); f *= f; R += v * (.5 + .75 * f); }
        else if (L.type === 'b') { const dd = ((wx - L.x) * L.nx + (wy - L.y) * L.ny) / L.w; if (dd > 3 || dd < -3) continue; const v = L.a * Math.exp(-dd * dd);
          let f = .5 + .5 * Math.cos(dd * 1.9 + th); f *= f; R += v * (.45 + .8 * f); }
        else { const dx = wx - L.x, dy = wy - L.y, dd = (Math.sqrt(dx * dx + dy * dy) - L.rad) / L.w; if (dd > 3 || dd < -3) continue; const v = L.a * Math.exp(-dd * dd);
          let f = .5 + .5 * Math.cos(dd * 2.2 + th); f *= f; R += v * (.5 + .8 * f); }
      }
      if (R < .004) continue;
      const k = A / 255 * Math.min(R * cup * gk, 2.2) * (.9 + .2 * tone);
      if (k > .6) GWD[(y >> 2) * QW + (x >> 2)] += (k - .6);
      const f = .82 * (1 - Math.exp(-1.15 * k)), r0 = fd[p], g0 = fd[p + 1], b0 = fd[p + 2];
      fd[p] = Math.min(255, r0 * (1 + .5 * k) + (250 - r0) * f); fd[p + 1] = Math.min(232, g0 * (1 + .45 * k) + (204 - g0) * f); fd[p + 2] = Math.min(150, b0 * (1 + .2 * k) + (96 - b0) * f);
    }
  }
  ctx.putImageData(img, 0, 0);
}
let GW, GWg, GWD, GWI;
function glowPass(gain) {   // a soft halo around the brightest gold (the eye's bloom), from the quarter-size light record
  if (!GWD) return; const n = GWD.length, d = GWI.data;
  for (let i = 0; i < n; i++) { const v = Math.min(1, GWD[i] / 16 * gain); d[i * 4] = 255; d[i * 4 + 1] = 196; d[i * 4 + 2] = 110; d[i * 4 + 3] = 255 * v * v; }
  GWg.putImageData(GWI, 0, 0);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'lighter';
  ctx.filter = 'blur(10px)'; ctx.globalAlpha = .55; ctx.drawImage(GW, 0, 0, W, H);
  ctx.filter = 'blur(36px)'; ctx.globalAlpha = .55; ctx.drawImage(GW, 0, 0, W, H);
  ctx.restore();
}
function hidden(M, x, y) { if (!OCCd) return false; const q = new DOMPoint(x, y).matrixTransform(M), X = Math.round(q.x), Y = Math.round(q.y); if (X < 0 || Y < 0 || X >= W || Y >= H) return false; return OCCd[(Y * W + X) * 4 + 3] > 100; }
function flashes(M, lights) {   // four-point flashes where the light is strongest on a piece of gold
  ctx.setTransform(M); ctx.globalCompositeOperation = 'lighter'; const z = Math.hypot(M.a, M.b);
  for (const p of GP) {
    const v = lightAt(lights, p.x, p.y) * p.k; if (v < .55 || hidden(M, p.x, p.y)) continue; const a = clamp((v - .55) * 1.4), r = Math.min(p.r * (.4 + .45 * a), 160 / z);
    const rg = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r * .5); rg.addColorStop(0, `rgba(255,246,215,${.4 * a})`); rg.addColorStop(1, 'rgba(255,232,160,0)'); ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(p.x, p.y, r * .5, 0, TAU); ctx.fill();
    ctx.fillStyle = `rgba(255,250,232,${.8 * a})`;
    for (const an of [0, Math.PI / 2, Math.PI / 4, -Math.PI / 4]) { const rr = an % (Math.PI / 2) ? r * .45 : r; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(an + .2); ctx.beginPath(); ctx.moveTo(-rr, 0); ctx.quadraticCurveTo(0, -rr * .06, rr, 0); ctx.quadraticCurveTo(0, rr * .06, -rr, 0); ctx.fill(); ctx.restore(); }
  }
  ctx.globalCompositeOperation = 'source-over';
}

