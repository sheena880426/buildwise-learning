# 新增或修改教材

教材內容放在 `public/content/`，程式（`public/assets/app.js`）只負責顯示。新增一個單元＝新增一個 JSON 檔，不需要改程式。

```text
public/content/
├── manifest.json          # 單元清單、網站版本、查核紀錄
└── units/
    ├── 01-web.json        # 一個單元一個檔：單元資訊、課程、名詞
    ├── ...
    └── 06-practice.json
scripts/published-lesson-ids.json   # 已發布的課程 ID 清單
templates/unit.template.json        # 新單元模板
```

## 三條規則

1. **課程 ID 一旦發布就不能改名或刪除。** 訪客的學習進度用課程 ID 記錄，改了 ID，那堂課的進度就會消失。想調整順序，就調整課程在檔案裡的排列位置，不要重新編號。
2. **新課 ID 接著最大的號碼往後編**，並加到 `scripts/published-lesson-ids.json` 的 `ids` 最後面。
3. **還沒查核的課不要加 `review` 欄位。** 網站會自動標示「尚待查核」。查核完成後才補上 `"review": {"date": "YYYY-MM-DD"}`；若查核時有修正，加上 `"note"` 寫明改了什麼。

## 新增一個單元

1. 複製 `templates/unit.template.json` 到 `public/content/units/`，檔名用「兩位數編號-英文代號.json」，例如 `07-devtools.json`。
2. 修改 `unit`：`id`（小寫英文，不可與現有單元重複）、`number`、標題、說明、圖示與單元總覽圖。
3. 把所有【】括起來的佔位文字換成正式內容。每堂課複製一份 `lessons` 裡的物件。
4. 在 `public/content/manifest.json` 的 `units` 最後加上 `"units/07-devtools.json"`。
5. 把新課 ID 加進 `scripts/published-lesson-ids.json`。
6. 執行 `npm test`，依錯誤訊息修正到出現 `PASS`。
7. 用 `npx wrangler dev` 在本機打開網站，實際點過新單元、每堂新課與名詞表。

## 在既有單元加一堂課

在該單元檔的 `lessons` 加一個物件（可從模板複製），然後做上面的第 5–7 步。

## 每堂課的檢查清單

`npm test` 會自動檢查格式；下面這些需要人工確認：

- [ ] 核心重點、基礎解說、比喻、例子、注意事項、重點整理、練習都已填寫，沒有留下【】佔位文字
- [ ] 至少 1 段深入解說、1 個實際案例（可用敘事或步驟）
- [ ] 測驗：題目清楚、只有一個正確答案、`correct` 指向正確選項（從 0 開始數）、`tip` 說明為什麼
- [ ] 概念圖：節點順序不會誤導；並列的概念不要畫成先後流程，必要時在 `note` 說明
- [ ] 有估時才設定正整數 `minutes`。圖解節點保留名稱，沒有獨立說明可將第 3 欄留空。
- [ ] 至少 1 個官方來源（https），而且來源真的支持課文的說法
- [ ] 時間敏感的資訊（額度、價格、版本、產品介面）註明查閱日期
- [ ] 新名詞有對應的 `lesson`，迷你圖解 `mini` 為 3 段文字（可省略）
- [ ] 本機預覽過手機與桌面版面

## 查核紀錄

`manifest.json` 的 `review.scope` 記錄的是**當次查核實際涵蓋的數量**，屬於歷史紀錄，所以新增內容後不要直接改大。重新完成整體查核後，再一起更新 `review.date` 與 `review.scope`。
