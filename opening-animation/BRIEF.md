---
workflow: faceless-explainer
flow: automation
storyboard: no
message: "零基礎也能把 Claude 當作 24 小時專屬家教，用 90 天打造前端 Angular、後端 Spring Boot、資料庫 MySQL 的全端手搖飲揪團點餐系統"
destination: youtube
aspect: "16:9"
language: zh-Hant
audience: "19-29 歲零基礎或文組背景的全端開發課程學員"
length: "74.5s"
angle: narrative
vo_mode: verbatim
---

## Intent

Ch 1 完整開場動畫（RPG 復古像素風場景＋小晴立繪頭像框），搭配現成旁白音檔 `01_ch01_anim.mp3`（73.72 秒），介紹主角小晴（22 歲文組畢業生）的 90 天 Demo Day 全端挑戰、全端三層架構白話比喻（前端 Angular 店面櫃檯 / 後端 Spring Boot 廚房店長 / 資料庫 MySQL 倉庫帳本），並帶出最強隊友 Claude。

## Assets

- 旁白音檔：`assets/audio/narration_ch01.mp3`（複製自 `../tts/output/01_ch01_anim.mp3`，73.72s）
- 8-bit 輕配樂：`assets/audio/bgm_8bit_rpg.mp3`（原創 8-bit Chiptune RPG 冒險配樂，含人聲避讓）
- 角色去背立繪（小晴頭像框與展示）：
  - `assets/characters/xiaoqing_intro.png`
  - `assets/characters/xiaoqing_present.png`
  - `assets/characters/xiaoqing_panic.png`
  - `assets/characters/xiaoqing_aha.png`
  - `assets/characters/fullstack_blocks.png`

## Customizations

- 視覺風格：16-bit 復古 RPG 像素風（Pixel Art 場景、RPG 血條/等級 UI、任務卷軸、像素三層手搖飲店建築）＋ 小晴手繪去背立繪置於經典 RPG 頭像框。
- 字幕：畫面下方復古 RPG 對話框動態字幕，依 `faster-whisper` 精準對拍。
- 固定三層代表色：
  - 前端 Angular：珊瑚橘 `#FF6B4A`
  - 後端 Spring Boot：草葉綠 `#4CAF50`
  - 資料庫 MySQL：科技藍 `#2E8BFF`
