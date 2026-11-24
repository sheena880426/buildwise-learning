# Buildwise｜從零開始學習 Web 開發與 Vibe Coding

以繁體中文製作、適合手機閱讀的互動式自學網站。透過生活比喻、架構圖、實際案例與小測驗，幫助沒有程式背景的學習者理解網站、部署、Docker、資訊安全與 Vibe Coding。

> 專案狀態：已整理成可部署到 **Cloudflare Workers Static Assets** 的純靜態網站；**尚未在本次提交中確認正式公開網址**。正式上線後可補上 Live Demo 連結。

## 功能

- **6 大單元／35 篇課程**：分單元閱讀、章節導覽、深度解說與實際案例
- **115 個名詞**：中英對照、單元篩選、可展開解釋與相關課程
- **圖解式學習**：單元總覽、流程圖、架構圖與名詞迷你圖解
- **互動複習**：每章小測驗、完成狀態、收藏、搜尋
- **響應式介面**：手機與桌面皆可閱讀；預設「暖砂陶土」配色，另外提供配色切換
- **無帳號需求**：學習進度儲存在瀏覽器 `localStorage`，不會自動跨裝置同步

## 技術架構

```text
Browser (HTML / CSS / JavaScript)
  ├─ 教材內容與名詞索引：public/content/ 的 JSON 檔
  ├─ 顯示與互動：瀏覽器內執行
  └─ 學習進度與收藏：localStorage

Cloudflare Workers Static Assets（部署平台）
  └─ 提供靜態檔案與 HTTPS 網站網址
```

目前沒有後端、資料庫、登入系統或需要另外申請的 API Key。網站部署後仍需留意：瀏覽器資料清除、換裝置或換網域時，本機進度不會自動同步。備份與還原功能請見「學習進度」頁。

## 專案結構

```text
.
├── wrangler.jsonc          # Workers Static Assets 設定
├── public/                # 靜態網站發布目錄
│   ├── index.html
│   ├── assets/
│   │   ├── styles.css
│   │   └── app.js       # 顯示與互動程式
│   ├── content/         # 教材內容（一個單元一個 JSON 檔）
│   ├── favicon.svg
│   └── _headers
├── docs/                  # 維護與部署文件
├── scripts/               # 靜態檢查與已發布課程 ID 清單
├── templates/             # 新單元模板
├── package.json
├── .editorconfig
└── .gitignore
```

## 在本機預覽

下載 Repository 後，於專案根目錄執行：

```bash
npx wrangler dev
```

在瀏覽器打開 Wrangler 終端機顯示的本機網址（通常是 `http://localhost:8787`）。停止服務可按 `Ctrl+C`。

> 不建議直接用 `file://` 當成正式測試方式：不同瀏覽器對檔案來源的存取與 localStorage 行為可能不同。

## 檢查程式

使用 Node.js 執行基礎靜態檢查。部署 Wrangler 需要安裝專案的 npm 依賴，且需要能連線到 Cloudflare。

```bash
npm test
```

這只檢查檔案結構、資料筆數、JavaScript 語法與必要標記，不能取代手機瀏覽器實測、內容查核或資訊安全審查。

## 部署到 Cloudflare Workers Static Assets

1. 在 Cloudflare Workers & Pages 選 **Workers → Connect to Git**。
2. 連接此 Repository，選擇 `main` 作為正式分支。
3. Build command 留空、Deploy command 填 `npx wrangler deploy`。
4. Wrangler 使用根目錄 `wrangler.jsonc`，發布 `public/` 裡的檔案。

完整說明見 [部署指南](docs/DEPLOYMENT.md)。

## 安全與隱私

- 請勿將 API Key、密碼、私人資料、`.env` 或其他敏感檔案提交至 Git。
- 網站教材公開可讀；**不包含登入和存取權限控制**。
- 完成狀態與收藏留在使用者自己的瀏覽器，無雲端同步。
- `public/_headers` 提供部分瀏覽器安全標頭，但**不代表已完成安全稽核**。

## 教材品質與限制

教材內容根據官方文件進行過概念性查核，但教學比喻不等於技術規格；產品額度、操作介面與官方服務可能改變。詳細資訊請見 [內容查核說明](docs/CONTENT_QUALITY.md) 及站內「內容查核」頁。

## 開發與後續擴充

目前優先維持輕量靜態架構。教材內容已與程式分離，放在 `public/content/`；新增單元或課程的步驟與規則請見 [新增或修改教材](docs/ADDING_CONTENT.md)。

---

*Built for learning, clarity, and maintainability.*
