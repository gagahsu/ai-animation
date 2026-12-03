const Q = PAL16;
const COL = {
  bgDark: '#121629',
  bgMid: '#1d264a',
  winBg: '#161e3a',
  winDark: '#0e1428',
  cream: '#f4f0e6',
  muted: '#aebbd9',
  gold: '#f6d64a',
  fe: '#ff6b4a',
  feSoft: '#ff9f87',
  be: '#4caf50',
  beSoft: '#8be08e',
  db: '#2e8bff',
  dbSoft: '#82bcff',
  claude: '#e07a5f',
};

const beatN = () => Math.floor(TT / BEAT + 1e-6);


// ---- Timed captions (faster-whisper segment windows on voice/voice.wav; text is the approved script)
const CR = COL.cream, GD = COL.gold;
const CAPTIONS = [
  [0.50, 7.30, [['拿到 Markdown 手冊後，小晴做了一個很聰明的動作：在側邊欄開一個', CR], ['「新對話」', GD], ['，', CR]]],
  [7.30, 13.60, [['把不同任務分開，避免舊訊息干擾 AI，也避免重複消耗額度。', CR]]],
  [13.60, 21.50, [['接著她把剛轉好的手冊 .md 檔拖進來，套用了高手都在用的', CR], ['「五要素提問公式」', GD], ['——', CR]]],
  [21.50, 27.40, [['背景、任務目標、具體要求、驗證方法、輸出格式：', GD]]],
  [27.40, 33.20, [['背景', GD], ['：我是零基礎全端班學員，使用 Windows 電腦。', CR]]],
  [33.20, 41.50, [['任務目標', GD], ['：請根據這份手冊，幫我整理 Angular、Spring Boot 和 MySQL 的環境安裝順序。', CR]]],
  [41.50, 47.30, [['具體要求', GD], ['：標出新手最容易裝錯的步驟與版本地雷。', CR]]],
  [47.30, 54.50, [['驗證方法', GD], ['：每個軟體裝完後，給我一行可以在終端機測試是否成功的指令。', CR]]],
  [54.50, 59.90, [['輸出格式', GD], ['：用條列式檢查清單（Checklist）呈現。', CR]]],
  [59.90, 64.70, [['按下送出後，Claude 立刻整理出一份超清楚的安裝指南，', CR]]],
  [64.70, 68.60, [['小晴只要在同一個視窗往下追問細節就好。', CR]]],
  [68.60, 72.90, [['最後，第一階段有四個一定要記住的', CR], ['聊天鐵則', GD], ['：', CR]]],
  [72.90, 79.10, [['① 一次把需求說清楚', GD], ['：不要像傳 LINE 一樣一句一句分開發，', CR]]],
  [79.10, 84.00, [['因為每發一次，AI 都要重讀整串對話，非常浪費額度。', CR]]],
  [84.00, 90.70, [['② 單一對話不要拖太長', GD], ['：對話太長，早期的重點容易被遺忘。', CR]]],
  [90.70, 94.40, [['③ 對話中途不要隨便切換模型', GD], ['：', CR]]],
  [94.40, 98.40, [['Claude 有內建快取（Cache）幫你省運算資源，', CR]]],
  [98.40, 102.00, [['中途換模型會讓快取失效、重新計費。', CR]]],
  [102.00, 105.00, [['④ 留意使用額度限制', GD], ['：', CR]]],
  [105.00, 108.40, [['Claude 有「每 5 小時」與「每週」的用量上限，', CR]]],
  [108.40, 113.00, [['把好鋼用在刀口上，才不會寫扣寫到一半被迫休息。', CR]]],
  [113.00, 999, []],
];


// ---- Shared helper: draw crisp CJK text with pixel drop shadow on high-res canvas
function zhText(str, x, y, size, color, o = {}) {
  ctx.save();
  ctx.font = `${o.weight ?? 900} ${size}px ${HAND}`;
  ctx.textAlign = o.align ?? 'left';
  ctx.textBaseline = o.base ?? 'top';
  if (o.shadow !== false) {
    ctx.fillStyle = '#090d1a';
    ctx.fillText(str, Math.round(x + 4), Math.round(y + 4));
  }
  ctx.fillStyle = color;
  ctx.fillText(str, Math.round(x), Math.round(y));
  ctx.restore();
}

// Draw rich colored spans on a single line (auto-wraps cleanly if > maxW)
function drawRichCaption(spans, x, y, maxW, size = 35) {
  ctx.save();
  ctx.font = `700 ${size}px ${HAND}`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  // Flatten into characters with color so CJK wraps cleanly at maxW
  const chars = [];
  for (const [txt, col] of spans) for (const ch of txt) chars.push([ch, col]);
  const lines = [[]];
  let curW = 0;
  for (const item of chars) {
    const cw = ctx.measureText(item[0]).width;
    if (curW + cw > maxW && lines[lines.length - 1].length > 0) {
      lines.push([]);
      curW = 0;
    }
    lines[lines.length - 1].push(item);
    curW += cw;
  }
  const lh = size * 1.42;
  const startY = y - ((lines.length - 1) * lh) / 2;
  lines.forEach((line, li) => {
    let cx = x;
    const cy = startY + li * lh;
    for (const [ch, col] of line) {
      const cw = ctx.measureText(ch).width;
      ctx.fillStyle = '#090d1a';
      ctx.fillText(ch, Math.round(cx + 3), Math.round(cy + 3));
      ctx.fillStyle = col;
      ctx.fillText(ch, Math.round(cx), Math.round(cy));
      cx += cw;
    }
  });
  ctx.restore();
}

