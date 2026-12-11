// =====================================================================
//  SCENES — ch05-projects (isometric line art, 16:9). One continuous scene driven by TT (global time):
//  calendar -> chat windows (each re-uploads a doc) -> three layer blocks re-explained -> quiet -> the base.
//  Colours: grey hairlines everywhere; only the three layer blocks carry coral / green / blue; one dark accent (the LED).
// =====================================================================
const cu = TIMELINE.cues;
const LC = { coral: '#ff6f61', green: '#4caf50', blue: '#2f80ed' };
const HANDF = '"Noto Sans TC", "Microsoft JhengHei", "PingFang TC", sans-serif';
const sp = (t0, k = 150, d = 0.62) => spring(TT, t0, { k, damp: d });

// ---------------------------------------------------------------------
//  captions (approved script text; times = faster-whisper + lead 0.8)
// ---------------------------------------------------------------------
const CAPTIONS = [
  [0.8, 4.4,   [['學會提問公式後，小晴發現一個新問題：']]],
  [4.9, 8.2,   [['接下來的三個月，她每天都要圍繞著同一個']]],
  [8.2, 11.5,  [['「手搖飲揪團專題」寫程式。']]],
  [12.0, 15.6, [['如果每次開新對話，都要重新上傳講義、']]],
  [15.7, 20.3, [['重新解釋一次「我前端用 '], ['Angular', LC.coral], ['、後端用 '], ['Spring Boot', LC.green], ['、']]],
  [20.4, 23.6, [['資料庫用 '], ['MySQL', LC.blue], ['」，實在太麻煩了。']]],
  [24.1, 28.7, [['這時候，就是 Claude Projects（專案工作空間）登場的時候。']]],
  [28.8, 34.0, [['你可以把它想像成一個「有長期記憶的專屬基地」。']]],
];
const TEACHER_BEATS = [
  [0.0, 4.9, 'teacher_intro_bust.png'],
  [4.9, 23.5, 'teacher_present_bust.png'],
  [23.5, 28.8, 'teacher_point_bust.png'],
  [28.8, 33.0, 'teacher_present_bust.png'],
  [33.0, 999, 'teacher_nod_bust.png'],
];
function drawRichCaption(parts, x, y, size) {
  ctx.font = `500 ${size}px ${HANDF}`; ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
  let cx = x;
  for (const [txt, col] of parts) { ctx.fillStyle = col || PAL.text; ctx.fillText(txt, cx, y); cx += ctx.measureText(txt).width; }
}
function dialogueOverlay() {
  const f = () => {
    ctx.save();
    // portrait frame
    polyPath(rrectPts(56, 858, 196, 196, 22, 6), true); ctx.fillStyle = PAL.face; ctx.fill(); hair(PAL.edge); ctx.stroke();
    const tf = (TEACHER_BEATS.find(([a, b]) => TT >= a && TT < b) || TEACHER_BEATS[0])[2];
    ctx.save(); polyPath(rrectPts(60, 862, 188, 188, 18, 6), true); ctx.clip();
    drawAsset(tf, 64, 866, 180, 152, { fit: 'contain' }); ctx.restore();
    polyPath([[70, 1018], [238, 1018]], false); hair(PAL.inner); ctx.stroke();
    ctx.font = `500 20px ${HANDF}`; ctx.fillStyle = PAL.text; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    ctx.fillText('小鶴 老師 LV.99', 154, 1044);
    // dialogue window
    polyPath(rrectPts(272, 858, 1592, 196, 22, 6), true); ctx.fillStyle = PAL.face; ctx.fill(); hair(PAL.edge); ctx.stroke();
    // speaker tag tab
    polyPath(rrectPts(296, 840, 190, 36, 10, 5), true); ctx.fillStyle = PAL.face; ctx.fill(); hair(PAL.edge); ctx.stroke();
    ctx.font = `400 20px ${ISOMONO}`; ctx.fillStyle = PAL.textD; ctx.textAlign = 'center';
    ctx.fillText('CH.05 旁白', 391, 865);
    // caption
    const active = CAPTIONS.find(([a, b]) => TT >= a && TT < b);
    if (active) drawRichCaption(active[2], 316, 972, 40);
    ctx.restore();
  };
  if (DEFER) DEFER.push(f); else f();
}

