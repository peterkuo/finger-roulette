# 專案交接

## 目標與使用情境
**Finger Roulette（指尖命運輪盤）** 是一款專為聚餐、酒吧、桌遊破冰設計的霓虹多指輪盤 Web App（現行 **`v005`**，已於 `v004` 正式從 Beta 畢業）。打開網址將手機平放桌中央，2～5 人同時壓上螢幕、維持加速心跳倒數（快 2s／標準 3s／慢 4.5s）後爆裂鎖定誰買單、誰喝酒、真心話大冒險或誰去拿外送，亦支援自動隨機分 2 隊與選用「排除上局」。零登入、零廣告、零外部音檔，首次載入後完全離線運作。

## 使用者已確認的偏好、專案例外及原因
- **Wave1-PublicFix 自動化校準（2026-12-26，編版 `v005`）**：依 `docs/REVIEW.md` 完成 Top 3 與關鍵 Bug 修繕：
  1. **首屏大瘦身**：移除重複的 `#heroDemoBtn`、複誦主題的 `h1#topicHeadline` 與常駐 `#hwBadge`；將 `#language`、`#paceBtn`、`#excludeBtn` 收進「？」設定區，手機 `.top-hud` 保持單列、底塢拆開獨立 `#dockDemoBtn` 與 `#replayBtn`（消滅狀態突變），大幅釋放中央觸控畫布。
  2. **聚會手勢狀態機修復**：`LOCKED` 狀態收到新 `touchstart` 時保留仍在螢幕上的真人手指並重設進入新一輪；`COUNTDOWN` 期間鎖定底塢與主題列（`.ui-layer.is-countdown` + JS guard）防手腕誤觸；鎖定後離手保留發光殘影與分隊連線，結果改用 18 語系色彩名稱並於贏家上下雙側標示主題標籤，淘汰易被手掌遮住的 `P1–P5` 依賴。
  3. **視覺與版本一致性**：全站 UI 控件改用細線 SVG 零原生 Emoji、外圍控制項統一霧黑單色框＋單一強調色 `--accent`；`prefers-reduced-motion` 時 `flashAlpha` 設為 `0`；同步對齊 `version.js`、`index.html`、`README.md` 與 `docs/HANDOFF.md` 至 `v005`。
- **R2 規範升級全權授權（2026-12-25）**：使用者明確授權全面升級最新 `webapp-kit` 規範（`d6540e5`）、打磨 UI/互動、封存 `v002`、新增 CI、提交並推送 `v003 · Beta`（不更動 `webApps` 公開清單，由協調者統一同步）。
- **維持 Beta 理由**：軟體層、規範與 18 語系皆已完善，但核心「實體手機 5 指同時觸控、動態島模糊、靜音鍵 Web Audio、Android 震動與原生分享選單」尚未實機驗證，依 `publishing.md` 維持 **`v003 · Beta`** 標記。
- **裝置優先順序**：**偏行動裝置**（真多指觸控最多 5 指），完整保留電腦滑鼠模擬（點擊放置／拖曳移動／單擊移除／一鍵模擬 4 人／鍵盤快捷鍵 `Space`/`M`/`1`/`2`/`3`/`?`/`Esc`/`Ctrl+S`/`⌘S`）。
- **Canvas 手勢例外**：僅在 `#arena` 停用選字、長按選單與系統手勢（`touch-action: none`、`user-select: none`）；頁首版號／署名、結果橫幅與「？」說明文字皆可自由選字複製。
- **R053 分享按鈕位置**：屬聚會互動結果型 App，置於頂列 HUD `#shareBtn`，優先呼叫原生 Web Share API，不支援時降級複製乾淨正式網址（僅選填 `?lang=`）與結果文案，並顯示 1.8 秒不擠動版面的淡出 Toast 與按鈕成功勾勾回饋。
- **R042 離線單檔連結例外**：`offline.html` 與歷史單檔僅精確放行 `https://peterkuo.github.io/webApps/` 外部 `<a>` 連結；其餘外部 `href`/`src`、統計或網路請求仍嚴格禁止。

