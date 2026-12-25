# finger-roulette 素材與授權

起始程式、通用翻譯與工具來自本機 `webapp-kit`，包含既有 MIT 授權的共用部分，保留原聲明。產品邏輯、霓虹畫布、Web Audio 即時合成音效與 PNG 圖示皆為自製，無外部字型、無外部圖片、無外部音檔。TaiOne 僅作個人筆名，商標已查核過，不再重複查核。

| 內容與來源 | 權利人與授權 | 修改與散布條件 | 聲明位置及查核日期 |
| --- | --- | --- | --- |
| `index.html`, `style.css`, `app.js`, `locales.js`, `site.js`, `sw.js`, `download.js`, `versions.js`, `tools/*`（源自 `webapp-kit` 範本並擴充為 Finger Roulette） | TaiOne / MIT License | 允許修改、商用與再散布，須保留著作權與授權聲明 | `LICENSE`、`README.md`、`offline.html` 內嵌授權（2026-12-25） |
| `icons/app-180.png`, `icons/app-192.png`, `icons/app-512.png`（由 `tools/icons.mjs` 以 Node `zlib` 程式化生成） | TaiOne / MIT License | 同上 | `tools/icons.mjs`（2026-12-25） |
| Web Audio 音效（進場音階、心跳鼓點、鎖定爆裂和弦） | 即時演算法合成，零外部素材 | 同上 | `app.js`（2026-12-25） |
| 介面字型 | 使用者裝置系統字型（`system-ui`, `Noto Sans TC`, `PingFang TC`, `Microsoft JhengHei`） | 不內嵌或散布字型檔 | `style.css`（2026-12-25） |
| 產品名稱 `Finger Roulette` / `指尖命運輪盤` | 常見聚會遊戲敘述性名稱，未宣稱商標或暗示第三方背書 | Beta 試作版，非商業免費開源 | 2026-12-25 |

## 歷史版本

每次封存核對原版 `LICENSE`、第三方素材與再散布條件，保留原始署名及完整授權。封存自乾淨的單檔，僅保留 R042 `webApps` 公開清單連結，不載入統計，排除重大風險版時同步撤下檔案。

## 瀏覽統計（2026-12-25）

正式站以 [GoatCounter 計數端點](https://www.goatcounter.com/help/pixel) 統計連線瀏覽，固定路徑 `/finger-roulette/` 與固定標題，排除網址參數、片段、觸控操作與抽籤結果。未散布第三方統計程式。服務會處理 IP 與瀏覽器資訊以辨識工作階段，見[隱私說明](https://www.goatcounter.com/help/privacy)與[使用條款](https://www.goatcounter.com/help/terms)。本機預覽與離線下載版不啟用。
