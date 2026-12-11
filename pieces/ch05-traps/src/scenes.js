// C 段：兩個陷阱的概念插畫（isometric）。陷阱 1 兩人同時下單搶寫入；陷阱 2 100 元均分三人差 1 元；解法整數分帳。
const cu = TIMELINE.cues;
const HANDF = '"Noto Sans TC", "Microsoft JhengHei", "PingFang TC", sans-serif';
const LC = { coral: '#ff6f61', green: '#4caf50', blue: '#2f80ed' };
const sp = (t0, k = 150, d = 0.6) => spring(TT, t0, { k, damp: d });
const T1 = cu.tag2 - 0.2, T2 = cu.tag3 - 0.2;   // beat changes
const drop = (t, t0, t1) => (t >= t0 && t < t1);
function label(fp, str, u, v, size, color = PAL.text, weight = 600) { isoText(fp, str, u, v, size, { font: HANDF, weight, color, align: 'center' }); }
function tagText(str, t0) {
  const a = clamp(sp(t0, 120, 0.8)); if (a <= 0.01) return;
  const f = () => { ctx.save(); ctx.globalAlpha = a; ctx.font = `500 54px ${HANDF}`; ctx.fillStyle = PAL.text; ctx.textAlign = 'left'; ctx.fillText(str, 110, 150); polyPath([[110, 100], [156, 100]], false); hair(PAL.edge); ctx.stroke(); ctx.restore(); };
  if (DEFER) DEFER.push(f); else f();
}
// ---------- beat 1: two people order at once, the DB writes collide
function beat1() {
  const out = sp(T1, 60, 0.9) * 700;      // slides away at the end of the beat
  if (out > 680) return;
  setIso({ ox: 900, oy: 560, u: 1.1 });
  const z0 = -out;
  tagText('陷阱 ①　兩人同時點餐', cu.tag1);
  // ground slab
  isoBox(-330, -150, z0, 700, 300, 14, { r: 26 });
  const zt = z0 + 14;
  // two people (cube bots) on the left, one rail each to the database
  [[-250, -90, 0.0], [-250, 60, 0.18]].forEach(([x, y, dt], i) => {
    const s = sp(cu.tag1 + 0.2 + i * 0.12, 150, 0.55);
    cubeBot(x, y, zt + (1 - s) * 260, 70, { key: 'p' + i, hop: cu.send + dt, look: 0 });
    isoBox(-190, y - 8, zt, 320, 16, 5, { r: 6 });   // rail
  });
  // the database: three stacked blue slabs
  const dbs = sp(cu.tag1 + 0.5, 140, 0.6);
  for (let k = 0; k < 3; k++) isoCyl(140, -15, zt + k * 44 + (1 - dbs) * 300, 70, 38, { fill: k === 2 ? LC.blue : PAL.face });
  // two orders sliding along the rails at the same moment, arriving together
  [[-90, 0.0], [60, 0.0]].forEach(([y], i) => {
    const q = clamp((TT - cu.send) / (cu.hit - cu.send));
    if (TT < cu.send || TT > cu.hit + 0.15) return;
    const x = lerp(-200, 90, EZ.io ? EZ.io(q) : q);
    isoPanelY(x, y - 4, zt + 6, 60, 40, 6, { r: 6, fill: LC.coral });
  });
  // collision: rings on the ground and a wrong total standing over the database
  if (TT >= cu.hit) for (let k = 0; k < 3; k++) {
    const s = spring(TT, cu.hit + k * 0.12, { k: 60, damp: 0.9 });
    facePath(faceOf([140, -15, zt + 0.5], [1, 0, 0], [0, 1, 0]), ellipsePts(0, 0, 100 + k * 40 + s * 30, (100 + k * 40 + s * 30) * 1, 0, 40), true); hair(k === 0 ? PAL.edge : PAL.inner); ctx.stroke();
  }
  if (TT >= cu.bad) {
    const s = sp(cu.bad, 150, 0.55);
    isoPanelY(60, 130, zt + 20 + (1 - s) * 140, 160, 90, 8, { r: 10 });
    const fp = faceOf([60, 138, zt + 110 + (1 - s) * 140], [1, 0, 0], [0, 0, -1]);
    label(fp, '合計 ¥ ?', 80, 36, 24, PAL.text, 700);
    accentX(fp, 80, 66);
  }
}
function accentX(fp, u, v) { faceLine(fp, [[u - 12, v - 12], [u + 12, v + 12]], PAL.accent, 4); faceLine(fp, [[u - 12, v + 12], [u + 12, v - 12]], PAL.accent, 4); }
// ---------- beat 2 & 3: 100 / 3, and the integer split
function beat23() {
  if (TT < T1 - 0.1) return;
  const inn = sp(T1 + 0.1, 70, 0.9), fixed = TT >= cu.tag3;
  const z0 = (1 - inn) * 600;
  setIso({ ox: 960, oy: 540, u: 1.1 });
  tagText(fixed ? '建議　整數分帳' : '陷阱 ②　均分金額', fixed ? cu.tag3 : cu.tag2);
  // the bill
  const bill = sp(cu.tag2 + 0.2, 150, 0.6);
  isoBox(-90, -250, z0 + (1 - bill) * 200, 180, 110, 16, { r: 14 });
  label(faceOf([-90, -250, z0 + 16 + (1 - bill) * 200], [1, 0, 0], [0, 1, 0]), '100 元', 90, 70, 34, PAL.text, 700);
  // three people's shares (plates)
  const Y0 = -150, XS = [-290, -90, 110];
  const amt = fixed ? ['34', '33', '33'] : ['33', '33', '33'];
  XS.forEach((x, i) => {
    const t0 = fixed ? cu.ints + i * 0.15 : cu.plates + i * 0.2;
    const s = sp(t0 - 0.6 > cu.split ? t0 : cu.split + i * 0.2, 150, 0.6);
    if (s <= 0.01) return;
    isoBox(x, Y0 + 130, z0 + 12 + (1 - s) * 220, 180, 120, 14, { r: 12, fill: fixed ? PAL.face : PAL.face });
    label(faceOf([x, Y0 + 130, z0 + 26 + (1 - s) * 220], [1, 0, 0], [0, 1, 0]), amt[i] + ' 元', 90, 72, 30, PAL.text, 600);
  });
  // sum row: 99 with the missing yuan marked, or 100 with a check
  const sum = fixed ? 100 : 99;
  if (fixed ? TT >= cu.ok : TT >= cu.miss) {
    const s = sp(fixed ? cu.ok : cu.miss, 150, 0.55);
    isoBox(-90, 190 + 50, z0 + (1 - s) * 200, 180, 90, 14, { r: 12, fill: PAL.face });
    label(faceOf([-90, 240, z0 + 14 + (1 - s) * 200], [1, 0, 0], [0, 1, 0]), '合計 ' + sum, 90, 56, 28, PAL.text, 700);
    if (!fixed) {   // the missing yuan: a dashed empty slot with the accent minus-one
      const f = () => {};
      faceRR(faceOf([200, 240, z0 + 14], [1, 0, 0], [0, 1, 0]), 0, 0, 80, 90, 12, { stroke: PAL.edge });
      label(faceOf([200, 240, z0 + 14], [1, 0, 0], [0, 1, 0]), '− 1', 40, 56, 30, PAL.accent, 700);
    } else {
      const fp = faceOf([210, 240, z0 + 14], [1, 0, 0], [0, 1, 0]);
      faceLine(fp, [[0, 40], [18, 62], [60, 14]], PAL.accent, 6);
    }
  }
  // the Spring Boot block that does the integer split (third beat)
  if (fixed) {
    const s = sp(cu.boot, 150, 0.55);
    isoBox(-290, -250, z0 + (1 - s) * 260, 150, 110, 70, { r: 14, fill: LC.green, creaseC: '#ffffff66' });
    label(faceOf([-290, -250, z0 + 70 + (1 - s) * 260], [1, 0, 0], [0, 1, 0]), 'Spring Boot', 75, 62, 20, '#fff', 700);
  }
}
function sceneTraps() { beat1(); beat23(); }