// Pixel-stepped RPG window frame in screen coords (using 6px pixel grid)
function rpgWindowScreen(x, y, w, h, o = {}) {
  const G = 6;
  const px = Math.round(x / G), py = Math.round(y / G), pw = Math.round(w / G), ph = Math.round(h / G);
  withGrid(G, () => {
    pixBox(px, py, pw, ph, {
      bg: o.bg ?? COL.winBg,
      edge: o.edge ?? COL.cream,
      shadow: o.shadow ?? '#070912',
    });
  });
}


// ---- Shared pixel world background for Ch 4 (320x180 low-res): night sky, stars, ground strip, HUD
function drawBG4(accentColor = Q.purple, hudLabel = '* PROMPT QUEST') {
  pgrad(0, 0, 320, 146, [Q.ink, Q.ink, Q.night, accentColor], { ease: (u) => u * u });
  for (let i = 0; i < 30; i++) {
    const R = RNG('sky4', i), sx = R.i(4, 315), sy = R.i(18, 140);
    if ((B + i * 5) % 15 === 0) continue;
    if (i % 7 === 0 && (B + i) % 8 < 4) sprite(SPR.twinkle, { a: Q.sky, b: Q.white }, sx - 1, sy - 1);
    else pset(sx, sy, i % 4 === 0 ? Q.yellow : Q.white);
  }
  prect(0, 146, 320, 34, Q.ink);
  prect(0, 146, 320, 1, Q.slate);
  pixBox(8, 3, 304, 13, { bg: COL.winDark, edge: COL.cream, shadow: '#070912' });
  pixText(hudLabel, 14, 6, Q.yellow, { shadow: Q.ink });
  pixText('CH 4', 194, 6, Q.grey);
  pixBox(251, 5, 34, 9, { bg: Q.ink, edge: COL.cream });
  prect(253, 7, Math.max(2, Math.round(30 * clamp(TT / DURATION))), 5, Q.yellow);
  pixText('LV02', 288, 6, Q.lime);
}

// small helpers
const SHIELD = [
  'bbbbbbbbbbb', 'baaaaaaaaab', 'baaaabaaaab', 'baaabbbaaab', 'baaaabaaaab', 'baaaaaaaaab', 'baaaaaaaaab',
  '.baaaaaaab.', '.baaaaaaab.', '..baaaaab..', '...baaab...', '....bab....', '.....b.....',
];
const SHIELD_COL = { a: '#aebbd9', b: Q.yellow };
const SHIELD_DIM = { a: '#3a4468', b: '#5a5a70' };
const INK_ON_PAPER = '#2a2033', PAPER = '#f4f0e6', PAPER_EDGE = '#7a4a2a';
const FE_D = '#d9482b', BE_D = '#2f8f3a', DB_D = '#1f6fd1';   // tech-layer colours, darkened to read on paper

// typed rich text (no wrap, no shadow) in screen coords; spans = [[text, colour], ...]; count = glyphs shown
function zhRich(spans, x, y, size, count, o = {}) {
  ctx.save();
  ctx.font = `${o.weight ?? 700} ${size}px ${HAND}`;
  ctx.textBaseline = 'top'; ctx.textAlign = 'left';
  // wrap: lay every glyph out first (whole line), so the break and the vertical centring do not move while typing
  const glyphs = []; let cx = 0, line = 0;
  for (const [txt, col] of spans) for (const ch of txt) {
    const w = ctx.measureText(ch).width;
    if (o.maxW && cx + w > o.maxW) { cx = 0; line++; }
    glyphs.push([ch, col, cx, line]); cx += w;
  }
  const lh = size * 1.2, y0 = y - (o.maxW ? line * lh * 0.5 : 0);
  let n = Math.floor(count);
  for (const [ch, col, gx, gl] of glyphs) {
    if (n-- <= 0) break;
    ctx.fillStyle = col; ctx.fillText(ch, Math.round(x + gx), Math.round(y0 + gl * lh));
  }
  ctx.restore();
}
const richLen = (spans) => spans.reduce((a, [t]) => a + [...t].length, 0);

// the three-inventory bar used by the shield scenes (low-res). filled = number of slots lit; active = slot index (0-based) or -1
const SLOT_LABELS = ['一次說清楚', '對話別拖長', '不亂換模型', '注意額度條'];
function drawInventory(filled, active, y = 113) {
  for (let i = 0; i < 4; i++) {
    const x = 12 + i * 75, on = i < filled, act = i === active;
    pixBox(x, y, 71, 22, { bg: on ? '#22315c' : COL.winDark, edge: act ? Q.yellow : (on ? COL.cream : Q.slate), shadow: '#070912' });
    sprite(SHIELD, on ? SHIELD_COL : SHIELD_DIM, x + 6, y + 4);
    pixText(String(i + 1), x + 24, y + 4, on ? Q.yellow : Q.slate, { scale: 2 });
  }
}
function drawInventoryLabels(filled, y = 113) {
  for (let i = 0; i < 4; i++) {
    zhText(SLOT_LABELS[i], (12 + i * 75 + 47) * 6, (y + 11) * 6, 24, i < filled ? COL.gold : COL.muted, { align: 'center', shadow: false, base: 'middle' });
  }
}