// ---------------------------------------------------------------------
//  stage 1: the 90-day calendar plate with a drink cup
// ---------------------------------------------------------------------
function calendar() {
  if (TT < cu.plates) return;
  const out = sp(cu.calOut, 60, 0.9) * 820;
  if (out > 800) return;
  setIso({ ox: 960, oy: 470, u: 0.95 });
  const dz0 = (1 - sp(cu.plates, 140, 0.62)) * 320 - out;
  isoBox(-250, -225, dz0, 500, 450, 18, { r: 30 });
  const zt = dz0 + 18;
  const top = faceOf([-250, -225, zt], [1, 0, 0], [0, 1, 0]);
  isoGrid(10, 9, (i, j) => {
    const s = spring(TT, cu.tiles + (i + j) * 0.085, { k: 220, damp: 0.5 });
    const x = -230 + i * 46, y = -205 + j * 44;
    const last = i === 9 && j === 8;
    if (s <= 0.01) { faceRR(top, 20 + i * 46, 20 + j * 44, 38, 36, 6); return; }
    const hot = last && TT > cu.day90;
    isoBox(x, y, zt, 38, 36, 9 * s, { r: 6, seg: 3, creaseC: PAL.inner, fill: hot ? PAL.accent : PAL.face });
  });
  if (TT > cu.mug) isoMug(-170, -150, zt + 9 + (1 - sp(cu.mug, 150, 0.55)) * 260, 34, 58, { steam: TT > cu.mug + 0.6 });
}

// ---------------------------------------------------------------------
//  stage 2: chat windows, each needing the doc and the three blocks again
// ---------------------------------------------------------------------
const WIN = { w: 300, h: 200, t: 12 };
const WX = [-465, -155, 155];
const WT = [cu.w1, cu.w2, cu.w3];
const DOCT = [cu.doc1, cu.doc2, cu.doc3];
const BLOCKS = [
  { name: 'Angular', col: LC.coral },
  { name: 'Spring Boot', col: LC.green },
  { name: 'MySQL', col: LC.blue },
];
// when each window's three chips pop in: windows 1 and 2 fast ("again"), window 3 on the spoken words
const CHIPT = [
  [cu.again1, cu.again1 + 0.16, cu.again1 + 0.32],
  [cu.again2, cu.again2 + 0.16, cu.again2 + 0.32],
  [cu.angular, cu.spring, cu.mysql],
];
function chipPanel(x, y, z, w, h, fill, label, labelCol, t = 7, showText = true) {
  const S = isoPanelY(x, y, z, w, h, t, { r: 8, fill, seg: 4, creaseC: PAL.inner });
  const fp = faceOf([x, y + t, z + h], [1, 0, 0], [0, 0, -1]);
  if (showText) isoText(fp, label, w / 2, h / 2 + 5, 15, { font: HANDF, weight: 600, color: labelCol, align: 'center' });
  return S;
}
function windows() {
  const sinkAll = sp(cu.sink, 60, 0.9);
  setIso({ ox: 960, oy: 555, u: 1.0 });
  for (let i = 0; i < 3; i++) {
    if (TT < WT[i]) continue;
    const sink = sp(cu.sink + i * 0.1, 60, 0.9) * 1000;
    if (sink > 980) continue;
    const x = WX[i], y = 0, z = (1 - sp(WT[i], 150, 0.62)) * 300 - sink;
    isoPanelY(x, y, z, WIN.w, WIN.h, WIN.t, { r: 14 });
    const fp = faceOf([x, y + WIN.t, z + WIN.h], [1, 0, 0], [0, 0, -1]);
    for (let k = 0; k < 3; k++) faceEll(fp, 22 + k * 16, 22, 4.5, 4.5, { stroke: PAL.inner });
    faceLine(fp, [[0, 42], [WIN.w, 42]], PAL.inner);
    faceRR(fp, 14, WIN.h - 40, WIN.w - 28, 26, 13);              // the empty input bar
    // the doc: flies in from the upper right, lands on the window face
    const dT = DOCT[i], ds = spring(TT, dT, { k: 70, damp: 0.85 });
    if (TT >= dT) {
      const ex = x + 14, ey = y + WIN.t + 2, ez = z + WIN.h - 52 - 46;
      const px = ex + (1 - ds) * 220, py = ey + (1 - ds) * 170, pz = ez + (1 - ds) * 150;
      chipPanel(px, py, pz, 78, 46, PAL.face, '講義.md', PAL.text, 6, sink < 30);
    }
    // the three blocks, re-explained in every window
    for (let b = 0; b < 3; b++) {
      const cT = CHIPT[i][b];
      if (TT < cT) continue;
      const cs = spring(TT, cT, { k: 160, damp: 0.6 });
      const ex = x + 14 + b * 94, ey = y + WIN.t + 2, ez = z + WIN.h - 118 - 40;
      chipPanel(ex, ey, ez - (1 - cs) * 46, 86, 40, BLOCKS[b].col, BLOCKS[b].name, '#ffffff', 7, sink < 30);
    }
  }
  // the counter: how many times she has had to explain it again
  if (TT >= cu.again1 && TT < cu.sink + 0.4) {
    const n = TT >= cu.angular ? 3 : TT >= cu.again2 ? 2 : 1;
    const f = () => {
      ctx.save(); ctx.font = `500 48px ${HANDF}`; ctx.fillStyle = PAL.text; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      const a = clamp(spring(TT, cu.again1, { k: 120, damp: 0.8 }));
      ctx.globalAlpha = a; ctx.fillText(`第 ${n} 次重新解釋`, 90, 130);
      polyPath([[90, 84], [136, 84]], false); hair(PAL.edge); ctx.stroke(); ctx.restore();
    };
    if (DEFER) DEFER.push(f); else f();
  }
}