## 檔案分工、資料保存、版本與快取機制
- `index.html` / `style.css` / `app.js`：全螢幕 `#05050A` 霓虹 Canvas、CSS Grid 分層 HUD、共用 Design Tokens（`--bg`/`--surface`/`--ink`/`--accent`/`--line`/`--radius`/`--tap-min: 44px`）、全域錯誤逃生出口 `#errorBanner`、防禦性 `localStorage`（`schemaVersion: 1`，含舊版遷移與損毀 JSON 降級）、R053 分享、快捷鍵 `?`/`Esc`。
- `locales.js`：18 語系完整介面翻譯與 `matchLanguage` / `detectLanguage`；逃生出口另於 `app.js` 內建獨立 18 語系字典以防 `locales.js` 異常。
- `version.js`：`const RELEASE = 'v005';`（頁首 `#version` 與 `#activeVersion` 顯示 `v005`）。
- `site.js` / `sw.js`：隔離 `browser` 與 `manual` 快取、掛載線上重載 hook `window.__frReloadPage`、僅在正式站連線時送出 GoatCounter 匿名瀏覽數。
- `download.js` / `offline.html`：`Ctrl+S`、`⌘S` 或問號下載獨立固定版單檔（`v003` 已同步重建）。
- `versions.js` / `history/index.json`：按需載入歷史版本（已封存 `v002` → `history/v002.html`，來源提交 `0c64c247725e4c3b372a79ad83202844d8853683`；保留 `v001` → `history/v001.html`）。
- `tools/smoke.mjs` / `.github/workflows/verify.yml`：GitHub Actions 自動化靜態驗證、Playwright 無頭煙霧測試（桌面/RTL/手機/矮橫屏/核心流程/R053 分享/離線單檔）與部署後 Pages 檢查。
- `localStorage`：僅儲存 `finger-roulette.language` 與 `finger-roulette.prefs`（`schemaVersion: 1`，含主題、模式、音效開關、節奏、排除上局）。

## 單檔離線版產生與驗收、授權和素材來源
- `node tools/prepare-preview.mjs` 編版至 `v003` 並建置 `offline.html`。
- `node tools/icons.mjs` 程式化生成 `180`/`192`/`512` PNG 圖示；音效皆為 Web Audio 即時合成，零外部素材；詳見 [docs/RIGHTS.md](RIGHTS.md) 與 [LICENSE](../LICENSE)。

## 本次更新的通用偏好與範本同步狀態
- 2026-12-25：全面對齊 `webapp-kit` `d6540e5`（四層 `docs/KNOWLEDGE.md`、CSS Design Tokens、`:focus-visible`、觸控區 ≥ 44×44px、全域 `prefers-reduced-motion`、WCAG AA 按鈕對比度調整、Toast 1.8s 淡出、快捷鍵 `?`/`Esc`、`og:image` 補齊、`localStorage` `schemaVersion: 1`、全域錯誤逃生出口與 GitHub Actions CI）。
- 零外部執行期 CDN 依賴（Zero CDN Drift）。

## 共用 webApps.html 與 GitHub 公開 webApps 目錄各自的登記及驗收狀態
- **GitHub 公開清單 `webApps`**：本輪依指令**未修改**，待協調者統一批次將 `finger-roulette` 同步至 `v003 · Beta`（原登記為 `v002 · Beta` / `app50`）。
- **Local 測試清單**：未更動，保持既有登記。