// ---- idle life: a sweeping shimmer on a rect (low-res) and drifting sparks over everything (screen px)
function shimmer(x, y, w, h, col = '#ffffff55') {
  const sx = x + ((B * 4) % (w + 16)) - 8, x0 = Math.max(x, sx), x1 = Math.min(x + w, sx + 4);
  if (x1 > x0) prect(x0, y, x1 - x0, h, col);
}
function lifeSparks() {
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  for (let i = 0; i < 7; i++) {
    if ((B + i * 3) % 7 > 4) continue;
    const x = 130 + ((i * 263 + B * 11) % 1620), y = 130 + (((i * 131 - B * 16) % 660) + 660) % 660, s = 6;
    ctx.fillStyle = i % 2 ? '#f6d64a' : '#f4f0e6';
    ctx.fillRect(x - s * 0.5, y - s * 1.5, s, s * 3); ctx.fillRect(x - s * 1.5, y - s * 0.5, s * 3, s);
  }
  ctx.restore();
}

let TEACHER_FILE = null;
// ---- Shared Bottom RPG Portrait + Dialogue Box (DEFER high-res overlay)
function drawRPGDialogueOverlay(zoneLabel) {
  pixDefer(() => {
    lifeSparks();
    // Top HUD Chinese zone badge (clear of "* FULLSTACK RPG" which ends at x=624)
    zhText(zoneLabel, 668, 36, 22, COL.cream, { weight: 700 });

    // Bottom Portrait Frame (x=56, y=858, 196x196)
    rpgWindowScreen(56, 858, 196, 196, { bg: '#1b264d', edge: COL.gold });
    // Narrator portrait: teacher 小鶴 (expression follows the narration beat)
    const TEACHER_BEATS = [
      [0.0, 2.6, 'teacher_intro_bust.png'],     // wave: back again
      [2.6, 21.9, 'teacher_present_bust.png'],  // new chat, five-element formula intro
      [21.9, 27.4, 'teacher_point_bust.png'],   // the five names
      [27.4, 59.8, 'teacher_present_bust.png'], // filling the slip
      [59.8, 68.4, 'teacher_nod_bust.png'],     // Claude answers
      [68.4, 73.0, 'teacher_point_bust.png'],   // four rules
      [73.0, 112.9, 'teacher_present_bust.png'],// the shields
      [112.9, 999, 'teacher_nod_bust.png'],     // all equipped
    ];
    const portraitFile = (TEACHER_BEATS.find(([a, b]) => TT >= a && TT < b) || TEACHER_BEATS[0])[2];

    // The face is drawn AFTER the screen post (scanlines + dithered vignette): the portrait sits in the
    // bottom-left corner, where the vignette's Bayer dither would otherwise checker the face.
    TEACHER_FILE = portraitFile;
    if (!STYLE.__teacherPost) {
      const origPost = STYLE.post;
      STYLE.post = function () {
        origPost.apply(this, arguments);
        if (!TEACHER_FILE) return;
        ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.beginPath(); ctx.rect(64, 866, 180, 152); ctx.clip();
        drawAsset(TEACHER_FILE, 64, 866, 180, 152, { fit: 'contain' });
        ctx.restore();
        TEACHER_FILE = null;
      };
      STYLE.__teacherPost = true;
    }

    // Portrait nameplate bar
    withGrid(6, () => {
      prect(10, 169, 31, 6, COL.winDark);
      prect(10, 169, 31, 1, COL.gold);
    });
    zhText('小鶴 老師 LV.99', 154, 1027, 18, COL.gold, { align: 'center', shadow: false });

    // Right Dialogue Window (x=272, y=858, w=1592, h=196)
    rpgWindowScreen(272, 858, 1592, 196, { bg: COL.winDark, edge: COL.cream });

    // Speaker tag tab on top-left of dialogue box
    withGrid(6, () => {
      pixBox(49, 140, 34, 7, { bg: COL.gold, edge: Q.ink });
    });
    zhText('CH.04 旁白', 396, 848, 20, '#0e1428', { align: 'center', shadow: false });

    // Active caption line
    const active = CAPTIONS.find(([t0, t1]) => TT >= t0 && TT < t1) || CAPTIONS[CAPTIONS.length - 1];
    if (active) drawRichCaption(active[2], 316, 960, 1510, 34);

    // Blinking pixel down-arrow cursor at bottom-right
    if (B % 6 < 4) {
      withGrid(6, () => {
        prect(303, 169, 5, 1, Q.yellow);
        prect(304, 170, 3, 1, Q.yellow);
        prect(305, 171, 1, 1, Q.yellow);
      });
    }
  });
}


// =====================================================================
//  SCENES — ch04-prompt-formula (320x180 low-res, 6 px per pixel; Chinese text in DEFER)
// =====================================================================
const eo = (u) => 1 - (1 - u) * (1 - u) * (1 - u);
const xq = (name, x, y, w, h) => drawAsset(name, x, y, w, h, { fit: 'contain' });

