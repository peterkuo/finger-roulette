# 專案交接

## 目標與使用情境
**Finger Roulette（指尖命運輪盤）** 是一款專為聚餐、酒吧、桌遊破冰設計的霓虹多指輪盤 Web App（現行 **`v002 · Beta`**）。打開網址將手機平放桌中央，2～5 人同時壓上螢幕、維持加速心跳倒數（快 2s／標準 3s／慢 4.5s）後爆裂鎖定誰買單、誰喝酒、真心話大冒險或誰去拿外送，亦支援自動隨機分 2 隊與選用「排除上局」。零登入、零廣告、零外部音檔，首次載入後完全離線運作。

## 使用者已確認的偏好、專案例外及原因
- **全權一條龍授權（2026-12-25）**：首版 `v001 · Beta` 由使用者授權一條龍建立與發布；同日使用者再次明確授權落實高價值微調建議（跳過需實體手機決定的部分），完成 **`v002 · Beta`** 實作、驗證、`git` 提交、推送 GitHub Pages、同步 `webApps` 與 Local 清單並更新交接。
- **v002 · Beta 維持 Beta 理由**：所有軟體層打磨與 18 語系皆已到位，但核心「實體手機 5 指同時觸控、動態島模糊、靜音鍵 Web Audio、Android 震動與原生分享選單」尚未實機驗證，因此依 `publishing.md` 誠實保留 `Beta` 標記，待實機回饋確認後即可編 `v003` 轉正。
- **裝置優先順序**：**偏行動裝置**（真多指觸控最多 5 指），完整保留電腦滑鼠模擬（點擊放置／拖曳移動／單擊移除／一鍵模擬 4 人／鍵盤快捷鍵 `Space`/`M`/`1`/`2`/`3`/`Esc`）。
- **Canvas 手勢例外**：僅在互動畫布 `#arena` 停用選字、長按選單與瀏覽器手勢（`touch-action: none`、`user-select: none`），避免多人同時觸控誤觸縮放或下拉重整；頁首 `v001 · Beta by TaiOne`、結果橫幅與「？」說明文字皆保持可自由選取與複製。
- **R053 分享按鈕位置**：屬聚會互動結果型 App，將分享按鈕置於頂列 HUD，優先呼叫原生 Web Share API，失敗或不支援時回退至剪貼簿複製（僅附乾淨公開網址與結果文字）。
- **R042 離線單檔連結例外**：`offline.html` 與歷史單檔保留唯一外部 `<a>` 連結（`https://peterkuo.github.io/webApps/`，`target="_blank" rel="noopener noreferrer"`），`tools/verify.mjs` 與 `tools/history.mjs` 僅精確放行該筆連結，其餘外部 `href`/`src`、統計或網路請求仍嚴格禁止。
- **Beta 發表策略**：`version.js` 維持嚴格 `'v002'`，頁首 `#version` 與「？」內 `#activeVersion` 顯示 `v002 · Beta`，公開清單 `webApps` 標註 `data-beta`。

## 檔案分工、資料保存、版本與快取機制
- `index.html` / `style.css` / `app.js`：全螢幕 `#05050A` 霓虹 Canvas、CSS Grid 分層 HUD（零重疊）、真多指與滑鼠模擬狀態機、`crypto.getRandomValues()` Fisher-Yates 洗牌、Web Audio 即時合成音效、R053 分享、鍵盤快捷鍵。
- `locales.js`：18 語系完整介面翻譯與 `matchLanguage` / `detectLanguage`（首選語系不支援時回退英文）。
- `version.js`：`const RELEASE = 'v002';`（版本唯一來源，不寫入 Beta 字樣或筆名）。
- `site.js` / `sw.js`：依開啟方式隔離 `browser` 與 `manual` 快取（支援 R037 `from=webApps` 自動走瀏覽器更新通道），主畫面版僅在使用者按「？」內「檢查更新並安裝」時更新且倒數進行中不強制重載。GoatCounter 統計僅在 `https://peterkuo.github.io/finger-roulette/` 連線開啟時送出一次。
- `download.js` / `offline.html`：`Ctrl+S`、`⌘S` 或問號下載獨立固定版單檔。
- `versions.js` / `history/index.json`：按需載入歷史版本清單（已自動封存 `v001` → `history/v001.html`，來源提交 `2034304e38c5dbdc7df7be7ddba81064de0d2434`）。
- `localStorage`：僅儲存 `finger-roulette.language` 與 `finger-roulette.prefs`（主題、模式、音效開關、倒數節奏 `pace`、排除上局 `excludePrev`），不儲存任何個資或觸控紀錄。

