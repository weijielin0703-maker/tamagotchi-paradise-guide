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
 ["routes","養成路線圖"],["atlas","七台機圖鑑"],["food","食物類別速查"],["egghunt","尋蛋地圖"],
 ["guide","養成手冊"],["lab","大蛋機"],["codes","商店碼"]];
let current="routes";
const nav=document.getElementById("chapters"), app=document.getElementById("app");
CHAPTERS.forEach(([id,label])=>{
  const b=document.createElement("button");b.textContent=label;b.dataset.id=id;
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
function fieldNav(fields){
  return `<nav class="field-nav" aria-label="各區域進化路線快速前往">${fields.map(f=>`<button type="button" data-jump="field-${f.id}">${esc(f.zh)}</button>`).join("")}</nav>`;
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
    h+=`<div class="food"><b>青年：${esc(y.zh)}</b><br>${esc(y.en)}</div></div>`;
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
  const img=id=>`<img loading="lazy" referrerpolicy="no-referrer" src="${esc(imgSrc(byId[id]))}" alt="${esc(byId[id].zh)}">`;
  const block=(ids,title,body)=>`<div class="guide-block"><div class="guide-imgs">${ids.map(id=>`<figure data-char="${id}">${img(id)}<figcaption>${esc(byId[id].zh)}</figcaption></figure>`).join("")}</div><div class="guide-text"><h3>${title}</h3>${body}</div></div>`;
  return section("養成手冊（進化三大法則＋照護＋連線與系統）",
  block(["common-1",D.fields[0].kidId],"法則一：寶寶期所在領域決定兒童型態",
  `<p>寶寶每 15 分鐘得 1 個領域細胞，集滿 4 個同領域細胞後到細胞畫面觸發進化。放著不管約 4 小時以上、沒集滿會變巨型寶寶吉（算成體、不能繁殖）。</p>
   <p>兒童期換領域／星球停留 1 小時以上，兒童型態會換成新領域、食物細胞清除；青年期後領域鎖定。霓虹機三顆星球（宇宙／新塔麻／塔麻）也是這樣換，換好再餵目標青年食物，不要來回跳。</p>`)
  +block([D.fields[0].kidId,D.fields[0].cols[0].youngId],"法則二：兒童期主食決定青年期",
  `<p>兒童期約 24 小時。食物分三類加「預設」：同類累積 5 點得 1 個食物細胞圖示（每類最多 4 個），進化時佔最多的一類決定青年型態；沒有一類佔最多、並列或只餵預設飼料 → 走預設欄。青年期後食物不再影響成體。</p>
   <p>想餵哪一類，先到「食物類別速查」搜尋食物，就能看到去哪個星球、火山還是溫泉尋蛋。</p>`)
  +block([D.fields[0].cols[0].adultIds[0],D.fields[0].cols[0].adultIds[3]],"法則三：龍捲風（照顧失誤）決定成體",
  `<p>青年期約 24 小時。兒童＋青年累計龍捲風決定成體落在哪一列：</p>
   <div class="tier-chips"><span class="tier0">0 完美雙錶滿5</span><span class="tier1">0–1 良好</span><span class="tier2">2–5 普通</span><span class="tier3">6+ 疏照顧</span></div>
   <p>完美列要龍捲風 0，且飯糰（飽食補滿）、太陽（心情補滿）各 5 次以上。</p>
   <p><span class="tag warn">顯示 bug</span>粉紅／藍色／紫色三機，螢幕上帕塔帕塔青年與皮優皮優青年的名稱互換，食物路線本身沒錯，照本攻略欄位餵即可。</p>`)
  +block(["egg"],"照護：睡眠",
  `<ul><li>就寢時間可設定 19:00–21:59；<b>22:00 自動睡</b>。</li>
   <li>睡著後要等早上：<b>06:00 後可手動喚醒</b>，<b>10:00 自動醒</b>。</li></ul>`)
  +block(["common-2"],"照護：龍捲風怎麼來、怎麼消",
  `<ul><li>飽食或心情歸零會呼叫；<b>呼叫後不理滿 15 分鐘，+1 個龍捲風</b>。</li>
   <li>想刷龍捲風：把該錶只補 1 格、等它再歸零呼叫、再不理滿 15 分鐘，逐個累積；兒童＋青年合併計算，不會因進化歸零，顯示最多 6 個。</li>
   <li>消除：Egg Hunt 湊 9 顆蛋的 <b>Golden Peach（黃金桃）可消 1 個龍捲風</b>（心情 +20），商店買不到，留著當保險。</li>
   <li>生病不理也可能算失誤，但不要用這招：同一階段生病 5 次會死亡。</li></ul>`)
  +block([D.fields[6].kidId,D.fields[6].secretId],"照護：生病與其他",
  `<ul><li>失誤後有機率生病（社群資料約 30–35%）；大便累積 6 坨也可能生病，記得清理（可轉生質燃料）。</li>
   <li>在細胞畫面治療；Cheerful Popcorn Vitamin 可預防下一次失誤後生病。</li>
   <li>托育（Shirotama）300G，顧到 19:00，離開太久時用。</li>
   <li>小遊戲補心情；Lab 小遊戲賺 Gotchi Points；商店有特價日，食物與玩具半價。</li>
   <li>彩色果汁、烹飪、戶外玩具與裝飾在商店／料理系統取得；死亡後成為 Tama Star。</li></ul>`)
  +block([D.fields[7].kidId,D.fields[8].kidId],"連線與系統",
  `<ul><li><b>實體連線</b>：兩台 Paradise 對接 Playdate，好感度累積到 4 顆心才能繁殖（第一次見面不行）。</li>
   <li><b>基因</b>：只遺傳眼睛與體色；Lab Help 可用 4 隻純種嘗試繁殖，每天最多 3 次；New Egg 會丟棄基因。</li>
   <li><b>天敵／獵物</b>關係會影響連線互動。</li>
   <li><b>Link Play</b>（射擊／曲棍球）只有南國／冰川／霓虹機型。</li>
   <li>不相容 Uni 與舊世代 Connection；沒有 Wi-Fi、Tamaverse 或 App。</li>
   <li><b>密碼輸入</b>：商店碼在 Lab Mode（長按旋鈕）→ Shop → Shop Code；實驗室密碼在 Lab Mode → Lab Log → Microscope → Lab Code。商店碼解鎖的是「可購買資格」，仍要用 Gotchi Points 買。</li></ul>`)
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
egghunt(){return section("尋蛋地圖（Egg Hunt）",`
<p>尋蛋有兩個地點：<b>火山</b>與<b>溫泉</b>（注意是「溫泉」，不是「泉水」）。19:00 前可出發，最多帶 3 隻一起找；找到的食材就是各領域矩陣欄位標的食物，欄位標籤會寫火山尋蛋／溫泉尋蛋／兩邊都有。</p>
<ul><li>一般食材 +1／+2 點，料理成品 +4 點（同類食材 ×3 烹飪，或商店購買）。</li>
<li>同類累積 5 點＝1 個食物細胞圖示；兒童期只要目標類別圖示最多即可，之後可改餵便宜飼料。</li>
<li><b>Golden Peach（黃金桃）</b>：湊滿 9 顆蛋的獎勵，心情 +20 並消除 1 個龍捲風；商店買不到，留著當保險。</li></ul>
${D.fields.map(f=>`<h3>${esc(f.zh)}</h3><ul>${f.cols.filter(c=>c.foods.length).map(c=>`<li><b>${esc(c.cat)}</b>（${esc(c.hunt)}）：${c.foods.map(x=>`${x[0]} ${esc(x[1])} ${esc(x[2])}`).join("、")}</li>`).join("")}</ul>`).join("")}`)},
food(){
  return section("食物類別速查（可搜尋）",`
  <p>搜尋食物名稱，就能看到要去哪個領域／星球、火山還是溫泉尋蛋，以及會養出哪隻青年期。食物只在兒童期影響進化：同類 5 點＝1 個食物細胞圖示，每類最多 4 個，佔最多的一類決定青年期。</p>
  <div class="toolbar"><input type="search" id="food-q" placeholder="搜尋食物，例如：蘋果、閃亮果實、肉">
  <span class="hunt-filter"><button type="button" data-hunt="" class="active">全部</button><button type="button" data-hunt="火山尋蛋">🌋 火山</button><button type="button" data-hunt="溫泉尋蛋">♨️ 溫泉</button><button type="button" data-hunt="兩邊都有">兩邊都有</button></span></div>
  <p class="progress" id="food-count"></p>
  <div id="food-grid" class="food-grid"></div>`);
},
lab(){return section("大蛋機（Lab Tama／My Lab）",`
<p>Lab Tama 是店頭大蛋機：輸入實驗室密碼可看該角色的細胞資訊（養成提示）；密碼輸到沒有該角色的機型會顯示 No Data 並給 50G（每天一次）。</p>
<p>My Lab Tamagotchi（大蛋機家用版）可模擬外觀（身體／眼睛／體色組合），把 Special Food 傳到 Neon Planets，在指定星球、指定兩個成長期餵食，有機會養出模擬角色（含隱藏角色）。基因角色不在本圖鑑 199 項內。</p>
<p>實驗室密碼 22 組見「商店碼」章節下半部。</p>`)},
codes(){
  return section("兌換碼：商店碼 116 組＋實驗室密碼 22 組",`
  <p>內文區分：<b>商店碼</b>（8 位數字，解鎖商店物品，含 3 組聯名碼）與<b>實驗室密碼</b>（英數 8 碼，看角色細胞）。點卡片複製。</p>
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
  return `<button class="code" data-code="${esc(item.code)}"><div class="c">${esc(item.code)}</div>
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
