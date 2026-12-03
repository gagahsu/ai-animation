// =====================================================================
//  SCENES — ch01-opening (cth9191/animate native pixel style, 320x180 -> 1920x1080)
//  Every pixel background, prop, building, gear, boba cup, and RPG border is drawn at 320x180 (6px grid).
//  Xiaoqing portrait cutouts (assets/*.png) and crisp Traditional Chinese RPG typography render in DEFER.
// =====================================================================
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

// ---- Timed Traditional Chinese RPG Captions (exact faster-whisper windows)
const CAPTIONS = [
  [0.00, 4.40, [['大家好！如果你剛畢業、', COL.cream], ['完全沒有寫過程式', COL.gold], ['，', COL.cream]]],
  [4.40, 11.30, [['甚至連 AI 都沒怎麼用過，卻鼓起勇氣報名了為期三個月的全端開發課程——', COL.cream]]],
  [11.30, 15.30, [['別慌！', COL.gold], ['今天這支影片就是為你準備的。', COL.cream]]],
  [15.30, 20.10, [['我們的主角叫', COL.cream], ['小晴', COL.gold], ['，今年 22 歲，文組應屆畢業生。', COL.cream]]],
  [20.10, 24.60, [['她以前頂多用 AI 改過英文信，對寫程式一竅不通。', COL.cream]]],
  [24.60, 29.60, [['而她的任務，是在三個月後的結訓發表會（', COL.cream], ['Demo Day', COL.gold], ['）上，', COL.cream]]],
  [29.60, 35.80, [['從零做出一個能真正運作的', COL.cream], ['「手搖飲揪團訂餐與自動分帳網站」', COL.gold], ['。', COL.cream]]],
  [35.80, 41.80, [['聽起來很難嗎？其實', COL.cream], ['全端開發就像開一間店', COL.gold], ['，只分成三層：', COL.cream]]],
  [41.80, 49.40, [['第一層是', COL.cream], ['前端 Angular', COL.feSoft], ['，就像店面裝潢跟點餐櫃檯，負責客人看得到、點得到的畫面；', COL.cream]]],
  [49.40, 58.20, [['第二層是', COL.cream], ['後端 Spring Boot', COL.beSoft], ['，就像廚房跟店長的大腦，負責算錢、分帳、處理各種點單規則；', COL.cream]]],
  [58.20, 66.30, [['第三層是', COL.cream], ['資料庫 MySQL', COL.dbSoft], ['，就像倉庫跟帳本，負責把菜單和訂單永久存下來。', COL.cream]]],
  [66.30, 74.50, [['小晴沒有工程師朋友，但她決定把 ', COL.cream], ['Claude', COL.gold], [' 變成 24 小時不嫌她煩的專屬家教。', COL.cream]]],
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

// ---- Shared Pixel World Background (320x180 low-res space)
function drawPixelWorldBG(accentColor = Q.purple) {
  // Dithered RPG midnight sky
  pgrad(0, 0, 320, 146, [Q.ink, Q.ink, Q.night, accentColor], { ease: (u) => u * u });
  // Blinking pixel stars
  for (let i = 0; i < 36; i++) {
    const R = RNG('sky', i), sx = R.i(4, 315), sy = R.i(18, 126);
    if ((B + i * 5) % 15 === 0) continue;
    if (i % 7 === 0 && (B + i) % 8 < 4) sprite(SPR.twinkle, { a: Q.sky, b: Q.white }, sx - 1, sy - 1);
    else pset(sx, sy, i % 4 === 0 ? Q.yellow : Q.white);
  }
  // Drifting pixel clouds (whole-pixel motion)
  const drift = Math.floor(TT * 2) % 360;
  for (const [bx, by] of [[35, 32], [180, 26], [285, 38]]) {
    const cx = ((bx + drift) % 360) - 20;
    pcircle(cx, by, 5, Q.slate); pcircle(cx + 6, by - 2, 6, Q.slate); pcircle(cx + 12, by, 5, Q.slate);
    prect(cx - 2, by - 6, 8, 1, Q.grey);
  }
  // Pixel town silhouette on horizon
  const bldgs = [
    [0, 18, 22], [18, 16, 30], [34, 24, 18], [58, 20, 36], [78, 26, 24],
    [104, 18, 32], [122, 22, 42], [144, 28, 20], [172, 20, 34], [192, 24, 28],
    [216, 18, 40], [234, 26, 22], [260, 22, 32], [282, 20, 26], [302, 18, 30],
  ];
  for (let i = 0; i < bldgs.length; i++) {
    const [bx, bw, bh] = bldgs[i];
    const by = 146 - bh;
    prect(bx, by, bw, bh, Q.ink);
    prect(bx, by, bw, 1, Q.slate);
    // Lit pixel windows blinking subtly on beat
    for (let wy = by + 4; wy < 140; wy += 6) {
      for (let wx = bx + 4; wx < bx + bw - 4; wx += 6) {
        if ((i + wx + wy) % 3 === 0) {
          const lit = (beatN() + i + wy) % 7 !== 0;
          prect(wx, wy, 2, 2, lit ? (i % 4 === 0 ? COL.fe : i % 4 === 1 ? COL.be : i % 4 === 2 ? COL.db : Q.yellow) : Q.night);
        }
      }
    }
  }
  // Ground strip behind dialogue box
  prect(0, 146, 320, 34, Q.ink);
  prect(0, 146, 320, 1, Q.slate);

  // Top RPG HUD bar in pixel space (y = 3..15)
  pixBox(8, 3, 304, 13, { bg: COL.winDark, edge: COL.cream, shadow: '#070912' });
  pixText('* FULLSTACK RPG', 14, 6, Q.yellow, { shadow: Q.ink });
  pixText('QUEST EXP', 194, 6, Q.grey);
  // Animated EXP progress bar (x = 252..282)
  pixBox(251, 5, 34, 9, { bg: Q.ink, edge: COL.cream });
  const expW = Math.max(2, Math.round(30 * clamp(TT / DURATION)));
  prect(253, 7, expW, 5, TT > 58 ? COL.db : TT > 49 ? COL.be : TT > 41 ? COL.fe : Q.yellow);
  pixText('LV01', 288, 6, Q.lime);
}

let TEACHER_FILE = null;
// ---- Shared Bottom RPG Portrait + Dialogue Box (DEFER high-res overlay)
function drawRPGDialogueOverlay(zoneLabel) {
  pixDefer(() => {
    // Top HUD Chinese zone badge (clear of "* FULLSTACK RPG" which ends at x=624)
    zhText(zoneLabel, 668, 36, 22, COL.cream, { weight: 700 });

    // Bottom Portrait Frame (x=56, y=858, 196x196)
    rpgWindowScreen(56, 858, 196, 196, { bg: '#1b264d', edge: COL.gold });
    // Narrator portrait: teacher 小鶴 (expression follows the narration beat)
    const TEACHER_BEATS = [
      [0.0, 4.4, 'teacher_intro_bust.png'],     // greeting wave
      [4.4, 11.3, 'teacher_present_bust.png'],  // explaining
      [11.3, 15.3, 'teacher_nod_bust.png'],     // 別慌！ reassure
      [15.3, 20.1, 'teacher_present_bust.png'], // introducing 小晴
      [20.1, 24.6, 'teacher_nod_bust.png'],     // empathy: 對寫程式一竅不通
      [24.6, 35.8, 'teacher_present_bust.png'], // the Demo Day quest
      [35.8, 41.8, 'teacher_point_bust.png'],   // key idea: 全端就像開一間店
      [41.8, 66.3, 'teacher_present_bust.png'], // three layers
      [66.3, 70.0, 'teacher_nod_bust.png'],     // Claude joins the party
      [70.0, 99.0, 'teacher_intro_bust.png'],   // wave off into the main video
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
    zhText('RPG 冒險旁白', 396, 848, 20, '#0e1428', { align: 'center', shadow: false });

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

// ---- Reusable Pixel Boba Cup (low-res coords)
function drawPixelBoba(x, y, sc = 1) {
  const boba = [
    '.....rr.....',
    '.....rr.....',
    '....rrrr....',
    '..wwwwwwww..',
    '.yyyyyyyyyy.',
    '..bbbbbbbb..',
    '..bllbbbbb..',
    '..bllbbbbb..',
    '..bbkbbkbb..',
    '..bbbrrbbb..',
    '..bbbbbbbb..',
    '..bppbppbb..',
    '..bbppbppb..',
    '...bbbbbb...',
  ];
  sprite(boba, {
    r: COL.fe, w: Q.white, y: Q.yellow, b: '#e6b06b', l: '#fff3d6', k: Q.ink, p: '#3d2622',
  }, x, y, { scale: sc, anchor: 'c' });
}

// ---- Reusable Mini 3-Layer Stack Indicator (low-res coords)
function drawMiniStack(x, y, activeLayer) {
  const layers = [
    ['1F FE', COL.fe, activeLayer === 1],
    ['2F BE', COL.be, activeLayer === 2],
    ['B1 DB', COL.db, activeLayer === 3],
  ];
  layers.forEach(([label, col, active], idx) => {
    const ry = y + idx * 10;
    pixBox(x, ry, 38, 9, { bg: active ? col : COL.winDark, edge: active ? Q.white : Q.slate });
    pixText(label, x + 4, ry + 1, active ? Q.ink : Q.grey);
  });
}

// =====================================================================
//  SCENE 1 (0.0 - 15.1s): RPG OPENING TITLE
// =====================================================================
function scene01Opening() {
  const cu = TIMELINE.cues;
  lowres(ERA_RES[0], () => {
    drawPixelWorldBG(Q.purple);
    // Decorative pixel hero bouncing on left & boba on right
    const hop = Math.round(4 * Math.abs(Math.sin(TT * 3.2)));
    pixHero(34, 128, 8, { hop, mood: TT > cu.banner ? 'happy' : 'smile', look: [1, 0], key: 's1h' });
    drawPixelBoba(286, 122 - Math.round(2 * Math.sin(TT * 2.5)), 2);

    // Stage badges
    pixBox(90, 26, 66, 11, { bg: COL.winDark, edge: Q.yellow });
    pixText('STAGE 01', 98, 28, Q.yellow);
    pixBox(164, 26, 68, 11, { bg: COL.winDark, edge: Q.yellow });
    pixText('NEW GAME', 173, 28, Q.yellow);

    // 3 status chip boxes appear on cues
    if (TT >= cu.c1) pixBox(44, 78, 72, 24, { bg: COL.winBg, edge: COL.cream, shadow: '#070912' });
    if (TT >= cu.c2) pixBox(124, 78, 72, 24, { bg: COL.winBg, edge: COL.cream, shadow: '#070912' });
    if (TT >= cu.c3) pixBox(204, 78, 72, 24, { bg: COL.winBg, edge: Q.yellow, shadow: '#070912' });

    // Golden "別慌!" banner
    if (TT >= cu.banner) {
      pixBox(58, 112, 204, 18, { bg: '#223363', edge: Q.yellow, shadow: '#070912' });
      if (B % 4 < 2) {
        sprite(SPR.spark, { a: Q.yellow, b: Q.white }, 64, 118);
        sprite(SPR.spark, { a: Q.yellow, b: Q.white }, 251, 118);
      }
    }
  });

  pixDefer(() => {
    zhText('小晴的 90 天全端大冒險', CX, 255, 84, COL.cream, { align: 'center' });
    zhText('零程式基礎 × 文組轉職 × 三層全端實戰攻略', CX, 368, 34, COL.gold, { align: 'center' });
    if (TT >= cu.c1) {
      zhText('CODING EXP', 480, 488, 20, COL.muted, { align: 'center', shadow: false });
      zhText('0 程式基礎', 480, 526, 36, COL.feSoft, { align: 'center' });
    }
    if (TT >= cu.c2) {
      zhText('AI SKILL', 960, 488, 20, COL.muted, { align: 'center', shadow: false });
      zhText('幾乎沒用過 AI', 960, 526, 36, COL.feSoft, { align: 'center' });
    }
    if (TT >= cu.c3) {
      zhText('COURAGE', 1440, 488, 20, COL.muted, { align: 'center', shadow: false });
      zhText('報名三個月全端班！', 1440, 526, 34, COL.gold, { align: 'center' });
    }
    if (TT >= cu.banner) {
      zhText('★ 別慌！這支新手全端攻略就是為你準備的 ★', CX, 704, 34, COL.gold, { align: 'center' });
    }
  });
  drawRPGDialogueOverlay('CH.01 — 開訓啟程：90 天全端挑戰');
}

// =====================================================================
//  SCENE 2 (15.1 - 24.6s): HERO CHARACTER SHEET
// =====================================================================
function scene02Hero() {
  const cu = TIMELINE.cues;
  const b1 = ev(20.1, 0.8), b2 = ev(22.8, 0.5), b3 = ev(16.2, 0.9);
  lowres(ERA_RES[1], () => {
    drawPixelWorldBG(Q.blue);
    // Left portrait card + Right stats card
    pixBox(12, 22, 86, 114, { bg: COL.winBg, edge: COL.cream, shadow: '#070912' });
    pixBox(17, 27, 76, 84, { bg: '#1e2a54', edge: Q.slate });
    pixBox(17, 115, 76, 15, { bg: COL.winDark, edge: Q.yellow });

    pixBox(106, 22, 202, 114, { bg: COL.winBg, edge: COL.cream, shadow: '#070912' });
    pixBox(242, 29, 58, 11, { bg: COL.winDark, edge: Q.yellow });
    pixText('LV.01', 256, 31, Q.yellow);

    // 3 Pixel Stat Bars
    const bars = [
      [76, Math.round(44 * b1), Q.yellow],
      [98, Math.round(8 * b2), COL.fe],
      [120, Math.round(176 * b3), COL.be],
    ];
    for (const [by, bw, col] of bars) {
      pixBox(118, by, 180, 9, { bg: Q.ink, edge: COL.cream });
      if (bw > 0) prect(120, by + 2, bw, 5, col);
    }
  });

  pixDefer(() => {
    const isPanic = TT >= cu.panic;
    ctx.save();
    ctx.beginPath();
    ctx.rect(108, 168, 444, 492);
    ctx.clip();
    drawAsset(isPanic ? 'xiaoqing_panic.png' : 'xiaoqing_intro.png', 112, 178, 436, 476, { fit: 'contain' });
    ctx.restore();

    zhText('主角：小晴', 238, 712, 34, COL.cream, { align: 'center' });
    zhText('LV.01 見習生', 462, 718, 24, COL.gold, { align: 'center' });

    zhText('勇者角色檔案', 706, 174, 48, COL.cream);
    zhText('22 歲  ·  文組應屆畢業生  ·  目標：全端工程師', 706, 250, 28, COL.gold);

    zhText('AI 使用經驗（只改過英文信）', 708, 404, 28, COL.cream);
    zhText('25 / 100', 1780, 404, 26, COL.gold, { align: 'right' });

    zhText('寫程式實戰經驗（一竅不通）', 708, 536, 28, COL.cream);
    zhText('01 / 100', 1780, 536, 26, COL.feSoft, { align: 'right' });

    zhText('跨領域轉職學習決心', 708, 668, 28, COL.cream);
    zhText('MAX!', 1780, 668, 28, COL.beSoft, { align: 'right' });
  });
  drawRPGDialogueOverlay('勇者檔案：小晴（文組應屆畢業生）');
}

// =====================================================================
//  SCENE 3 (24.6 - 35.8s): MAIN QUEST DEMO DAY
// =====================================================================
function scene03Quest() {
  const cu = TIMELINE.cues;
  lowres(ERA_RES[2], () => {
    drawPixelWorldBG(Q.purple);
    // Main quest board (left) + Pixel Boba Shop card (right)
    pixBox(12, 22, 214, 114, { bg: COL.winBg, edge: COL.cream, shadow: '#070912' });
    pixBox(20, 28, 96, 11, { bg: COL.winDark, edge: Q.yellow });
    pixText('MAIN QUEST 90D', 25, 30, Q.yellow);

    if (TT >= cu.feat1) pixBox(20, 64, 96, 46, { bg: COL.winDark, edge: COL.fe });
    if (TT >= cu.feat2) pixBox(122, 64, 96, 46, { bg: COL.winDark, edge: COL.be });
    pixBox(20, 116, 198, 14, { bg: '#22315c', edge: Q.yellow });

    // Right Pixel Boba Card
    pixBox(234, 22, 74, 114, { bg: COL.winBg, edge: Q.yellow, shadow: '#070912' });
    pixBox(242, 38, 58, 68, { bg: '#1b264e', edge: Q.slate });
    drawPixelBoba(271, 72 - Math.round(2 * Math.sin(TT * 3.5)), 3);
    pixText('BOBA APP', 271, 27, Q.yellow, { align: 'center' });
  });

  pixDefer(() => {
    zhText('手搖飲揪團訂餐與自動分帳網站', 124, 258, 48, COL.gold);

    if (TT >= cu.feat1) {
      zhText('🧋 揪團點餐系統', 148, 408, 28, COL.feSoft);
      zhText('• 珍珠奶茶（半糖少冰）   $65', 148, 462, 24, COL.cream);
      zhText('• 四季春青茶（微糖）     $40', 148, 506, 24, COL.cream);
      zhText('• 芝芝葡萄果粒           $85', 148, 550, 24, COL.cream);
    }
    if (TT >= cu.feat2) {
      zhText('💰 自動分帳引擎', 760, 408, 28, COL.beSoft);
      zhText('• 總金額自動加總       $190', 760, 462, 24, COL.cream);
      zhText('• 外送費自動均攤     自動算', 760, 506, 24, COL.cream);
      zhText('• 收款紀錄永久存檔       ✓', 760, 550, 24, COL.dbSoft);
    }
    zhText('🏆 終極關卡：三個月後 Demo Day 結訓發表會獨立展示', 148, 720, 28, COL.cream);
    zhText('從零打造能真正運作的作品', 1626, 684, 24, COL.gold, { align: 'center' });
  });
  drawRPGDialogueOverlay('主線任務：90 天 Demo Day 全端挑戰');
}

// =====================================================================
//  SCENE 4 (35.8 - 41.8s): 3-LAYER FULLSTACK OVERVIEW
// =====================================================================
function scene04Overview() {
  const cu = TIMELINE.cues;
  lowres(ERA_RES[3], () => {
    drawPixelWorldBG(Q.blue);
    pixBox(12, 22, 102, 114, { bg: '#1a254b', edge: COL.cream, shadow: '#070912' });
    pixBox(122, 24, 96, 11, { bg: COL.winDark, edge: Q.yellow });
    pixText('3-LAYER MAP', 132, 26, Q.yellow);

    if (TT >= cu.ov1) pixBox(122, 56, 186, 22, { bg: COL.winBg, edge: COL.fe, shadow: '#070912' });
    if (TT >= cu.ov2) pixBox(122, 84, 186, 22, { bg: COL.winBg, edge: COL.be, shadow: '#070912' });
    if (TT >= cu.ov3) pixBox(122, 112, 186, 22, { bg: COL.winBg, edge: COL.db, shadow: '#070912' });
  });

  pixDefer(() => {
    const floatY = Math.round(10 * Math.sin(TT * 2.6));
    drawAsset('fullstack_blocks.png', 108, 178 + floatY, 540, 560, { fit: 'contain' });
    zhText('全端開發就像開一間店', 736, 228, 52, COL.cream);

    if (TT >= cu.ov1) {
      zhText('1F 前端 Angular', 770, 378, 36, COL.feSoft);
      zhText('店面裝潢 ＆ 點餐櫃檯', 1796, 384, 30, COL.muted, { align: 'right' });
    }
    if (TT >= cu.ov2) {
      zhText('2F 後端 Spring Boot', 770, 546, 36, COL.beSoft);
      zhText('廚房 ＆ 店長的大腦', 1796, 552, 30, COL.muted, { align: 'right' });
    }
    if (TT >= cu.ov3) {
      zhText('B1 資料庫 MySQL', 770, 714, 36, COL.dbSoft);
      zhText('倉庫 ＆ 永久帳本', 1796, 720, 30, COL.muted, { align: 'right' });
    }
  });
  drawRPGDialogueOverlay('世界觀解密：全端三層架構');
}

// =====================================================================
//  SCENE 5 (41.8 - 49.4s): LAYER 1 FRONTEND ANGULAR
// =====================================================================
function scene05Frontend() {
  lowres(ERA_RES[4], () => {
    drawPixelWorldBG('#3d1c2e');
    // Left Pixel Storefront Art Box
    pixBox(12, 22, 110, 114, { bg: COL.winBg, edge: COL.fe, shadow: '#070912' });
    pixText('1F STOREFRONT', 24, 29, COL.feSoft);
    // Pixel Boba Shop Storefront & Counter
    const sx = 24, sy = 44;
    // Striped Awning
    for (let i = 0; i < 14; i++) prect(sx + i * 6, sy, 6, 12, i % 2 === 0 ? COL.fe : Q.white);
    prect(sx, sy + 12, 84, 3, '#a83620');
    // Shop Wall & Glowing UI Window
    prect(sx + 3, sy + 15, 78, 36, '#233058');
    prect(sx + 8, sy + 20, 38, 22, '#3a4f8a');
    // Menu Buttons inside window (highlight blinks on beat)
    prect(sx + 11, sy + 23, 14, 6, beatN() % 2 === 0 ? Q.yellow : COL.feSoft);
    prect(sx + 28, sy + 23, 14, 6, COL.fe);
    prect(sx + 11, sy + 32, 31, 6, Q.white);
    // POS Tablet on Counter
    prect(sx + 54, sy + 25, 18, 15, Q.ink);
    prect(sx + 56, sy + 27, 14, 11, COL.fe);
    prect(sx + 60, sy + 40, 6, 5, Q.grey);
    // Counter Desk
    prect(sx, sy + 48, 84, 5, Q.yellow);
    prect(sx + 3, sy + 53, 78, 18, '#c9462c');
    prect(sx + 7, sy + 56, 70, 12, COL.fe);
    drawPixelBoba(sx + 32, sy + 42, 1);

    // Right Info Card
    pixBox(130, 22, 178, 114, { bg: COL.winBg, edge: COL.fe, shadow: '#070912' });
    pixBox(138, 29, 76, 11, { bg: COL.winDark, edge: COL.fe });
    pixText('LAYER 01', 148, 31, COL.feSoft);
    drawMiniStack(262, 28, 1);
    // Analogy Banner
    pixBox(138, 68, 116, 16, { bg: COL.fe, edge: Q.ink });
    // Bullet strips
    pixBox(138, 92, 162, 16, { bg: COL.winDark, edge: Q.slate });
    prect(139, 93, 3, 14, COL.fe);
    pixBox(138, 112, 162, 16, { bg: COL.winDark, edge: Q.slate });
    prect(139, 113, 3, 14, COL.fe);
  });

  pixDefer(() => {
    zhText('前端 Angular', 832, 266, 66, COL.feSoft);
    zhText('🏪 店面裝潢 ＆ 點餐櫃檯', 858, 434, 36, '#0e1428', { shadow: false });
    zhText('▶ 負責客人「看得到、點得到」的互動畫面', 864, 584, 32, COL.cream);
    zhText('▶ 菜單排版、甜度冰塊按鈕、購物車介面', 864, 704, 32, COL.cream);
  });
  drawRPGDialogueOverlay('第一層：前端 Angular（珊瑚橘代表色）');
}

// =====================================================================
//  SCENE 6 (49.4 - 58.2s): LAYER 2 BACKEND SPRING BOOT
// =====================================================================
function scene06Backend() {
  lowres(ERA_RES[5], () => {
    drawPixelWorldBG('#163326');
    pixBox(12, 22, 110, 114, { bg: COL.winBg, edge: COL.be, shadow: '#070912' });
    pixText('2F KITCHEN API', 22, 29, COL.beSoft);
    // Pixel Kitchen & Animated Logic Gear
    const sx = 24, sy = 44;
    prect(sx, sy, 84, 74, '#14261f');
    prect(sx + 2, sy + 2, 80, 70, '#1d362c');
    // Rotating 2-frame Pixel Gear
    const gx = sx + 28, gy = sy + 30;
    const rot = beatN() % 2;
    pcircle(gx, gy, 15, COL.be);
    if (rot === 0) {
      prect(gx - 4, gy - 20, 8, 40, COL.beSoft);
      prect(gx - 20, gy - 4, 40, 8, COL.beSoft);
    } else {
      for (const [dx, dy] of [[-13, -13], [13, -13], [-13, 13], [13, 13]]) prect(gx + dx - 3, gy + dy - 3, 6, 6, COL.beSoft);
    }
    pcircle(gx, gy, 12, COL.be);
    pcircle(gx, gy, 5, '#14261f');
    pcircle(gx, gy, 2, Q.yellow);
    // Order Split Ticket
    prect(sx + 56, sy + 10, 22, 34, Q.white);
    prect(sx + 59, sy + 14, 16, 3, COL.be);
    prect(sx + 59, sy + 20, 12, 2, Q.night);
    prect(sx + 59, sy + 25, 16, 2, Q.night);
    prect(sx + 59, sy + 31, 14, 6, Q.yellow);
    // Moving data packets along pipe
    prect(sx + 8, sy + 58, 68, 6, COL.be);
    const pkt = Math.floor(TT * 24) % 60;
    prect(sx + 10 + pkt, sy + 59, 6, 4, Q.yellow);

    // Right Info Card
    pixBox(130, 22, 178, 114, { bg: COL.winBg, edge: COL.be, shadow: '#070912' });
    pixBox(138, 29, 76, 11, { bg: COL.winDark, edge: COL.be });
    pixText('LAYER 02', 148, 31, COL.beSoft);
    drawMiniStack(262, 28, 2);
    pixBox(138, 68, 116, 16, { bg: COL.be, edge: Q.ink });
    pixBox(138, 92, 162, 16, { bg: COL.winDark, edge: Q.slate });
    prect(139, 93, 3, 14, COL.be);
    pixBox(138, 112, 162, 16, { bg: COL.winDark, edge: Q.slate });
    prect(139, 113, 3, 14, COL.be);
  });

  pixDefer(() => {
    zhText('後端 Spring Boot', 832, 266, 64, COL.beSoft);
    zhText('🍳 廚房 ＆ 店長的大腦', 858, 434, 36, '#0e1428', { shadow: false });
    zhText('▶ 負責算錢、自動分帳、權限與價格驗證', 864, 584, 32, COL.cream);
    zhText('▶ 處理各種點單規則與 API 資料流邏輯', 864, 704, 32, COL.cream);
  });
  drawRPGDialogueOverlay('第二層：後端 Spring Boot（草葉綠代表色）');
}

// =====================================================================
//  SCENE 7 (58.2 - 66.3s): LAYER 3 DATABASE MYSQL
// =====================================================================
function scene07Database() {
  lowres(ERA_RES[6], () => {
    drawPixelWorldBG('#14254d');
    pixBox(12, 22, 110, 114, { bg: COL.winBg, edge: COL.db, shadow: '#070912' });
    pixText('B1 VAULT DB', 26, 29, COL.dbSoft);
    // Pixel Database Cylinders & Golden Ledger
    const sx = 24, sy = 44;
    prect(sx, sy, 84, 74, '#101d3b');
    // 3 Stacked Database Tiers
    prect(sx + 10, sy + 8, 38, 6, COL.dbSoft);
    prect(sx + 8, sy + 14, 42, 12, COL.db);
    prect(sx + 13, sy + 18, 5, 4, beatN() % 2 === 0 ? Q.yellow : Q.white);

    prect(sx + 8, sy + 29, 42, 12, '#2270d9');
    prect(sx + 13, sy + 33, 5, 4, beatN() % 2 === 1 ? Q.lime : COL.dbSoft);

    prect(sx + 8, sy + 44, 42, 12, '#1854a8');
    prect(sx + 13, sy + 48, 5, 4, COL.dbSoft);

    // Golden Ledger Book
    prect(sx + 56, sy + 14, 22, 38, Q.yellow);
    prect(sx + 59, sy + 17, 16, 32, '#c99228');
    prect(sx + 62, sy + 22, 10, 3, Q.white);
    prect(sx + 62, sy + 28, 10, 3, Q.white);
    prect(sx + 62, sy + 34, 7, 3, Q.white);
    // Storage sync bar
    prect(sx + 8, sy + 62, 68, 6, Q.ink);
    prect(sx + 10, sy + 63, 48 + Math.round(14 * ev(58.5, 4.0)), 4, COL.db);

    // Right Info Card
    pixBox(130, 22, 178, 114, { bg: COL.winBg, edge: COL.db, shadow: '#070912' });
    pixBox(138, 29, 76, 11, { bg: COL.winDark, edge: COL.db });
    pixText('LAYER 03', 148, 31, COL.dbSoft);
    drawMiniStack(262, 28, 3);
    pixBox(138, 68, 116, 16, { bg: COL.db, edge: Q.ink });
    pixBox(138, 92, 162, 16, { bg: COL.winDark, edge: Q.slate });
    prect(139, 93, 3, 14, COL.db);
    pixBox(138, 112, 162, 16, { bg: COL.winDark, edge: Q.slate });
    prect(139, 113, 3, 14, COL.db);
  });

  pixDefer(() => {
    zhText('資料庫 MySQL', 832, 266, 66, COL.dbSoft);
    zhText('📦 倉庫 ＆ 永久帳本', 858, 434, 36, COL.cream);
    zhText('▶ 把所有飲料菜單、歷史訂單永久安全存下來', 864, 584, 32, COL.cream);
    zhText('▶ 隨時可查帳、統計熱門品項不怕遺失', 864, 704, 32, COL.cream);
  });
  drawRPGDialogueOverlay('第三層：資料庫 MySQL（科技藍代表色）');
}

// =====================================================================
//  SCENE 8 (66.3 - 74.5s): NEW PARTY MEMBER JOINED — CLAUDE
// =====================================================================
function scene08PartyJoined() {
  const cu = TIMELINE.cues;
  lowres(ERA_RES[7], () => {
    drawPixelWorldBG(Q.purple);
    // Top Party Banner
    pixBox(62, 22, 196, 16, { bg: Q.yellow, edge: Q.white, shadow: '#070912' });

    // Left Hero Card (Xiaoqing)
    pixBox(14, 44, 128, 92, { bg: COL.winBg, edge: COL.cream, shadow: '#070912' });
    pixBox(48, 52, 60, 52, { bg: '#1e2b58', edge: Q.yellow });

    // Center "+" Link Badge
    if (TT >= cu.claudeIn - 0.3) {
      pixBox(151, 76, 18, 18, { bg: Q.yellow, edge: Q.white, shadow: '#070912' });
      prect(159, 80, 2, 10, Q.ink);
      prect(155, 84, 10, 2, Q.ink);
      pixText('24H', 160, 98, Q.yellow, { align: 'center' });
    }

    // Right Partner Card (Claude Pixel Starburst)
    if (TT >= cu.claudeIn) {
      pixBox(178, 44, 128, 92, { bg: COL.winBg, edge: COL.claude, shadow: '#070912' });
      pixBox(212, 52, 60, 52, { bg: '#261e3d', edge: COL.claude });
      // Crisp Pixel Claude Starburst Emblem
      const cx = 242, cy = 78;
      pglow(cx, cy, 8, 22, COL.claude, 0.45);
      prect(cx - 2, cy - 16, 4, 32, COL.claude);
      prect(cx - 16, cy - 2, 32, 4, COL.claude);
      for (const [dx, dy] of [[-10, -10], [10, -10], [-10, 10], [10, 10]]) {
        prect(cx + dx - 2, cy + dy - 2, 4, 4, Q.yellow);
        prect(cx + Math.round(dx * 0.55) - 2, cy + Math.round(dy * 0.55) - 2, 4, 4, COL.claude);
      }
      prect(cx - 4, cy - 4, 8, 8, Q.white);
      // Celebration sparkles
      if (B % 4 < 2) {
        sprite(SPR.spark, { a: Q.yellow, b: Q.white }, 186, 52);
        sprite(SPR.spark, { a: Q.yellow, b: Q.white }, 292, 56);
      }
    }
  });

  pixDefer(() => {
    zhText('★ NEW PARTY MEMBER JOINED! 最強隊友加入 ★', CX, 152, 36, '#0e1428', { align: 'center', shadow: false });
    drawAsset('xiaoqing_aha.png', 298, 322, 340, 296, { fit: 'contain' });
    zhText('小晴（零基礎新手）', 468, 650, 38, COL.cream, { align: 'center' });
    zhText('武器：提問力 ＆ 90 天決心', 468, 714, 26, COL.gold, { align: 'center' });

    if (TT >= cu.claudeIn) {
      zhText('Claude 專屬家教', 1452, 650, 38, '#ffb39b', { align: 'center' });
      zhText('24 小時在線 · 耐心值 MAX', 1452, 714, 26, COL.gold, { align: 'center' });
    }
  });
  drawRPGDialogueOverlay('PARTY JOINED — 小晴 × Claude 24H 專屬家教');
}
