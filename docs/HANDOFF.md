# 專案交接

## 目標與使用情境
**Finger Roulette（指尖命運輪盤）** 是一款專為聚餐、酒吧、桌遊破冰設計的霓虹多指輪盤 Web App（`v001 · Beta` 試作首發）。打開網址將手機平放桌中央，2～5 人同時壓上螢幕、維持 3 秒加速心跳倒數後爆裂鎖定誰買單、誰喝酒、真心話大冒險或誰去拿外送，亦支援自動隨機分 2 隊。零登入、零廣告、零外部音檔，首次載入後完全離線運作。

## 使用者已確認的偏好、專案例外及原因
- **全權一條龍授權（2026-12-25）**：使用者明確授權本次直接建立專案、實作、自動化驗收、本機 Git 提交、建立/推送公開 GitHub Repo、啟用 GitHub Pages、同步 Local 清單與公開清單 `webApps`，以 **`v001 · Beta`** 發表。
- **裝置優先順序**：**偏行動裝置**（真多指觸控最多 5 指），完整保留電腦滑鼠模擬（點擊放置／拖曳移動／單擊移除／一鍵模擬 4 人／鍵盤快捷鍵 `Space`/`M`/`1`/`2`/`3`/`Esc`）。
- **Canvas 手勢例外**：僅在互動畫布 `#arena` 停用選字、長按選單與瀏覽器手勢（`touch-action: none`、`user-select: none`），避免多人同時觸控誤觸縮放或下拉重整；頁首 `v001 · Beta by TaiOne`、結果橫幅與「？」說明文字皆保持可自由選取與複製。
- **R053 分享按鈕位置**：屬聚會互動結果型 App，將分享按鈕置於頂列 HUD，優先呼叫原生 Web Share API，失敗或不支援時回退至剪貼簿複製（僅附乾淨公開網址與結果文字）。
- **R042 離線單檔連結例外**：`offline.html` 與歷史單檔保留唯一外部 `<a>` 連結（`https://peterkuo.github.io/webApps/`，`target="_blank" rel="noopener noreferrer"`），`tools/verify.mjs` 與 `tools/history.mjs` 僅精確放行該筆連結，其餘外部 `href`/`src`、統計或網路請求仍嚴格禁止。
- **Beta 發表策略**：`version.js` 維持嚴格 `'v001'`，頁首 `#version` 與「？」內 `#activeVersion` 顯示 `v001 · Beta`，公開清單 `webApps` 標註 `data-beta`。

## 檔案分工、資料保存、版本與快取機制
- `index.html` / `style.css` / `app.js`：全螢幕 `#05050A` 霓虹 Canvas、CSS Grid 分層 HUD（零重疊）、真多指與滑鼠模擬狀態機、`crypto.getRandomValues()` Fisher-Yates 洗牌、Web Audio 即時合成音效、R053 分享、鍵盤快捷鍵。
- `locales.js`：18 語系完整介面翻譯與 `matchLanguage` / `detectLanguage`（首選語系不支援時回退英文）。
- `version.js`：`const RELEASE = 'v001';`（版本唯一來源，不寫入 Beta 字樣或筆名）。
- `site.js` / `sw.js`：依開啟方式隔離 `browser` 與 `manual` 快取（支援 R037 `from=webApps` 自動走瀏覽器更新通道），主畫面版僅在使用者按「？」內「檢查更新並安裝」時更新且倒數進行中不強制重載。GoatCounter 統計僅在 `https://peterkuo.github.io/finger-roulette/` 連線開啟時送出一次。
- `download.js` / `offline.html`：`Ctrl+S`、`⌘S` 或問號下載獨立固定版單檔。
- `versions.js` / `history/index.json`：按需載入歷史版本清單（首版為 `[]`）。
- `localStorage`：僅儲存 `finger-roulette.language` 與 `finger-roulette.prefs`（主題、模式、音效開關），不儲存任何個資或觸控紀錄。

## 單檔離線版產生與驗收、授權和素材來源
- 以 `node tools/prepare-preview.mjs` 核對版號並建置 `offline.html`。
- 以 `node tools/icons.mjs` 程式化生成圓角漸層霓虹光環 PNG（`180`、`192`、`512`）。
- 所有音效（進場音階、加速心跳鼓點、鎖定爆裂和弦）皆由 Web Audio 即時合成，零外部素材；詳見 [docs/RIGHTS.md](RIGHTS.md) 與 [LICENSE](../LICENSE)（MIT License）。

## 本次更新的通用偏好與範本同步狀態
- 2026-12-25：依 `webapp-kit` 最新範本與 `AGENTS.md`、`design.md`、`languages.md`、`legal.md`、`publishing.md` 從零建立；保留 `.webapp-kit` 基準與 `docs/WEBAPP-RULES.md` 快照。
- `tools/directory-names.json` 18 語系名稱皆已填妥並通過 `validateDirectoryNames` 驗證（德文採用自然複合詞 `Fingerroulette`）。

