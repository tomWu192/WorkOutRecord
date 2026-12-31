# FitLog 健身儀表板

使用 Node.js 22.18+ 或 24，在專案目錄執行 `npm ci`、`npm run dev`。正式版請先執行 `npm run build`，再用 `npm run preview -- --host 127.0.0.1` 開啟 http://127.0.0.1:4173/ 。

## 使用

- 首次總覽顯示範例。點「範例資料 ×」或儲存第一筆個人紀錄即可退出。範例不會匯出。
- 以週一為一週起點，同一天多次訓練計一天。下一次課表依最近完成的 Day 循環，可手動切換。
- 重訓先輸入次數，再勾選完成。徒手動作重量留空，Day 4 有氧欄位記分鐘。點「完成訓練」後才會納入歷史及備份。重訓草稿在本機自動保留，切換課表會重新開始。
- 正式版第一次連線載入後由 Service Worker 快取。部署於網站根目錄，使用 HTTPS 或 localhost。不同主機、連接埠和瀏覽器的資料分開儲存，請固定使用同一網址。
- 資料保存在 localStorage。清除網站資料前請先至「設定與備份」下載 JSON，備份為明文，請妥善保管。

## 測試

`npm test` 執行公式及備份驗證測試。正式版預覽於 127.0.0.1:4173 執行時，可用 `npx playwright install chromium` 安裝測試瀏覽器，再執行 `npm run test:browser`。亦可用 PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH 指定相容的 Chromium。