## 單檔離線版產生與驗收、授權和素材來源
- 以 `node tools/prepare-preview.mjs` 核對版號並建置 `offline.html`。
- 以 `node tools/icons.mjs` 程式化生成圓角漸層霓虹光環 PNG（`180`、`192`、`512`）。
- 所有音效（進場音階、加速心跳鼓點、鎖定爆裂和弦）皆由 Web Audio 即時合成，零外部素材；詳見 [docs/RIGHTS.md](RIGHTS.md) 與 [LICENSE](../LICENSE)（MIT License）。

## 本次更新的通用偏好與範本同步狀態
- 2026-12-25：`v002 · Beta` 核對 `webapp-kit` 規則基準 `b580bef6604c`（`node tools/check.mjs finger-roulette` 僅回報 app-specific 檔案），`audit.mjs`／`dispatch.mjs` 顯示本 App 尚未 enrolled（不影響獨立維護）。
- `tools/directory-names.json` 18 語系名稱皆已填妥並通過 `validateDirectoryNames` 驗證（德文採用自然複合詞 `Fingerroulette`）；`locales.js` 補齊至 18 語系 × 96 鍵全數通過測試。

## 共用 webApps.html 與 GitHub 公開 webApps 目錄各自的登記及驗收狀態
- **GitHub 公開清單 `webApps`**：已收錄 `app50` / `summary50`（`data-version-file data-beta`、18 語系名稱與簡介、自訂 SVG 圖示與雙語展示頁）；`v002 · Beta` 發布後已同步更新 `datetime`（`2026-12-25T01:41:38.000Z`，保留 `data-created`）與離線靜態快照版號 `v002`。`webApps` **`v122`**（`72fa0bd3399dda2a0b90e60aff9f18d9fe3cd65a`）`36/36 PASS`，GitHub Pages `status: "built"`（`2026-12-25T01:46:49Z`）。
  - **待補項目（R044）**：`sitemap-sync.mjs` 因本機 DNS 將 `*.github.io` 解析至 `202.39.62.156` 回傳 `preflight-failed`（`state: pending`）；待網路 DNS 恢復後於乾淨 `webApps` `main` 重跑 `node tools/publish.mjs` 即可補齊總索引檢查，無須重發 `finger-roulette`。
- **Local 測試清單（`webapp-kit/webApps.html`）**：已登記 `finger-roulette`（`指尖命運輪盤`），將於本次收尾刷新核對（見最終報告）。

