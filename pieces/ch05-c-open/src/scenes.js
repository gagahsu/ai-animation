// C 段開頭：isometric 插畫，四張便利貼 + 亂線 + 前端/後端之間的問號。灰線白面，三層色只用在前端/後端積木。
const cu = TIMELINE.cues;
const HANDF = '"Noto Sans TC", "Microsoft JhengHei", "PingFang TC", sans-serif';
const LC = { coral: '#ff6f61', green: '#4caf50', blue: '#2f80ed' };
const sp = (t0, k = 150, d = 0.6) => spring(TT, t0, { k, damp: d });
const NOTES = [
  { t: cu.n1, kind: 'Y', x: -250, y: -150, w: 150, h: 120, label: '開團', rot: 0 },
  { t: cu.n2, kind: 'X', x: 40, y: -190, w: 140, h: 130, label: '甜度冰塊', rot: 0 },
  { t: cu.n3, kind: 'F', x: -170, y: 10, w: 150, h: 120, label: '每人多少錢', rot: 0 },
  { t: cu.n4, kind: 'Y', x: 90, y: 20, w: 150, h: 120, label: '匯出訂單', rot: 0 },
];
function noteDraw(n, z0) {
  const s = sp(n.t, 140, 0.55);
  if (s <= 0.01) return null;
  const z = z0 + (1 - s) * 330;
  if (n.kind === 'Y') {
    isoPanelY(n.x, n.y, z, n.w, n.h, 6, { r: 8 });
    isoText(faceOf([n.x, n.y + 6, z + n.h], [1, 0, 0], [0, 0, -1]), n.label, n.w / 2, n.h / 2 + 8, 25, { font: HANDF, weight: 600, color: PAL.text, align: 'center' });
  } else if (n.kind === 'X') {
    isoPanelX(n.x, n.y, z, n.w, n.h, 6, { r: 8 });
    isoText(faceOf([n.x + 6, n.y + n.w, z + n.h], [0, -1, 0], [0, 0, -1]), n.label, n.w / 2, n.h / 2 + 8, 25, { font: HANDF, weight: 600, color: PAL.text, align: 'center' });
  } else {   // lying flat, text on the top
    isoBox(n.x, n.y, z, n.w, n.h, 5, { r: 8 });
    isoText(faceOf([n.x, n.y, z + 5], [1, 0, 0], [0, 1, 0]), n.label, n.w / 2, n.h / 2 + 8, 21, { font: HANDF, weight: 600, color: PAL.text, align: 'center' });
  }
}
function scribble(t0, t1) {   // tangled lines between the notes, drawn on progressively
  const u = clamp((TT - t0) / (t1 - t0));
  if (u <= 0) return;
  const P = [[-250, -90, 150], [-100, 60, 120], [150, -120, 190], [20, 90, 140], [-190, 110, 160], [160, 120, 130], [-60, -160, 170], [80, 70, 120], [-230, -20, 120]];
  const pts = [], nseg = P.length - 1, upto = u * nseg;
  for (let i = 0; i < nseg; i++) {
    const f = clamp(upto - i); if (f <= 0) break;
    const a = P[i], b = P[i + 1];
    for (let k = 0; k <= 10 * f; k++) { const q = k / 10; pts.push([lerp(a[0], b[0], q) + Math.sin(q * 9 + i) * 14, lerp(a[1], b[1], q) + Math.cos(q * 7 + i) * 14, lerp(a[2], b[2], q) - 45 + Math.sin(q * 5) * 10]); }
  }
  if (pts.length > 1) line3(pts, PAL.edge, 1.6);
}
function sceneIdeas() {
  setIso({ ox: 960, oy: 590, u: 1.18 });
  const s0 = sp(cu.desk, 110, 0.7);
  if (s0 <= 0.01) return;
  const dz = (1 - s0) * 300;
  isoBox(-360, -270, dz, 720, 540, 18, { r: 34 });
  const zt = dz + 18;
  // a faint grid of pits on the desk (repetition, not texture)
  const top = faceOf([-360, -270, zt], [1, 0, 0], [0, 1, 0]);
  for (let i = 0; i < 9; i++) for (let j = 0; j < 6; j++) faceEll(top, 60 + i * 75, 60 + j * 84, 3, 3, { stroke: PAL.inner });
  // the front/back blocks with the question mark between them (they arrive at the end)
  const bF = sp(cu.front, 150, 0.5), bB = sp(cu.back, 150, 0.5);
  // painter order: back-to-front by x+y
  const items = NOTES.map((n) => ({ k: n.x + n.y, f: () => noteDraw(n, zt) }));
  if (bF > 0.01) items.push({ k: -190 + 190, f: () => { isoBox(-200, 170, zt + (1 - bF) * 260, 110, 110, 70, { r: 14, fill: LC.coral, creaseC: '#ffffff66' }); isoText(faceOf([-200, 170, zt + 70 + (1 - bF) * 260], [1, 0, 0], [0, 1, 0]), '前端', 55, 62, 22, { font: HANDF, weight: 700, color: '#fff', align: 'center' }); } });
  if (bB > 0.01) items.push({ k: 150 + 170, f: () => { isoBox(120, 170, zt + (1 - bB) * 260, 110, 110, 70, { r: 14, fill: LC.green, creaseC: '#ffffff66' }); isoText(faceOf([120, 170, zt + 70 + (1 - bB) * 260], [1, 0, 0], [0, 1, 0]), '後端', 55, 62, 22, { font: HANDF, weight: 700, color: '#fff', align: 'center' }); } });
  items.sort((a, b) => a.k - b.k).forEach((it) => it.f());
  scribble(cu.scribble, cu.front - 0.3);
  // dashed line between front and back, and the accent question mark
  if (bB > 0.3) {
    const a = iso(-90, 225, zt + 35), b = iso(110, 225, zt + 35);
    for (let k = 0; k < 8; k++) { const p0 = k / 8, p1 = p0 + 0.06; polyPath([[lerp(a[0], b[0], p0), lerp(a[1], b[1], p0)], [lerp(a[0], b[0], p1), lerp(a[1], b[1], p1)]], false); hair(PAL.edge, 2.4); ctx.stroke(); }
    const q = iso(10, 225, zt + 200), qs = sp(cu.q, 160, 0.5);
    const f = () => { ctx.save(); ctx.globalAlpha = clamp(qs); ctx.font = `700 ${96 * qs}px ${HANDF}`; ctx.fillStyle = PAL.accent; ctx.textAlign = 'center'; ctx.fillText('?', q[0], q[1] - 6 + (1 - qs) * 20); ctx.restore(); };
    if (DEFER) DEFER.push(f); else f();
  }
  // tag
  const ts = clamp(sp(cu.week, 120, 0.8));
  const ft = () => { ctx.save(); ctx.globalAlpha = ts; ctx.font = `500 54px ${HANDF}`; ctx.fillStyle = PAL.text; ctx.textAlign = 'left'; ctx.fillText('第二週', 110, 150); polyPath([[110, 100], [156, 100]], false); hair(PAL.edge); ctx.stroke(); ctx.restore(); };
  if (DEFER) DEFER.push(ft); else ft();
}