// ---------------------------------------------------------------------
//  SCENE 1 (0 - 13.3s): open a NEW CHAT, keep tasks apart
// ---------------------------------------------------------------------
function scene01NewChat() {
  const cu = TIMELINE.cues, clicked = TT >= cu.newClick;
  const msgs = ['HELP??', 'WHY', 'ERR!!', 'NO', 'AGAIN', 'WHAT?'];
  const tok = clicked ? 0.06 + 0.04 * ev(cu.newClick + 0.5, 6) : 0.05 + 0.9 * ev(0.8, cu.newClick - 0.8);
  const slideT = ev(cu.newClick, 0.55);
  lowres(ERA_RES[0], () => {
    drawBG4(Q.purple);
    // sidebar
    pixBox(12, 22, 56, 112, { bg: COL.winBg, edge: COL.cream, shadow: '#070912' });
    pixText('CHATS', 18, 26, Q.yellow);
    const shift = Math.round(12 * eo(ev(cu.newClick, 0.3)));
    for (let i = 0; i < 4; i++) pixBox(16, 38 + i * 12 + shift, 48, 10, { bg: COL.winDark, edge: Q.slate });
    if (clicked) pixBox(16, 38, 48, 10, { bg: Q.yellow, edge: Q.white });
    const btnHit = clicked && TT < cu.newClick + 0.35;
    pixBox(16, 120, 48, 12, { bg: btnHit ? Q.yellow : '#22315c', edge: btnHit ? Q.white : Q.yellow });
    pixText('+ NEW', 22, 124, btnHit ? Q.ink : Q.yellow);
    // chat window
    pixBox(74, 22, 148, 112, { bg: COL.winBg, edge: COL.cream, shadow: '#070912' });
    ctx.save(); ctx.beginPath(); ctx.rect(75, 23, 146, 88); ctx.clip();
    if (!clicked || slideT < 1) {
      for (let i = 0; i < 6; i++) {
        const t0 = 0.8 + i * 0.8; if (TT < t0) continue;
        const pop = Math.round(6 * (1 - ev(t0, 0.25)));
        const drop = clicked ? Math.round(130 * slideT * slideT) : 0;
        const w = 46 + (i * 17) % 40, x = i % 2 ? 214 - w - 4 : 80;
        pixBox(x, 27 + i * 14 + pop + drop, w, 10, { bg: i % 2 ? '#3a2848' : '#22315c', edge: i % 3 === 0 ? Q.red : Q.slate });
        pixText(msgs[i], x + 4, 30 + i * 14 + pop + drop, i % 3 === 0 ? Q.pink : Q.grey);
      }
    }
    if (clicked && TT > cu.newClick + 0.5) {
      const k = TT - cu.newClick - 0.5;
      pixText('NEW CHAT', 148, 64, Q.yellow, { align: 'center', scale: 2, count: Math.floor(k * 14), cursor: true });
      for (let i = 0; i < 3; i++) if ((B + i * 3) % 9 < 5) sprite(SPR.twinkle, { a: Q.sky, b: Q.white }, 100 + i * 46, 40 + (i % 2) * 40);
    }
    ctx.restore();
    // token load bar
    pixText('TOKENS', 80, 114, Q.grey);
    prect(76, 111, 144, 1, Q.slate);
    pixBox(80, 122, 136, 8, { bg: Q.ink, edge: COL.cream });
    prect(82, 124, Math.max(1, Math.round(132 * tok)), 4, tok > 0.7 ? Q.red : tok > 0.4 ? Q.orange : Q.yellow);
    // three separate task chats (right)
    const tcol = [Q.pink, Q.yellow, Q.ice];
    for (let i = 0; i < 3; i++) {
      const t0 = [cu.task1, cu.task2, cu.task3][i]; if (TT < t0) continue;
      const k = popS(t0), h = Math.round(24 * k);
      pixBox(232, 22 + i * 28, 78, Math.max(4, h), { bg: COL.winBg, edge: tcol[i], shadow: '#070912' });
      if (k > 0.8) { prect(236, 28 + i * 28, 40, 3, tcol[i]); prect(236, 34 + i * 28, 56, 2, Q.slate); prect(236, 38 + i * 28, 30, 2, Q.slate); }
    }
  });
  pixDefer(() => {
    const items = ['作業除錯', '求職自傳', '環境安裝', '雜問'];
    for (let i = 0; i < 4; i++) zhText(items[i], 108, (38 + i * 12 + 5) * 6 + Math.round(12 * eo(ev(cu.newClick, 0.3))) * 6, 24, COL.cream, { base: 'middle', shadow: false, weight: 700 });
    if (clicked) zhText('新對話', 108, (38 + 5) * 6, 24, '#14101e', { base: 'middle', shadow: false, weight: 900 });
    const names = ['作業除錯', '求職自傳', '環境安裝'];
    for (let i = 0; i < 3; i++) {
      const t0 = [cu.task1, cu.task2, cu.task3][i];
      if (TT >= t0 + 0.25) zhText(names[i], 1428, (22 + i * 28) * 6 + 100, 30, COL.cream, { shadow: false });
    }
    if (TT > 1.5) {
      ctx.save(); ctx.beginPath(); ctx.rect(1560, 620, 280, 208); ctx.clip();
      xq(TT < cu.newClick + 0.6 ? 'xiaoqing_panic.png' : 'xiaoqing_aha.png', 1590, 620 + Math.round(3 * Math.sin(TT * 3)), 220, 206);
      ctx.restore();
    }
  });
  drawRPGDialogueOverlay('新對話：任務分開，不互相干擾');
}