## 共用 webApps.html 與 GitHub 公開 webApps 目錄各自的登記及驗收狀態
- **GitHub 公開清單 `webApps`**：已收錄為第 51 款（`app50` / `summary50`、`data-version-file data-beta`、18 語系名稱與簡介、自訂 SVG 圖示與雙語展示頁 `about/finger-roulette/`、`about/zh-tw/finger-roulette/`），並修正 `build-showcase.mjs` 舊版正則造成的圖卡版號欄位異常（未觸動其他 20 個既有檔案）。`webApps` **`v116`**（`8bff58ce67a9ad3ef36a3b0a847a2d0700c556ca`）`36/36 PASS`，GitHub Pages `status: "built"`（`2026-12-25T01:24:05Z`）。
  - **待補項目（R044）**：`sitemap-sync.mjs` 因本機 DNS 將 `*.github.io` 解析至 `202.39.62.156` 回傳 `preflight-failed`（`state: pending`）；待網路 DNS 恢復後於乾淨 `webApps` `main` 重跑 `node tools/publish.mjs` 即可補齊總索引檢查，無須重發 `finger-roulette`。
- **Local 測試清單（`webapp-kit/webApps.html`）**：已登記 `finger-roulette`（`指尖命運輪盤`）並刷新驗證 `http://127.0.0.1:4417/finger-roulette/` 回應 `200`（`const RELEASE = 'v001';`）。

## 本機預覽、測試、建置及發布指令
```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```
- 本機預覽：[http://127.0.0.1:4173/](http://127.0.0.1:4173/)（Local 清單：[http://127.0.0.1:4417/finger-roulette/](http://127.0.0.1:4417/finger-roulette/)）
- 發布：`node tools/publish.mjs`（乾淨 `main` 分支，沿用已預覽的 `v001`）

## GitHub 儲存庫、分支、Pages 來源、正式網址
- 儲存庫：[https://github.com/peterkuo/finger-roulette](https://github.com/peterkuo/finger-roulette)（Public，`main` 分支，程式碼首發提交 `5803f063e043ac109c8cad29ed99e836834f1f26`）
- Pages 來源：`main` 分支根目錄（`/`，`https_enforced: true`）
- 正式網址：[https://peterkuo.github.io/finger-roulette/](https://peterkuo.github.io/finger-roulette/)（GitHub Deployments API `8833761741`：`state: "success"`，2026-12-25T01:13:48Z；唯本機 DNS 解析 `peterkuo.github.io` 至 `202.39.62.156` 導致直接 HTTPS 抓取逾時，待 DNS 恢復或於行動網路／他機打開複核）

## 如何查核線上版本與本機待發布內容
- 比較 `git rev-parse HEAD` 與 `git ls-remote origin refs/heads/main`。
- 核對 `https://peterkuo.github.io/finger-roulette/version.js` 是否為 `const RELEASE = 'v001';` 且首頁顯示 `v001 · Beta by TaiOne`。

## 統計、搜尋驗證及索引狀態
- GoatCounter：`https://taione.goatcounter.com/count?p=/finger-roulette/&t=finger-roulette&rnd=...`（已通過 `tools/verify.mjs` 模擬請求與隱私隔離驗證；後台實際入帳未連線查核）。
- Google Search Console：未設定（獨立新站待使用者決定是否驗證）。

## 已測項目與結果、實機待測項目
- **已通過（自動化）**：
  - `node --test tools/verify.mjs`：**18 / 18 PASS**（零略過；涵蓋 18 語系、離線單檔、快取隔離、R037 `from=webApps`、GoatCounter 隱私隔離、安全區留白、歷史封存防護、無重複 id、無根相對路徑）。
  - 無頭 Edge（Playwright）煙霧測試：桌面 `1280×800`、手機 `390×844`、矮橫屏 `844×390`、`file://` 離線單檔均 **0 `console.error` / 0 `pageerror` / 0 失敗請求**，無水平溢位、主按鈕可見、頂列／主題／中央／底塢零重疊。
  - 核心互動：18 語系切換（含 `zh-TW` 與 `ar` RTL）、`localStorage` 重整還原、抽 1 人／抽 2 人／分 2 隊倒數鎖定、6 指上限提示、清除回待機、R053 分享剪貼簿回退（`navigator.share` 停用時）、真 `touchstart` 自動清除模擬光環、說明視窗 R034 粗體與 R042 連結。
  - 視覺抽檢：`desktop_idle.png`、`desktop_locked.png`、`mobile_idle.png` 與圓角漸層 `icons/app-192.png`。
- **實機待測項目**：
  - iPhone / iPad Safari 實體 5 指同時觸控、防下拉重整／縮放、頂部動態島模糊與安全區、硬體靜音開關下 Web Audio 表現、加入主畫面獨立啟動與手動更新。
  - Android Chrome 多指觸控、震動回饋（`navigator.vibrate`）與安裝啟動。
  - 原生分享選單（iOS / Android / Windows Share Sheet）實際操作與後台 GoatCounter 入帳。

## 已知限制與下一步
- **硬體限制**：iPhone 螢幕與 iOS Safari 上限為 5 點同時觸控；UI 已常駐標示並柔和提醒第 6 指。
- **下一步（待使用者試玩後微調）**：
  1. 依實機聚會回饋微調倒數秒數（目前 3.0 秒）、震動節奏或新增自訂主題輸入／歷史戰績紀錄。
  2. 評估是否加入「贏家／輸家」語意切換（例如抽人請客 vs 抽幸運得主），或轉正移除 `Beta` 標記編 `v002`。
