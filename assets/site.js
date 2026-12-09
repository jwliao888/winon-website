const nav = document.getElementById('nav');
const onScroll = () => nav.classList.toggle('solid', window.scrollY > 40);
onScroll();
window.addEventListener('scroll', onScroll, {passive:true});

const burger = document.getElementById('burger');
const navLinks = document.getElementById('navLinks');
burger.addEventListener('click', () => navLinks.classList.toggle('open'));
navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => navLinks.classList.remove('open')));

const io = new IntersectionObserver((entries) => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
}, {threshold:.14, rootMargin:'0px 0px -8% 0px'});
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

document.querySelectorAll('.card').forEach(card => {
  card.addEventListener('mousemove', e => {
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    card.style.setProperty('--my', (e.clientY - r.top) + 'px');
  });
});

/* 數字滾動（僅純數字節點） */
const fmt = (n) => n >= 10 ? Math.round(n) : n.toFixed(1);
const numIO = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target;
    const raw = el.textContent;
    const m = raw.match(/^([\d.]+)/);
    if (!m) { numIO.unobserve(el); return; }
    const target = parseFloat(m[1]);
    const suffix = raw.slice(m[1].length);
    let start = null; const dur = 1200;
    const step = (ts) => {
      if (!start) start = ts;
      const p = Math.min((ts - start) / dur, 1);
      const v = target * (1 - Math.pow(1 - p, 3));
      el.innerHTML = (p < 1 ? fmt(v) : m[1]) + suffix;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
    numIO.unobserve(el);
  });
}, {threshold:.4});
document.querySelectorAll('.stat .num, .case .n').forEach(n => numIO.observe(n));

/* ============================================================
   中英文切換（zh-Hant ⇄ en）
   ============================================================ */