// ---------------------------------------------------------------------
//  SCENE 2 (13.3 - 59.8s): the ORDER SLIP — five fields, filled and stamped one by one
// ---------------------------------------------------------------------
const FIELDS = [
  { zh: '背景', n: 'n1', t0: 'f1', t1: 'f1e', spans: [['我是零基礎全端班學員，使用 Windows 電腦。', INK_ON_PAPER]] },
  { zh: '任務目標', n: 'n2', t0: 'f2', t1: 'f2e', spans: [['請根據這份手冊，幫我整理 ', INK_ON_PAPER], ['Angular', FE_D], ['、', INK_ON_PAPER], ['Spring Boot', BE_D], [' 和 ', INK_ON_PAPER], ['MySQL', DB_D], [' 的環境安裝順序。', INK_ON_PAPER]] },
  { zh: '具體要求', n: 'n3', t0: 'f3', t1: 'f3e', spans: [['標出新手最容易裝錯的步驟與版本地雷。', INK_ON_PAPER]] },
  { zh: '驗證方法', n: 'n4', t0: 'f4', t1: 'f4e', spans: [['每個軟體裝完後，給我一行可以在終端機測試是否成功的指令。', INK_ON_PAPER]] },
  { zh: '輸出格式', n: 'n5', t0: 'f5', t1: 'f5e', spans: [['用條列式檢查清單（Checklist）呈現。', INK_ON_PAPER]] },
];
const FILE_SPR = ['aaaaaa..', 'abbbbaa.', 'abbbbbba', 'abccccba', 'abbbbbba', 'abccccba', 'abbbbbba', 'abbbbbba', 'aaaaaaaa'];
function scene02Slip() {
  const cu = TIMELINE.cues;
  const dx = -Math.round(240 * (1 - eo(ev(cu.slipIn, 0.7))));
  const rowY = (i) => 36 + i * 19;
  lowres(ERA_RES[1], () => {
    drawBG4(Q.purple);
    pixBox(12 + dx, 22, 220, 112, { bg: PAPER, edge: PAPER_EDGE, shadow: '#070912' });
    prect(14 + dx, 24, 216, 10, '#e8dcc0'); shimmer(14 + dx, 24, 216, 10, '#ffffff88');
    pixText('ORDER SLIP NO.001', 18 + dx, 26, Q.brown);
    let done = 0;
    for (let i = 0; i < 5; i++) {
      const F = FIELDS[i], y = rowY(i), t0 = cu[F.t0], t1 = cu[F.t1], named = TT >= cu[F.n];
      const active = TT >= t0 && TT < t1 + 0.3;
      if (active) { prect(65 + dx, y, 164, 17, '#fff3c4'); shimmer(65 + dx, y, 164, 17); }
      pixBox(16 + dx, y + 1, 46, 15, { bg: named ? Q.yellow : '#e8dcc0', edge: PAPER_EDGE });
      if (!named) pixText('?', 36 + dx, y + 6, Q.grey);
      for (let x = 68; x < 200; x += 4) if (TT < t0) prect(x + dx, y + 15, 2, 1, '#c9bd9c');
      if (TT >= t1) {
        done++;
        const r = Math.max(1, Math.round(7 * popS(t1)));
        pcircle(218 + dx, y + 8, r, Q.yellow);
        if (r >= 6) { pline(214 + dx, y + 8, 217 + dx, y + 11, Q.brown); pline(217 + dx, y + 11, 223 + dx, y + 4, Q.brown); }
      }
    }
    // the .md manual flies into the slip's attachment slot
    const f = ev(cu.mdDrag, cu.mdLand - cu.mdDrag), fx = Math.round(250 + (206 - 250) * eo(f)), fy = Math.round(78 + (24 - 78) * eo(f) - Math.sin(f * Math.PI) * 14);
    if (TT >= cu.mdDrag - 0.4) sprite(FILE_SPR, { a: Q.ink, b: Q.white, c: Q.sky }, TT >= cu.mdLand ? 214 + dx : fx, TT >= cu.mdLand ? 24 : fy);
    if (TT >= cu.mdLand && TT < cu.mdLand + 0.3) pglow(218 + dx, 28, 2, 9, Q.yellow, 0.6);
  });
  pixDefer(() => {
    const dxs = dx * 6;
    for (let i = 0; i < 5; i++) {
      const F = FIELDS[i], y = rowY(i);
      if (TT >= cu[F.n]) zhText(F.zh, 96 + dxs + 138, (y + 8) * 6 + 6, 32, INK_ON_PAPER, { align: 'center', base: 'middle', shadow: false, weight: 900 });
      const t0 = cu[F.t0], t1 = cu[F.t1];
      if (TT >= t0) { const cnt = richLen(F.spans) * ev(t0 + 0.15, Math.max(0.5, t1 - t0 - 0.9)); zhRich(F.spans, 66 * 6 + dxs + 12, (y + 8) * 6 - 11, 28, cnt, { maxW: 860 }); }
    }
    if (TT >= cu.mdLand) zhText('手冊.md', 195 * 6 + dxs, 24 * 6 + 4, 24, '#7a4a2a', { align: 'right', shadow: false });
    if (TT >= cu.aha) {
      zhText('五要素提問公式', 1636, 150, 42, COL.gold, { align: 'center' });
      zhText('＝ 一張手搖飲點單單', 1636, 206, 30, COL.cream, { align: 'center' });
      const bob = Math.round(3 * Math.sin(TT * 3));
      const alt = Math.floor(TT / 1.2) % 2;
      const pose = TT > 59.0 ? 'xiaoqing_aha.png' : TT < 21.9 ? (alt ? 'xiaoqing_present.png' : 'xiaoqing_aha.png') : (alt ? 'xiaoqing_intro.png' : 'xiaoqing_present.png');
      const rise = Math.round(24 * (1 - popS(cu.aha)));
      ctx.save(); ctx.beginPath(); ctx.rect(1390, 262, 480, 562); ctx.clip();
      xq(pose, 1410, 268 + bob + rise, 440, 556);
      ctx.restore();
    }
  });
  drawRPGDialogueOverlay('五要素提問公式：手搖飲點單單');
}

