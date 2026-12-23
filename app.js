"use strict";
const D=window.TAMA_DATA;
const IMG=window.TAMA_IMAGES||{};
function imgSrc(c){return IMG[c.id]||c.img}
const byId={}; D.chars.forEach(c=>byId[c.id]=c);
const fieldById={}; D.fields.forEach(f=>fieldById[f.id]=f);
const LS_KEY="tama-paradise-collection-v1";
let store={}; try{store=JSON.parse(localStorage.getItem(LS_KEY)||"{}")}catch(e){store={}}
function save(){try{localStorage.setItem(LS_KEY,JSON.stringify(store))}catch(e){}}
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]))}
function gotCount(){return D.chars.filter(c=>store[c.id]&&store[c.id].got).length}
function toast(msg){const t=document.createElement("div");t.className="toast";t.textContent=msg;document.body.appendChild(t);setTimeout(()=>t.remove(),1600)}
const CHAPTERS=[
 ["routes","養成路線圖"],["atlas","七台機圖鑑"],["food","尋蛋食物速查"],
 ["guide","養成手冊"],["lab","大蛋機"],["codes","商店碼"]];
let current="routes";
const nav=document.getElementById("chapters"), app=document.getElementById("app");
CHAPTERS.forEach(([id,label])=>{
  const b=document.createElement("button");b.dataset.id=id;
  const _ic=(window.TAMA_DEVICE_ICONS||{})[id];
  if(_ic){const _im=document.createElement("img");_im.className="field-icon";_im.src=_ic;_im.alt="";b.appendChild(_im);b.appendChild(document.createTextNode(label))}else b.textContent=label;
  b.onclick=()=>{current=id;render();window.scrollTo({top:0})};nav.appendChild(b);
});
function charCard(c){
  const got=store[c.id]&&store[c.id].got;
  return `<div class="char" data-char="${c.id}" role="button" tabindex="0">
    ${got?'<span class="got">✓</span>':""}
    <img loading="lazy" referrerpolicy="no-referrer" src="${esc(imgSrc(c))}" alt="${esc(c.zh)}">
    <div class="zh">${esc(c.zh)}</div><div class="en">${esc(c.en)}</div><div class="jp">${esc(c.jp)}</div></div>`;
}
function bindChars(root){
  root.querySelectorAll("[data-char]").forEach(el=>{
    el.addEventListener("click",()=>openDetail(el.dataset.char));
  });
}
const NEON_FIELDS=["cosmic","newtama","tama"];
function fieldNav(fields){
  const icons=window.TAMA_DEVICE_ICONS||{};
  const iconFor=id=>NEON_FIELDS.includes(id)?icons.neon:icons[id];
  return `<div class="field-nav-wrap"><div class="swipe-hint"><span class="swipe-hand" aria-hidden="true">👈</span><span>左右滑動選星球／領域，霓虹三星球在最右邊</span><span class="swipe-hand swipe-hand-r" aria-hidden="true">👉</span></div><nav class="field-nav" aria-label="各區域進化路線快速前往（手機可左右滑動）">${fields.map(f=>{const ic=iconFor(f.id);const img=ic?`<img class="field-icon" src="${ic}" alt="">`:"";return NEON_FIELDS.includes(f.id)
    ?`<button type="button" data-jump="field-${f.id}">${img}${esc(f.zh)}</button>`
    :`<button type="button" data-jump="field-${f.id}">${img}${esc(f.zh)}</button>`}).join("")}</nav></div>`;
}
function matrixHTML(f){
  const tiers=[["0 完美雙錶滿5","tier0"],["0–1 良好","tier1"],["2–5 普通","tier2"],["6+ 疏照顧","tier3"]];
  let h=`<div class="matrix-wrap" id="field-${f.id}"><h3>${esc(f.zh)}（${esc(f.en)}）進化路線矩陣</h3>
  <div class="young-row"><span>兒童期：</span>${charCard(byId[f.kidId])}<span>青年期依欄位主食決定 ↓</span></div>
  <div class="matrix"><div class="m-corner">兒童期主食</div>`;
  f.cols.forEach(col=>{
    const huntCls=col.hunt.includes("火山")?"volcano":col.hunt.includes("溫泉")?"spring":"both";
    h+=`<div class="m-head"><div class="cat">${esc(col.cat)}</div>`;
    if(col.hunt) h+=`<span class="hunt ${huntCls}">${esc(col.hunt)}</span>`;
    if(col.foods.length){
      col.foods.forEach(([icon,name,pts])=>{h+=`<div class="food">${icon} ${esc(name)} <span class="pts">${esc(pts)}</span></div>`});
    }else{
      h+=`<div class="m-default">預設飼料／混合餵食<br>沒有一類佔最多 → 走本欄（不加點數）</div>`;
    }
    const y=byId[col.youngId];
    h+=`<div class="young-head" data-char="${y.id}"><img class="young-img" loading="lazy" referrerpolicy="no-referrer" src="${esc(imgSrc(y))}" alt="${esc(y.zh)}"><div class="food"><b>青年：${esc(y.zh)}</b><br>${esc(y.en)}</div></div></div>`;
  });
  for(let t=0;t<4;t++){
    h+=`<div class="m-rowlabel ${tiers[t][1]}">${tiers[t][0]}</div>`;
    f.cols.forEach((col,ci)=>{
      const c=byId[col.adultIds[t]];
      h+=`<div class="m-cell col${ci}" data-char="${c.id}"><img loading="lazy" referrerpolicy="no-referrer" src="${esc(imgSrc(c))}" alt="${esc(c.zh)}">
      <div class="zh">${esc(c.zh)}</div><div class="en">${esc(c.en)}</div></div>`;
    });
  }
  h+=`</div>`;
  if(f.secretId){const s=byId[f.secretId];
    h+=`<div class="young-row"><span>隱藏成體：</span>${charCard(s)}<span style="flex:1;min-width:180px">${esc(s.route.desc)}</span></div>`;}
  if(f.id==="tama") h+=`<p><span class="tag warn">未確認</span>毛蓬蓬欄 Milktchi／Neliatchi 順序尚未確認，本表照現有攻略寫法（牛奶吉在完美列、奈莉安吉在良好列），請以實機為準。</p>`;
  h+=`</div>`;return h;
}
function section(title,inner){return `<section class="card"><h2>${title}</h2>${inner}</section>`}
const PAGES={
guide(){
  const block=(icon,color,title,body)=>`<div class="guide-block"><h3 class="guide-title ${color}"><span class="guide-badge">${icon}</span><span>${title}</span></h3><div class="guide-text">${body}</div></div>`;
  return section("養成手冊（進化三大法則＋照護＋連線與系統）",
  block("1","gt-pink","法則一：寶寶期所在領域決定兒童型態",
  `<p>寶寶每 15 分鐘得 1 個領域細胞，集滿 4 個同領域細胞後到細胞畫面觸發進化。放著不管約 4 小時以上、沒集滿會變巨型寶寶吉（算成體、不能繁殖）。</p>
   <p>兒童期換領域／星球停留 1 小時以上，兒童型態會換成新領域、食物細胞清除；青年期後領域鎖定。霓虹機三顆星球（宇宙／新塔麻／塔麻）也是這樣換，換好再餵目標青年食物，不要來回跳。</p>`)
  +block("2","gt-blue","法則二：兒童期主食決定青年期",
  `<p>兒童期約 24 小時。食物分三類加「預設」：同類累積 5 點得 1 個食物細胞圖示（每類最多 4 個），進化時佔最多的一類決定青年型態；沒有一類佔最多、並列或只餵預設飼料 → 走預設欄。青年期後食物不再影響成體。</p>
   <p>想餵哪一類，先到「尋蛋食物速查」搜尋食物，就能看到去哪個星球、火山還是溫泉尋蛋。</p>`)
  +block("3","gt-purple","法則三：龍捲風（照顧失誤）決定成體",
  `<p>青年期約 24 小時。兒童＋青年累計龍捲風決定成體落在哪一列：</p>
   <div class="tier-chips"><span class="tier0">0 完美雙錶滿5</span><span class="tier1">0–1 良好</span><span class="tier2">2–5 普通</span><span class="tier3">6+ 疏照顧</span></div>
   <p>完美列要龍捲風 0，且飯糰（飽食補滿）、太陽（心情補滿）各 5 次以上。</p>
   <p><span class="tag warn">顯示 bug</span>粉紅／藍色／紫色三機，螢幕上帕塔帕塔青年與皮優皮優青年的名稱互換，食物路線本身沒錯，照本攻略欄位餵即可。</p>`)
  +block("🌙","gt-navy","照護：睡眠",
  `<ul><li>就寢時間可設定 19:00–21:59；<b>22:00 自動睡</b>。</li>
   <li>睡著後要等早上：<b>06:00 後可手動喚醒</b>，<b>10:00 自動醒</b>。</li></ul>`)
  +block('<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#00695c" stroke-width="2.4" stroke-linecap="round"><path d="M3 5h18M6 9h13M9 13h9M11 17h6M12 21h3"/></svg>',"gt-teal","照護：龍捲風怎麼來、怎麼消",
  `<ul><li>飽食或心情歸零會呼叫；<b>呼叫後不理滿 15 分鐘，+1 個龍捲風</b>。</li>
   <li>想刷龍捲風：把該錶只補 1 格、等它再歸零呼叫、再不理滿 15 分鐘，逐個累積；兒童＋青年合併計算，不會因進化歸零，顯示最多 6 個。</li>
   <li>消除：Egg Hunt 湊 9 顆蛋的 <b>Golden Peach（黃金桃）可消 1 個龍捲風</b>（心情 +20），商店買不到，留著當保險。</li>
   <li>生病不理也可能算失誤，但不要用這招：同一階段生病 5 次會死亡。</li></ul>`)
  +block("🩹","gt-green","照護：生病與其他",
  `<ul><li>失誤後有機率生病（社群資料約 30–35%）；大便累積 6 坨也可能生病，記得清理（可轉生質燃料）。</li>
   <li>在細胞畫面治療；Cheerful Popcorn Vitamin 可預防下一次失誤後生病。</li>
   <li>托育（Shirotama）300G，顧到 19:00，離開太久時用。</li>
   <li>小遊戲補心情；Lab 小遊戲賺 Gotchi Points；商店有特價日，食物與玩具半價。</li>
   <li>彩色果汁、烹飪、戶外玩具與裝飾在商店／料理系統取得；死亡後成為 Tama Star。</li></ul>`)
  +block("🔗","gt-orange","連線與系統",
  `<ul><li><b>實體連線</b>：兩台 Paradise 對接 Playdate，好感度累積到 4 顆心才能繁殖（第一次見面不行）。</li>
   <li><b>基因</b>：只遺傳眼睛與體色；Lab Help 可用 4 隻純種嘗試繁殖，每天最多 3 次；New Egg 會丟棄基因。</li>
   <li><b>天敵／獵物</b>關係會影響連線互動。</li>
   <li><b>Link Play</b>（射擊／曲棍球）只有南國／冰川／霓虹機型。</li>
   <li>不相容 Uni 與舊世代 Connection；沒有 Wi-Fi、Tamaverse 或 App。</li>
   <li><b>密碼輸入</b>：商店碼在 Lab Mode（長按旋鈕）→ Shop → Shop Code；實驗室密碼在 Lab Mode → Lab Log → Microscope → Lab Code。商店碼解鎖的是「可購買資格」，仍要用 Gotchi Points 買。</li></ul>`)
  +block("📅","gt-pink","特殊日期：每月活動",
  `<p>活動依機台設定的日期觸發，日期要設對才會準時出現。</p>
   <ul>
   <li>🍙 <b>食物半價</b>：每月 <b>5、15、25 日</b>，Lab Shop 食物與零食 5 折。</li>
   <li>🎁 <b>物品半價</b>：每月 <b>10、20、30 日</b>，戶外玩具與裝飾 5 折（31 日沒有；2 月沒有 30 日）。</li>
   <li>🌠 <b>流星許願</b>：每月 <b>7、14、21、28 日</b>夜晚流星出現，可許願（純演出，不影響數值）。</li>
   <li>☄️ <b>隕石襲擊</b>：每月 <b>9、19、29 日</b>（霓虹機是黑洞吉來襲）。10:00–19:00 開螢幕會先警告，接著自動進入最難小遊戲：贏了心情上升；輸了場上玩具全收回包包、當前角色受傷，要在 Tama 畫面連按按鈕治療。</li>
   <li>🐔 <b>有雞群衝進星球</b>：每月 <b>13 日 17:00</b>，嘟嘟嘟吉大群衝過來，會問要不要躲：選躲心情上升，不躲或太慢回答會受傷（行星等級 6 以上才發生）。</li>
   </ul>`)
  +block("🎂","gt-purple","特殊日期：年度與生日",
  `<ul>
   <li>🎂 <b>你的生日</b>：塔麻與白塔麻一起唱生日快樂歌。</li>
   <li>🎍 <b>1 月 1 日</b>：新年禮物 <b>1,000 G</b>。</li>
   <li>🛸 <b>11 月 23 日 塔麻日</b>：UFO 來星球慶祝。</li>
   <li>🎅 <b>12 月 1–23 日</b>：聖誕老人會在宇宙飛過；<b>12 月 24 日</b>把禮物丟到你的星球；<b>12 月 25 日</b>打開是特製蛋糕，吃了心情上升。</li>
   </ul>`)
  )},
routes(){return section("養成路線圖（進化路線矩陣）",
`<p>每個領域／星球一張矩陣：欄＝兒童期主食類別（含尋蛋地點與食物點數），列＝照顧等級。點任一角色看詳細面板。</p>`+fieldNav(D.fields)+
D.fields.map(matrixHTML).join(""))},
atlas(){
  return section("七台機圖鑑（199 項）",`
  <p>中文名為主（社群非官方譯名，少數暫譯），附英文名與日文名。搜尋支援中／英／日。</p>
  <p class="progress">收集進度 <span id="prog">${gotCount()} / 199</span></p>
  <div class="toolbar">
    <input type="search" id="q" placeholder="搜尋中文／English／日本語">
    <select id="f-device"><option value="">全部機台</option>${D.devices.map(d=>`<option value="${d[0]}">${esc(d[1])}</option>`).join("")}</select>
    <select id="f-field"><option value="">全部領域／星球</option><option value="common">共通（蛋／寶寶）</option>${D.fields.map(f=>`<option value="${f.id}">${esc(f.zh)}</option>`).join("")}</select>
    <select id="f-stage"><option value="">全部階段</option><option>蛋</option><option>寶寶</option><option>兒童期</option><option>青年期</option><option>成體</option><option>隱藏成體</option><option>特殊成體</option></select>
  </div>
  <div id="atlas-grid" class="grid"></div>`);
},
food(){
  return section("尋蛋食物速查（可搜尋）",`
  <p>尋蛋地點有<b>火山</b>與<b>溫泉</b>（是「溫泉」不是「泉水」），19:00 前可出發、最多帶 3 隻；一般食材 +1／+2 點，料理成品 +4 點（同類食材 ×3 烹飪或商店買）；湊滿 9 顆蛋得 <b>Golden Peach 黃金桃</b>（心情 +20、消 1 個龍捲風，商店買不到）。</p><p>搜尋食物名稱，就能看到要去哪個領域／星球、火山還是溫泉尋蛋，以及會養出哪隻青年期。食物只在兒童期影響進化：同類 5 點＝1 個食物細胞圖示，每類最多 4 個，佔最多的一類決定青年期。</p>
  <div class="toolbar"><input type="search" id="food-q" placeholder="搜尋食物，例如：蘋果、閃亮果實、肉">
  <span class="hunt-filter"><button type="button" data-hunt="" class="active">全部</button><button type="button" data-hunt="火山尋蛋">🌋 火山</button><button type="button" data-hunt="溫泉尋蛋">♨️ 溫泉</button><button type="button" data-hunt="兩邊都有">兩邊都有</button></span></div>
  <p class="progress" id="food-count"></p>
  <div id="food-grid" class="food-grid"></div>`);
},
lab(){
  const L=window.TAMA_LAB_IMAGES||{};
  const chart=(key,cap)=>L[key]?`<figure class="lab-chart"><img loading="lazy" src="${L[key]}" alt="${cap}"><figcaption>${cap}（點圖可放大）</figcaption></figure>`:"";
  const block=(icon,color,title,body)=>`<div class="guide-block"><h3 class="guide-title ${color}"><span class="guide-badge">${icon}</span><span>${title}</span></h3><div class="guide-text">${body}</div></div>`;
  return section("大蛋機 My Lab Tama（巨蛋機）完整攻略",
  `<p class="lab-intro">My Lab Tamagotchi 是 Paradise 的研究室機台：你扮演研究員，出去<b>實地調查</b>遇見角色、登記研究紀錄，在<b>我的房間</b>互動、打工賺點數、工作室做道具，再透過通訊把道具與「特製食物」送到 Paradise 機台。以下整理自漢化研究指南與圖表，簡體轉繁體、重新排版。</p>`
  +block("🔬","gt-purple","快速上手：五大玩法",
  `<ol class="lab-steps">
   <li><b>探索與庭院</b>：尋蛋收集探索食物，選目的地＋3 份食物出發遇見角色，登記圖鑑後邀請到庭院。</li>
   <li><b>組合模擬</b>：選 3 名已登記角色模擬新外觀，保存後做成特製食物送霓虹機養。</li>
   <li><b>六種打工</b>：小遊戲賺拓麻點數，買材料、裝修與探索車票。</li>
   <li><b>製作、傳送與聯機</b>：工作室做娛樂器具與裝飾道具，傳到 Paradise 商店購買使用。</li>
   <li><b>房間互動與寶物</b>：邀請朋友進房間玩小遊戲、收集重要物品。</li></ol>`)
  +block("🥚","gt-pink","探索角色，邀請朋友",
  `<ul>
   <li><b>01 尋蛋收集食物</b>：實地調查先玩尋蛋小遊戲，拿到的食物是探索專用、不是日常餵食。小遊戲依種類與成績給不同食物：飄飄接蛋（按住 A 上升、放開下降）、結蛋樹（A 讓跳台左移、B 右移接蛋，別讓白拓麻仔掉下去）、起舞祈蛋（畫面出 A 快按 A、出 B 快按 B、同時出就兩顆一起按）、來搭橋吧（A／B 讓上下移動的泡泡停下，與相鄰泡泡同高接起來）。</li>
   <li><b>02 選場地＋3 份食物</b>：先定目的地，再選 3 份要帶的食物；目的地與食物組合不同，遇見的角色也不同，多試幾種組合。移動方式依目的地變：陸地／南國／塔麻星球奔跑跳躍避石頭（A 或 B 跳）；海洋／森林／冰雪左右躲雷雲（A 左、B 右）；天空／宇宙星球吃甜甜圈補能量飛行（A 左、B 右接甜甜圈，能量見底結束）。尋找拓麻歌子的移動小遊戲不能中途退出；熟練移動、前進更遠，可能遇見更多角色。</li>
   <li><b>03 遇見後登記圖鑑</b>：到達後放下食物等待，遇見的角色自動登記到「研究紀錄」；登記越多，研究員等級越高（用戶資訊可看）。同一目的地換食物也可能遇見不同角色，多去幾次。</li>
   <li><b>邀請到庭院</b>：同一隻遇見至少 2 次才能邀請；庭院最多 6 名，滿了要選替換對象。邀請後可再進房間互動。</li>
   <li><b>咚咚咚快車票</b>：購物可買，用了特殊角色登場、跳過移動小遊戲直達目的地，尋找幾乎一定大成功。</li></ul>
   <p><b>食物搜尋圖鑑</b>：每個領域左欄是食物、右邊是帶該食物可能遇見的角色；領域圖下方是出發時稀有事件角色。點圖放大看。</p>`
   +chart("search1","食物搜尋圖鑑 1：陸地 Land／水域 Water")
   +chart("search2","食物搜尋圖鑑 2：天空 Sky／森林 Forest")
   +chart("search3","食物搜尋圖鑑 3：南國 Tropical／冰雪 Ice")
   +chart("search4","食物搜尋圖鑑 4：宇宙 Cosmic／塔麻 Tama"))
  +block("🧬","gt-blue","組合模擬與限定角色（霓虹機專屬）",
  `<ul>
   <li><b>模擬方法</b>：研究室 → 模擬 → 選區域與角色，選滿 3 名已登記角色按 B 開始，預覽外觀後可保存；最多存 12 個結果，第 13 個要替換舊的。同一組 3 名重試可看另一種模擬結果。</li>
   <li><b>傳送食物</b>：電腦 → 通訊 → 傳送食物，從已保存模擬結果選想養的形態傳到霓虹機（宇宙機）；霓虹機選通訊 → 特製食物 → 領取食物，確認說明選「是」，再選當前角色的釋放地點。兩台連接後按霓虹機 B 開始，傳輸完成前不要分開。</li>
   <li><b>養成三條件</b>：①在「培育方法」顯示的星球上養；②兒童期餵特製食物；③青年期再餵特製食物。滿足就有機會養成所選形態。特製食物在進食 → 食物裡，先到特製食物 → 培育方法確認角色、星球與食物外觀名稱（A 切頁）。</li>
   <li><span class="tag warn">注意</span>只有成體期能接收特製食物；接收會<b>放生當前成體、從新蛋開始</b>，放生的角色送不回來。進入成體後特製食物不再顯示於食物。傳送前先確認可培育星球。</li>
   <li><b>限定角色</b>（只能靠巨蛋機在霓虹機養）：新塔麻星球 16 名（Shyontchi、Carbuclutchi、T-retchi、Koalabutchi、Meertchi、Gorimatchi、Mothmothtchi、Yukitytchi、Platypytchi、Plesiotchi、Ammonotchi、Phoenitchi、Griffintchi、Ptetchi、Kokokontchi、Qilintchi、Luvkappatchi 等，依圖為準）；宇宙星球 Zatchi、Flatoontchi；塔麻星球 Shykutchi、Omarutchi、Pooptchi。限定角色的食物與領域對照見下圖。</li></ul>`
   +chart("exclusive","My Lab 限定角色與可培育星球總表")
   +chart("foodfield","限定角色的食物與領域對照"))
  +block("💼","gt-orange","打工賺點數，購物花點數",
  `<ul>
   <li><b>挖化石</b>：A 讓鼴鼠吉向左、B 向右，邊挖邊收集靠近的化石。</li>
   <li><b>食物工廠</b>：燒焦食物到機械臂正上方時按 A 或 B 取走，沒燒焦的讓它通過。</li>
   <li><b>UFO 充電</b>：快速交替按 A、B，白拓麻仔奔跑充電；連按同一顆充不了電。</li>
   <li><b>整理資料</b>：A 選要交換的書、B 確認，交換相鄰兩本排回正確順序，排對資料會變亮。</li>
   <li><b>清潔道具</b>：A 讓海綿左移、B 右移，流過來的道具到海綿處交替按擦洗，擦到閃閃發光。</li>
   <li><b>觀察花花吉</b>：仔細看花花吉，找出外觀不同的一隻，A 選、B 確認。</li></ul>
   <p><b>購物</b>（電腦 → 購物）：製作材料（工作室用）、裝修（我的房間）、咚咚咚快車票（尋找拓麻歌子用）。點數就花在材料、房間裝飾與探索車票。</p>`)
  +block("🛠","gt-teal","工作室製作，傳送到 Paradise",
  `<ul>
   <li><b>製作娛樂器具</b>：選設計圖 → 選「動作粉末」→ 選「彩色噴霧」→ 開始製作。材料收集越多，能做的越多。</li>
   <li><b>製作裝飾道具</b>：選設計圖 → 選「彩色噴霧」→ 開始製作。裝飾道具在用戶資訊裝飾星球（頭部／臉部／身體標記，A 切換標記、B 選道具）；沒在工作室做過的標記不能選。</li>
   <li><b>傳送道具</b>（所有 Paradise 機型可收）：通訊 → 傳送道具選道具、確認注意事項選「是」，連接兩台按巨蛋機 B 開始；Paradise 選通訊 → 下載，下載的道具出現在商店，要<b>買了才能用</b>。</li>
   <li><span class="tag warn">覆蓋警告</span>同設計圖的道具再傳一次會覆蓋舊的，已放置在場地或裝飾在星球上的也會被替換。</li></ul>`)
  +block("🏡","gt-green","庭院與我的房間互動",
  `<ul>
   <li><b>放置娛樂器具</b>：庭院選娛樂器具 → 設定，選器具與位置、確認選「是」；位置已有器具會被替換。沒有器具先去工作室做。</li>
   <li><b>邀請到我的房間</b>：庭院選單選「邀請到我的房間」再選角色；房間一次只能邀 1 名，已有其他角色會替換。找不到庭院角色時在庭院按 A 查看整個庭院。</li>
   <li><b>房間小遊戲</b>（選角色開選單 → 一起玩）：捉迷藏（猜角色藏在 3 個地點哪一個，A 選、B 確認）；摸摸（先按 B 讓手形光標右移，A 左、B 右移動，摸到邊緣再反向；邊緣硬按反向角色會不高興、一小段時間不能摸）；猜心情（聽窗簾後聲音猜心情，A 選答案、B 確認；靜音時開始前確認畫面選「是」才在該遊戲播聲音）。</li>
   <li><b>重要物品</b>：一起玩有時從角色那裡得到重要物品，在房間選單「重要物品」查看。</li>
   <li><b>研究紀錄</b>：研究室選研究紀錄 → 選區域 → 選角色看紀錄，A 切頁、C 返回。</li></ul>`)
  +block("📡","gt-navy","通訊分機型，別傳錯",
  `<ul>
   <li><b>所有 Paradise 可用</b>：傳送道具、玩耍。玩耍是通訊迷你遊戲（記住示範亮起的按鈕與順序，輪到自己倒數結束前在巨蛋機按 A／B／C，兩顆同時亮就一起按；請在巨蛋機操作）；成功後 Paradise 有時誕生延續下一代的蛋，選「要孵化嗎？是」再「確定嗎？是」完成繁殖。庭院沒角色時先邀請再玩。繁殖以實機 BREED 提示為準。</li>
   <li><b>僅霓虹機（宇宙機）</b>：傳送食物（特製食物養限定角色）、邀請到我的實驗室（把霓虹機養的成體釋放到 My Lab 庭院，Paradise 得到新蛋；只有成體能釋放，釋放後不能返回；庭院滿 6 名要選替換）。</li>
   <li><b>通訊準備</b>：我的房間電腦 → 通訊，A 選、B 確認；裝了星形保護殼要先取下星形旋鈕蓋再連接。通訊期間不要分開兩台、撐好兩台操作，直到雙方演出結束回到選單畫面。</li></ul>`)
  +block("⚙","gt-purple","本體、首次設定與疑難排解",
  `<ul>
   <li><b>按鈕</b>：A 選擇／移動項目，B 確認，C 返回上一選項；數字輸入 A 依序選、按住 C 同時按 A 反向選、B 確認／前往下一項、按兩次 C 返回；文字輸入先移光標定位置（B 確認位置、A 依序移、C 反向移），再選含該字的「行」（英文字母→數字→符號→表情→end 順序），選字 A、確認 B，結束在確認畫面選「是」。</li>
   <li><b>首次遊玩</b>：選語言 → 日期時間 → 生日 → 用戶名，進我的房間後依提示按 B 出發首次尋找拓麻歌子（教學不能選目的地、不出現選食物畫面；提示期間可用按鈕有限）。<span class="tag warn">語言一旦設定，除非重置否則不能更改。</span></li>
   <li><b>重置</b>：按重置鈕後選「繼續」繼承紀錄；選「刪除數據」會刪全部數據，小心。</li>
   <li><b>設定</b>（電腦 → 設定）：音量、亮度、更改日期／時間。</li>
   <li><b>microSD 更新</b>：支援 2GB～32GB microSD／microSDHC，超過不支援；插卡時金屬端子面朝上，推到底聽到喀噠聲，取出先推入占位卡彈出再換真卡。更新方式看官方網站。</li>
   <li><b>遇到問題</b>：無法通訊就牢固連接兩台通訊接口並保持到結束；出現電池吉畫面請家人幫忙換電池；不懂 Paradise 操作看 Paradise 一側的培育指南。</li>
   <li><b>用戶資訊</b>：研究員卡片（名字、生日、研究員等級，A 查看星球情況）與裝飾道具都在這裡。</li></ul>`)
   +block("👑","gt-orange","店頭 Lab Tama 限定：Royal Kingdom（2026-11-20 起）",`
   <p>這不是商店碼、也不是大蛋機（My Lab）的內容，而是<b>店頭大型機台 Lab Tama</b> 的期間主題 <b>Royal Kingdom 王國</b>，2026-11-20 起取代 Pacific Island。帶你的 Paradise 去有 Lab Tama 的店（台灣據點見下），把主機接上機台通訊就能拿限定物品，<b>不用輸入任何碼</b>。</p>
   <ul><li><b>Dance Party 小遊戲</b>（收集玫瑰、躲其他舞者；按住 A 順時針轉、B 逆時針轉）：集 1 朵玫瑰＝Impressive Beard 帥氣鬍子，2–3 朵＝Royal Cape 王族披風，4–5 朵＝Party Tiara 派對皇冠。想全收集要分三趟瞄準不同朵數。</li>
   <li><b>物品下載</b>：Luxury Bath 豪華浴缸、Princess Bed 公主床、Royal Dance Stage 王族舞池，另有食物 High-Grade Melon 高級哈密瓜、Hors d'oeuvre 開胃菜，接上機台直接下載。</li>
   <li><b>限定交配角色</b>：Camelitchi 與 Falcotchi 只在 Royal Kingdom 出現，玩交配小遊戲有機會生出帶牠們眼睛／顏色的寶寶。</li>
   <li>台灣 Lab Tama 據點（查證版）：台北車站、微風紀伊國屋、台中、台南府前、高雄車站；各店主題更新時間可能不同，去之前先打電話確認是不是 Royal Kingdom。</li></ul>
   ${window.TAMA_ROYAL_IMG?`<figure class="lab-chart"><img loading="lazy" src="${window.TAMA_ROYAL_IMG}" alt="Lab Tama Royal Kingdom 限定物品"><figcaption>官方圖：上排小遊戲獎勵，下排物品下載（點圖可放大）</figcaption></figure>`:""}`)
   +block("🛰️","gt-purple","官方新消息：店員研究員換 Neon Planets＋アイカツ！聯名碼（2026-12-10／12-11 公布）",`
   <ul><li><b>2027-01-09 起（日本實施店鋪）</b>：店頭研究員（店員）持有的通訊機換成 <b>Tamagotchi Paradise – Neon Planets</b>，Pink Land 研究員通訊結束。帶你的 Paradise 到實施店鋪與研究員通訊，每天隨機拿 4 種限定物品（行星裝飾、UFO 立體模型、太空廁所、星星權杖、星星眼鏡、星星皇冠、星星耳機、遊具、拓麻 UFO、拋物面天線、行星坐墊、太空旋轉木馬、星星摩天輪、宇宙杯），所有 Paradise 機型都能用；下載物品欄超過 40 個要先刪。台灣店鋪是否同步實施，官方未公布，去之前先問店家。</li>
   <li><b>アイカツ！アンコール第 2 彈聯名（2026-12-17 起稼働）</b>：聯名卡背面印有 Paradise 商店碼，可解鎖「立式麥克風」與「螢光棒」兩件物品；碼印在實體卡上、官方未公開碼號，本站商店碼清單無法收錄。輸入方式：長按旋鈕進 Lab 選單 → 商店碼。</li></ul>
   <p>來源：<a href="https://tamagotchi-official.com/jp/series/paradise/news/01_1821/" target="_blank" rel="noopener">官方 2026-12-11 研究員通訊</a>、<a href="https://tamagotchi-official.com/jp/series/paradise/news/01_1901/" target="_blank" rel="noopener">官方 2026-12-10 アイカツ！聯名碼</a>。</p>`)
   +`<p class="lab-note">資料來源：使用者提供的《巨蛋機漢化版研究指南》、玩法操作說明與食物搜尋／限定角色圖表（圖表署名 maikelousyu）。本站為非官方粉絲整理，名稱與規則以實機顯示為準；實驗室密碼 22 組在「商店碼」章節。</p>`
  )},
codes(){
  return section("兌換碼：商店碼 116 組＋實驗室密碼 22 組",`
  <p>內文區分：<b>商店碼</b>（8 位數字，解鎖商店物品，含 3 組聯名碼）與<b>實驗室密碼</b>（英數 8 碼，看角色細胞）。點卡片複製。每張卡片都有物品圖（官方／社群公布圖）。</p>
  ${window.TAMA_CODE_HOWTO?`<figure class="lab-chart"><img loading="lazy" src="${window.TAMA_CODE_HOWTO.howto2}" alt="商店碼與實驗室碼兌換方法"><figcaption>兌換方法：長按旋鈕進 Lab Mode，商店→商店碼；研究紀錄→拓麻顯微鏡→實驗室碼（點圖可放大）</figcaption></figure>`:""}
  <div class="toolbar"><input type="search" id="code-q" placeholder="搜尋物品／角色／碼"></div>
  <h3>商店碼（116 組）</h3><div id="shop-grid" class="code-grid"></div>
  <h3>實驗室密碼（22 組）</h3><div id="lab-grid" class="code-grid"></div>`);
}
};
function renderFood(){
  const q=(document.getElementById("food-q").value||"").trim().toLowerCase();
  const hunt=document.querySelector(".hunt-filter button.active").dataset.hunt;
  const rows=[];
  D.fields.forEach(f=>f.cols.forEach(c=>{
    const young=byId[c.youngId], kid=byId[f.kidId];
    if(c.foods.length){
      c.foods.forEach(([icon,name,pts])=>rows.push({icon,name,pts,f,c,young,kid}));
    }else{
      rows.push({icon:"🍚",name:"預設飼料",pts:"",f,c,young,kid});
    }
  }));
  const list=rows.filter(r=>{
    if(hunt&&r.c.hunt!==hunt)return false;
    if(!q)return true;
    return [r.name,r.c.cat,r.f.zh,r.f.en,r.young.zh,r.young.en,r.kid.zh].join(" ").toLowerCase().includes(q);
  });
  document.getElementById("food-count").textContent=list.length+" 筆";
  const g=document.getElementById("food-grid");
  g.innerHTML=list.length?list.map(r=>{
    const huntCls=r.c.hunt.includes("火山")?"volcano":r.c.hunt.includes("溫泉")?"spring":r.c.hunt?"both":"";
    const huntLabel=r.c.hunt==="火山尋蛋"?"🌋 火山尋蛋":r.c.hunt==="溫泉尋蛋"?"♨️ 溫泉尋蛋":r.c.hunt||"不用尋蛋";
    return `<div class="food-card">
      <div class="food-name">${r.icon} ${esc(r.name)} ${r.pts?`<span class="pts">${esc(r.pts)} 點</span>`:""}</div>
      <div class="food-where"><b>${esc(r.f.zh)}</b> · ${esc(r.c.cat)} <span class="hunt ${huntCls}">${huntLabel}</span></div>
      <div class="food-route">
        <figure data-char="${r.kid.id}"><img loading="lazy" referrerpolicy="no-referrer" src="${esc(imgSrc(r.kid))}" alt="${esc(r.kid.zh)}"><figcaption>${esc(r.kid.zh)}（兒童）</figcaption></figure>
        <span>→</span>
        <figure data-char="${r.young.id}"><img loading="lazy" referrerpolicy="no-referrer" src="${esc(imgSrc(r.young))}" alt="${esc(r.young.zh)}"><figcaption>${esc(r.young.zh)}（青年）</figcaption></figure>
      </div></div>`;
  }).join(""):"<p>找不到這種食物，換個關鍵字試試。</p>";
  bindChars(g);
}
function renderAtlas(){
  const q=(document.getElementById("q").value||"").toLowerCase();
  const dev=document.getElementById("f-device").value, fld=document.getElementById("f-field").value, stg=document.getElementById("f-stage").value;
  const list=D.chars.filter(c=>{
    if(fld&&c.field!==fld)return false;
    if(stg&&c.stage!==stg)return false;
    if(dev){if(c.field==="common")return false;if(!fieldById[c.field].devices.includes(dev))return false;}
    if(q&&!(c.zh.toLowerCase().includes(q)||c.en.toLowerCase().includes(q)||c.jp.includes(q)))return false;
    return true;
  });
  const g=document.getElementById("atlas-grid");
  g.innerHTML=list.length?list.map(charCard).join(""):"<p>沒有符合的角色。</p>";
  bindChars(g);
  const p=document.getElementById("prog"); if(p)p.textContent=gotCount()+" / 199";
}
function codeCard(item,kind){
  const img=(window.TAMA_CODE_IMAGES||{})[item.code.replace(/\s/g,"")];
  return `<button class="code" data-code="${esc(item.code)}">${img?`<img class="code-img" loading="lazy" src="${img}" alt="${esc(item.zh)}">`:""}<div class="c">${esc(item.code)}</div>
  <div class="n">${esc(item.zh)} <span style="color:#b9b3e6">${esc(item.en)}</span></div>
  <div class="note">${kind==="shop"?esc(item.cat)+" · 商店碼":"實驗室密碼"}${item.note?" · "+esc(item.note):""}</div></button>`;
}
function renderCodes(){
  const q=(document.getElementById("code-q").value||"").toLowerCase().replace(/\s/g,"");
  const match=x=>!q||x.zh.toLowerCase().includes(q)||x.en.toLowerCase().includes(q)||x.code.replace(/\s/g,"").toLowerCase().includes(q);
  document.getElementById("shop-grid").innerHTML=D.shop.filter(match).map(x=>codeCard(x,"shop")).join("")||"<p>無符合商店碼。</p>";
  document.getElementById("lab-grid").innerHTML=D.lab.filter(match).map(x=>codeCard(x,"lab")).join("")||"<p>無符合實驗室密碼。</p>";
  app.querySelectorAll("[data-code]").forEach(el=>el.onclick=async()=>{
    const code=el.dataset.code;
    try{await navigator.clipboard.writeText(code);toast("已複製 "+code)}
    catch(e){toast(code)}
  });
}
function render(){
  nav.querySelectorAll("button").forEach(b=>b.classList.toggle("active",b.dataset.id===current));
  app.innerHTML=PAGES[current]();
  bindChars(app);
  app.querySelectorAll(".lab-chart img").forEach(im=>im.onclick=()=>{const o=document.createElement("div");o.className="img-overlay";o.innerHTML=`<img src="${im.src}" alt=""><button type="button" class="img-overlay-close">✕ 關閉</button>`;o.onclick=()=>o.remove();document.body.appendChild(o)});
  app.querySelectorAll("[data-jump]").forEach(b=>b.onclick=()=>{
    const el=document.getElementById(b.dataset.jump);
    if(el)el.scrollIntoView({behavior:"smooth",block:"start"});
  });
  if(current==="atlas"){
    ["q","f-device","f-field","f-stage"].forEach(id=>{
      document.getElementById(id).addEventListener("input",renderAtlas);
      document.getElementById(id).addEventListener("change",renderAtlas);
    });renderAtlas();
  }
  if(current==="codes"){document.getElementById("code-q").addEventListener("input",renderCodes);renderCodes();}
  if(current==="food"){
    document.getElementById("food-q").addEventListener("input",renderFood);
    app.querySelectorAll(".hunt-filter button").forEach(b=>b.onclick=()=>{
      app.querySelectorAll(".hunt-filter button").forEach(x=>x.classList.toggle("active",x===b));renderFood();
    });renderFood();
  }
}
function openDetail(id){
  const c=byId[id]; if(!c)return;
  const rec=store[id]||{};
  const f=c.field==="common"?null:fieldById[c.field];
  const r=c.route||{};
  let chain="";
  if(r.kid||r.young){
    chain=`<div class="route-chain">
      ${r.kid?`<div class="step">兒童期<br><b>${esc(r.kid)}</b></div><span>→</span>`:""}
      ${r.young?`<div class="step">青年期<br><b>${esc(r.young)}</b></div><span>→</span>`:""}
      <div class="step"><img referrerpolicy="no-referrer" src="${esc(imgSrc(c))}" alt="">成體<br><b>${esc(c.zh)}</b></div></div>`;
  }
  const foods=r.foods&&r.foods.length?`<p><b>主食（${esc(r.cat||"")}）</b>：${r.foods.map(x=>`${x[0]} ${esc(x[1])} ${esc(x[2])}`).join("、")}<br>
    食物細胞：同類 5 點＝1 圖示，最多 4 個，兒童期佔最多決定青年期。</p>`:"";
  const el=document.getElementById("detail");
  el.innerHTML=`<div class="sheet">
    <button class="close" aria-label="關閉">×</button>
    <img class="big" referrerpolicy="no-referrer" src="${esc(imgSrc(c))}" alt="${esc(c.zh)}">
    <h2>${esc(c.zh)}</h2>
    <div class="names">${esc(c.en)} · ${esc(c.jp)}<br>
    <span class="tag">${f?esc(f.zh):"共通"}</span><span class="tag">${esc(c.stage)}</span>
    ${f?f.devices.map(d=>`<span class="tag">${esc((D.devices.find(x=>x[0]===d)||[])[1]||d)}</span>`).join(""):""}
    ${c.imgNote?`<br><span class="tag warn">${esc(c.imgNote)}</span>`:""}</div>
    <div class="tabs"><button data-tab="rec" class="active">養成紀錄</button><button data-tab="guide">養成攻略</button></div>
    <div id="tab-rec">
      <label style="font-size:17px"><input type="checkbox" id="got" ${rec.got?"checked":""}> 已收集</label>
      <p class="progress">收集進度 ${gotCount()} / 199</p>
      <p>備註（保存在這台裝置的瀏覽器 localStorage）</p>
      <textarea id="note" placeholder="例：2026-12-22 養成，龍捲風 2 個">${esc(rec.note||"")}</textarea>
    </div>
    <div id="tab-guide" class="hidden" style="display:none">
      ${chain}${foods}
      ${r.tier?`<p><b>照顧等級</b>：${esc(r.tier)}<br>飯糰＝飽食補滿次數、太陽＝心情補滿次數；完美列需龍捲風 0 且兩者各 5 次以上。龍捲風＝呼叫後不理滿 15 分鐘 +1，Golden Peach 可消 1 個。</p>`:""}
      <p>${esc(r.desc||"")}</p>
    </div>
  </div>`;
  el.classList.remove("hidden");
  el.querySelector(".close").onclick=()=>el.classList.add("hidden");
  el.onclick=e=>{if(e.target===el)el.classList.add("hidden")};
  el.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>{
    el.querySelectorAll("[data-tab]").forEach(x=>x.classList.toggle("active",x===b));
    document.getElementById("tab-rec").style.display=b.dataset.tab==="rec"?"":"none";
    document.getElementById("tab-guide").style.display=b.dataset.tab==="guide"?"":"none";
  });
  document.getElementById("got").onchange=e=>{
    store[id]=store[id]||{};store[id].got=e.target.checked;save();
    el.querySelector(".progress").textContent="收集進度 "+gotCount()+" / 199";
    if(current==="atlas")renderAtlas();
  };
  document.getElementById("note").oninput=e=>{
    store[id]=store[id]||{};store[id].note=e.target.value;save();
  };
}
render();

(function(){let b=document.getElementById("to-top");
if(!b){b=document.createElement("button");b.id="to-top";b.setAttribute("aria-label","返回頂層");b.title="返回頂層";b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5l7 8h-4v6h-6v-6H5z" fill="currentColor"/></svg><span>頂層</span>';document.body.appendChild(b);}
addEventListener("scroll",()=>b.classList.toggle("show",scrollY>400),{passive:true});
b.onclick=()=>scrollTo({top:0,behavior:"smooth"});})();

(function(){const hd=document.querySelector("header");if(!hd||!window.TAMA_IMAGES)return;
const ids=["land-3","water-25","sky-47","cosmic-135","tama-178"];const div=document.createElement("div");div.className="header-deco";
div.innerHTML=ids.filter(id=>window.TAMA_IMAGES[id]).map(id=>`<img src="${window.TAMA_IMAGES[id]}" alt="">`).join("");
hd.insertBefore(div,hd.firstChild);})();
