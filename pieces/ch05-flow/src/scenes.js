// 三層流程圖（isometric 重繪）：Angular／Spring Boot／MySQL 三片平台，各四張卡，卡之間有箭頭。
const cu = TIMELINE.cues;
const HANDF = '"Noto Sans TC", "Microsoft JhengHei", "PingFang TC", sans-serif';
const LC = { coral: '#ff6f61', green: '#4caf50', blue: '#2f80ed', gold: '#ffd54a' };
const sp = (t0, k = 150, d = 0.6) => spring(TT, t0, { k, damp: d });
const PW = 300, GAP = 70, PH = 560, X0 = -(3 * PW + 2 * GAP) / 2;
const COLS = [
  { x: X0, name: '前端 Angular', c: LC.coral, t: cu.s1, cards: ['開團頁面', '點餐表單', '分帳明細', '匯出按鈕'] },
  { x: X0 + PW + GAP, name: '後端 Spring Boot', c: LC.green, t: cu.s2, cards: ['GroupController', 'OrderController', 'SplitService', 'ExportService'] },
  { x: X0 + 2 * (PW + GAP), name: '資料庫 MySQL', c: LC.blue, t: cu.s3, cards: ['groups', 'menu_items', 'order_items', 'orders'] },
];
const CW = 250, CH = 96, ROWT = [cu.r1, cu.r2, cu.r3, cu.r4];
const cardZ = (ri) => PH - 130 - ri * (CH + 18) - CH;   // z of card bottom, top row first
function sceneFlow() {
  setIso({ ox: 960, oy: 810, u: 0.74 });
  COLS.forEach((col, ci) => {
    const s = sp(col.t, 120, 0.7); if (s <= 0.01) return;
    const dz = (1 - s) * 500;
    isoPanelY(col.x, 0, dz, PW, PH, 18, { r: 16 });
    isoPanelY(col.x, -4, dz + PH - 84, PW, 84, 8, { r: 12, fill: col.c });
    isoText(faceOf([col.x, 10, dz + PH - 8], [1, 0, 0], [0, 0, -1]), col.name, PW / 2, 52, 28, { font: HANDF, weight: 700, color: '#fff', align: 'center' });
    col.cards.forEach((txt, ri) => {
      const cs = sp(ROWT[ri], 150, 0.55); if (cs <= 0.01) return;
      const split = ri === 2 && ci === 1;
      const pop = (split && TT >= cu.click) ? 40 * sp(cu.click, 160, 0.5) * (1 - sp(cu.drag + 0.5, 90, 0.8)) : 0;
      const cx = col.x + (PW - CW) / 2, z = dz + cardZ(ri) + (1 - cs) * 160;
      isoPanelY(cx, -12 - pop, z, CW, CH, 8, { r: 10, fill: split ? LC.gold : undefined });
      isoText(faceOf([cx, -4 - pop, z + CH], [1, 0, 0], [0, 0, -1]), txt, CW / 2, CH / 2 + 9, ci === 1 ? 24 : 30, { font: HANDF, weight: 700, color: PAL.text, align: 'center' });
    });
  });
  const as = clamp(sp(cu.arrows, 80, 0.9));
  if (as > 0.02) {
    for (let ri = 0; ri < 4; ri++) {
      const z = cardZ(ri) + CH / 2;
      [0, 1].forEach((ci) => {
        const xa = COLS[ci].x + PW + 6, xb = COLS[ci + 1].x - 6, xe = lerp(xa, xb, as);
        line3([[xa, -14, z], [xe, -14, z]], PAL.edge, 3);
        if (as > 0.95) { line3([[xb - 16, -14, z + 10], [xb, -14, z], [xb - 16, -14, z - 10]], PAL.edge, 3); line3([[xa + 16, -14, z + 10], [xa, -14, z], [xa + 16, -14, z - 10]], PAL.edge, 3); }
      });
    }
  }
  // cursor: clicks the split card, drags it a little, later hovers it for the comment
  const P0 = iso(COLS[1].x + PW / 2 + 40, -12, cardZ(2) + 30);
  const f = () => {
    let cx, cy, a = 1;
    if (TT < cu.click - 0.9) { a = clamp((TT - (cu.click - 1.2)) / 0.3); cx = P0[0] + 160 * (1 - ev(cu.click - 1.2, 0.9)); cy = P0[1] + 120 * (1 - ev(cu.click - 1.2, 0.9)); }
    else { cx = P0[0]; cy = P0[1]; if (TT > cu.cmt - 0.6) { a = clamp(1 - (TT - (cu.cmt + 0.5)) / 0.4); } }
    if (a <= 0.01) return;
    ctx.save(); ctx.globalAlpha = a; ctx.translate(cx, cy); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 30); ctx.lineTo(8, 23); ctx.lineTo(15, 38); ctx.lineTo(21, 35); ctx.lineTo(14, 21); ctx.lineTo(24, 20); ctx.closePath();
    ctx.fillStyle = '#222'; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
  };
  if (DEFER) DEFER.push(f); else f();
  // comment pin + bubble beside the split card
  if (TT >= cu.cmt) {
    const pin = iso(COLS[1].x + PW - 20, -12, cardZ(2) + CH + 20);
    const s = sp(cu.cmt, 170, 0.5), b = sp(cu.bubble, 140, 0.6);
    const g = () => {
      ctx.save(); ctx.translate(pin[0], pin[1]); ctx.scale(s, s);
      ctx.beginPath(); ctx.arc(0, 0, 26, 0, Math.PI * 2); ctx.fillStyle = LC.blue; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.font = `700 20px ${HANDF}`; ctx.textAlign = 'center'; ctx.fillText('SH', 0, 7);
      ctx.restore();
      if (b > 0.02) {
        ctx.save(); ctx.translate(pin[0] + 44, pin[1] - 34 - (1 - b) * 20); ctx.globalAlpha = clamp(b);
        ctx.beginPath(); ctx.roundRect(0, -60, 360, 120, 18); ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = PAL.edge; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = PAL.sub || PAL.edge; ctx.font = `500 20px ${HANDF}`; ctx.textAlign = 'left'; ctx.fillText('SplitService（核心）', 18, -22);
        ctx.fillStyle = LC.blue; ctx.font = `700 26px ${HANDF}`; ctx.fillText('@Claude', 18, 20);
        ctx.restore();
      }
    };
    if (DEFER) DEFER.push(g); else g();
  }
  // tag
  const ts = clamp(sp(cu.s1, 120, 0.8));
  const ft = () => { ctx.save(); ctx.globalAlpha = ts; ctx.font = `500 54px ${HANDF}`; ctx.fillStyle = PAL.text; ctx.textAlign = 'left'; ctx.fillText('資料流程圖', 110, 150); polyPath([[110, 100], [156, 100]], false); hair(PAL.edge); ctx.stroke(); ctx.restore(); };
  if (DEFER) DEFER.push(ft); else ft();
}
