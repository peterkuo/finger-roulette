# finger-roulette 專案規則

此為獨立的 GitHub Pages Web App：**Finger Roulette（指尖命運輪盤）**。先讀全域指示指定的共用庫，或相鄰的 `../webapp-kit/AGENTS.md` 及其共用章節。無法存取時，讀 [完整規則快照](docs/WEBAPP-RULES.md)。本專案的具體例外優先。用繁體中文溝通。

- 每次施工先依共用開工流程檢查規範更新。已登記時從共用庫執行 `node tools/audit.mjs changes finger-roulette`，核對收件匣和適用範圍。再按固定順序查本專案的 `README.md`、`docs/HANDOFF.md`、`docs/KNOWLEDGE.md`、`docs/RIGHTS.md` 和 Git 工作區；預設嚴格隔離不讀其他專案。
- 討論定案、解坑或換題時依共用庫 `docs/KNOWLEDGE.md` 自動記錄重點並定期壓縮。
- 本專案預設遵守兩次確認流程（討論 → 「要開始實做嗎？」 → 預覽 → 「要不要 git & gh？」）；首版 `v001 · Beta` 為使用者當次明確全權授權一條龍執行。後續任何修改與發布均須取得當次明確授權。
- App 交付內容修改後先核對 `origin/main`，第一次預覽前執行 `node tools/prepare-preview.mjs` 編下一版並建置離線單檔，再跑 `node --test tools/verify.mjs`，確認離線檔與來源同步。用 `node tools/preview.mjs` 預覽。

## 本專案特有需求與已核准例外

- **發表標記**：首版以 **`v001 · Beta`**（`version.js` 維持嚴格 `'v001'`，頁首 `#version` 與 `versions.js` `#activeVersion` 顯示 `v001 · Beta`）發表，公開清單 `webApps` 加上 `data-beta`。
- **裝置優先順序**：**偏行動裝置**（核心為桌面平放手機、2–5 人同時真多指觸控），同時完整支援電腦單鼠點擊放置／拖曳／移除模擬與一鍵模擬 4 人。
- **Canvas 手勢例外**：僅在互動畫布 `#arena` 套用 `touch-action: none`、`user-select: none` 與 `-webkit-touch-callout: none` 以防多人壓螢幕觸發捲動、縮放或長按選單；頁首版號／署名（`v001 · Beta by TaiOne`）、結果橫幅與「？」說明視窗內文字皆維持可自由選取與複製。
- **R053 分享按鈕歸類**：屬聚會互動結果型 App，將分享按鈕置於頂列 HUD，點擊呼叫原生 Web Share API 或複製分享文字與乾淨公開網址（不含私人參數）。
- **R042 離線單檔連結例外**：為同時滿足 R042（離線單檔亦須保留 `查看 TaiOne 的其他應用程式 ↗` 連往 `https://peterkuo.github.io/webApps/`），`tools/verify.mjs` 與 `tools/history.mjs` 僅精確放行該筆外部 `<a>` 連結，其餘任何外部 `href`/`src`、統計與網路呼叫仍一律禁止。
- **硬體上限揭露**：iPhone 觸控螢幕與 iOS Safari 同時上限為 5 點觸控，UI 常駐提示並在超過 5 指時柔和提醒，不靜默失效。
- **無聲音訊防休眠**：嚴格禁止（R020）；所有音效皆為 Web Audio 即時合成（進場音階、心跳鼓點、鎖定爆裂），僅在使用者手勢時解鎖。