## 本機預覽、測試、建置及發布指令
```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```
- 本機預覽：[http://127.0.0.1:4173/](http://127.0.0.1:4173/)（Local 清單：[http://127.0.0.1:4417/finger-roulette/](http://127.0.0.1:4417/finger-roulette/)）
- 發布：`node tools/publish.mjs`（乾淨 `main` 分支，沿用已預覽的 `v002`）

## GitHub 儲存庫、分支、Pages 來源、正式網址
- 儲存庫：[https://github.com/peterkuo/finger-roulette](https://github.com/peterkuo/finger-roulette)（Public，`main` 分支，`v002` 功能提交 `bdaab86`，含 `v001` 封存發布提交 `1936f56a7a30a8be2df393199f523020cb261ba8`）
- Pages 來源：`main` 分支根目錄（`/`，`https_enforced: true`）
- 正式網址：[https://peterkuo.github.io/finger-roulette/](https://peterkuo.github.io/finger-roulette/)（GitHub Pages build `1501891480` `status: "built"`、Deployment `8834164377` `state: "success"`，`2026-12-25T01:42:14Z`；已透過 GitHub Pages Edge IP `185.199.108.153` 驗證 `index.html`、`version.js`、`offline.html` 位元組完全相符且 `history/v001.html` 回應 `200`。唯本機 DNS 仍將 `*.github.io` 解析至 `202.39.62.156`，故 `public-directory.mjs`／`sitemap-sync.mjs` 直接 HTTPS 連線仍受阻）

## 如何查核線上版本與本機待發布內容
- 比較 `git rev-parse HEAD` 與 `git ls-remote origin refs/heads/main`。
- 核對 `https://peterkuo.github.io/finger-roulette/version.js` 是否為 `const RELEASE = 'v002';` 且首頁顯示 `v002 · Beta by TaiOne`。

## 統計、搜尋驗證及索引狀態
- GoatCounter：`https://taione.goatcounter.com/count?p=/finger-roulette/&t=finger-roulette&rnd=...`（已通過 `tools/verify.mjs` 模擬請求與隱私隔離驗證；後台實際入帳未連線查核）。
- Google Search Console：未設定（獨立新站待使用者決定是否驗證）。

## 已測項目與結果、實機待測項目
- **已通過（自動化，`v002 · Beta`）**：
  - `node --test tools/verify.mjs`：**19 / 19 PASS**（零略過；涵蓋 18 語系 × 96 鍵完整度、主題贏家文案與節奏／排除上局字串、離線單檔、快取隔離、R037 `from=webApps`、GoatCounter 隱私隔離、安全區留白、歷史封存 `v001`、無重複 id、無根相對路徑）。
  - 無頭 Edge（Playwright）煙霧測試：桌面 `1280×800`、`ar` RTL、手機 `390×844`（`zh-TW`/`en`）、矮橫屏 `844×390`、`file://` 離線單檔均 **0 `console.error` / 0 `pageerror` / 0 失敗請求**，無水平溢位、`.opt-pill` 完整位於 `.dock-panel` 內、`.idle-cta` 不壓到 `.bottom-dock`；視覺抽檢 `desktop_locked_drink.png`、`mobile_idle.png`、`landscape_idle.png` 修正手機 `flex: 1 1 100%` 與矮橫屏溢位後版面乾淨零重疊。
  - 新增功能驗證：快 `2s`／標準 `3s`／慢 `4.5s` 循環與 `localStorage` 重整還原、快 `2s` 約 `2.11s` 鎖定、LOCKED 狀態即時切換四大主題文案（買單→感謝招待／喝酒→乾杯／真心話→輪到你／拿外送→辛苦拿外送）、排除上局連續 3 局 `再抽一次` 跳過前局得主、2 人 `抽 1 人` 嚴格輪替、`分 2 隊` 自動停用並保留偏好、說明視窗 `helpOptions` 與 R042 連結。
- **實機待測項目**：
  - iPhone / iPad Safari 實體 5 指同時觸控、防下拉重整／縮放、頂部動態島模糊與安全區、硬體靜音開關下 Web Audio 表現、加入主畫面獨立啟動與手動更新。
  - Android Chrome 多指觸控、震動回饋（`navigator.vibrate`）與安裝啟動。
  - 原生分享選單（iOS / Android / Windows Share Sheet）實際操作與後台 GoatCounter 入帳。

## 已知限制與下一步
- **硬體限制**：iPhone 螢幕與 iOS Safari 上限為 5 點同時觸控；UI 已常駐標示並柔和提醒第 6 指。
- **下一步（待實體手機試玩後評估）**：
  1. 依實機聚會回饋決定是否微調 `2s / 3s / 4.5s` 節奏或震動強度，確認無誤後即可移除 `Beta` 標記編 `v003` 轉正。
  2. 待本機 DNS 恢復後於乾淨 `webApps` `main` 重跑 `node tools/publish.mjs` 補齊 R044 `sitemap-sync` 檢查。
