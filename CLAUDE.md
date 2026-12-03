# CLAUDE.md

本檔提供 Claude Code 在此專案工作時的指引。請以繁體中文與使用者溝通與撰寫文件。

## 專案概述

「小晴的 90 天全端挑戰：Claude 實戰教學」影片製作專案。

- **成品**：約 29 分 30 秒、22 章的教學影片，教 19–29 歲零基礎學員使用 Claude。
- **主角**：小晴（22 歲文組畢業生），目標是在 Demo Day 做出「手搖飲揪團訂餐與自動分帳系統」。
- **三層全端比喻與代表色**：前端 Angular＝店面櫃檯（珊瑚紅／暖橘）、後端 Spring Boot＝廚房店長（草綠）、資料庫 MySQL＝倉庫帳本（科技藍）。所有畫面與動畫都要沿用這組色彩。
- 這裡是影片製作專案，不是軟體產品。唯一的「程式專案」是 `demo_data/group-order-web/`，那是影片裡小晴的假專題。

## 製作流程與進度

腳本 → TTS 旁白 → 動畫插播 → 實機錄屏 → 剪輯字幕 → 課後互動手冊。完整清單與勾選狀態見 `全端教學影片企劃與製作清單.md`。

- 已完成：腳本、角色與積木素材、示範假資料、動畫環境、29 段旁白、Ch 1 開場動畫（舊版，見下方「進行中」）。
- 待製作：Ch 4、5、7、11、21 概念插播短片，Ch 22 成品短片與 9:16 直式版，實機錄屏、剪輯、互動手冊。
- 建議先跑最小閉環，音檔優先於畫面：先有旁白音檔，再跑動畫。

## 角色

- **小晴**：故事主角，22 歲文組畢業生。素材 `assets/characters/xiaoqing_{intro,present,panic,aha}.png`。只出現在動畫「舞台」上（例如 Ch 1 的勇者檔案與結尾組隊畫面），不是旁白者。
- **小鶴老師**（新增）：旁白／導覽者，專業女教師。酒紅色西裝外套＋米色內搭、深灰長褲、低髮髻、不戴眼鏡、掛工作證、拿平板。對話框頭像名牌固定寫「小鶴 老師 LV.99」。
  - 素材在 `assets/characters/`：全身 `teacher_{intro,nod,present,point}.png`（揮手／微笑點頭／講解／強調），另有頭肩版 `*_head.png`。
  - 配色避開三層代表色（珊瑚橘、草綠、科技藍）與對話框深藍底。
  - 生圖原稿在根目錄 `Gemini_Generated_Image_*.jpg`：`av9biuav…`=intro、`urziawur…`=nod、`r1nap3r1…`=present、`7d1tsx7d…`=point。要補新表情時，把 intro 原稿貼回 Gemini，並註明「Keep exactly the same character」。
- 對話框左下的頭像是**旁白者（小鶴）**，不是主角；主角表情放在舞台場景。

## 目錄結構

| 路徑 | 用途 |
| :--- | :--- |
| `四階段腳本.md` | 逐字稿與畫面標記，是旁白的**唯一來源**。`【動畫插播】`用動畫製作，`【實機畫面】`用 OBS 錄製。 |
| `全端教學影片企劃與製作清單.md` | 企劃定位、22 章對照、執行清單。 |
| `環境檢查清單.md`、`check-env.ps1` | 換電腦時的環境檢查（Windows PowerShell）。 |
| `Vertex_AI_金鑰申請教學.md` | GCP 服務帳戶金鑰申請教學。 |
| `tts/` | Vertex AI Gemini TTS 旁白腳本與輸出（`tts/output/*.mp3`、`manifest.json`）。 |
| `pieces/<chXX-名稱>/` | 每個動畫片段一個資料夾，由 `cth9191/animate` 製作。 |
| `.agents/skills/animate/` | animate skill（版本鎖在 `skills-lock.json`）。 |
| `assets/`、`refs/` | 角色去背 PNG（`xiaoqing_intro/present/panic/aha.png`）、三層積木圖 `fullstack_blocks.png`、8-bit 配樂。 |
| `demo_data/` | 開訓手冊 PDF、12 份飲料店菜單 Excel、假專題 `group-order-web/`（Angular 18 + Spring Boot 3 + Java 21 + MySQL 8）。 |
| `l4sulk9jxGk.*` | 原版 YouTube 影片的字幕與說明，是改寫腳本的參考來源。 |
| `Gemini_Generated_Image_*.jpg` | 角色與積木圖的生圖原稿。 |
| `opening-animation/` | 舊的 HyperFrames 備案，**已不使用，請勿修改**（內有自己的 CLAUDE.md／AGENTS.md，也不必理會）。 |

## 常用指令

TTS（在 `tts/` 目錄執行，首次需 `npm install`）：

```powershell
node generate-narration.mjs --dry-run          # 只解析腳本、更新 manifest，不花額度
node generate-narration.mjs --only 1           # 只產第 1 段（冒煙測試）
node generate-narration.mjs --only 5,6         # 指定多段
# 其他旗標：--force 重產已存在檔案、--keep-wav、--delay <ms>、--model、--voice
```