// ---------------------------------------------------------------------
//  SCENE 3 (59.8 - 68.4s): SEND — Claude answers, 小晴 follows up in the same window
// ---------------------------------------------------------------------
function scene03Send() {
  const cu = TIMELINE.cues;
  const travel = eo(ev(cu.sendGo, 1.1)), absorbed = TT >= cu.think;
  lowres(ERA_RES[2], () => {
    drawBG4(Q.purple);
    pixBox(96, 22, 150, 112, { bg: COL.winBg, edge: COL.cream, shadow: '#070912' });
    pixBox(96, 22, 150, 12, { bg: '#22315c', edge: Q.yellow });
    pixText('CLAUDE', 104, 26, Q.yellow);
    if (TT >= cu.ask - 0.1) pixText('SAME CHAT', 190, 26, Q.lime);
    // the slip, now small and fully stamped
    if (!absorbed) {
      const sx = Math.round(14 + 118 * travel), sy = Math.round(30 + 6 * travel);
      pixBox(sx, sy, 64, 92, { bg: PAPER, edge: PAPER_EDGE, shadow: '#070912' });
      for (let i = 0; i < 5; i++) { prect(sx + 4, sy + 6 + i * 16, 22, 10, Q.yellow); prect(sx + 30, sy + 10 + i * 16, 28, 2, INK_ON_PAPER); pcircle(sx + 56, sy + 11 + i * 16, 3, Q.yellow); }
    }
    // thinking spark
    if (absorbed && TT < cu.out1) {
      const fr = Math.floor(B / 3) % 4;
      sprite(fr % 2 ? SPR.spark : SPR.twinkle, { a: COL.claude, b: Q.white }, 171, 80, { scale: fr % 2 ? 4 : 5, anchor: 'c' });
      pixText('.'.repeat(1 + (Math.floor(B / 4) % 3)), 160, 108, Q.white);
    }
    // answer lines
    for (let i = 0; i < 3; i++) {
      const t0 = [cu.out1, cu.out2, cu.out3][i]; if (TT < t0) continue;
      pixBox(104, 40 + i * 20, 134, 16, { bg: COL.winDark, edge: Q.slate });
      const r = Math.max(1, Math.round(4 * popS(t0)));
      pcircle(112, 48 + i * 20, r, Q.yellow);
    }
    if (TT >= cu.ask) pixBox(104, 104, 134, 16, { bg: '#22315c', edge: Q.yellow });
  });
  pixDefer(() => {
    const L = [
      [[['Node.js', FE_ON], ['（Angular）　node -v', COL.cream]], cu.out1],
      [[['JDK', BE_ON], ['（Spring Boot）　java -version', COL.cream]], cu.out2],
      [[['MySQL', DB_ON], ['（資料庫）　mysql --version', COL.cream]], cu.out3],
    ];
    L.forEach(([spans, t0], i) => { if (TT >= t0) zhRich(spans, 720, (40 + i * 20) * 6 + 32, 29, 999); });
    if (TT >= cu.ask) {
      const s = [['那 Angular 要裝哪個版本？', COL.gold]];
      zhRich(s, 648, 104 * 6 + 30, 29, richLen(s) * ev(cu.ask + 0.15, 2.2));
    }
    ctx.save(); ctx.beginPath(); ctx.rect(1470, 262, 400, 562); ctx.clip();
    xq(TT >= cu.think ? 'xiaoqing_present.png' : 'xiaoqing_aha.png', 1490, 268 + Math.round(3 * Math.sin(TT * 3)), 360, 556);
    ctx.restore();
  });
  drawRPGDialogueOverlay('送出：同一個視窗，往下追問');
}
const FE_ON = COL.feSoft, BE_ON = COL.beSoft, DB_ON = COL.dbSoft;

// ---------------------------------------------------------------------
//  SCENE 4 (68.4 - 73.0s): the empty item bag — four rules coming
// ---------------------------------------------------------------------
function scene04Inventory() {
  const cu = TIMELINE.cues, k = popS(cu.invIn);
  lowres(ERA_RES[3], () => {
    drawBG4(Q.purple);
    pixText('ITEM BAG', 160, 24, Q.yellow, { align: 'center', scale: 3, shadow: Q.ink });
    for (let i = 0; i < 4; i++) {
      const x = 22 + i * 73, y = 52 - Math.round(8 * (1 - clamp(k * 2 - i * 0.3)));
      pixBox(x, y, 66, 66, { bg: COL.winDark, edge: ((Math.floor(B / 6) + i) % 4 === 0) ? Q.yellow : Q.slate, shadow: '#070912' });
      sprite(SHIELD, SHIELD_DIM, x + 33, y + 33, { scale: 3, anchor: 'c' });
      pixText(String(i + 1), x + 29, y + 4, Q.slate, { scale: 2 });
      if ((B + i * 4) % 14 < 4) sprite(SPR.twinkle, { a: Q.grey, b: Q.white }, x + 56, y + 8);
    }
  });
  pixDefer(() => { if (TT >= cu.invIn) zhText('聊天鐵則 × 4', CX, 750, 50, COL.gold, { align: 'center' }); });
  drawRPGDialogueOverlay('四個一定要記住的聊天鐵則');
}

// shared shield-scene frame: demo panel + inventory bar; slot `n` pops at the scene's start
function shieldFrame(n, t0, label) {
  drawBG4(Q.purple, label);
  pixBox(12, 20, 296, 89, { bg: COL.winBg, edge: COL.cream, shadow: '#070912' });
  drawInventory(n + 1, n);
  shimmer(12 + n * 75 + 1, 114, 69, 20, '#f6d64a66');
  if (TT - t0 < 0.5) { const r = 3 + Math.round(10 * (1 - ev(t0, 0.5))); pglow(12 + n * 75 + 15, 124, r, r + 8, Q.yellow, 0.5 * (1 - ev(t0, 0.5))); }
}
function shieldZh(n) { drawInventoryLabels(n + 1); }

