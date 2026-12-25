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
- `2026-12-25`｜Beta 首發｜`version.js` 嚴格保持 `'v001'`，UI 顯示 `v001 · Beta`，`webApps` 標記 `data-beta`；保留完整 18 語系翻譯與自製圓角霓虹圖示。
- `2026-12-25`｜版面分層｜採用全螢幕 Canvas + CSS Grid 四列 `.ui-layer`（`auto auto minmax(0,1fr) auto`），取代原型寫死 `top` 偏移，保證 `390×844`、`1280×800` 與 `844×390` 零重疊。
- `2026-12-25`｜模擬 4 人座標｜以 `.center-stage` 實際 `getBoundingClientRect()` 動態計算中心與半徑，避免模擬光環壓到頂列或底塢。
- `2026-12-25`｜隨機演算法｜優先使用 `crypto.getRandomValues()` 無偏差 Fisher-Yates 洗牌（`Math.random()` 備援）。

### 踩坑與解法（防重踩）
- `2026-12-25`｜德文名稱與專案代號衝突｜`validateDirectoryNames` 擋下 `de: "Finger-Roulette"`（與 `finger-roulette` 正規化相同）；改用德文複合詞 `Fingerroulette` 通過驗證且更道地。
- `2026-12-25`｜R042 離線連結與範本安全測試衝突｜`tools/verify.mjs` 與 `tools/history.mjs` 原本禁止 `offline.html` 出現任何 `href=`；改為僅精確放行 `https://peterkuo.github.io/webApps/` 錨點，其餘 `href`/`src` 仍全擋。
- `2026-12-25`｜無頭 Edge 內建 `navigator.share`｜自動化測試直接點分享鍵不會觸發剪貼簿回退；需將 `navigator.share` 設為 `undefined` 才能驗證剪貼簿 fallback。

## 📥 第三層：近期討論收件區（待壓縮）

（目前無）
