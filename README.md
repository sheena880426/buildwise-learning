# Buildwise｜從零開始學習 Web 開發與 Vibe Coding

以繁體中文製作、適合手機閱讀的互動式自學網站。透過生活比喻、架構圖、實際案例與小測驗，幫助沒有程式背景的學習者理解網站、部署、Docker、資訊安全與 Vibe Coding。

> 專案狀態：已整理成可部署到 **Cloudflare Pages** 的純靜態網站；**尚未在本次提交中確認正式公開網址**。正式上線後可補上 Live Demo 連結。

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
  ├─ 教材內容與名詞索引：前端靜態資料
  ├─ 顯示與互動：瀏覽器內執行
  └─ 學習進度與收藏：localStorage

Cloudflare Pages（選用）
  └─ 提供靜態檔案與 HTTPS 網站網址
```

目前沒有後端、資料庫、登入系統或需要另外申請的 API Key。網站部署後仍需留意：瀏覽器資料清除、換裝置或換網域時，本機進度不會自動同步。備份與還原功能請見「學習進度」頁。

## 專案結構

```text
.
├── index.html             # 首頁與應用程式入口
├── assets/
│   ├── styles.css         # 排版與配色
│   └── app.js             # 教材資料、圖解、互動與學習進度
├── favicon.svg
├── _headers               # Cloudflare Pages 靜態 HTTP 安全標頭
├── docs/
│   ├── ARCHITECTURE.md    # 架構說明及擴充建議
│   ├── DEPLOYMENT.md      # GitHub → Cloudflare Pages 指南
│   └── CONTENT_QUALITY.md # 教材查核及維護說明
├── scripts/
│   └── check.mjs          # 零依賴的靜態檢查
├── package.json
├── .editorconfig
└── .gitignore
```

## 在本機預覽

下載 Repository 後，於專案根目錄執行：

```bash
python -m http.server 8000 --bind 127.0.0.1
```

在瀏覽器打開 `http://localhost:8000`。停止服務可按 `Ctrl+C`。

> 不建議直接用 `file://` 當成正式測試方式：不同瀏覽器對檔案來源的存取與 localStorage 行為可能不同。

## 檢查程式

使用 Node.js 執行基本靜態檢查，**不需要 npm install**：

```bash
npm test
```

這只檢查檔案結構、資料筆數、JavaScript 語法與必要標記，不能取代手機瀏覽器實測、內容查核或資訊安全審查。

## 部署到 Cloudflare Pages

1. 在 Cloudflare Dashboard 開啟 **Workers & Pages → Create application → Pages**。
2. 選擇 **Connect to Git**，並連接此 GitHub Repository。
3. 設定 **Framework preset: None**、**Production branch: main**。
4. 若畫面要求 Build command，可填 `exit 0`；**Build output directory** 填 `.`（根目錄）。
5. 部署後，以 Cloudflare 顯示的 `*.pages.dev` 網址進行手機與桌面驗收。

完整說明見 [部署指南](docs/DEPLOYMENT.md)。

## 安全與隱私

- 請勿將 API Key、密碼、私人資料、`.env` 或其他敏感檔案提交至 Git。
- 網站教材公開可讀；**不包含登入和存取權限控制**。
- 完成狀態與收藏留在使用者自己的瀏覽器，無雲端同步。
- `_headers` 提供部分瀏覽器安全標頭，但**不代表已完成安全稽核**。

## 教材品質與限制

教材內容根據官方文件進行過概念性查核，但教學比喻不等於技術規格；產品額度、操作介面與官方服務可能改變。詳細資訊請見 [內容查核說明](docs/CONTENT_QUALITY.md) 及站內「內容查核」頁。

## 開發與後續擴充

目前優先維持輕量靜態架構。當教材持續增加，可考慮將 `assets/app.js` 內的課程與名詞資料移至獨立的 Markdown 或 JSON 檔案，再進一步導入內容建置工具，而不必提前新增資料庫或登入服務。

---

*Built for learning, clarity, and maintainability.*
