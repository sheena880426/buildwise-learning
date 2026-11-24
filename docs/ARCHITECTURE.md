# Buildwise 系統架構

## 專案採用 Workers Static Assets

```text
GitHub Repository
├── wrangler.jsonc    → 指定 assets.directory = "./public"
├── public/            → 唯一要公開提供的靜態網站內容
│   ├── index.html
│   ├── _headers       → 回應安全標頭
│   ├── assets/        → CSS 與 JavaScript（顯示程式）
│   └── content/       → 教材資料（manifest.json＋每單元一個 JSON）
└── docs/, scripts/, templates/ → 維護文件、測試與模板，不屬於網站資產

Git Push → Cloudflare Workers Builds → Wrangler Deploy → *.workers.dev
                                                    |
                                                    v
                                                 瀏覽器
                                                    |
                                                 localStorage
```

**這個 Worker 目前沒有後端 JavaScript 腳本**：Wrangler 只發布靜態資產，不需要自行撰寫 fetch handler 或 API。

## 網站資料流

1. 訪客瀏覽器請求 HTML、CSS、JavaScript。
2. Cloudflare 直接傳回靜態資產，不需要執行 Worker 運算邏輯。
3. 前端 JS 讀取 `content/manifest.json` 與各單元 JSON，組合後渲染教材、篩選名詞、顯示架構圖與進行測驗。教材檔使用 `cache: no-cache`，更新後訪客會拿到新版。
4. 課程完成狀態與收藏存在瀏覽器 `localStorage`；備份可以手動匯出或還原。

## 為什麼沒有後端

學習網站目前不需要登入、跨裝置同步或 API，採靜態架構可降低維護成本與攻擊面。
若未來增加帳號或 AI API，應額外設計存取權限、密鑰保護、請求限制與資料庫，而不是把密鑰直接寫入前端。

## 擴充與安全

教材資料放在 `public/content/`，與顯示程式分離，新增單元只需新增 JSON 檔（見 [新增或修改教材](ADDING_CONTENT.md)）。`npm test` 會檢查教材格式、課程 ID 是否重複或被改名，以及是否誤放憑證。

只有 `public/` 被發布為靜態網站；不要把私人資料、密鑰或文件放入該目錄。Cloudflare 的 `_headers` 可套用靜態資產回應安全標頭，但不代表已通過全面安全審查。
