// B 段開頭：isometric 側邊欄示意（插畫，不是真實 UI）。灰線白面，只有游標是深色重點。
const cu = TIMELINE.cues;
const HANDF = '"Noto Sans TC", "Microsoft JhengHei", "PingFang TC", sans-serif';
const WIN = { w: 520, h: 300, t: 14 };
function sceneOpen() {
  setIso({ ox: 960, oy: 700, u: 1.25 });
  const x = -260, y = 0;
  const z = (1 - spring(TT, cu.win, { k: 150, damp: 0.62 })) * 380;
  if (TT < cu.win) return;
  isoPanelY(x, y, z, WIN.w, WIN.h, WIN.t, { r: 16 });
  const fp = faceOf([x, y + WIN.t, z + WIN.h], [1, 0, 0], [0, 0, -1]);
  for (let k = 0; k < 3; k++) faceEll(fp, 22 + k * 16, 20, 4.5, 4.5, { stroke: PAL.inner });
  faceLine(fp, [[0, 40], [WIN.w, 40]], PAL.inner);
  faceLine(fp, [[196, 40], [196, WIN.h]], PAL.inner);
  // main area: placeholder lines + empty input bar
  [[220, 80, 200], [220, 108, 140], [220, 136, 170]].forEach(([u, v, w]) => faceRR(fp, u, v, w, 12, 6));
  faceRR(fp, 214, WIN.h - 52, WIN.w - 232, 32, 16);
  // sidebar rows appear in a wave
  const ROWS = ['新增', '搜尋', '專案', '成品', '排程任務'];
  ROWS.forEach((r, i) => {
    const s = spring(TT, cu.rows + i * 0.08, { k: 200, damp: 0.7 });
    if (s <= 0.02) return;
    const v = 58 + i * 38, hot = i === 2 && TT >= cu.click1;
    faceRR(fp, 14, v, 168 * s, 30, 15, { stroke: hot ? PAL.edge : PAL.inner, fill: hot ? '#f2f2f4' : PAL.face });
    if (s > 0.8) isoText(fp, r, 36, v + 21, 15, { font: HANDF, weight: 500, color: PAL.text });
    faceEll(fp, 26, v + 15, 4, 4, { stroke: PAL.edge });
  });
  // the "+ 建立新專案" button pops under the row
  const bs = spring(TT, cu.btn, { k: 200, damp: 0.55 });
  if (bs > 0.02) {
    const pressed = TT >= cu.click2 && TT < cu.click2 + 0.18;
    faceSlab(fp, 14, 252, 168 * Math.min(bs, 1.05), 34, pressed ? 2 : 6, { r: 17, fill: PAL.face });
    if (bs > 0.8) isoText(fp, '+ 建立新專案', 98, 274, 15, { font: HANDF, weight: 600, color: PAL.text, align: 'center' });
  }
  // the new-project card rises out of the window
  const cs = spring(TT, cu.card, { k: 140, damp: 0.62 });
  if (cs > 0.02) {
    const cx0 = x + 226, cz = z + WIN.h - 70 - 190 + (1 - cs) * -40;
    const S = isoPanelY(cx0, y + WIN.t + 2 + (1 - cs) * -10, cz, 270, 190, 12 * cs, { r: 14 });
    const cf = faceOf([cx0, y + WIN.t + 2 + (1 - cs) * -10 + 12 * cs, cz + 190], [1, 0, 0], [0, 0, -1]);
    if (cs > 0.7) {
      isoText(cf, '建立個人專案', 22, 34, 18, { font: HANDF, weight: 700, color: PAL.text });
      faceRR(cf, 22, 56, 226, 30, 8); faceRR(cf, 22, 100, 226, 52, 8);
      faceSlab(cf, 166, 158, 82, 24, 4, { r: 12, fill: PAL.accent, creaseC: PAL.accent });
    }
  }
  // the cursor (the one dark accent): to 專案, then to the button
  const rowT = [14 + 120, 58 + 2 * 38 + 15], btnT = [14 + 110, 252 + 17];
  const m1 = ev(cu.move1, 0.55), m2 = ev(cu.move2, 0.55);
  const start = [WIN.w + 30, 110];
  let p = [lerp(start[0], rowT[0], EZ.cubicOut ? EZ.cubicOut(m1) : m1), lerp(start[1], rowT[1], EZ.cubicOut ? EZ.cubicOut(m1) : m1)];
  if (TT >= cu.move2) p = [lerp(rowT[0], btnT[0], m2), lerp(rowT[1], btnT[1], m2)];
  if (TT >= cu.card) p = [p[0] + (TT - cu.card) * 30, p[1] + (TT - cu.card) * 20];
  const k = 1 - 0.18 * Math.max(kick(TT, cu.click1, { k: 400, damp: 0.5 }), kick(TT, cu.click2, { k: 400, damp: 0.5 }), 0);
  const arrow = [[0, 0], [0, 22], [6, 17], [11, 28], [15, 26], [10, 16], [18, 16]].map(([a, b]) => [p[0] + a * k, p[1] + b * k]);
  facePath(fp, arrow, true); ctx.fillStyle = PAL.accent; ctx.fill(); hair(PAL.face, 1.5); ctx.stroke();
}
