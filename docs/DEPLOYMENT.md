# Workers Static Assets + GitHub 部署指南（Buildwise）

此 Repository 使用 **Cloudflare Workers Static Assets**，不是 Legacy Pages。沒有後端程式、登入或資料庫；網站內容皆存放在 `public/`。

## 目前結構

```text
wrangler.jsonc           # Worker 名稱、靜態資產目錄
package.json             # npm test / Wrangler 本地依賴
public/
  index.html
  favicon.svg
  _headers               # Cloudflare 靜態安全回應標頭
  assets/
    styles.css
    app.js
  content/                 # 教材資料（manifest.json＋units/*.json）
docs/                    # 開發文件，不會當成公開網站資產
scripts/                 # 本機與 GitHub Actions 基礎檢查
```

## GitHub 連接 Cloudflare

1. 登入 [Cloudflare Dashboard](https://dash.cloudflare.com/)，進入 **Workers & Pages → Create application → Import a repository**（或 Workers → Connect to Git）。
2. 選擇 GitHub Repository：`sheena880426/buildwise-learning`。本 Repository 為 Private，授權 GitHub 整合即可，不必改為 Public。
3. 設定：
   - **Project name**：`buildwise-learning`
   - **Production branch**：`main`（若介面有此欄）
   - **Root directory**：Repository 根目錄（`/`，通常留預設）
   - **Build command (Optional)**：留空
   - **Deploy command**：`npx wrangler deploy`
   - **Preview command**：`npx wrangler preview`
   - **Enable Preview builds**：建議開啟
   - **Protect with Cloudflare Access**：若要公開作為作品集，維持關閉
4. 按 **Deploy**。Cloudflare 依根目錄的 `wrangler.jsonc` 自動部署 `public/` 內的靜態檔案。

> 不要填 `npm run build`、`dist` 或 `public` 當作 Cloudflare 的 Build command。Wrangler 已經從設定檔讀取 assets.directory。
>
> 無需新增 Worker 的 `main` 程式入口，因為這個專案只部署靜態網站。

## 上線後確認

- [ ] Cloudflare Builds / Deployments 顯示 success。
- [ ] 打開 Cloudflare 提供的 `*.workers.dev` 網址，首頁顯示且 CSS 正常。
- [ ] 點桌面或手機左上角 Logo 返回首頁。
- [ ] 所有課程與流程圖正常打開，手機無橫向溢出。
- [ ] 名詞可按單元篩選並預設收合。
- [ ] 完成一課並刷新網頁，學習進度仍保留在同一瀏覽器。
- [ ] 「學習進度」可下載 JSON 備份，並成功匯入。
- [ ] 網路回應包含必要安全標頭（`public/_headers`）。
- [ ] 透過私人瀏覽模式確認網站不需登入即可公開瀏覽（若希望公開）。

## GitHub 更新

修改程式、提交 Commit 並 Push 到 `main` → Cloudflare Workers Builds 自動部署。
建議先開 Pull Request，確認 GitHub Actions 與 Preview，再合併正式主分支。

## 常見問題

- **404／空白頁**：檢查 `wrangler.jsonc` 是否位於根目錄，`assets.directory` 是否為 `./public`，以及 GitHub 是否完整同步。
- **CSS 或 JS 找不到**：確認 `public/assets/styles.css` 和 `public/assets/app.js` 存在、路徑大小寫正確。
- **畫面顯示「教材暫時無法載入」**：確認 `public/content/manifest.json` 與其中列出的單元檔都存在，並先執行 `npm test`。
- **部署失敗**：開啟 Cloudflare Deployments/Builds 的 Log，查詢 Wrangler 錯誤文字。
- **進度消失**：localStorage 以來源網址及瀏覽器區隔；換網域需先匯出，再匯入備份。

官方參考：
- [Workers 靜態網站設定](https://developers.cloudflare.com/workers/static-assets/binding/)
- [Workers Builds 設定](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/)
- [Workers 靜態標頭](https://developers.cloudflare.com/workers/static-assets/headers/)
