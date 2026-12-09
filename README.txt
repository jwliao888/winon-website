Winon EventMind 官網 — 靜態站點打包檔
======================================

一、內容
- 7 個 HTML 頁面：index（關於我們首屏）、solution、product、demo、scenario、proof、contact
- assets/：圖片、影片、site.css、site.js
- 本站為純靜態網站，無後台、無資料庫，可部署到任何靜態託管平台。

二、本地預覽
- 用瀏覽器直接打開 index.html 即可；
- 或在本目錄執行 `npx serve` / `python -m http.server 8099`，再訪問 http://127.0.0.1:8099。

三、部署到免費靜態平台（擇一）
- Netlify Drop：https://app.netlify.com/drop ，把整個資料夾拖入即可。
- Vercel：https://vercel.com/new ，Import 本資料夾後 Deploy。
- Cloudflare Pages：https://pages.cloudflare.com ，連接或上傳本資料夾。
- GitHub Pages：見下方說明。

四、綁定自有域名（可日後再做）
- 在平台的 Domain 設定頁新增你買的域名，並按平台指引到域名商處修改 DNS 解析；SSL 憑證由平台自動簽發。

五、注意事項
- 圖片、影片路徑皆為相對路徑，上傳時請保持整個資料夾結構（assets/ 不可改名）。
- 網頁字型由 Google Fonts 公開 CDN 載入；初次開啟需連網。
- 若日後修改內容，重新上傳整個資料夾覆蓋即可。