// ---------------------------------------------------------------------
//  SCENE 5 (73.0 - 84.0s): SHIELD 1 — say it once, fully (vs LINE-style drip)
// ---------------------------------------------------------------------
function scene05Shield1() {
  const cu = TIMELINE.cues, bt = [75.6, 76.4, 77.2, 78.0, 78.8], rd = [79.5, 80.4, 81.3, 82.2, 83.0];
  lowres(ERA_RES[4], () => {
    shieldFrame(0, cu.s1, '* SHIELD 1');
    prect(159, 26, 1, 80, Q.slate);
    // right: one complete order
    const g = popS(73.5);
    if (g > 0) {
      pixBox(176, 34, 120, Math.max(6, Math.round(58 * g)), { bg: '#22315c', edge: Q.yellow });
      if (g > 0.9) for (let i = 0; i < 5; i++) { prect(182, 40 + i * 10, 14, 6, Q.yellow); prect(200, 42 + i * 10, 80 - (i % 3) * 14, 2, Q.grey); }
      if (TT >= 74.6) { pixText('READ x1', 236, 94, Q.yellow, { align: 'center' }); prect(212, 102, 6, 3, Q.yellow); }
    }
    if (TT < bt[0]) pixText('_', 24, 34, Q.pink, { scale: 2 });
    // left: LINE-style drip
    bt.forEach((t0, i) => { if (TT >= t0) { const pop = Math.round(4 * (1 - ev(t0, 0.2))); pixBox(20, 30 + i * 14 + pop, 56, 12, { bg: '#3a2848', edge: Q.pink }); } });
    rd.forEach((t0, i) => { if (TT >= t0) for (let k = 0; k <= i; k++) prect(88 + k * 8, 33 + i * 14, 6, 6, Q.red); });
    if (TT >= rd[0]) pixText('TOKENS', 88, 24, Q.red);
  });
  pixDefer(() => {
    zhText('一次說清楚', 1416, 134, 34, COL.gold, { align: 'center' });
    zhText('一句一句傳', 120, 134, 34, Q.pink);
    ['嗨', '我有個問題', '就是…', '我再補充', '還有一件事'].forEach((s, i) => { if (TT >= bt[i]) zhText(s, 132, (30 + i * 14 + 6) * 6, 26, COL.cream, { base: 'middle', shadow: false }); });
    if (TT >= rd[0]) zhText('每發一次，整串重讀', 120, 598, 28, Q.pink, { shadow: false });
    shieldZh(0);
  });
  drawRPGDialogueOverlay('鐵則 1：一次把需求說清楚');
}

// ---------------------------------------------------------------------
//  SCENE 6 (84.0 - 90.6s): SHIELD 2 — a long chat forgets its early points
// ---------------------------------------------------------------------
function scene06Shield2() {
  const cu = TIMELINE.cues, fill = ev(84.3, 5.7), forgotten = TT >= 88.4;
  lowres(ERA_RES[5], () => {
    shieldFrame(1, cu.s2, '* SHIELD 2');
    pixBox(24, 56, 272, 14, { bg: Q.ink, edge: COL.cream });
    prect(26, 58, Math.round(268 * fill), 10, fill > 0.8 ? Q.red : fill > 0.6 ? Q.orange : Q.yellow);
    // early key points pinned near the start of the bar
    for (const px of [40, 76, 112]) {
      if (!forgotten) sprite(SPR.twinkle, { a: Q.yellow, b: Q.white }, px, 44);
      else pdither(px, 43, 3, 3, Q.slate, Q.ink, () => (B & 1) * 0.6);
    }
    const n = Math.floor(fill * 12);
    for (let i = 0; i < n; i++) pixBox(24 + (i % 12) * 23, 78 + Math.floor(i / 12) * 14, 20, 11, { bg: i < 3 && forgotten ? COL.winDark : '#22315c', edge: i < 3 && forgotten ? Q.slate : Q.grey });
  });
  pixDefer(() => {
    zhText('對話長度', 144, 132, 30, COL.muted, { shadow: false });
    zhText(forgotten ? '被遺忘了…' : '早期重點', 456, 186, 34, forgotten ? '#d83a3a' : COL.gold, { align: 'center' });
    if (fill > 0.55) zhText('太長了…', 1560, 270, 36, '#d83a3a', { align: 'center' });
    shieldZh(1);
  });
  drawRPGDialogueOverlay('鐵則 2：單一對話不要拖太長');
}

