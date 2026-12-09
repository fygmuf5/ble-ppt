# BLE 點名系統 總審簡報（網頁版）

基於低功率藍牙之學生點名與定位系統｜銘傳大學資工系 專題研究總審

**簡報網址：https://fygmuf5.github.io/ble-ppt/**

操作：← → 或空白鍵翻頁、F 全螢幕、右上角小房子回章節頁。（畫面上不顯示講稿按鈕；報告時需要可按 N 叫出講稿）
章節頁可直接點選章節；「系統實作」那列的三個按鈕分別跳到點名 App、伺服器、定位系統。

## 誰負責哪個檔案

| 檔案 | 章節 | 負責人 |
|---|---|---|
| `intro.html` | 01 Intro | 吳宗銘 |
| `app.html` | 02 系統實作｜點名 App | 黃裕程 |
| `server.html` | 02 系統實作｜伺服器 | 張煜晨 |
| `location.html` | 02 系統實作｜定位系統 | 蕭宏均 |
| （自動產生） | 03 DEMO 分隔頁 | — |
| `summary.html` | 04 總結 | 呂紹揚 |

共用檔案（改之前先在群組說一聲）：

| 檔案 | 用途 |
|---|---|
| `index.html` | 簡報入口：封面、章節頁，依 `CHAPTERS` 清單載入各章 |
| `style.css` | 共用的顏色、字型、版面與元件 |
| `deck.js` | 簡報引擎：翻頁、縮放、講稿、頁碼、回章節按鈕（一般不用改） |
| `start.bat` | 本機預覽整份簡報用 |

**只改自己負責的章節檔**，大家就不會改到同一個檔案，也不會互相衝突。

## 怎麼編輯自己的章節

### 方法一：直接在 GitHub 網頁上改（不用裝任何東西）

1. 請庫的擁有者把你加為協作者（Settings → Collaborators → Add people），到信箱接受邀請。
2. 打開本庫，點進自己的檔案（例如 `app.html`），按右上角的鉛筆圖示 ✏️ 編輯。
3. 改完按 **Commit changes…**，選「Commit directly to the `main` branch」，送出。
4. 約 1～2 分鐘後，重新整理簡報網址就會看到更新（可到上方 **Actions** 分頁看部署進度）。

> 想先在自己電腦上試做：把自己的章節檔下載下來，和 `style.css`、`deck.js` 放在同一個資料夾，雙擊章節檔就能預覽，做好再貼回 GitHub。

### 方法二：用 git

```bash
git clone https://github.com/fygmuf5/ble-ppt.git
cd ble-ppt
# 改自己的章節檔……
git pull            # 先拿到別人最新的改動
git add app.html
git commit -m "更新點名 App 章節"
git push
```

## 本機預覽

- **只看自己那章**：直接雙擊自己的章節檔（例如 `app.html`）。
- **看整份簡報**：雙擊 `start.bat`（電腦需要有 Python），瀏覽器會開啟 `http://localhost:8000/index.html`。
  直接雙擊 `index.html` 不行，因為瀏覽器不允許網頁從本機檔案讀取其他章節；放在 GitHub Pages 上沒有這個限制。

## 寫自己章節的規則

1. 投影片都放在 `<main class="chapter ...">` 裡，每頁一個 `<section class="slide">`。
2. 標題用 `<h1 class="t">`，副標用 `<div class="sub">`；講稿寫在 `data-notes="..."`。頁尾、頁碼會自動產生。
3. 本章專屬樣式寫在檔案上方的 `<style>`，選擇器一律以自己的章節 class 開頭（例如 `.ch-app .xxx`）。
4. 元素 id 以章節名稱開頭（例如 `app-login`），避免和別章撞名。
5. 互動程式寫在 `<script data-chapter-script>` 裡；要在進入某頁時播動畫，給該頁 `data-slide="app-xxx"`，再寫
   `Deck.onEnter('app-xxx', () => { ... })`。可以參考 `intro.html` 的寫法。
6. 圖片放進 `img/` 資料夾，用相對路徑引用（例如 `img/app-login.png`），檔名以自己的章節名稱開頭。
7. 共用的顏色、元件要改，請改 `style.css`，並告知大家。
8. 要調整章節順序或新增章節，改 `index.html` 裡的 `CHAPTERS` 清單。
