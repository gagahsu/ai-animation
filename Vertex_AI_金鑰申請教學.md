# Vertex AI 金鑰（Service Account JSON）申請與設定教學

本文件說明如何在 Google Cloud Platform (GCP) 申請 Vertex AI 權限與 JSON 金鑰，以搭配專案中的 [tts/generate-narration.mjs](tts/generate-narration.mjs) 呼叫 Gemini TTS 並使用 GCP 抵免額。

> ⚠️ **注意**：Vertex AI 使用的是 **GCP 服務帳戶金鑰（Service Account JSON）**，與 Google AI Studio 的單一字串 API Key 不同。GCP 抵免額（Credits）通常僅適用於透過 Vertex AI 呼叫的用量。

---

## 步驟 1：確認專案已綁定有抵免額的帳單帳戶

1. 登入 [Google Cloud Console](https://console.cloud.google.com/)。
2. 左上角選擇（或新建）你要使用的 **GCP 專案**，記下 **專案 ID（Project ID）**。
3. 左側選單 → **帳單（Billing）** → 確認該專案已連結到具有抵免額（Credits）的帳單帳戶。

---

## 步驟 2：啟用 Vertex AI API

1. 在 Console 上方搜尋欄輸入 **Vertex AI API**（或進入 **API 和服務 → 資料庫**）。
2. 點擊 **啟用（Enable）**。

---

## 步驟 3：建立服務帳戶並下載 JSON 金鑰

1. 左側選單 → **IAM 與管理（IAM & Admin）→ 服務帳戶（Service Accounts）**。
2. 點擊上方 **＋ 建立服務帳戶（Create Service Account）**：
   * **名稱**：自訂（例如 `tts-runner`），點「建立並繼續」。
   * **授予此服務帳戶對專案的存取權（Role）**：搜尋並選擇 **`Vertex AI 使用者`**（英文為 **`Vertex AI User`**，角色代碼 `roles/aiplatform.user`）。
   * 點「繼續」→「完成」。
3. 回到服務帳戶列表，點進剛建立的帳號 → 切換到 **金鑰（Keys）** 分頁。
4. 點 **新增金鑰（Add Key）→ 建立新金鑰（Create new key）** → 選擇 **JSON** → 點 **建立**。
   * 瀏覽器會自動下載一個 `.json` 金鑰檔。
   * 🔒 **安全提醒**：此檔案等同存取憑證，請妥善保存於本機，**絕對不要上傳至 GitHub**。

---

## 步驟 4：設定本機環境並進行測試

1. 將下載的 `.json` 檔放到本機固定路徑（例如 `C:\Users\你的使用者名稱\keys\vertex-tts.json`）。
2. 在 `tts/` 目錄下，將 [tts/.env.example](tts/.env.example) 複製為 `tts/.env`，並填入以下內容：
   ```env
   GOOGLE_CLOUD_PROJECT=你的專案ID
   GOOGLE_CLOUD_LOCATION=us-central1
   GOOGLE_APPLICATION_CREDENTIALS=C:\Users\你的使用者名稱\keys\vertex-tts.json
   TTS_MODEL=gemini-3.8-flash-tts
   VOICE_NAME=Kore
   ```
3. 執行環境檢查與單段測試（只會打 1 次 API）：
   ```powershell
   # 1. 檢查所有環境變數與工具是否就緒（參考 環境檢查清單.md）
   .\check-env.ps1

   # 2. 先試跑第 1 段旁白確認連線與音色
   cd tts
   node generate-narration.mjs --only 1
   ```
   * **預期結果**：在 `tts/output/` 成功產出 `01_ch01_anim.mp3`。
4. 確認無誤後，執行全片剩餘段落（已產出的會自動跳過）：
   ```powershell
   npm run generate
   ```
