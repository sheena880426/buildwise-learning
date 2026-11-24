# 教材來源與查核說明

## 教材規模

- 6 個單元、35 篇課程
- 115 個中英對照的技術術語
- 課程、單元與名詞的流程圖、概念示意
- 每章小測驗與對應的官方參考來源

## 查核方式

先前的 V5 教材版本曾針對 35 篇課文、115 個名詞與圖解進行概念一致性檢查，修正包括：

- 資料庫交易與防止重複預約：交易本身不自動保證所有併發情境都安全。
- Cloudflare Tunnel：暫時測試通道與正式部署必須區分。
- Docker Container：容器不等於完全隔離的安全沙盒。
- Secrets、API Key、HTTPS、CORS：避免把顯示層限制誤當成授權或金鑰保護。
- Scalability、Extensibility、Maintainability：區分服務容量與內容可擴充、易維護性。
- 因果與拓樸：流程圖避免把平行元件誤畫成必然先後依序。

每章查核紀錄與參考連結可於網站內的 **內容查核** 頁查看。

## 來源類型

教材主要使用下列官方資料作為技術概念參考：

- [MDN Web Docs](https://developer.mozilla.org/)
- [Cloudflare Developers](https://developers.cloudflare.com/)
- [Docker Docs](https://docs.docker.com/)
- [OWASP Cheat Sheet Series](https://cheatsheetseries.owasp.org/)
- [Git 官方文件](https://git-scm.com/doc)
- [GitHub Docs](https://docs.github.com/)

## 重要限制

技術文件和平台限制可能隨時間修改；生活化比喻、示例情境及架構建議也不是完整技術規格。本次推送到 GitHub **不代表**重新逐項完成最新版本的官方查核、正式環境資安檢查或各作業系統的實機驗證。

如需更新課程，應查核相關官方文件、對應名詞、流程圖與測驗內容，並在 Pull Request 描述修訂理由。

每堂課的查核狀態記錄在該課的 `review` 欄位；尚未查核的新課不加 `review`，網站會標示「尚待查核」。新增教材的步驟與檢查清單見 [新增或修改教材](ADDING_CONTENT.md)。