- 已存在的 `.mp3` 會自動跳過（斷點續傳）。預設模型 `gemini-3.8-flash-tts`，聲線 `Kore`，可用 `tts/.env` 的 `TTS_MODEL`、`VOICE_NAME` 覆寫。
- 目前解析結果應為 29 段旁白。改動腳本後先跑 `--dry-run` 確認段數與章節歸屬。

動畫（在專案根目錄執行，工具在 `.agents/skills/animate/tools/`，實際路徑以 skill 說明為準）：

```bash
node tools/build.mjs pieces/<name>                 # 產生 index.html
node tools/voice.mjs pieces/<name>                 # 旁白 → voice/voice.wav + 逐字時間軸（需 faster-whisper）
node tools/export.mjs pieces/<name> --share        # 輸出 renders/final.mp4 與 share.mp4
node tools/review.mjs pieces/<name>                # 量測檢查（字幕截斷、音量 LUFS、故事弧）
```

需求：Node 18+、Playwright + Chromium、ffmpeg（在 PATH）；建議有 Python 與 `faster-whisper`。換電腦先跑 `pwsh -File .\check-env.ps1`。

## 動畫規範

- 製作任何動畫前先讀 `.agents/skills/animate/SKILL.md`，依 intake、故事、視覺、分鏡的確認流程進行。
- 新片段放在 `pieces/chXX-名稱/`，含 `brief.md`、`piece.json`、`src/`、`assets/`、`voice/`、`LOG.md`。
- 規格沿用 Ch 1：16:9、1920×1080、24 fps、旁白混音目標 −14 LUFS。Ch 1 用 `pixel` 像素風；其他片段的風格先與使用者確認，不要自行決定。
- 角色素材用 `assets/characters/` 的小晴去背 PNG，色彩用上述三層代表色。
- 「做完」要用 `review.mjs` 的實測數字說明，並在 `LOG.md` 記錄；不要只說「看起來不錯」。
- 旁白以 `tts/output/` 的 MP3 為準。Ch 1 正式版是 `01_ch01_anim.mp3`（73.72 秒）；`01_ch01_anim_Kore.mp3` 只是試聽／備份，不要用在成片。

## 腳本與旁白注意事項

- 旁白文字只改 `四階段腳本.md`，TTS 腳本會從中解析（`> ` 引言區塊為旁白）。不要直接改 `manifest.json`。
- 改了某段旁白，要重產該段音檔（`--only N --force`），並連帶更新使用它的動畫。
- 用語為臺灣繁體中文。

## 需要先問使用者的事

- **呼叫 TTS API 之前**：會消耗 GCP 抵免額。預設只跑 `--dry-run` 或 `--only N`，不要整批重產，更不要加 `--force` 整批覆蓋。
- **重新渲染或覆蓋已通過的成品之前**：例如 `pieces/ch01-opening/renders/final.mp4`、`share.mp4`（已由使用者核准）。
- **碰到機密與示範專案初始化檔之前**：`.env`、`tts/.env`、Service Account JSON 金鑰、`demo_data/group-order-web/database/init_orders.sql`。這與影片中 Hook 示範保護的對象一致。
- 這些檔案絕不提交進 Git，也不要把內容貼進對話或文件。

## Git 慣例

- commit 訊息用英文 Conventional Commits（`feat:`、`docs:`、`chore(tts):` 等）。
- `.gitignore` 已排除憑證、`node_modules/`、動畫的 frames／review 快取。`tts/output/*.mp3` 與 `pieces/*/renders/*.mp4` 有納入追蹤，供跨電腦同步。
- 只在使用者要求時才 commit 或 push。

## 進行中：Ch 1 對話框頭像改為小鶴（交接）

狀態：**已於 2026-12-03 重新渲染並 review**（74.50 秒、1788 幀、−14.4 LUFS），`renders/final.mp4`、`share.mp4` 為小鶴頭像新版；舊版備份為 `*_v1_xiaoqing.mp4`。數字見 `pieces/ch01-opening/LOG.md`。

（以下為已完成的渲染步驟，留作紀錄）：

```powershell
Copy-Item pieces\ch01-opening\renders\final.mp4 pieces\ch01-opening\renders\final_v1_xiaoqing.mp4
Copy-Item pieces\ch01-opening\renders\share.mp4 pieces\ch01-opening\renders\share_v1_xiaoqing.mp4
node .agents\skills\animate\tools\export.mjs pieces/ch01-opening --share
node .agents\skills\animate\tools\review.mjs pieces/ch01-opening
```

渲染後要檢查：長度約 74.5 秒、1788 幀、整合響度約 −14 LUFS；抽 2、13、23、38、68、72 秒的畫面確認小鶴表情切換與名牌、小晴驚慌（22.8 秒）與 aha（結尾）仍正常；把結果寫進 `pieces/ch01-opening/LOG.md`。

待辦：
- 刪除或移走 `pieces/ch01-opening/assets/teacher_*_head.png`（已不使用，會多嵌入約 0.8 MB；建置會嵌入 `assets/` 全部檔案）。
- `pieces/ch01-opening/brief.md`、`BRIEF` 類文字仍寫「小晴頭像框」，渲染確認後改為「小鶴頭像框」。
- 之後的概念插播短片（Ch 4、5、7、11、21）若有對話框，沿用同一套小鶴頭像與表情切換。
- 這批改動尚未 commit（含 `CLAUDE.md`、新素材、`scenes.js`、`head.html`）。使用者要求時再 commit。
