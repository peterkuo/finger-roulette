# finger-roulette 專案知識庫

> 最後壓縮日期：2026-12-25
> 本檔只記錄 `finger-roulette` 專案專屬的關鍵原則、決策與踩坑（壓縮後建議 ≤ 120 行）。

## ⚠️ 待裁決衝突／待確認是否過時

（目前無）

## 🏛️ 第一層：憲法原則（不可動底線）

- 聚會 3 秒零門檻：打開即玩、零登入、零廣告、零外部音檔，核心隨機抽選 100% 本機離線完成。
- 誠實揭露 iPhone 5 指同時觸控硬體上限，第 6 指壓上時給予柔和提示而非靜默失效。
- 僅 `#arena` 畫布鎖定 `touch-action: none` / `user-select: none`；頁首署名、結果橫幅與說明文字維持可自由選字複製。

## ⭐ 第二層：核心重點與現行決策（按重要度排序）

### 關鍵決策（為何這樣做）
- `2026-12-25`｜v002 · Beta 維持 Beta 標記｜因實體手機（iPhone Safari 5 指同時觸控、動態島模糊、靜音鍵音訊、Android 震動與原生分享選單）尚未實機驗證，v002 保留 `Beta` 標記以誠實揭露；完成所有軟體層打磨與 18 語系後，待實機回饋確認即可轉正。
- `2026-12-25`｜v002 體驗微調（80/20 低心智負擔）｜依主題切換贏家／輸家結果文案（零新增按鈕）；在底塢新增精簡 `.dock-options` 列（節奏循環 `2s / 3s / 4.5s`、`排除上局` 預設關，分 2 隊模式自動停用並保留偏好）。
- `2026-12-25`｜排除上局匹配邏輯｜優先比對 finger `id`（`再抽一次` 精準排除），若 `id` 已不存在則退回比對 `P1–P5` 標籤（支援連續按模擬 4 人）；開關關閉時清空紀錄，全數符合則略過排除防止死鎖，2 人 `抽 1 人` 會嚴格輪替。
- `2026-12-25`｜Beta 首發｜`version.js` 嚴格保持 `'v001'`，UI 顯示 `v001 · Beta`，`webApps` 標記 `data-beta`；保留完整 18 語系翻譯與自製圓角霓虹圖示。
- `2026-12-25`｜版面分層｜採用全螢幕 Canvas + CSS Grid 四列 `.ui-layer`（`auto auto minmax(0,1fr) auto`），取代原型寫死 `top` 偏移，保證 `390×844`、`1280×800` 與 `844×390` 零重疊。
- `2026-12-25`｜模擬 4 人座標｜以 `.center-stage` 實際 `getBoundingClientRect()` 動態計算中心與半徑，避免模擬光環壓到頂列或底塢。
- `2026-12-25`｜隨機演算法｜優先使用 `crypto.getRandomValues()` 無偏差 Fisher-Yates 洗牌（`Math.random()` 備援）。

### 踩坑與解法（防重踩）
- `2026-12-25`｜行動版 `flex: 1 1 100%` 陷阱｜`.dock-panel` 在 `@media (max-width: 560px)` 改為 `flex-direction: column`，導致 `.dock-options` 的 `flex-basis: 100%` 被當成高度而將按鈕擠出／撐出空白；改為桌機 `flex: 0 0 100%`、手機覆寫 `flex: none` 並加強煙霧測試斷言（驗證 `.opt-pill` 位於 `.dock-panel` 內且 `.idle-cta` 不壓到 `.bottom-dock`）。
- `2026-12-25`｜矮橫屏 `844×390` 待機卡溢位｜隱藏 `.idle-sub` 與空 `.result-banner` 並緊縮間距與按鈕高度後，`center-stage` 留白恢復至 `136px` 且零重疊。
- `2026-12-25`｜德文名稱與專案代號衝突｜`validateDirectoryNames` 擋下 `de: "Finger-Roulette"`（與 `finger-roulette` 正規化相同）；改用德文複合詞 `Fingerroulette` 通過驗證且更道地。
- `2026-12-25`｜R042 離線連結與範本安全測試衝突｜`tools/verify.mjs` 與 `tools/history.mjs` 原本禁止 `offline.html` 出現任何 `href=`；改為僅精確放行 `https://peterkuo.github.io/webApps/` 錨點，其餘 `href`/`src` 仍全擋。
- `2026-12-25`｜無頭 Edge 內建 `navigator.share`｜自動化測試直接點分享鍵不會觸發剪貼簿回退；需將 `navigator.share` 設為 `undefined` 才能驗證剪貼簿 fallback。

## 📥 第三層：近期討論收件區（待壓縮）

（目前無）