## 本機預覽、測試、建置及發布指令
```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/smoke.mjs   # 需 Playwright；CI 自動安裝執行
node tools/preview.mjs
```
- 本機預覽：[http://127.0.0.1:4173/](http://127.0.0.1:4173/)

## GitHub 儲存庫、分支、Pages 來源、正式網址
- 儲存庫：[https://github.com/peterkuo/finger-roulette](https://github.com/peterkuo/finger-roulette)（Public，`main` 分支）
- Pages 來源：`main` 分支根目錄（`/`）
- 正式網址：[https://peterkuo.github.io/finger-roulette/](https://peterkuo.github.io/finger-roulette/)（本輪發布後由 GitHub Actions `verify.yml` 自動執行部署後檢查）

## 如何查核線上版本與本機待發布內容
- 比較 `git rev-parse HEAD` 與 `git ls-remote origin refs/heads/main`。
- 核對 `https://peterkuo.github.io/finger-roulette/version.js` 為 `const RELEASE = 'v005';` 且頁首顯示 `v005 by TaiOne`。

## 統計、搜尋驗證及索引狀態
- GoatCounter：`https://taione.goatcounter.com/count?p=/finger-roulette/&t=finger-roulette&rnd=...`（已通過隱私隔離單元測試）。
- Google Search Console：未設定。

## 已測項目與結果、實機待測項目
- **已通過（自動化，`v005`）**：
  - `node --test tools/verify.mjs`：**20 / 20 PASS**（含 R2 規範基線、18 語系完整度、`offline.html` 同步、R042 連結、歷史版本封存、快取隔離、GoatCounter 隱私隔離、無重複 id 與根相對路徑）。
  - `node --check app.js` / `locales.js` / `tools/smoke.mjs`：語法檢查通過。
  - `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs finger-roulette`：**0 error(s), 0 warn(s)**。
  - `node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs finger-roulette`：**5 / 5 gates PASS**。
- **已通過（自動化，`v003 · Beta`）**：
  - `node --test tools/verify.mjs`：**20 / 20 PASS**（含 R2 規範基線、18 語系完整度、`offline.html` 同步、R042 連結、`history/v001.html` + `history/v002.html` 隔離封存、快取隔離、GoatCounter 隱私隔離、無重複 id 與根相對路徑）。
  - `node --check tools/smoke.mjs`：語法檢查通過。
  - 無頭 Edge CDP 煙霧測試（暫存腳本已刪除）：
    - 桌面 `1280×800`（`zh-TW`/`ar` RTL）、手機 `390×844`（`zh-TW`/`en`）、矮橫屏 `844×390`（`en`）：0 `console.error` / 0 `pageerror` / 0 失敗請求、無水平溢位、一般視窗主要互動鍵全部 ≥ 44×44px、`.opt-pill` 位於 `.dock-panel` 內、`#heroDemoBtn` 不壓 `.topic-stage` 與 `.bottom-dock`。
    - 手機 Toast 避開兩列式頂列（`top=159px >= hudBottom=124px`），約 1.8s 自動淡出並復原 `#shareBtn.copied`。
    - 核心流程：`schemaVersion: 1` 寫入與重整還原、`?` 開說明 / `Esc` 關說明、快 2s 鎖定與切換主題即時更新文案、鎖定態分享乾淨正式網址與結果文案、清除後清空 `#resultBanner`、損毀 JSON 安全降級不白屏、線上逃生出口顯示「重設設定＋重新載入」。
    - 離線單檔 `file://offline.html`（`390×844`）：`v003 · Beta`、R042 連結正常、離線逃生出口隱藏「重新載入」且點擊軟重設成功恢復、0 錯誤。
- **實機待測項目**：
  - iPhone / iPad Safari 實體 5 指同時觸控、防下拉重整／縮放、頂部動態島模糊與安全區、靜音開關下 Web Audio、主畫面安裝與手動更新。
  - Android Chrome 多指觸控、震動回饋與安裝啟動。
  - 原生分享選單與 GoatCounter 後台實際入帳。

## 已知限制與下一步
- **硬體限制**：iPhone 螢幕與 iOS Safari 上限為 5 點同時觸控；UI 已常駐標示並柔和提醒第 6 指。
- **下一步**：待實機聚會回饋確認後可移除 `Beta` 標記編 `v004` 轉正；由協調者統一批次同步 `webApps` 清單至 `v003 · Beta`。

- 2026-12-27 (v006): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。