// ---------------------------------------------------------------------
//  SCENE 7 (90.6 - 102.0s): SHIELD 3 — swapping model mid-chat breaks the cache
// ---------------------------------------------------------------------
function scene07Shield3() {
  const cu = TIMELINE.cues, miss = TT >= cu.hitCache, vault = ev(94.4, 0.6), meter = ev(94.9, 2.2);
  const jump = eo(ev(cu.hitCache, 0.4));
  lowres(ERA_RES[6], () => {
    shieldFrame(2, cu.s3, '* SHIELD 3');
    // three models: small -> big
    const M = [['HAIKU', 38, 18, 26], ['SONNET', 84, 24, 34], ['OPUS', 138, 30, 44]];
    M.forEach(([nm, x, w, h]) => {
      pixBox(x, 96 - h, w, h, { bg: '#22315c', edge: Q.slate });
      pixText(nm, x + Math.floor(w / 2), 99, Q.grey, { align: 'center' });
    });
    const selX = Math.round(84 + (138 - 84) * jump), selW = Math.round(24 + 6 * jump), selH = Math.round(34 + 10 * jump);
    { const fc = miss ? Q.red : Q.yellow, x0 = selX - 3, y0 = 96 - selH - 3, w0 = selW + 6, h0 = selH + 6;
      prect(x0, y0, w0, 1, fc); prect(x0, y0 + h0 - 1, w0, 1, fc); prect(x0, y0, 1, h0, fc); prect(x0 + w0 - 1, y0, 1, h0, fc); } pixText('NOW', selX + Math.floor(selW / 2), 96 - selH - 11, miss ? Q.red : Q.yellow, { align: 'center' });
    // cache vault
    if (vault > 0) {
      pixBox(190, 34, 100, Math.max(6, Math.round(64 * vault)), { bg: COL.winDark, edge: miss ? Q.red : Q.yellow });
      if (vault > 0.9) {
        pixText('CACHE', 240, 40, miss ? Q.red : Q.yellow, { align: 'center' });
        pixBox(202, 56, 76, 12, { bg: Q.ink, edge: COL.cream });
        const m = miss ? Math.max(0, 1 - ev(cu.hitCache, 0.3)) * 0.82 : 0.82 * meter;
        prect(204, 58, Math.round(72 * m), 8, Q.yellow);
        if (miss) { pline(244, 34, 238, 52, Q.red); pline(238, 52, 248, 66, Q.red); pline(248, 66, 240, 98, Q.red); pline(238, 52, 228, 60, Q.red); }
      }
    }
  });
  pixDefer(() => {
    if (TT >= 94.4) zhText('快取（省運算）', 1440, 426, 28, COL.muted, { align: 'center', shadow: false });
    if (miss) { zhText('快取失效！', 1440, 466, 42, '#d83a3a', { align: 'center' }); zhText('重新計費', 1440, 530, 34, COL.cream, { align: 'center' }); }
    shieldZh(2);
  });
  drawRPGDialogueOverlay('鐵則 3：中途不要換模型');
}

// ---------------------------------------------------------------------
//  SCENE 8 (102.0 - 112.9s): SHIELD 4 — the 5-hour and weekly limits
// ---------------------------------------------------------------------
const SWORD = ['...a...', '..aba..', '..aba..', '..aba..', '..aba..', '..aba..', '..aba..', '..aba..', '..aba..', '..aba..', '.ccccc.', '...d...', '...d...', '...e...'];
function scene08Shield4() {
  const cu = TIMELINE.cues, d = ev(cu.drain, 3.2), left = 1 - 0.72 * d;
  lowres(ERA_RES[7], () => {
    shieldFrame(3, cu.s4, '* SHIELD 4');
    for (const [y, seg, nm] of [[34, 10, '5H'], [66, 7, 'WEEK']]) {
      pixText(nm, 14, y + 3, Q.yellow, { scale: 2 });
      const bw = 180, sw = Math.floor(bw / seg);
      for (let i = 0; i < seg; i++) {
        const on = (i + 1) / seg <= left + 0.001;
        pixBox(76 + i * sw, y, sw - 2, 16, { bg: on ? (left < 0.4 ? Q.orange : Q.yellow) : Q.ink, edge: on ? COL.cream : Q.slate });
      }
    }
    pixText('USAGE LIMIT', 76, 24, Q.grey);
    if (TT >= 108.4) {
      sprite(SWORD, { a: Q.ice, b: Q.white, c: Q.yellow, d: Q.brown, e: Q.yellow }, 276, 38, { scale: 3 });
      if (TT >= cu.swordShine) for (let i = 0; i < 3; i++) if ((B + i * 5) % 10 < 5) sprite(SPR.twinkle, { a: Q.yellow, b: Q.white }, 266 + i * 14, 36 + (i % 2) * 20, { scale: 2 });
    }
  });
  pixDefer(() => {
    zhText('「每 5 小時」與「每週」', 1180, 134, 32, COL.muted, { shadow: false, align: 'center' });
    if (TT >= 108.4) zhText('好鋼用在刀口上', 1698, 500, 30, COL.gold, { align: 'center' });
    shieldZh(3);
  });
  drawRPGDialogueOverlay('鐵則 4：留意使用額度限制');
}

// ---------------------------------------------------------------------
//  SCENE 9 (112.9 - 115.28s): ALL EQUIPPED
// ---------------------------------------------------------------------
function scene09Equipped() {
  const cu = TIMELINE.cues;
  lowres(ERA_RES[8], () => {
    drawBG4(Q.purple, '* ALL CLEAR');
    pixText('ALL EQUIPPED!', 120, 26, Q.yellow, { align: 'center', scale: 3, shadow: Q.ink });
    for (let i = 0; i < 4; i++) {
      const x = 12 + i * 58, k = popS(cu.equip + i * 0.12), y = 66 - Math.round(6 * (1 - k));
      pixBox(x, y, 54, 54, { bg: '#22315c', edge: Q.yellow, shadow: '#070912' });
      sprite(SHIELD, SHIELD_COL, x + 27, y + 27, { scale: 3, anchor: 'c' });
      if ((B + i * 3) % 8 < 4) sprite(SPR.twinkle, { a: Q.yellow, b: Q.white }, x + 44, y + 6);
    }
    if (TT - cu.equip < 0.6) pglow(140, 90, 10 + Math.round(60 * ev(cu.equip, 0.6)), 30 + Math.round(60 * ev(cu.equip, 0.6)), Q.yellow, 0.35 * (1 - ev(cu.equip, 0.6)));
  });
  pixDefer(() => {
    zhText('四大護盾　全裝備', 720, 770, 44, COL.gold, { align: 'center' });
    ctx.save(); ctx.beginPath(); ctx.rect(1480, 130, 400, 690); ctx.clip();
    xq('xiaoqing_aha.png', 1490, 140 + Math.round(4 * Math.abs(Math.sin(TT * 5))), 380, 660);
    ctx.restore();
  });
  drawRPGDialogueOverlay('第一階段：護盾全裝備');
}
