# 英文小鎮 English Town

全年齡英文學習經營遊戲。玩家經營一個小攤位，用英文和來買東西的居民互動，英文程度會隨著遊戲進度一起提升。

## 第 1 版功能

- **多位玩家**：同一台裝置可以建立多位玩家，每個人的進度分開存
- **年齡模式**：小孩（卡通小鎮、動物角色、全程語音）、青少年（街頭塗鴉風、人物角色）、成人（溫馨村莊風、人物角色）
- **互動小鎮**：點地面走路、點建築物進去、點居民聽英文招呼，晚上會變夜景
- **手機／平板**：可「加入主畫面」全螢幕使用，直放橫放都能玩
- **聲音角色**：5 種 Azure 錄音室聲音（台灣國語＋英文），每台裝置聽起來都一樣
- **開幕日（快速程度判斷）**：最多 4 位客人、約 1 分鐘；依年齡從不同難度開始，答對變難、答錯變簡單（可跳過）
- **3 個單元**：字母（26）、水果（12）、數字 1–20（Lv 2 開放）
- **4 種題型**：聽音選圖、看圖選字、新單字介紹卡、「好幾個」水果訂單（Lv 3 開放）
- **自動調整難度**：連續答對 3 題就變難，連續答錯 2 題就變簡單（選項數量、語速）
- **間隔複習**：用 Leitner 卡盒法，答錯的單字會更常出現，學會的單字隔越來越久才複習
- **本週主題**：玩家自己選想練的單元
- **介面語言**：Lv 1–3 中文為主，Lv 4 起英文為主
- **成長回饋**：金幣、經驗值、升級、布置攤位、單字圖鑑、連續天數、家庭排行榜
- **存檔**：存在瀏覽器 localStorage，可以匯出或匯入備份檔來換裝置

## 檔案結構

```
index.html        入口
css/style.css     樣式
data/units.js     單字庫（新增單字改這裡）
js/art.js         原創 SVG 插圖（水果、字母、數字、動物、小鎮）
js/core.js        存檔、語音音效、間隔複習
js/game.js        遊戲規則：解鎖、等級、難度、出題
js/app.js         畫面與流程
assets/icon.svg   網站圖示
```

不需要安裝或打包工具。直接用瀏覽器打開 `index.html` 就能玩。

## 新增單字

打開 `data/units.js`，在對應單元的清單裡加一筆。例如在水果加上奇異果：

```js
{ id: 'kiwi', en: 'kiwi', zh: '奇異果', plural: 'kiwis', article: 'a', ex: 'The kiwi is green inside.', exZh: '奇異果裡面是綠色的。' },
```

新水果也要在 `js/art.js` 的 `fruits` 加上一張圖。沒有加的話，會先暫時顯示蘋果的圖。

## 上架到 Cloudflare

1. 到 Cloudflare 後台，選 **Workers & Pages → Create → Pages → Connect to Git**
2. 選這個 GitHub repo
3. Framework preset 選 **None**，Build command **留空**，Build output directory 填 **/**
4. 按 **Save and Deploy**

之後每次推送到 `main` 分支，網站就會自動更新。

## 接下來的開發

- 第 2 階段：口說題型（語音辨識）、角色服裝、更多單元（顏色、動物…）
- 第 3 階段：同一台裝置分割畫面多人遊戲（市場搶答、合作訂單）
- 第 4 階段：帳號登入、雲端存檔（Cloudflare Workers + D1）、好友排行榜
- 之後：中級內容、閱讀、拼字寫作、文法

## 素材來源

- 青少年頭像：[Lorelei](https://www.dicebear.com/styles/lorelei/) by Lisa Wischofsky（CC0 1.0），透過 DiceBear 產生
- 成人頭像：[Notionists](https://www.dicebear.com/styles/notionists/) by Zoish（CC0 1.0），透過 DiceBear 產生
- 其他插圖（小鎮、水果、動物、圖示）：本專案原創
- 語音：Microsoft Azure 語音服務預先錄製
