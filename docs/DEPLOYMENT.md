# Cloudflare Pages + GitHub 部署指南

此 Repository 已包含可直接部署的靜態資產；**不需要 npm install、框架建置或後端 Worker**。

## 首次連接

1. 登入 [Cloudflare Dashboard](https://dash.cloudflare.com/)。
2. 開啟 **Workers & Pages → Create application → Pages**（介面名稱可能隨產品更新）。
3. 選擇 **Connect to Git**，授權 Cloudflare 存取此 Repository。
4. 選擇 GitHub Repository：`sheena880426/buildwise-learning`。
5. 設定：
   - **Production branch**：`main`
   - **Framework preset**：`None`
   - **Build command**：若非必填就留空；如 UI 要求，可使用 `exit 0`
   - **Build output directory**：`.`（Repository 根目錄）
6. 按照 Cloudflare 畫面完成 Deploy。

> Repository 目前是 **Private**。Cloudflare Git 整合需要授權對它的讀取權限；Repository 不必為了部署變成公開。

## 更新流程

修改檔案 → Commit → Push 到 `main` → Cloudflare Pages 觸發部署。

建議：先在 feature branch 修改，再開 Pull Request；合併前使用 Pages 的預覽部署確認是否正常。

## 上線後檢查

- [ ] 首頁正常載入且 CSS/JavaScript 沒有 404
- [ ] Logo 在桌面、手機上都能回首頁
- [ ] 35 篇課程可開啟；流程圖不溢出手機螢幕
- [ ] 115 個名詞預設收合；可按單元篩選
- [ ] 完成課程、重新整理頁面後進度仍存在
- [ ] 匯出 JSON、再匯入至同一網站可正常還原
- [ ] 使用無痕模式或另一瀏覽器，可正常載入初始空進度
- [ ] HTTP 安全標頭生效（`_headers` 檔只在 Cloudflare Pages 靜態部署時生效）
- [ ] 手機透過行動網路可存取正式網址

## 常見問題

**網站正常但沒樣式**：檢查 `assets/styles.css` 路徑與大小寫。

**首頁空白**：開啟瀏覽器開發者工具 Console/Network，檢查 `assets/app.js` 是否載入以及是否有執行錯誤。

**學習進度不見**：先確認是否換瀏覽器、網域、無痕模式或清除網站資料。若事先有下載備份，可用「學習進度」頁匯入。

**不小心部署壞版**：到 Cloudflare Pages → Deployments 查看之前的部署並 Rollback。不要直接刪掉 Repository。

## 已知限制

- 本專案沒有登入與雲端同步。
- 如果從 `pages.dev` 搬到自訂網域，兩者的 localStorage 不會互通。
- 提交到 GitHub 不等於已經部署；需等 Cloudflare 顯示部署成功，再核對公開網址。
