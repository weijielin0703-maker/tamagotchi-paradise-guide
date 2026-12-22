# Tamagotchi Paradise 圖鑑＋攻略（非官方粉絲站）

純靜態網站，可直接放上 GitHub Pages（把本目錄檔案放到 repo 根目錄或 `docs/`，在 Settings → Pages 選分支即可）。不需要 build step。

## 內容

- 角色圖鑑：7 台機、9 個領域／星球、共 199 項，中文名為主（社群非官方譯名，少數暫譯），附英文名與日文名，搜尋支援中／英／日，可依機台／領域／階段篩選。
- 進化路線矩陣：每個領域／星球一張，欄＝兒童期主食類別（含尋蛋地點、食物點數），列＝照顧等級（0 完美雙錶滿5／0–1 良好／2–5 普通／6+ 疏照顧）。
- 角色詳細面板雙分頁：「養成紀錄」（收集勾選＋備註，localStorage 保存，進度 x/199）與「養成攻略」（兒童→青年→成體路線、主食與食物細胞、飯糰／太陽／龍捲風條件）。
- 攻略章節：主機與版本、進化三大法則、霓虹星球版、養成路線圖、尋蛋地圖、食物類別速查、照護手冊、連線與系統、大蛋機、台灣據點、商店碼、注意事項。
- 商店碼 116 組（含 3 組聯名碼）＋實驗室密碼 22 組，可搜尋、點選複製。
- 台灣 Lab Tama 據點 5 處（台北車站、微風紀伊國屋、台中、台南府前、高雄車站），出發前請電話確認。

## 檔案

- `index.html` — 頁面骨架
- `styles.css` — 深色主題與進化矩陣版式
- `app.js` — 章節、圖鑑、矩陣、詳細面板、碼搜尋複製
- `data.js` — 199 項角色、9 領域矩陣、商店碼與實驗室密碼資料（UTF-8 文字）
- `README.md` — 本說明

所有檔案皆為 UTF-8 文字，沒有 binary 檔案；角色圖以 URL 引用（hotlink），不下載、不內嵌 base64。

## 圖片說明（重要）

角色圖為 Bandai 官方美術圖，但多數經公開粉絲圖床引用（Tama Tracker 的官方圖 WebP、Fandom Wiki 圖），不是 Bandai 官網網域的直接連結——官網圖片 URL 無法批次取得。若圖床失效，圖片會無法顯示，屆時需更換 `data.js` 內的 `img` URL。

例外（頁面上有標明）：

- 蛋：舊圖未取得，暫用示意圖。
- Myaotchi、Morumotchi、Jemutchi、Bacchi：官方圖鑑未收錄該名稱，使用 Wiki 圖。
- 森林／南國／冰雪青年期：暫以該領域兒童期圖示意。

## 資料來源

- 既有研究報告（2026-12-11）：Tamagotchi Paradise 攻略研究，含版本、進化、照護、連線與未證實項目。
- TamaOK（tamaok.com）領域／進化表：角色名單、食物類別與點數、中文名對照。
- Tamagotchi Wiki（tamagotchi.fandom.com）：商店碼、實驗室密碼、角色圖。
- TamaVault（tamavault.com）：商店碼彙整。
- Tamagotchi Paradise Fan Guide（tamagotchi.plantchosen.com）：睡眠時間、Golden Peach。
- Tama Tracker（tama-tracker.vercel.app）：官方美術圖引用。
- 台灣 Lab Tama 據點為查證後 5 處；網路流傳的三創／LaLaport／夢時代查無確認，未列入。

本站為非官方粉絲攻略，與 Bandai 無關；Tamagotchi 為 Bandai 商標，角色圖版權屬 Bandai。中文名為社群非官方譯名。商店碼與實驗室密碼為社群彙整，輸入前請核對機型適用範圍。

## 已知未證實項目

- 毛蓬蓬欄 Milktchi／Neliatchi 順序未確認（照現有攻略寫法）。
- 機器兔吉（Mimimimitchi）取得條件未完全證實。
- 商店碼 116 組組成經多來源彙整核對；另有來源列 Kuchipatchi 實驗室密碼，未證實、未列入。
- 生病機率、尋蛋機率為社群估計。