(function () {
  var LANG = {
    "讓每一張桌": "Make every table",
    "都成為互動現場": "into an interactive space",
    "讓每一張桌都說話": "let every table speak",
    "下一場活動": "Your next event,",
    "內建電池 · 約 11 小時續航": "Built-in battery · ~11 hours",
    "單機雙面獨立輸出": "Dual independent output per unit",
    "一台控台連接 500 台設備": "One console drives 500 devices",
    "香港首創 · 全球首家": "First in Hong Kong · first in the world",
    "WGO 認證 · 100% 無紙化": "WGO certified · 100% paperless",
    "實機實拍 · 屏幕播放中": "Real unit · screen playing",
    "10.1\" 直式雙面": "10.1\" dual-face portrait",
    "EventMind 是可移動雙面智慧桌面屏與實時控管系統。內容從後台一鍵推送，即時到達每一台屏幕；賓客掃碼即可提問、投票、取得資訊——從頒獎典禮、週年晚宴到國際研討會，全場同步。": "EventMind is a portable dual-face smart table display with real-time live control. Content is pushed from the console in one click and lands on every screen instantly; guests scan to ask, vote and get information — from award ceremonies and anniversaries to international conferences, all in sync.",
    "預約實時系統演示": "Book a live system demo",
    "查看產品規格": "View specifications",
    "單一控台可承載設備": "Devices per console",
    "IPS 全視角顯示": "IPS full-view display",
    "充電後連續播放": "Continuous playback per charge",
    "無紙化 · WGO ESG 認證": "Paperless · WGO ESG certified",
    "不是概念，已經落地的規模": "Not a concept — deployed at scale",
    "想先看哪一部分": "Where do you want to start?",
    "問題、產品、現場、成果，分成四頁各自看完，不必在一頁裡一路滾到底。": "Challenge, product, field, results — four pages, each read on its own, no endless scrolling.",
    "看方案": "See the solution",
    "看它怎麼運作": "See how it works",
    "看現場": "See it in the field",
    "看規格": "See specs",
    "Start Here": "Start Here",
    "01 / SOLUTION": "01 / SOLUTION",
    "02 / PRODUCT": "02 / PRODUCT",
    "03 / LIVE DEMO": "03 / LIVE DEMO",
    "04 / SCENARIO": "04 / SCENARIO",
    "傳統活動的資訊流，幾乎只存在於主螢幕與台上。但賓客真正所在的現場，是那一張又一張的桌。": "In a traditional event the information flow lives on the main screen and the stage. But the real room is the tables.",
    "不應該只有台上看得見": "shouldn't be visible only from the stage",
    "後排與偏角，睇唔清主螢幕": "The back rows can't see the main screen",
    "內容只在主螢幕播放，距離與角度決定了賓客體驗的上限，坐在後排的往往只剩「等結束」。": "Content lives only on the main screen; distance and angle cap the experience, and guests at the back are left waiting for it to end.",
    "跨國賓客，語言成為門檻": "Multinational guests, language as a barrier",
    "講稿與流程只有一種語言，海外與會者跟不上 MC 與嘉賓的節奏，參與感從一開始就被排除。": "One language only: overseas attendees can't follow the MC and speakers, and are shut out from the start.",
    "舉手傳麥克風，費時又混亂": "Handing round the microphone: slow and chaotic",
    "提問環節靠人手傳遞麥克風，流程被打斷，座位較後的賓客常常直接放棄發言。": "Q&A depends on passing microphones by hand; the flow breaks and guests at the back simply give up.",
    "一次性印刷，成本與廢料": "One-off printing, cost and waste",
    "席位表、流程卡、場刊與問卷每次重印；最後一刻改一個名字，整套物料就要重做。": "Seating plans, run cards, programmes and surveys get reprinted every time; change one name at the last minute and the whole set is redone.",
    "三點一線的實時流控": "Real-time control across three points",
    "後排睇唔清、傳麥克風混亂、語言隔閡，三向實時流控怎麼把資訊送到每一張桌。": "Can't see from the back, chaos with the microphone, language barriers — how real-time control delivers information to every table.",
    "後台、桌面屏、手機": "Console · table screen · phone",
    "後台主控台": "Console",
    "後台一鍵推送": "One-click push from console",
    "雙面桌面屏": "Dual-face table screen",
    "賓客手機": "Guest phone",
    "雙面獨立或同步播放": "Independent or synced dual-face playback",
    "一鍵推送・零延遲同步": "One-click push · zero-lag sync",
    "編排內容、審核講稿、按場次與桌號推送，一處管理全場設備。": "Programme content, approve scripts, push by session and table number — manage every device from one place.",
    "全場桌面同步，即時資訊與互動內容一鍵推送。": "Every table in sync — live info and interactive content pushed with one click.",
    "雙面獨立播放": "Independent dual-face playback",
    "一面對內、一面對外，兩組內容互不干擾；或同一畫面 360° 呈現，任何角度都看得見。": "One face for the room, one for the outside — two independent streams; or the same image shown 360°, visible from any angle.",
    "掃碼即時互動": "Scan to interact live",
    "屏幕發布 QR Code，賓客即時提問、投票、下載電子場刊，不必再等麥克風傳到手邊。": "A QR code on the screen lets guests ask, vote and download the e-programme instantly — no waiting for a microphone.",
    "掃碼提問、投票、下載電子場刊，從觀眾變成參與者。": "Ask, vote and download the e-programme by scanning — from spectator to participant.",
    "掃碼，把觀眾變成參與者": "Scan, and the audience becomes participants",
    "雲端內容管理": "Cloud content management",
    "席位表、菜單、互動遊戲與即時通知一鍵更新；臨時改名單，不必重印任何一張卡。": "Seating, menus, games and live notices update in one click; change the list on the day without reprinting a single card.",
    "後台審核流控": "Moderated Q&A flow",
    "賓客掃碼提問先經後台篩選，再精準送到 MC 屏幕，場面可控、流程不被打斷。": "Guest questions are filtered in the console before reaching the MC screen — controlled, uninterrupted.",
    "預載多語言翻譯版本，現場一鍵切換；螢幕上下分區，講稿與 Q&A 同時呈現。": "Multi-language versions preloaded and switched in one tap; the screen splits so script and Q&A run together.",
    "議程、講稿、嘉賓背景、菜單與現場相片，後台改一句，全場屏幕同步更新。": "Agenda, script, speaker profiles, menus and photos — change one line in the console and every screen updates.",
    "半自動講稿發布": "Semi-automated script publishing",
    "蜂窩網絡回傳": "Cellular uplink",
    "香港首創、全球首家的綠色桌面實時雙向互動與流控系統，以無紙化結合現場科技，重塑盛事體驗。": "Hong Kong's first and the world's first green, real-time two-way table interaction and live-control system — paperless on-site technology reshaping the event experience.",
    "EventMind 不是租一疊屏幕，而是一套可複製的活動作業系統：內容從控台發出，即時到達桌面，賓客用手機回應。": "EventMind isn't a stack of rented screens — it's a repeatable event operating system: content leaves the console, lands on the table instantly, and guests respond from their phones.",
    "產品與規格": "Product & Specifications",
    "單手可提的桌上系統": "A table system you carry in one hand",
    "直式雙面顯示・前後獨立輸出": "Portrait dual-face display · independent front/back output",
    "10.1 吋直式雙面屏、三種版面模式，以及透明 OLED、拼接屏牆與滑屏系統。": "A 10.1-inch dual-face portrait display with three layout modes, plus transparent OLED, tiled video walls and the moving-screen system.",
    "屏體 155 × 253 mm、總高 288 mm，鋁合金機身內建電池與 Wi-Fi——不用拉線，也不用現場技術團隊，落地即開機。": "155 × 253 mm panel, 288 mm overall, aluminium body with built-in battery and Wi-Fi — no cables, no on-site tech crew, live on arrival.",
    "屏體": "Panel",
    "底座": "Base",
    "底座高 35 mm・總高 288 mm": "Base height 35 mm · total height 288 mm",
    "屏厚 11 mm": "Panel thickness 11 mm",
    "鋁合金機身・黑色": "Aluminium body · black",
    "亮度 260 cd/㎡": "Brightness 260 cd/㎡",
    "5V / 8W・Type-C 充電": "5V / 8W · USB Type-C charging",
    "連續播放約 11 小時": "Up to 11 hours playback",
    "Wi-Fi・藍牙": "Wi-Fi · Bluetooth",
    "IPS・可視角度": "IPS · Viewing angle",
    "參賽方案": "Submission",
    "MODE A": "MODE A",
    "MODE B": "MODE B",
    "MODE C": "MODE C",
    "全屏圖片": "Full-screen image",
    "上影片 800 × 450，下圖片 800 × 830，資訊與影像同時呈現。": "Video 800 × 450 on top, image 800 × 830 below — information and visuals at once.",
    "800 × 1280 px JPG，適合場刊、席位表與海報式版面。": "800 × 1280 px JPG — ideal for programmes, seating plans and poster layouts.",
    "（原生直式，非標準尺寸會自動縮放）": "(native portrait; other sizes auto-scaled)",
    "全屏影片": "Full-screen video",
    "800 × 1280 px・25 FPS・MP4，單一素材上限 150 MB。": "800 × 1280 px · 25 FPS · MP4, up to 150 MB per file.",
    "分割版面": "Split layout",
    "除了桌面屏": "Beyond the table screen",
    "我們還做整面牆的顯示": "We also build whole-wall displays",
    "55\" 透明 OLED 觸控標牌": "55\" transparent OLED touch signage",
    "面板自身透光，可貼合櫥窗與展櫃，實物與畫面疊合；加裝觸控層後，展示即變成可操作的導覽。": "The panel itself is see-through, so it sits on windows and showcases with the product behind it; add a touch layer and the display becomes an interactive guide.",
    "拼接透明屏牆": "Tiled transparent video wall",
    "1×2 至 2×4 拼接，5 mm 拼縫；整牆播放或分區播放，由同一個後台統一管理。": "Tile from 1×2 to 2×4 with 5 mm bezels; run the wall as one image or split zones, all from one console.",
    "自動滑屏展示系統": "Automated moving-screen display",
    "機械滑軌帶動屏幕移動，配合觸控透明 OLED 或 LCD，做產品解剖、教學與互動導覽。": "A motorised rail moves the screen along the product, paired with touch transparent OLED or LCD, for cut-away demos, teaching and guided tours.",
    "示範影片": "Live Demo",
    "看它怎麼運作": "See how it works",
    "從後台推送、桌面雙面播放，到賓客掃碼互動——整段流程，45 秒看完。": "From console push to dual-face playback to guest scanning — the whole flow in 45 seconds.",
    "45 秒看完後台推送、桌面雙面播放、賓客掃碼互動的整段流程。": "In 45 seconds: push from the console, play both faces on the table, guests scan to interact.",
    "你的瀏覽器不支援影片播放，請": "Your browser can't play this video — ",
    "直接下載影片": "download it directly",
    "後台一鍵推送": "One-click push from console",
    "雙面獨立播放": "Independent dual-face playback",
    "掃碼即時互動": "Scan to interact live",
    "現場零技術人員": "No on-site technician",
    "應用場景": "Use Cases",
    "同一套系統的四種現場": "One system, four settings",
    "頒獎晚宴、國際研討會、企業活動、售樓處與商場客服，同一套硬件的四種現場。": "Award dinners, conferences, corporate events, sales offices and mall service desks — four settings, one hardware set.",
    "頒獎典禮・週年晚宴": "Award ceremonies · Anniversaries",
    "得獎名單、場刊、贊助商內容同步到每一張桌；台上宣布的瞬間，桌邊已經可以掃碼看故事、投票與留念。": "Winners, programmes and sponsor content sync to every table — the moment it's announced on stage, guests can scan for the story, vote and keep a memento.",
    "國際研討會・高峰會": "Conferences · Summits",
    "議程、講者背景、多語言講稿字幕推到桌面；掃碼提問經後台審核直送 MC，跨語言賓客不再被留在門外。": "Agenda, speaker profiles and multilingual captions push to the table; moderated questions go straight to the MC, so no guest is left outside.",
    "企業活動・桌邊互動": "Corporate events · Table engagement",
    "得獎內容、嘉賓資料與現場相片在桌邊即時流轉。": "Award results, guest profiles and event photos flow across the tables in real time.",
    "售樓處・商場客服": "Sales offices · Mall service",
    "樓盤資料、優惠與 QR 導流；一面服務客戶，一面做推廣，同一個位置創造兩份價值。": "Unit information, offers and QR capture; one face serves the buyer, the other promotes — two jobs from one spot.",
    "按受眾、場地與活動流程調整內容模組，硬件不變，場景可以完全複製。": "Swap content modules for audience, venue and run-of-show — same hardware, the scenario replicates completely.",
    "案例": "Cases",
    "案例與認證": "Case Studies & Awards",
    "不是概念，已經落地的規模": "Not a concept — deployed at scale",
    "由香港的大型晚宴、頒獎典禮到專業團體週年活動，EventMind 已有實際部署紀錄。": "From Hong Kong's large banquets and award ceremonies to professional-body anniversaries, EventMind is already deployed in the field.",
    "香港地產行政師協會晚宴": "HKGCSMB Annual Dinner",
    "HKGCSMB 頒獎典禮 2026": "HKGCSMB Awards 2026",
    "香港星級品牌 2019": "Hong Kong Star Brand 2019",
    "聯絡": "Contact",
    "關於我們": "About Us",
    "聯絡我們": "Contact Us",
    "（副標語待用戶提供）": "(Subtitle to be provided)",
    "（公司簡介文字待用戶提供；排版比照 Gridword：左對齊、灰字、寬度上限約 900px。）": "(Company introduction to be provided; laid out like Gridword: left-aligned, grey text, max width about 900px.)",
    "預約演示": "Book a Demo",
    "E N": "E N",
    "想在自己的場地": "want to run it on your own site",
    "跑一次完整流程": "the full flow",
    "我們會帶同一套設備到你的宴會廳、售樓處或辦公室，用你手上的內容跑一次真實流程：後台推送、桌面雙面播放、賓客掃碼互動，然後給你一份可執行的部署方案與報價。": "We bring the same hardware to your ballroom, sales office or boardroom and run the full flow with your own content — console push, dual-face playback, guest scanning — then hand you a deployment plan and quote.",
    "電話": "Phone",
    "星期一至五 09:30 – 18:30": "Mon–Fri 09:30 – 18:30",
    "電郵": "Email",
    "地址": "Address",
    "有興趣想了解": "Want to know more?",
    "掃碼直接聯絡我們": "Scan to chat with us",
    "用手機相機或 WhatsApp 掃一掃，即刻與我們的項目經理對話。傳一張活動場地照片、寫上桌數與日期，我們當日回你部署建議與報價。": "Scan with your camera or WhatsApp to talk to our project manager. Send a photo of the venue with your table count and date, and we'll come back the same day with a plan and a quote.",
    "告訴我們活動類型、桌數與語言版本，我們會回你一份可執行的部署方案與報價。": "Tell us the event type, table count and languages, and we'll send back an executable deployment plan and quote.",
    "預約實時演示": "Book a live demo",
    "產品": "Product",
    "產品規格": "Specifications",
    "系統架構": "System architecture",
    "解決方案": "Solution",
    "首頁": "Home",
    "EventMind Core System": "EventMind Core System",
    "EventMind 便攜雙面桌面屏": "EventMind portable dual-face table screen",
    "EventMind 是可移動的入場方案：可租、可買，也可交由我們代管後台。同一套內容管理，向上延伸到透明 OLED、拼接屏牆與機械滑屏。": "EventMind is a portable entry solution: rent it, buy it, or let us run the console. The same content management scales up to transparent OLED, tiled walls and the moving-screen system.",
    "租賃方案": "Rental plan",
    "10.1\" 直式雙面、內建 30000 mAh 電池，免拉線即可上桌。租賃按活動期計，長期使用可整批採購。": "10.1\" dual-face portrait with a built-in 30000 mAh battery — no cables, straight onto the table. Rent per event, or buy the fleet for long-term use.",
    "直接採購": "Buy outright",
    "後台代管服務": "Managed console service",
    "每桌一台，前後畫面可獨立播放或同步顯示，落地即開機。": "One unit per table; the two faces play independently or in sync, and it's live the moment it lands.",
    "一台控台連接 500 台設備": "One console drives 500 devices",
    "小時": " hours",
    "台": " units",
    "桌": " tables",
    "從宴會廳到售樓處": "From ballroom to sales office",
    "會員互動與專業資訊由主螢幕延伸到每一張桌。": "Member engagement and professional content extend from the main screen to every table.",
    "都成為互動現場": "into an interactive space",
    "香港首創 · 全球首家": "First in Hong Kong · first in the world",
    "參賽方案": "Submission",
    "・參賽方案": "· Submission",
    "・屏厚 11 mm": "· Panel thickness 11 mm",
    "・底座高 35 mm・總高 288 mm": "· Base height 35 mm · total height 288 mm",
    "・亮度 260 cd/㎡": "· Brightness 260 cd/㎡",
    "・連續播放約 11 小時": "· Up to 11 hours playback",
    "切換語言": "Switch language",
    "Winon Holding WhatsApp 二維碼": "Winon Holding WhatsApp QR code",
    "播放影片": "Play video",
    "一場活動": "One event",
    "10.1 吋直式雙面": "10.1-inch dual-face portrait",
    "・100% 無紙化": "· 100% paperless",
    "HK01 十周年晚宴 2026": "HK01 10th Anniversary Dinner 2026",
    "WGO ESG 認證": "WGO ESG certification",
    "不是概念，已經落地的真實案例": "Real deployments, not concepts",
    "由香港會議展覽中心的千人頒獎禮、專業公會的 ESG 頒獎午宴，到酒店宴會廳的週年晚宴，EventMind 在香港已累積數十場實戰部署。以下為客戶同意公開的紀錄。": "From MTR's awards ceremony at HKCEC and professional bodies' ESG award luncheons to hotel-ballroom anniversary dinners, EventMind has run dozens of live deployments across Hong Kong. These are the records our clients agreed to share.",
    "MTR 傑出貢獻及長期服務獎 2026 於香港會議展覽中心宴會廳，全場桌面屏同步顯示": "MTR Grand Awards 2026 at the HKCEC Grand Hall, with every table screen in sync",
    "MTR 傑出貢獻及長期服務獎 2026": "MTR Grand Awards for Outstanding Contribution & Long Service 2026",
    "港鐵年度大型頒獎禮，全場 240 面桌面屏同步播放得獎者資料與流程資訊。240 面屏由 120 部雙面裝置輸出，兩面內容獨立控制，全場切換誤差在毫秒級；台上宣布的一刻，每一張桌已經看到同一個畫面。": "MTR's flagship annual awards ceremony, with 240 table screens playing awardee profiles and run-of-show in sync. Those 240 screens are driven by 120 dual-face units with independent content on each face, switching across the whole hall in milliseconds — the moment the stage announces a name, every table is already looking at it.",
    "面桌面屏同步": "table screens in sync",
    "部雙面裝置": "dual-face units",
    "套控台全場管理": "console for the whole hall",
    "「Your LCD Display lighted up the event.」—— 客戶於專頁的公開回饋": "“Your LCD Display lighted up the event.” — client feedback posted publicly",
    "HKICPA 最佳企業管治及 ESG 大獎 2026": "HKICPA Best Corporate Governance and ESG Awards 2026",
    "香港會計師公會最佳企業管治及 ESG 大獎 2026 午宴，桌上桌面屏顯示得獎資訊": "HKICPA Best Corporate Governance and ESG Awards 2026 luncheon, with award details on the table screen",
    "綠色雙面顯示配合 Live Control：得獎名單、議程與 ESG 資訊全部上屏，一桌一機取代紙本場刊與流程表。": "Green dual-face display with Live Control: awardee list, agenda and ESG content all on screen, one unit per table replacing printed programmes and run-of-show sheets.",
    "香港房地產協會 35 周年晚宴": "HKRPF 35th Anniversary Dinner",
    "香港房地產協會 35 周年會慶晚宴現場，桌上 EventMind 桌面屏顯示慶祝內容": "HKRPF 35th anniversary gala dinner, with the EventMind table screen showing the celebration artwork",
    "與國慶 77 周年同場舉行。「房地產好聲音」歌唱比賽即場報名、全場掃碼評分，分數即時匯總上屏，主持不必再等計分。": "Held alongside the 77th National Day celebration. The “Property Voice” singing contest took sign-ups on the spot and audience scores by QR code, tallied and shown on screen instantly — no waiting for a score count.",
    "HK01 十周年晚宴": "HK01 10th Anniversary Dinner",
    "HK01 十周年晚宴現場，宴會廳舞台與全場餐桌": "HK01 10th Anniversary Dinner, with the ballroom stage and the full floor of tables",
    "以技術夥伴身分為全場提供桌面屏系統：台上演出、流程與即時資訊同步到每一張桌，一桌一機取代紙本流程表。": "Table-screen system for the whole hall as technology partner: stage performance, run-of-show and live updates pushed to every table, one unit per table replacing printed run-downs.",
    "最佳中小企業獎 2026 頒獎典禮｜HKCEC": "Best SME's Award 2026｜HKCEC",
    "香港中小型企業總商會 30 周年晚宴現場，每桌配置桌面屏": "HKGCSMB 30th anniversary dinner, with a table screen at every table",
    "獲頒年度最佳中小企業獎；同場以 EventMind Live Control 為大會提供系統服務，把活動資訊即時同步到全場每一張桌。": "Named Best SME of the year, and supplied the same event with EventMind Live Control, pushing event information to every table in the hall in real time.",
    "HKIS 工料測量組週年晚宴": "HKIS Quantity Surveying Division Annual Dinner",
    "HKIS 工料測量組週年晚宴現場，每桌桌面屏即時顯示問答統計結果": "HKIS Quantity Surveying Division annual dinner, with live poll results shown on every table screen",
    "旺角帝京酒店 35 圍。現場 QR 問答即時統計，答案分佈直接顯示在每一張桌，台上台下同一份數據。": "35 tables at Royal Plaza Hotel, Mong Kok. On-site QR polls tallied instantly and the answer spread shown on every table screen — one dataset for the stage and the floor.",
    "HIREA / CASA 週年晚宴": "HIREA / CASA Annual Dinner",
    "官方指定屏幕展示贊助商，全場桌面屏由 EventMind 提供。": "Official designated screen-display sponsor, with all table screens supplied by EventMind.",
    "最佳中小企業獎 2026": "Best SME's Award 2026",
    "HK01 十周年 Private Event": "HK01 10th Anniversary Private Event",
    "以技術夥伴身分為全場提供桌面屏系統，台上演出與台下內容同步。": "Table screens for the whole hall as technology partner, with stage and floor content kept in sync.",
    "獲頒年度最佳中小企業獎，同場為大會提供 EventMind Live Control 系統。": "Named Best SME of the year, and supplied the same event with EventMind Live Control.",
    "同場為大會提供桌面屏系統，得獎資訊即時送到每一桌。": "Provided the table-screen system for the same event, pushing awardee updates to every table in real time.",
    "香港中小型企業總商會 30 周年晚宴": "HKGCSMB 30th Anniversary Dinner",
    "全場桌面內容同步，臨時通告與座位資訊一鍵更新。": "House-wide content sync, with last-minute notices and seating updates published in one click.",
    "澳門上葡京項目": "Macau Grand Lisboa Palace project",
    "設備完成交付並投入營運，跨地域部署與驗收流程走通。": "Equipment delivered and put into operation, proving out cross-border deployment and acceptance.",
    "全新樓盤銷售中心": "New development sales centre",
    "首批設備出貨，用於樓盤展示與客戶查詢。": "First production batch shipped for show-flat display and customer enquiries.",
    "已經在這些現場發生": "Already happening on these floors",
    "由港鐵千人頒獎禮、會計師公會 ESG 午宴到地產協會週年晚宴，全部是真實部署紀錄，不是概念圖。": "From MTR's awards ceremony to the accountants' ESG luncheon and the property association's anniversary dinner — all real deployments, not concept renders.",
    "2026.11 · 240 屏同步": "2026.11 · 240 screens in sync",
    "MTR 傑出貢獻及長期服務獎": "MTR Grand Awards",
    "MTR 傑出貢獻及長期服務獎 2026 全場桌面屏同步": "MTR Grand Awards 2026 with every table screen in sync",
    "HKCEC Grand Hall，240 面屏由 120 部雙面裝置輸出，全場毫秒級同步。": "HKCEC Grand Hall: 240 screens driven by 120 dual-face units, switching in milliseconds.",
    "2026.11 · 100% 無紙化": "2026.11 · 100% paperless",
    "HKICPA ESG 大獎 2026": "HKICPA ESG Awards 2026",
    "香港會計師公會 ESG 大獎 2026 午宴現場與桌面屏": "HKICPA ESG Awards 2026 luncheon with table screens",
    "得獎名單與 ESG 議程全部上屏，一桌一機取代紙本場刊。": "Awardee list and ESG agenda entirely on screen; one unit per table replaces printed programmes.",
    "2026.09 · 35 周年": "2026.09 · 35th anniversary",
    "香港房地產協會晚宴": "HKRPF Annual Dinner",
    "香港房地產協會 35 周年晚宴，桌上 EventMind 桌面屏": "HKRPF 35th anniversary dinner, with EventMind on the table",
    "歌唱比賽即場報名、全場掃碼評分，分數即時匯總上屏。": "On-the-spot sign-ups for the singing contest, audience scoring by QR code, results tallied on screen instantly.",
    "看全部案例與認證": "See all case studies & awards",
    "近期實例：MTR 傑出貢獻獎 2026 · 240 屏同步": "Recent: MTR Grand Awards 2026 · 240 screens in sync",
    "近期實例：HK01 十周年 Private Event · HKCEC": "Recent: HK01 10th Anniversary Private Event · HKCEC",
    "近期實例：HK01 十周年晚宴 · 全場桌面屏同步": "Recent: HK01 10th Anniversary Dinner · every table in sync",
    "近期實例：澳門上葡京 · 全新樓盤銷售中心": "Recent: Macau Grand Lisboa Palace · new sales centre"
  };

  var TITLES = {
    "Winon ｜ EventMind 雙面智慧桌面屏與實時流控系統": "Winon ｜ EventMind Dual-Face Smart Desktop Display & Real-Time Live Control",
    "解決方案 ｜ Winon EventMind": "Solution ｜ Winon EventMind",
    "產品與規格 ｜ Winon EventMind": "Product & Specifications ｜ Winon EventMind",
    "示範影片 ｜ Winon EventMind": "Live Demo ｜ Winon EventMind",
    "應用場景 ｜ Winon EventMind": "Use Cases ｜ Winon EventMind",
    "案例與認證 ｜ Winon EventMind": "Case Studies & Awards ｜ Winon EventMind",
    "預約演示 ｜ Winon EventMind": "Book a Demo ｜ Winon EventMind"
  };

  var ATTRS = ['alt', 'title', 'placeholder', 'aria-label'];
  var store = [];          // {node, zh}
  var attrStore = [];      // {el, name, zh}
  var titleStore = null;
  var opts = document.querySelectorAll('.lang-opt');
  var nums = [];
  document.querySelectorAll('.stat .num, .case .n').forEach(function (el) { el.__zh = el.textContent; nums.push(el); });

  /* 數字區的中文單位（台／小時／桌）在語言切換後需要重寫 */
  function fixNums(lang) {
    nums.forEach(function (el) {
      var zh = el.__zh || el.textContent;
      var m = zh.match(/^([\d.]+)(.*)$/);
      if (!m) return;
      var label = m[2].trim();
      el.textContent = m[1] + (lang === 'en' && LANG[label] ? LANG[label] : m[2]);
    });
  }

  function collect() {
    if (store.length) return;
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        var v = n.nodeValue;
        if (!v || !v.trim()) return NodeFilter.FILTER_REJECT;
        var tag = n.parentNode && n.parentNode.nodeName;
        if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT') return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    var n;
    while ((n = walker.nextNode())) {
      var core = n.nodeValue.trim();
      if (LANG[core]) store.push({ node: n, zh: n.nodeValue });
    }
    document.body.querySelectorAll('[alt],[title],[placeholder],[aria-label]').forEach(function (el) {
      ATTRS.forEach(function (a) {
        var v = el.getAttribute(a);
        if (v && LANG[v.trim()]) attrStore.push({ el: el, name: a, zh: v });
      });
    });
    titleStore = document.title;
  }

  function toEn() {
    collect();
    store.forEach(function (s) {
      var core = s.zh.trim();
      var lead = s.zh.slice(0, s.zh.indexOf(core));
      var tail = s.zh.slice(s.zh.indexOf(core) + core.length);
      s.node.nodeValue = lead + LANG[core] + tail;
    });
    attrStore.forEach(function (a) { a.el.setAttribute(a.name, LANG[a.zh.trim()]); });
    if (TITLES[titleStore]) document.title = TITLES[titleStore];
    document.documentElement.lang = 'en';
  }

  function toZh() {
    store.forEach(function (s) { s.node.nodeValue = s.zh; });
    attrStore.forEach(function (a) { a.el.setAttribute(a.name, a.zh); });
    if (titleStore) document.title = titleStore;
    document.documentElement.lang = 'zh-Hant';
  }

  /* 繁 → 簡：按需載入 OpenCC，轉換失敗則保留原文 */
  var _cc = null, _ccReady = null;
  function cn(str) {
    if (!window.OpenCC) return str;
    if (!_cc) _cc = OpenCC.Converter({ from: 'hk', to: 'cn' });
    try { return _cc(str); } catch (e) { return str; }
  }
  function ensureCc() {
    if (_ccReady) return _ccReady;
    _ccReady = new Promise(function (res) {
      if (window.OpenCC) { res(); return; }
      var s = document.createElement('script');
      s.src = 'https://fastly.jsdelivr.net/npm/opencc-js@1.5.0-beta.0/dist/umd/full.js';
      s.onload = res; s.onerror = res;
      document.head.appendChild(s);
    });
    return _ccReady;
  }

  function toCn() {
    collect();
    store.forEach(function (s) {
      var core = s.zh.trim();
      var lead = s.zh.slice(0, s.zh.indexOf(core));
      var tail = s.zh.slice(s.zh.indexOf(core) + core.length);
      s.node.nodeValue = lead + cn(core) + tail;
    });
    attrStore.forEach(function (a) { a.el.setAttribute(a.name, cn(a.zh.trim())); });
    if (titleStore) document.title = cn(titleStore);
    document.documentElement.lang = 'zh-CN';
  }

  function apply(lang) {
    if (lang === 'en') { toEn(); }
    else if (lang === 'cn') { ensureCc().then(toCn); }
    else { if (store.length) toZh(); }
    opts.forEach(function (b) { b.classList.toggle('active', b.dataset.lang === lang); });
    fixNums(lang);
    document.documentElement.setAttribute('data-lang', lang);
    try { localStorage.setItem('winon.lang', lang); } catch (e) {}
  }

  var saved = 'en';
  try { saved = localStorage.getItem('winon.lang') || 'en'; } catch (e) {}
  if (saved === 'cn') apply('cn');
  else if (saved === 'zh') apply('zh');
  else apply('en');

  opts.forEach(function (b) {
    b.addEventListener('click', function () { apply(b.dataset.lang); });
  });
})();
