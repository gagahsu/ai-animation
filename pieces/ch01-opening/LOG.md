# Build Log — ch01-opening

- Installed `cth9191/animate` skill and migrated Ch 1 opening to native `pieces/ch01-opening/` pixel-art canvas pipeline.
- Reused `faster-whisper` timestamps from `tts/output/01_ch01_anim.mp3` (73.72s) and transparent PNG cutouts in `pieces/ch01-opening/assets/`.
- Fixed HUD zone label x-offset (`668px`), Scene 3 `MAIN QUEST 90D` badge width, and Scene 6 single-line caption wrapping after visual inspection of `look_check.png`.
- Exported `renders/final.mp4` (1920x1080, 24fps, 74.50s, 6.43 MB) and `renders/share.mp4` (5.11 MB).
- Review metrics: 1788 frames decoded, 0 flat frames, integrated loudness `-14.4 LUFS`, true peak `-1.5 dBFS`, payoff fanfare peak at `66.7s (-9.3 dBFS)`.
- Status: Approved by user; ready for next animation segments (Ch 4, Ch 5, Ch 7).

## 2026-12-03 — 對話框頭像改為小鶴老師（尚未渲染）

- 原因：旁白是第三人稱，左下對話框放主角小晴會讓觀眾以為是她在說話；改為旁白者「小鶴 老師 LV.99」。小晴的反應仍在舞台上（Scene 2 於 22.8 秒切驚慌、Scene 8 用 aha）。
- 素材：`assets/characters/teacher_*.png`（全身）與 `teacher_*_head.png`（頭肩）；本片段 `assets/` 內嵌的是上半身版 `teacher_{intro,nod,present,point}_bust.png`（560 px 寬，頭部位置固定，表情切換不會跳動）。`_head.png` 已不用，待清除。
- `src/scenes.js`：`TEACHER_BEATS` 依字幕段落切換表情（0–4.4 揮手、4.4–11.3 講解、11.3–15.3 微笑點頭「別慌」、15.3–20.1 講解、20.1–24.6 點頭、24.6–35.8 講解、35.8–41.8 強調、41.8–66.3 講解、66.3–70 點頭、70 之後揮手）；名牌改為 `小鶴 老師 LV.99`（18 px，y=1027，置中於名牌底板）。
- 修正舊問題：全片 `ERA_POST` 的 vignette 會以 Bayer 抖動在畫面角落蓋出棋盤格，原本小晴頭像在左下角也被蓋到。現在頭像包在 `STYLE.post` 之後再畫（`TEACHER_FILE` 旗標＋覆寫 `STYLE.post`），臉部不再有網點。整支片其他部分的暗角維持不變。
- `src/head.html`：註解 Xiaoqing portrait box → teacher 小鶴 portrait box。
- 已建置 `index.html`（4.4 MB，13 個素材）；預覽以 `still.mjs` 在雲端 Chrome 出圖確認，**尚未 export／review**。
- 待做：export、review、更新本表格的 PASS 數字、清除 `_head.png`、更新 `brief.md`。


## 2026-12-03 — 小鶴頭像版渲染與 review（實測）

- 已備份舊版：`renders/final_v1_xiaoqing.mp4`、`share_v1_xiaoqing.mp4`。
- `export.mjs --share` 成功：`final.mp4` 6.44 MB、`share.mp4` 5.07 MB；1920x1080、24 fps、**74.50 秒、1788 幀**（全數解碼、0 張平坦幀）。
- 響度：**−14.4 LUFS** 整合、範圍 2.5 LU、true peak −1.5 dBFS；高潮最響窗 66.7 秒（−9.3 dBFS）。
- 抽格目視（2、13、22.9、23、38、68、72 秒）：
  - 小鶴表情有切換：2 秒揮手、13 秒點頭、23 秒講解、38 秒強調（舉指）、68 秒點頭、72 秒揮手。
  - 名牌「小鶴 老師 LV.99」在底板內，與框線無重疊。
  - 頭像臉部無棋盤格網點。
  - 小晴 22.9 秒驚慌（ERROR 視窗）、結尾 aha（燈泡）正常。
- review 其他項目（與本次改動無關，舊版同結構）：
  - 剪點對拍：7 個切點誤差 ≤0.4 幀，但工具標 FAIL（grid 判定）。
  - 故事弧 FAIL：結尾 p90 −12.8 vs 前段 −12.5，高潮非最響。
  - 文字檢查 FAIL：`"C" × "l"` 重疊 66.5–74.46 秒（字幕「Claude」金色分段）。目視 68、72 秒字幕無重疊，疑為偵測誤報。
  - 死拍 WARN：4 段超過 3 秒無新變化（17.25–20.5、42.5–49.5、58.75–66.5、69.25–74.5）。
- 待使用者決定：清除 `assets/teacher_*_head.png`、更新 `brief.md`、commit。