// ---------------------------------------------------------------------
//  stage 4/5: the base — docs and blocks lock into slots, the LED lights, 小晴 appears
// ---------------------------------------------------------------------
function baseScene() {
  if (TT < cu.base) return;
  setIso({ ox: 860, oy: 560, u: 0.9 });
  const fpG = faceOf([0, 0, 0], [1, 0, 0], [0, 1, 0]);
  const lit = TT >= cu.led;
  // concentric rings on the ground: a small pair at the start, a wide wave when the LED lights
  const r0 = sp(cu.base, 90, 0.8);
  for (const [r, c] of [[330, PAL.inner], [390, PAL.inner]]) { facePath(fpG, ellipsePts(0, 0, r * r0, r * r0 * 0.8, 0, 48), true); hair(c); ctx.stroke(); }
  if (lit) for (let k = 0; k < 3; k++) {
    const s = spring(TT, cu.led + k * 0.14, { k: 50, damp: 0.9 });
    if (s > 0.01) { facePath(fpG, ellipsePts(0, 0, 430 + k * 60 + s * 40, (430 + k * 60 + s * 40) * 0.8, 0, 56), true); hair(k === 0 ? PAL.edge : PAL.inner); ctx.stroke(); }
  }
  // the base: two stacked plates dropping in
  const d1 = (1 - sp(cu.base + 0.1, 160, 0.6)) * 420, d2 = (1 - sp(cu.base + 0.28, 160, 0.6)) * 420;
  isoBox(-260, -200, d1, 520, 400, 28, { r: 40 });
  const zt = 28 + 6 + 16;
  isoBox(-246, -186, 34 + d2, 492, 372, 16, { r: 34 });
  // LED on the front lip
  const lfp = faceOf([-260, 200, 28 + d1], [1, 0, 0], [0, 0, -1]);
  faceEll(lfp, 260, 14, 6, 6, lit ? { fill: PAL.accent } : { fill: PAL.face, stroke: PAL.edge });
  const top = faceOf([-246, -186, zt + d2], [1, 0, 0], [0, 1, 0]);
  // three slots on the top face, a doc rack behind them
  const SLOT = [{ u: 40, c: LC.coral }, { u: 195, c: LC.green }, { u: 350, c: LC.blue }];
  if (TT > cu.base + 0.6) for (const s of SLOT) faceRR(top, s.u, 230, 104, 104, 16);
  // docs stand in the back row, flying in from the right
  const DOCN = ['開訓手冊', 'API 規格', '欄位草稿'];
  for (let i = 0; i < 3; i++) {
    const t0 = cu.docsIn + i * 0.28;
    if (TT < t0) continue;
    const s = spring(TT, t0, { k: 80, damp: 0.78 });
    const ex = -246 + 60 + i * 150, ey = -150, ez = zt;
    const px = ex + (1 - s) * 420, pz = ez + (1 - s) * 200;
    chipPanel(px, ey, pz, 112, 84, PAL.face, DOCN[i], PAL.text, 8);
  }
  // the blocks drop into the slots
  for (let i = 0; i < 3; i++) {
    const t0 = cu.blocksIn + i * 0.4;
    if (TT < t0) continue;
    const s = spring(TT, t0, { k: 120, damp: 0.6 });
    const x = -246 + SLOT[i].u + 4, y = -186 + 234, z = zt + (1 - s) * 300;
    const S = isoBox(x, y, z, 96, 96, 56, { r: 14, fill: SLOT[i].c, creaseC: '#ffffff55' });
    isoText(faceOf([x, y, z + 56], [1, 0, 0], [0, 1, 0]), BLOCKS[i].name, 48, 54, 17, { font: HANDF, weight: 600, color: '#ffffff', align: 'center' });
  }
}
function xiaoqing() {
  if (TT < cu.aha) return;
  const f = () => {
    const s = clamp(spring(TT, cu.aha, { k: 110, damp: 0.6 }), 0, 1.15);
    ctx.save(); ctx.globalAlpha = clamp((TT - cu.aha) / 0.2);
    drawAsset('xiaoqing_aha.png', 1400, 806 - 400 * s, 330, 400, { fit: 'contain' });
    ctx.restore();
  };
  if (DEFER) DEFER.push(f); else f();
}

function sceneAll() {
  calendar();
  windows();
  baseScene();
  xiaoqing();
  dialogueOverlay();
}
