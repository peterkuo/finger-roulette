# finger-roulette 專案知識庫

> 最後壓縮日期：2026-12-25
> 本檔為 `finger-roulette` 專案專屬知識（純標準 Markdown、隨專案 Git 保存，換任何 AI 皆可無痛接手；壓縮後 ≤ 150 行，不抄錄全域共通規範）。完整規則見 `../webapp-kit/docs/KNOWLEDGE.md`。

## ⚠️ 待裁決衝突／待確認是否過時

（目前無）

## 🎯 第一層：願景、憲法與真人原話（神聖不可動區）

> 僅在使用者明確拍板後才可增修或廢止；壓縮時不得自動刪除或改寫。任何 AI 接手前必先完整閱讀此區。

### 專案願景與「為什麼要做」
- 打造一款打開即玩、聚會 3 秒破冰的霓虹多指輪盤 Web App：2～5 人同時壓上螢幕、維持加速心跳倒數後公平鎖定誰買單、誰喝酒、真心話大冒險或分 2 隊，100% 離線零干擾。

### 🏛️ 不可動憲法原則
- 聚會 3 秒零門檻：打開即玩、零登入、零廣告、零外部音檔，核心隨機抽選 100% 本機離線完成。
- 誠實揭露 iPhone 5 指同時觸控硬體上限，第 6 指壓上時給予柔和提示而非靜默失效。
- 僅 `#arena` 畫布鎖定 `touch-action: none` / `user-select: none`；頁首署名、結果橫幅與說明文字維持可自由選字複製。

### 🗣️ 真人關鍵原話摘錄（原汁原味保留，公開專案不含個資）
- `2026-12-25`：授權以 `v001 · Beta` 一條龍首發，並於同日指示落實軟體層高價值微調（`v002 · Beta`）且保留需實體手機決定之項目的 `Beta` 標記。
- `2026-12-25`：授權依最新 `webapp-kit` 規範（`d6540e5`）全面升級 R2 規範、打磨 UI/互動、補齊 CI、封存 `v002` 並發布 `v003 · Beta`（不改動 `webApps` 公開清單，由協調者統一同步）。

## 💡 第二層：給人看的技術真相與決策依據（消滅 AI 黑盒）

> 專門用白話記錄「AI 知道、但真人未必清楚」的平台限制、隱藏假設、技術取捨代價與未來升級選項，供使用者隨時據以下決定。

- `2026-12-25`｜離線單檔逃生出口採「軟重設」不寫 `location.reload`｜`tools/verify.mjs` 禁止 `offline.html` 出現 `location.reload` 以確保固定單檔不會意外重整。代價：離線檔發生未預期例外時只提供「重設設定」恢復預設與重置畫布；線上版由 `site.js` 掛載 `window.__frReloadPage`，額外顯示「重新載入」按鈕。
- `2026-12-25`｜iPhone 5 指硬體上限與實機待測｜iOS Safari 與多數 iPhone 螢幕硬體僅支援同時 5 點觸控，無法透過軟體突破。軟體層與 18 語系皆已完善，但因實體手機 5 指觸控、動態島模糊、靜音鍵音訊、Android 震動與原生分享選單尚未實機驗證，維持 `Beta` 標記最誠實。
- `2026-12-25`｜`localStorage` `schemaVersion` 向下相容｜`v003` 起寫入 `schemaVersion: 1`，讀取時仍無痛遷移舊版無版本號偏好，遇損毀 JSON 則安全降級為預設值，避免改版或無痕模式造成白屏。
- `2026-12-25`｜GitHub Actions CI 與本機 DNS｜`.github/workflows/verify.yml` 已補上靜態驗證、Playwright 無頭煙霧測試與部署後 Pages 檢查；若本機網路 DNS 無法直連 `*.github.io`，仍可依賴 GitHub Actions 雲端 Runner 驗收線上站。

## ⭐ 第三層：核心決策與踩坑解法（按重要度排序）

### 關鍵決策（為何這樣做）
- `2026-12-25`｜R2 規範升級（`v003 · Beta`）｜對齊共用 CSS Design Tokens（`--bg`/`--surface`/`--ink`/`--accent`/`--line`/`--radius`/`--tap-min: 44px`）、一般視窗互動鍵全面 ≥ 44px、全域 `prefers-reduced-motion`、Toast 1.8s 平滑淡出＋按鈕成功回饋、快捷鍵 `?` 開說明與 `Esc` 關彈窗、OG 圖片預覽卡、`schemaVersion: 1` 與全域錯誤逃生出口，並新增 `tools/smoke.mjs` 與 `.github/workflows/verify.yml`。
- `2026-12-25`｜`v002` 體驗微調（80/20 低心智負擔）｜依四大主題動態切換贏家文案（零新增按鈕）；底塢新增 `.dock-options` 列（節奏 `2s / 3s / 4.5s`、`排除上局` 預設關，分 2 隊模式自動停用並保留偏好）。
- `2026-12-25`｜排除上局匹配邏輯｜優先比對 finger `id`（`再抽一次` 精準排除），不存在時退回比對 `P1–P5` 標籤（支援連續按模擬 4 人）；全數符合時略過排除防死鎖。
- `2026-12-25`｜版面分層與隨機演算法｜全螢幕 Canvas + CSS Grid 四列 `.ui-layer` 保證多視窗零重疊；模擬 4 人以 `.center-stage` `getBoundingClientRect()` 動態置中；洗牌優先使用 `crypto.getRandomValues()` Fisher-Yates。

### 踩坑與解法（防重踩）
- `2026-12-25`｜手機兩列頂列遮擋 Toast｜手機 `≤560px` `.top-hud` 換行成兩列（約 124px 高），原本 `top: ... + 52px` 會蓋到按鈕；手機改 `top: ... + 108px` 並加上 `pointer-events: none`，實測 `top=159px >= hudBottom=124px`。
- `2026-12-25`｜`site.js` 測試環境無 `window`｜`tools/verify.mjs` 用精簡 sandbox 跑 `site.js` 未注入 `window`；註冊 `window.__frReloadPage` 須先判斷 `typeof window !== 'undefined'`。
- `2026-12-25`｜清除後 `.result-banner` 殘留舊文字｜原本非 `LOCKED` 狀態只移除 `.show` 未清空 `textContent`；已改為清空文字並搭配 `visibility: hidden`，避免矮橫屏留白或幽靈可選字。
- `2026-12-25`｜行動版 `flex: 1 1 100%` 陷阱｜`.dock-panel` 手機改直向排列時 `.dock-options` 會被 `flex-basis: 100%` 撐爆；改為桌機 `flex: 0 0 100%`、手機覆寫 `flex: none`。
- `2026-12-25`｜矮橫屏 `844×390` 空間緊縮｜隱藏 `.idle-sub` / 空 `.result-banner` 並緊縮間距與矮屏選項高後，中央舞台留白 128px 且零重疊。
- `2026-12-25`｜德文目錄名衝突與 R042 離線連結｜德文採用複合詞 `Fingerroulette` 避開與代號重複；`tools/verify.mjs` / `tools/history.mjs` 僅精確放行 R042 `webApps` 錨點。

## 📥 第四層：近期討論收件區（待壓縮）

> 日常討論拍板、解坑、換題、收尾或點名記錄時自動追加於此；滿 10 則、超過 180 行、滿 30 天或里程碑完成時壓縮上移並清空。

（目前無）
