let kbState={tasks:[{id:1,t:'AUTH API',col:0,p:R},{id:2,t:'TRAZO SVG',col:1,p:'#4cd4ff'},{id:3,t:'AUDIO SFX',col:1,p:Y},{id:4,t:'Z-FONTS',col:2,p:'#18f09c'}]}
function kanban(root){
 const cols=['TODO','DOING','DONE'],pool=['KI CACHE','UI AUDIT','SCOUTER','SSR DROP']
 const $=ui(root,
  layer('kbBoard',at(26,22,rect(10,12,626,388,K)+rect(0,0,626,388,W,'stroke="#100f12" stroke-width="6"')+
   rect(10,10,606,44,K)+txt(26,40,'CAPSULE SPRINT BOARD',21,Y)+
   rect(438,18,166,28,'#26222c','rx="3"')+rect(442,22,40,20,'#18f09c','class="kbBar" rx="2"')+
   txt(521,37,'25% DONE',14,W,'kbPct m','middle')+
   rep(3,i=>rect(16+i*200,66,192,306,'#f2ede2','stroke="#100f12" stroke-width="4"')+
    rect(16+i*200,66,192,36,['#dad4cc',Y,'#18f09c'][i],'stroke="#100f12" stroke-width="4"')+
    txt(112+i*200,92,cols[i],19,K,'','middle'))))+
  layer('kbHero',at(664,18,layer('kbStar',star(158,188,154,Y,10))+
   cir(158,188,132,'#eef7ff','class="kbBg" stroke="#100f12" stroke-width="6"')+
   cir(158,188,144,'none','class="kbRing" stroke="#4cd4ff" stroke-width="5" stroke-dasharray="16 10" opacity="0"')+
   clip(cir(158,188,126),cir(158,188,126,dots)+
    layer('kbF0',sprite('daima-gt',3,12,18,292))+
    layer('kbF1',sprite('aura',0,12,16,292),'opacity="0"')+
    layer('kbF2',sprite('super-gods',2,10,12,296),'opacity="0"'))+
   tzArt('rocket',250,296,44,10,R)))+
  layer('kbTag',label(736,-2,'SHIPPED!',192,-6)),
  '<div class="shika-kb-grid">'+cols.map((_,i)=>'<div class="shika-kb-col" data-c="'+i+'"></div>').join('')+'</div>'+
  '<div class="shika-kb-acts">'+
   '<button class="tzBtn kbAdd">'+tz('plus',13)+' TASK</button>'+
   '<button class="tzBtn sec kbRst">'+tz('undo',13)+' RESET</button>'+
  '</div>')
 const colEls=[...root.querySelectorAll('.shika-kb-col')],bar=$('.kbBar'),pct=$('.kbPct'),bg=$('.kbBg'),ring=$('.kbRing'),st=$('.kbStar path'),tag=$('.kbTag'),hero=$('.kbHero')
 const fEls=[$('.kbF0'),$('.kbF1'),$('.kbF2')]
 const esc=s=>s.replaceAll('<','&lt;').replaceAll('&','&amp;')
 function draw(silent=false){
  colEls.forEach((c,ci)=>{
   const items=kbState.tasks.filter(x=>x.col===ci)
   c.innerHTML=items.length?items.map(x=>'<button class="shika-kb-card" data-id="'+x.id+'" style="border-left:.65cqw solid '+x.p+'"><span>'+esc(x.t)+'</span>'+tz(ci===2?'undo':'arrowR',12)+'</button>').join(''):'<span class="shika-kb-emp">EMPTY</span>'
  })
  colEls.forEach(c=>c.querySelectorAll('.shika-kb-card').forEach(b=>b.onclick=()=>{
   const id=+b.dataset.id
   kbState={tasks:kbState.tasks.map(x=>x.id===id?{...x,col:(x.col+1)%3}:x)}
   stamp(b);punch(hero,320);cue('kanbanMove',.55)
   if(kbState.tasks.every(x=>x.col===2))fold(root,[[660,90,8],[950,200,32],[660,330,8]])
   draw();announce($,'Moved task card')
  }))
  const doneCnt=kbState.tasks.filter(x=>x.col===2).length,tot=Math.max(1,kbState.tasks.length)
  const ratio=Math.round((doneCnt/tot)*100),tier=ratio>=100?2:ratio>=50?1:0
  bar.setAttribute('width',Math.max(8,Math.round(ratio*1.58)))
  pct.textContent=ratio+'% DONE'
  fEls.forEach((f,i)=>f.style.opacity=i===tier?'1':'0')
  bg.setAttribute('fill',['#fff4c2','#d9f9eb','#cbe8ff'][tier])
  st.setAttribute('fill',[Y,'#18f09c','#4cd4ff'][tier])
  ring.setAttribute('opacity',tier>=1?'1':'0');tag.style.opacity=tier===2?'1':'0'
  if(!silent)changed(root,{tasks:kbState.tasks.map(x=>({...x})),pct:ratio})
 }
 $('.kbAdd').onclick=()=>{
  const nxt=pool[kbState.tasks.length%pool.length],nid=Date.now()%9999+kbState.tasks.length
  kbState={tasks:[...kbState.tasks.slice(-5),{id:nid,t:nxt,col:0,p:Y}]}
  stamp($('.kbAdd'));cue('fileForge',.5);draw();announce($,'Added '+nxt)
 }
 $('.kbRst').onclick=()=>{kbState={tasks:[{id:1,t:'AUTH API',col:0,p:R},{id:2,t:'TRAZO SVG',col:1,p:'#4cd4ff'},{id:3,t:'AUDIO SFX',col:1,p:Y},{id:4,t:'Z-FONTS',col:2,p:'#18f09c'}]};stamp($('.kbRst'));cue('drawerShut',.46);draw();announce($,'Sprint reset')}
 draw(true)
 return ()=>{}
}

let spkState={metric:'rps',range:'7D',pt:5}
function sparkline(root){
 const series={
  rps:{label:'API REQ/S',unit:'/s',pts:[28,44,39,62,74,88,96],vals:['2.8K','4.4K','3.9K','6.2K','7.4K','8.8K','9.6K'],col:'#4cd4ff'},
  lat:{label:'P95 LATENCY',unit:'ms',pts:[82,68,54,42,35,24,18],vals:['82ms','68ms','54ms','42ms','35ms','24ms','18ms'],col:'#18f09c'},
  rev:{label:'MRR GROWTH',unit:'k',pts:[18,24,33,48,59,78,94],vals:['$18K','$24K','$33K','$48K','$59K','$78K','$94K'],col:Y}
 }
 const rMul={'24H':0.85,'7D':1,'30D':1.12}
 const $=ui(root,
  layer('spShell',at(26,24,rect(10,12,636,386,K)+rect(0,0,636,386,'#17151b','stroke="#100f12" stroke-width="6"')+
   rect(0,0,636,50,K)+txt(22,34,'TELEMETRY PULSE MONITOR',21,Y)+
   rect(438,10,180,30,'#26222c','class="spkReadBg" rx="4"')+txt(528,31,'8.8K/S',18,'#4cd4ff','spkRead m','middle')+
   rect(22,126,592,202,'#0f0d12','stroke="#383240" stroke-width="3"')+
   rep(4,i=>line('M22 '+(166+i*40)+'H614','#282330',2))+
   path('','rgba(76,212,255,.22)','none',0,'class="spkArea"')+
   path('','none','#4cd4ff',6,'class="spkLine" stroke-linecap="round" stroke-linejoin="round"')+
   line('M490 126V328',Y,2,'class="spkX" stroke-dasharray="6 5"')+
   cir(490,190,10,Y,'class="spkMark" stroke="#100f12" stroke-width="4"')+
   rect(430,136,120,28,Y,'class="spkTipBg" rx="4"')+txt(490,156,'#6: 8.8K',14,K,'spkTip m','middle')+
   txt(26,366,'HOVER OR TAP ANY TELEMETRY NODE TO INSPECT SCOUTER LOCK',15,Y,'spkHint mk')))+
  layer('spHero',at(674,18,layer('spStar',star(150,188,150,'#a459ff',12))+
   cir(150,188,128,W,'class="spkBg" stroke="#100f12" stroke-width="6"')+
   clip(cir(150,188,122),cir(150,188,122,dots)+
    layer('spkF0',sprite('warriors-z',0,4,14,292))+
    layer('spkF1',sprite('daima-gt',1,4,14,292),'opacity="0"')+
    layer('spkF2',sprite('legends-z2',3,4,14,292),'opacity="0"'))+
   tzArt('crosshair-burst',246,294,44,0,Y)))+
  layer('spTag',label(736,-2,'PEAK LOCK!',194,-6)),
  '<div class="shika-spk-top">'+
   '<div class="shika-spk-tabs" role="tablist">'+['rps','lat','rev'].map(m=>'<button class="shika-spk-tab" role="tab" data-m="'+m+'">'+series[m].label.split(' ')[0]+'</button>').join('')+'</div>'+
   '<div class="shika-spk-rngs" role="group">'+['24H','7D','30D'].map(r=>'<button class="shika-spk-r" data-r="'+r+'">'+r+'</button>').join('')+'</div>'+
  '</div>'+
  '<div class="shika-spk-nodes">'+Array.from({length:7},(_,i)=>'<button class="shika-spk-pt" data-i="'+i+'" aria-label="Node '+(i+1)+'">T'+(i+1)+'</button>').join('')+'</div>')
 const tabs=[...root.querySelectorAll('.shika-spk-tab')],rngs=[...root.querySelectorAll('.shika-spk-r')],ptsEl=[...root.querySelectorAll('.shika-spk-pt')]
 const lineEl=$('.spkLine'),areaEl=$('.spkArea'),xEl=$('.spkX'),mark=$('.spkMark'),tipBg=$('.spkTipBg'),tip=$('.spkTip'),read=$('.spkRead')
 const fEls=[$('.spkF0'),$('.spkF1'),$('.spkF2')],bg=$('.spkBg'),st=$('.spStar path'),tag=$('.spTag'),hero=$('.spHero')
 function coords(m,r){
  const mult=rMul[r]||1
  return series[m].pts.map((v,i)=>[54+i*88,314-Math.round(clamp(v*mult,10,100)*1.68)])
 }
 function draw(silent=false){
  const cur=series[spkState.metric],pts=coords(spkState.metric,spkState.range)
  const d='M'+pts.map(p=>p.join(' ')).join('L'),ad=d+'L'+pts[6][0]+' 324L'+pts[0][0]+' 324Z'
  lineEl.setAttribute('d',d);lineEl.setAttribute('stroke',cur.col)
  areaEl.setAttribute('d',ad);areaEl.setAttribute('fill',cur.col+'33')
  const p=pts[spkState.pt]||pts[5]
  xEl.setAttribute('x1',p[0]);xEl.setAttribute('x2',p[0])
  mark.setAttribute('cx',p[0]);mark.setAttribute('cy',p[1]);mark.setAttribute('fill',cur.col)
  const tx=clamp(p[0],92,552)
  tipBg.setAttribute('x',tx-58);tipBg.setAttribute('y',Math.max(134,p[1]-40))
  tip.setAttribute('x',tx);tip.setAttribute('y',Math.max(154,p[1]-20))
  const vStr=cur.vals[spkState.pt]
  tip.textContent='DAY '+(spkState.pt+1)+': '+vStr
  read.textContent=vStr+(cur.unit==='/s'?'/S':'');read.setAttribute('fill',cur.col)
  tabs.forEach(b=>b.setAttribute('aria-selected',b.dataset.m===spkState.metric))
  rngs.forEach(b=>b.setAttribute('aria-pressed',b.dataset.r===spkState.range))
  ptsEl.forEach((b,i)=>b.setAttribute('aria-pressed',i===spkState.pt))
  const tier=spkState.pt>=5?2:spkState.pt>=3?1:0
  fEls.forEach((f,i)=>f.style.opacity=i===tier?'1':'0')
  bg.setAttribute('fill',['#eef7ff','#ffe2cf','#e5d2ff'][tier])
  st.setAttribute('fill',[cur.col,'#ff8c2e','#a459ff'][tier])
  tag.style.opacity=tier===2?'1':'0'
  if(!silent)changed(root,{metric:spkState.metric,range:spkState.range,pt:spkState.pt,val:vStr})
 }
 tabs.forEach(b=>b.onclick=()=>{spkState={...spkState,metric:b.dataset.m};stamp(b);punch(hero,300);cue('modeSwitch',.48);draw();announce($,'Metric '+series[spkState.metric].label)})
 rngs.forEach(b=>b.onclick=()=>{spkState={...spkState,range:b.dataset.r};stamp(b);cue('facetTick',.44);draw();announce($,'Range '+spkState.range)})
 ptsEl.forEach(b=>{
  const pick=()=>{const i=+b.dataset.i;if(spkState.pt!==i){spkState={...spkState,pt:i};cue('chartHover',.36,1,'sp');draw();announce($,'Node #'+(i+1))}}
  b.onpointerenter=pick;b.onclick=()=>{spkState={...spkState,pt:+b.dataset.i};punch(hero,280);cue('chartHover',.48,1,'sp');draw()}
 })
 draw(true)
 return ()=>{}
}

let qrState={text:'SHIKAUI-100',style:'cyber',copied:false}
function qrcode(root){
 const themes={cyber:{bg:'#101828',fg:'#4cd4ff',card:W,hero:0},gold:{bg:'#261e06',fg:Y,card:'#fff6d6',hero:1},crimson:{bg:'#280810',fg:R,card:'#ffe9ed',hero:2}}
 function qrBits(str){
  const N=13,m=Array.from({length:N},()=>Array(N).fill(0))
  const finder=(ox,oy)=>{for(let y=0;y<5;y++)for(let x=0;x<5;x++)m[oy+y][ox+x]=(x===0||x===4||y===0||y===4||(x===2&&y===2))?1:0}
  finder(0,0);finder(N-5,0);finder(0,N-5)
  let h=2166136261
  for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619)}
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){
   if((x<6&&y<6)||(x>=N-6&&y<6)||(x<6&&y>=N-6))continue
   h^=(x*31+y*17);h=Math.imul(h,1664525)+1013904223
   if((h>>>28)&1)m[y][x]=1
  }
  return m
 }
 const $=ui(root,
  layer('qrPass',at(26,24,rect(10,12,946,386,K)+rect(0,0,946,386,W,'class="qrCard" stroke="#100f12" stroke-width="6"')+
   rect(0,0,946,52,K)+txt(26,36,'CAPSULE CORP SCOUTER PASS · LIVE QR GENERATOR',21,Y)+
   txt(612,35,'VERIFIED v100',15,'#18f09c','m','end')+
   rect(26,74,256,256,'#101828','class="qrBox" stroke="#100f12" stroke-width="5" rx="6"')+
   layer('qrMatrix','')+
   clip(rect(30,78,248,248),rect(30,78,248,4,'#18f09c','class="qrScan" opacity=".82"'))+
   tzArt('corner-brackets',12,60,32,0,Y))+
   rect(294,74,4,256,'#adaaa3','stroke-dasharray="8 6"'))+
  layer('qrHero',at(650,24,layer('qrStar',star(158,180,148,Y,10))+
   cir(158,180,124,'#e4f6ff','class="qrBg" stroke="#100f12" stroke-width="6"')+
   clip(cir(158,180,118),cir(158,180,118,dots)+
    layer('qrF0',sprite('cast-plus',2,14,16,288))+
    layer('qrF1',sprite('forms-plus',1,14,14,288),'opacity="0"')+
    layer('qrF2',sprite('daima-gt',2,14,12,288),'opacity="0"'))+
   tzArt('instant-camera',254,292,42,-10,Y)))+
  layer('qrTag',label(742,-2,'PASS SENT!',196,-6)),
  '<div class="shika-qr-panel">'+
   '<input class="shika-qr-in" maxlength="24" value="SHIKAUI-100" aria-label="QR ticket slug" placeholder="Enter URL or code">'+
   '<div class="shika-qr-styles">'+Object.keys(themes).map(k=>'<button class="shika-qr-st" data-s="'+k+'">'+k.toUpperCase()+'</button>').join('')+'</div>'+
   '<div class="shika-qr-meta">SCAN READY · 169-CELL DYNAMIC VECTOR MATRIX</div>'+
   '<div class="shika-qr-acts"><button class="tzBtn qrCopy">'+tz('copy',13)+' COPY PASS</button><button class="tzBtn sec qrRand">'+tz('sparkles',13)+' RANDOM</button></div>'+
  '</div>')
 const inp=$('.shika-qr-in'),mat=$('.qrMatrix'),box=$('.qrBox'),card=$('.qrCard'),bg=$('.qrBg'),stEl=$('.qrStar path'),tag=$('.qrTag'),hero=$('.qrHero')
 const fEls=[$('.qrF0'),$('.qrF1'),$('.qrF2')],sBtns=[...root.querySelectorAll('.shika-qr-st')],meta=$('.shika-qr-meta')
 function draw(silent=false){
  const th=themes[qrState.style]||themes.cyber,m=qrBits(qrState.text||'SHIKAUI')
  let rects='';const cell=17.5,ox=40,oy=88
  for(let y=0;y<m.length;y++)for(let x=0;x<m.length;x++)if(m[y][x])rects+='<rect x="'+(ox+x*cell).toFixed(1)+'" y="'+(oy+y*cell).toFixed(1)+'" width="15.5" height="15.5" rx="2" fill="'+th.fg+'"/>'
  mat.innerHTML=rects
  box.setAttribute('fill',th.bg);card.setAttribute('fill',th.card)
  sBtns.forEach(b=>b.setAttribute('aria-pressed',b.dataset.s===qrState.style))
  fEls.forEach((f,i)=>f.style.opacity=i===th.hero?'1':'0')
  bg.setAttribute('fill',['#dff6ff','#fff1b8','#ffd9e0'][th.hero])
  stEl.setAttribute('fill',th.fg)
  tag.style.opacity=qrState.copied?'1':'0'
  meta.textContent='PAYLOAD: '+(qrState.text||'EMPTY')+' · STYLE: '+qrState.style.toUpperCase()
  if(!silent)changed(root,{...qrState})
 }
 inp.oninput=()=>{qrState={...qrState,text:inp.value,copied:false};cue('qrPulse',.32,1,'qr');draw()}
 sBtns.forEach(b=>b.onclick=()=>{qrState={...qrState,style:b.dataset.s};stamp(b);punch(hero,300);cue('modeSwitch',.48);draw();announce($,'Pass style '+qrState.style)})
 $('.qrCopy').onclick=()=>{navigator.clipboard?.writeText('https://shikaui.vercel.app/?pass='+encodeURIComponent(qrState.text)).catch(()=>{});qrState={...qrState,copied:true};stamp($('.qrCopy'));punch(hero,340);fold(root,[[320,90,8],[920,210,28],[320,340,8]]);cue('qrPulse',.6);draw();announce($,'Copied QR pass '+qrState.text)}
 $('.qrRand').onclick=()=>{const codes=['KAME-9001','BEAST-100','CAPSULE-X','VEGITO-99'];const next=codes[(codes.indexOf(qrState.text)+1)%codes.length];inp.value=next;qrState={...qrState,text:next,copied:false};punch(hero,280);cue('qrPulse',.5);draw();announce($,'Generated '+next)}
 draw(true)
 return ()=>{}
}

let fcFlt={cat:'all',ship:false,max:80}
function facet(root){
 const items=[
  {id:'capsule',n:'CAPSULE PASS',cat:'ui',p:29,ship:true,c:Y},
  {id:'radar',n:'DRAGON RADAR',cat:'data',p:49,ship:true,c:'#4cd4ff'},
  {id:'synth',n:'WAVE SYNTH',cat:'audio',p:69,ship:false,c:'#ff2e88'},
  {id:'zpack',n:'SSJ4 UI KIT',cat:'ui',p:19,ship:true,c:'#18f09c'}
 ]
 const $=ui(root,
  layer('fcFacetBox',at(26,22,rect(10,12,626,388,K)+rect(0,0,626,388,W,'stroke="#100f12" stroke-width="6"')+
   rect(10,10,606,46,K)+txt(26,41,'CAPSULE STORE FACET FILTER',20,Y)+
   rect(476,18,128,30,'#18f09c','class="fltPill" rx="3"')+txt(540,39,'4 MATCHES',16,K,'fltCnt m','middle')))+
  layer('fcFltHero',at(664,18,layer('fltStar',star(158,188,154,Y,12))+
   cir(158,188,132,'#ffeec2','class="fltBg" stroke="#100f12" stroke-width="6"')+
   clip(cir(158,188,126),cir(158,188,126,dots)+
    layer('fltF0',sprite('cast-plus',1,14,16,288))+
    layer('fltF1',sprite('cast-plus',0,14,16,288),'opacity="0"')+
    layer('fltF2',sprite('daima-gt',0,14,12,292),'opacity="0"'))+
   tzArt('game-coin-stack',248,296,44,10,Y)))+
  layer('fltTag',label(736,-2,'LOCKED!',192,-6)),
  '<div class="shika-flt-wrap">'+
   '<div class="shika-flt-row">'+
    ['all','ui','audio','data'].map(c=>'<button class="shika-flt-c" data-c="'+c+'">'+c.toUpperCase()+'</button>').join('')+
    '<button class="shika-flt-ship" aria-pressed="false">'+tz('check',11)+' FREE SHIP</button>'+
    '<button class="shika-flt-clr" aria-label="Reset filters">'+tz('undo',12)+'</button>'+
   '</div>'+
   '<label class="shika-flt-pr"><span>MAX PRICE</span><input class="shika-flt-rng" type="range" min="20" max="90" step="10" value="80"><em class="shika-flt-pv">$80</em></label>'+
   '<div class="shika-flt-cards"></div>'+
  '</div>')
 const cBtns=[...root.querySelectorAll('.shika-flt-c')],shipBtn=$('.shika-flt-ship'),rng=$('.shika-flt-rng'),pv=$('.shika-flt-pv'),cards=$('.shika-flt-cards')
 const cnt=$('.fltCnt'),pill=$('.fltPill'),fEls=[$('.fltF0'),$('.fltF1'),$('.fltF2')],bg=$('.fltBg'),st=$('.fltStar path'),tag=$('.fltTag'),hero=$('.fcFltHero')
 function draw(silent=false){
  const res=items.filter(x=>(fcFlt.cat==='all'||x.cat===fcFlt.cat)&&(!fcFlt.ship||x.ship)&&x.p<=fcFlt.max)
  cBtns.forEach(b=>b.setAttribute('aria-pressed',b.dataset.c===fcFlt.cat))
  shipBtn.setAttribute('aria-pressed',fcFlt.ship);pv.textContent='$'+fcFlt.max;rng.value=fcFlt.max
  cnt.textContent=res.length+(res.length===1?' MATCH':' MATCHES')
  pill.setAttribute('fill',res.length===1?'#ff2e88':res.length===0?'#dad4cc':'#18f09c')
  cnt.setAttribute('fill',res.length===1?W:K)
  cards.innerHTML=res.length?res.map(x=>'<div class="shika-flt-card" style="border-top:.55cqw solid '+x.c+'"><div class="shika-flt-top"><b>'+x.n+'</b><em>$'+x.p+'</em></div><div class="shika-flt-sub"><span>'+x.cat.toUpperCase()+'</span>'+(x.ship?'<i>FREE SHIP</i>':'')+'</div></div>').join(''):'<span class="shika-kb-emp">NO MATCHING ITEMS IN FILTER</span>'
  const tier=res.length<=1?2:res.length<=2?1:0
  fEls.forEach((f,i)=>f.style.opacity=i===tier?'1':'0')
  bg.setAttribute('fill',['#fff4c2','#dcf8eb','#ffd4da'][tier]);st.setAttribute('fill',[Y,'#4cd4ff',R][tier])
  tag.style.opacity=res.length===1?'1':'0'
  if(!silent)changed(root,{...fcFlt,count:res.length})
 }
 cBtns.forEach(b=>b.onclick=()=>{fcFlt={...fcFlt,cat:b.dataset.c};stamp(b);punch(hero,280);cue('facetTick',.48);draw();announce($,'Category '+fcFlt.cat)})
 shipBtn.onclick=()=>{fcFlt={...fcFlt,ship:!fcFlt.ship};stamp(shipBtn);cue('facetTick',.48);draw();announce($,'Free ship '+fcFlt.ship)}
 rng.oninput=()=>{fcFlt={...fcFlt,max:+rng.value};cue('eqSlide',.34,.8+fcFlt.max/120,'fl');draw()}
 $('.shika-flt-clr').onclick=()=>{fcFlt={cat:'all',ship:false,max:80};cue('drawerShut',.44);draw();announce($,'Cleared all filters')}
 draw(true)
 return ()=>{}
}

let cvState={tier:'beast',flipped:false,holder:'SON GOKU'}
function cardvault(root){
 const tiers={silver:{n:'CAPSULE SILVER',bg:'#dcd8cf',fg:K,acc:'#4cd4ff',h:0},beast:{n:'GOHAN BEAST VIP',bg:'#1b1724',fg:W,acc:'#ff2e88',h:1},omni:{n:'VEGITO BLUE BLACK',bg:'#0b182a',fg:'#4cd4ff',acc:Y,h:2}}
 const $=ui(root,
  layer('cvStage',at(28,18,rect(10,12,510,404,K)+rect(0,0,510,404,'#f2ede2','stroke="#100f12" stroke-width="6"'))+
   layer('cvHero',at(556,18,layer('cvStar',star(194,188,162,Y,10))+
    cir(194,188,136,W,'class="cvBg" stroke="#100f12" stroke-width="6"')+
    clip(cir(194,188,130),cir(194,188,130,dots)+
     layer('cvF0',sprite('heroes-z2',2,46,16,296))+
     layer('cvF1',sprite('legends-z2',1,46,14,296),'opacity="0"')+
     layer('cvF2',sprite('super-gods',2,44,12,300),'opacity="0"'))+
    tzArt('crown-rays',298,296,46,10,Y)))+
   layer('cvTag',label(740,-2,'CVV LIVE!',192,-6))),
  '<div class="shika-cv-scene">'+
   '<div class="shika-cv-card">'+
    '<div class="shika-cv-face shika-cv-front">'+
     '<div class="shika-cv-hd"><span class="cvTierTxt">GOHAN BEAST VIP</span>'+tz('sparkles',15)+'</div>'+
     '<div class="shika-cv-num">4921 •••• •••• 9001</div>'+
     '<div class="shika-cv-ft"><span class="cvHoldTxt">SON GOKU</span><em>EXP 09/30</em></div>'+
    '</div>'+
    '<div class="shika-cv-face shika-cv-back">'+
     '<div class="shika-cv-mag"></div>'+
     '<div class="shika-cv-cvv"><span>SECURITY CVV</span><b>900</b></div>'+
     '<div class="shika-cv-note mk">CAPSULE CORP AUTHENTICATED MEMBER</div>'+
    '</div>'+
   '</div>'+
  '</div>'+
  '<div class="shika-cv-ctrls">'+
   '<input class="shika-cv-in" maxlength="18" value="SON GOKU" aria-label="Cardholder name">'+
   '<div class="shika-cv-tiers">'+Object.keys(tiers).map(k=>'<button class="shika-cv-t" data-t="'+k+'">'+k.toUpperCase()+'</button>').join('')+'</div>'+
   '<button class="tzBtn cvFlip">'+tz('rotateCw',13)+' FLIP 180°</button>'+
  '</div>')
 const cardEl=$('.shika-cv-card'),front=$('.shika-cv-front'),inp=$('.shika-cv-in'),hTxt=$('.cvHoldTxt'),tTxt=$('.cvTierTxt')
 const tBtns=[...root.querySelectorAll('.shika-cv-t')],fEls=[$('.cvF0'),$('.cvF1'),$('.cvF2')],bg=$('.cvBg'),st=$('.cvStar path'),tag=$('.cvTag'),hero=$('.cvHero')
 const esc=s=>s.replaceAll('<','&lt;').replaceAll('&','&amp;')
 function draw(silent=false){
  const t=tiers[cvState.tier]||tiers.beast
  cardEl.classList.toggle('isFlipped',cvState.flipped)
  front.style.background=t.bg;front.style.color=t.fg;front.style.borderColor=t.acc
  tTxt.textContent=t.n;hTxt.innerHTML=esc((cvState.holder||'FIGHTER').toUpperCase())
  tBtns.forEach(b=>b.setAttribute('aria-pressed',b.dataset.t===cvState.tier))
  fEls.forEach((f,i)=>f.style.opacity=i===t.h?'1':'0')
  bg.setAttribute('fill',['#f5ecd2','#ffd6e8','#cff0ff'][t.h]);st.setAttribute('fill',t.acc)
  tag.style.opacity=cvState.flipped?'1':'0'
  if(!silent)changed(root,{...cvState})
 }
 inp.oninput=()=>{cvState={...cvState,holder:inp.value};draw()}
 tBtns.forEach(b=>b.onclick=()=>{cvState={...cvState,tier:b.dataset.t};stamp(b);punch(hero,320);cue('cardSpin',.5);draw();announce($,'Tier '+cvState.tier)})
 $('.cvFlip').onclick=()=>{cvState={...cvState,flipped:!cvState.flipped};stamp($('.cvFlip'));punch(hero,340);cue('cardSpin',.6);draw();announce($,cvState.flipped?'Revealed CVV':'Card front')}
 draw(true)
 return ()=>{}
}

let apiState={method:'GET',ep:'/v1/power',status:200,runs:0}
function apitester(root){
 const eps={'/v1/power':'{"hero":"UI Sign","bp":99999}','/v1/wish':'{"dragon":"Shenron","orbs":7}','/v1/fusion':'{"duo":["Goku","Vegeta"],"form":"Vegito"}'}
 const mCols={GET:'#18f09c',POST:Y,PATCH:'#4cd4ff',DELETE:R}
 const $=ui(root,
  layer('apiWin',at(24,24,rect(10,12,642,386,K)+rect(0,0,642,386,'#17151b','stroke="#100f12" stroke-width="6"')+
   rect(0,0,642,48,K)+txt(22,33,'CAPSULE REST API PLAYGROUND',20,Y)+
   rect(476,10,150,28,'#18f09c','class="apiStatBg" rx="3"')+txt(551,30,'200 OK · 14MS',15,K,'apiStatTxt m','middle')+
   rect(24,204,594,154,'#0d0b10','stroke="#383240" stroke-width="3"')+
   txt(40,236,'// RESPONSE PAYLOAD (JSON)',14,'#8e8896','m')+
   txt(40,276,'{"hero":"UI Sign","bp":99999}',17,'#18f09c','apiJson m')+
   txt(40,328,'LATENCY: 14MS · EDGE POD 07 · ZERO ERRORS',14,'#cfc8ba','apiFoot m')))+
  line('M666 206H706',Y,6,'stroke-dasharray="8 6"')+
  cir(686,206,8,Y,'class="apiPulse" opacity="0"')+
  layer('apiHero',at(690,18,layer('apiStar',star(150,188,150,'#4cd4ff',12))+
   cir(150,188,126,'#eaf6ff','class="apiBg" stroke="#100f12" stroke-width="6"')+
   clip(cir(150,188,120),cir(150,188,120,dots)+
    layer('apiF0',sprite('masters',2,8,16,284))+
    layer('apiF1',sprite('super-gods',1,8,14,284),'opacity="0"')+
    layer('apiF2',sprite('aura',3,8,14,284),'opacity="0"'))+
   tzArt('terminal',246,294,42,10,Y)))+
  layer('apiTag',label(740,-2,'200 OK!',190,-6)),
  '<div class="shika-api-ctrl">'+
   '<div class="shika-api-row">'+
    Object.keys(mCols).map(m=>'<button class="shika-api-m" data-m="'+m+'">'+m+'</button>').join('')+
    '<button class="tzBtn apiSend">'+tz('arrowUR',13)+' SEND</button>'+
   '</div>'+
   '<div class="shika-api-eps">'+Object.keys(eps).map(e=>'<button class="shika-api-e" data-e="'+e+'">'+e+'</button>').join('')+'</div>'+
  '</div>')
 const mBtns=[...root.querySelectorAll('.shika-api-m')],eBtns=[...root.querySelectorAll('.shika-api-e')]
 const stBg=$('.apiStatBg'),stTxt=$('.apiStatTxt'),jsTxt=$('.apiJson'),ftTxt=$('.apiFoot'),pulse=$('.apiPulse')
 const fEls=[$('.apiF0'),$('.apiF1'),$('.apiF2')],bg=$('.apiBg'),stEl=$('.apiStar path'),tag=$('.apiTag'),hero=$('.apiHero')
 function draw(silent=false){
  mBtns.forEach(b=>{const on=b.dataset.m===apiState.method;b.setAttribute('aria-pressed',on);b.style.background=on?mCols[apiState.method]:'var(--paper)'})
  eBtns.forEach(b=>b.setAttribute('aria-pressed',b.dataset.e===apiState.ep))
  const isDel=apiState.method==='DELETE',code=isDel?'202 ACCEPTED · 9MS':'200 OK · '+(11+apiState.runs%17)+'MS'
  stTxt.textContent=code;stBg.setAttribute('fill',isDel?Y:mCols[apiState.method])
  jsTxt.textContent=(isDel?'{"purged":"'+apiState.ep+'"}':eps[apiState.ep]).slice(0,48)
  ftTxt.textContent=apiState.method+' '+apiState.ep+' · CALLS: '+apiState.runs
  const tier=apiState.runs>=2?2:apiState.runs>=1?1:0
  fEls.forEach((f,i)=>f.style.opacity=i===tier?'1':'0')
  bg.setAttribute('fill',['#e8e2ff','#d9ecff','#ffffff'][tier]);stEl.setAttribute('fill',mCols[apiState.method])
  tag.style.opacity=apiState.runs>0?'1':'0'
  if(!silent)changed(root,{...apiState})
 }
 mBtns.forEach(b=>b.onclick=()=>{apiState={...apiState,method:b.dataset.m};stamp(b);cue('modeSwitch',.46);draw();announce($,'Method '+apiState.method)})
 eBtns.forEach(b=>b.onclick=()=>{apiState={...apiState,ep:b.dataset.e};stamp(b);cue('facetTick',.44);draw();announce($,'Endpoint '+apiState.ep)})
 $('.apiSend').onclick=()=>{
  apiState={...apiState,runs:apiState.runs+1}
  stamp($('.apiSend'));punch(hero,340);cue('apiFire',.58)
  animate(pulse,[{opacity:1,transform:'translateX(-18px)'},{opacity:0,transform:'translateX(26px)'}],280)
  if(apiState.runs>=2)fold(root,[[670,90,8],[950,210,30],[670,340,8]])
  draw();announce($,'200 OK from '+apiState.ep)
 }
 draw(true)
 return ()=>{}
}

let bgState={view:'bento',compact:false}
function layoutgrid(root){
 const cards=[{t:'HERO MODULE',s:'48KB'},{t:'SCOUTER BAR',s:'12KB'},{t:'AUDIO WORKLET',s:'18KB'},{t:'TRAZO PACK',s:'24KB'}]
 const $=ui(root,
  layer('lgFrame',at(26,22,rect(10,12,630,388,K)+rect(0,0,630,388,W,'stroke="#100f12" stroke-width="6"')+
   rect(10,10,610,46,K)+txt(26,41,'BENTO VIEWPORT & DENSITY SWITCHER',20,Y)))+
  layer('lgHero',at(668,18,layer('lgStar',star(156,188,152,'#ff8c2e',10))+
   cir(156,188,130,'#e5f5e5','class="lgBg" stroke="#100f12" stroke-width="6"')+
   clip(cir(156,188,124),cir(156,188,124,dots)+
    layer('lgF0',sprite('legends',2,12,16,288))+
    layer('lgF1',sprite('legends-z2',2,12,14,288),'opacity="0"')+
    layer('lgF2',sprite('daima-gt',2,10,12,292),'opacity="0"'))+
   tzArt('ruler',250,294,42,12,Y)))+
  layer('lgTag',label(736,-2,'BENTO!',190,-6)),
  '<div class="shika-lg-wrap">'+
   '<div class="shika-lg-bar">'+
    ['grid','bento','list'].map(v=>'<button class="shika-lg-v" data-v="'+v+'">'+v.toUpperCase()+'</button>').join('')+
    '<button class="shika-lg-den" aria-pressed="false">COMPACT</button>'+
   '</div>'+
   '<div class="shika-lg-stage view-bento">'+
    cards.map((c,i)=>'<div class="shika-lg-tile" data-i="'+i+'"><b>'+c.t+'</b><small>'+c.s+' · ZERO DEP</small></div>').join('')+
   '</div>'+
  '</div>')
 const vBtns=[...root.querySelectorAll('.shika-lg-v')],denBtn=$('.shika-lg-den'),stageEl=$('.shika-lg-stage')
 const fEls=[$('.lgF0'),$('.lgF1'),$('.lgF2')],bg=$('.lgBg'),stEl=$('.lgStar path'),tag=$('.lgTag'),hero=$('.lgHero')
 function draw(silent=false){
  stageEl.className='shika-lg-stage view-'+bgState.view+(bgState.compact?' isCompact':'')
  vBtns.forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===bgState.view))
  denBtn.setAttribute('aria-pressed',bgState.compact)
  const tier=bgState.view==='bento'?1:bgState.view==='list'?2:0
  fEls.forEach((f,i)=>f.style.opacity=i===tier?'1':'0')
  bg.setAttribute('fill',['#dcf5dc','#ffe6c4','#ffe3eb'][tier])
  stEl.setAttribute('fill',['#18f09c','#ff8c2e',R][tier])
  tag.style.opacity='1'
  setLabel(tag,bgState.view.toUpperCase()+'!')
  if(!silent)changed(root,{...bgState})
 }
 vBtns.forEach(b=>b.onclick=()=>{bgState={...bgState,view:b.dataset.v};stamp(b);punch(hero,300);cue('bentoSnap',.52);draw();announce($,'View '+bgState.view)})
 denBtn.onclick=()=>{bgState={...bgState,compact:!bgState.compact};stamp(denBtn);cue('modeSwitch',.44);draw();announce($,bgState.compact?'Compact density':'Cozy density')}
 draw(true)
 return ()=>{}
}

let hmState={cells:[1,0,2,3,1,2,0,3,3,2,1,0,2,3,1,0,2,1,3,2,1,0,1,2,3,2,3,1],sel:13}
function heatmap(root){
 const pal=['#eae4d6','#a8e6cf','#ffd33d','#f00624']
 const $=ui(root,
  layer('hmCard',at(26,22,rect(10,12,624,388,K)+rect(0,0,624,388,W,'stroke="#100f12" stroke-width="6"')+
   rect(10,10,604,46,K)+txt(26,41,'SAIYAN TRAINING STREAK HEATMAP',20,Y)+
   rect(470,18,132,30,R,'rx="3"')+txt(536,39,'43 PTS',16,W,'hmPts m','middle')+
   txt(26,78,'DAY #14 · INTENSITY 3 · TAP ANY TILE OR LOG TODAY',15,K,'hmMeta m')))+
  layer('hmHero',at(664,18,layer('hmStar',star(158,188,154,Y,10))+
   cir(158,188,132,'#fff3c2','class="hmBg" stroke="#100f12" stroke-width="6"')+
   clip(cir(158,188,126),cir(158,188,126,dots)+
    layer('hmF0',sprite('legends',0,12,18,290))+
    layer('hmF1',sprite('heroes-z2',1,12,16,290),'opacity="0"')+
    layer('hmF2',sprite('daima-gt',0,12,12,292),'opacity="0"'))+
   tzArt('sun-burst',248,294,44,12,Y)))+
  layer('hmTag',label(736,-2,'ON FIRE!',192,-6)),
  '<div class="shika-hm-wrap">'+
   '<div class="shika-hm-grid">'+hmState.cells.map((v,i)=>'<button class="shika-hm-cell" data-i="'+i+'" aria-label="Day '+(i+1)+' level '+v+'"></button>').join('')+'</div>'+
   '<div class="shika-hm-acts"><button class="tzBtn hmLog">'+tz('plus',13)+' LOG TODAY</button><button class="tzBtn sec hmClr">'+tz('undo',13)+' COOL DOWN</button></div>'+
  '</div>')
 const cells=[...root.querySelectorAll('.shika-hm-cell')],ptsEl=$('.hmPts'),meta=$('.hmMeta')
 const fEls=[$('.hmF0'),$('.hmF1'),$('.hmF2')],bg=$('.hmBg'),stEl=$('.hmStar path'),tag=$('.hmTag'),hero=$('.hmHero')
 function draw(silent=false){
  let sum=0
  cells.forEach((c,i)=>{const v=hmState.cells[i];sum+=v;c.style.background=pal[v];c.setAttribute('aria-pressed',i===hmState.sel)})
  ptsEl.textContent=sum+' PTS'
  meta.textContent='DAY #'+(hmState.sel+1)+' · LVL '+hmState.cells[hmState.sel]+' · TOTAL '+sum+' PTS'
  const tier=sum>=48?2:sum>=34?1:0
  fEls.forEach((f,i)=>f.style.opacity=i===tier?'1':'0')
  bg.setAttribute('fill',['#fff4c2','#ffdfc4','#ffd0d8'][tier]);stEl.setAttribute('fill',[Y,'#ff8c2e',R][tier])
  tag.style.opacity=tier===2?'1':'0'
  if(!silent)changed(root,{total:sum,sel:hmState.sel,lvl:hmState.cells[hmState.sel]})
 }
 cells.forEach(c=>c.onclick=()=>{
  const i=+c.dataset.i,nxt=[...hmState.cells];nxt[i]=(nxt[i]+1)%4
  hmState={cells:nxt,sel:i};stamp(c);punch(hero,280);cue('streakLit',.48);draw();announce($,'Day '+(i+1)+' level '+nxt[i])
 })
 $('.hmLog').onclick=()=>{
  const nxt=hmState.cells.map((v,i)=>i===hmState.sel||i===hmState.cells.length-1?3:Math.min(3,v+1))
  hmState={...hmState,cells:nxt};stamp($('.hmLog'));punch(hero,340);fold(root,[[660,90,8],[950,200,28],[660,330,8]]);cue('streakLit',.62);draw();announce($,'Boosted Saiyan streak!')
 }
 $('.hmClr').onclick=()=>{hmState={cells:hmState.cells.map((_,i)=>i%3===0?1:0),sel:0};stamp($('.hmClr'));cue('drawerShut',.44);draw();announce($,'Streak reset')}
 draw(true)
 return ()=>{}
}

let swState={running:false,elapsed:0,laps:[]}
function stopwatch(root){
 const $=ui(root,
  layer('swWatch',at(30,24,rect(10,12,418,386,K)+rect(0,0,418,386,W,'stroke="#100f12" stroke-width="6"')+
   rect(10,10,398,46,K)+txt(26,41,'HYPERBOLIC CHRONOMETER',19,Y)+
   cir(209,192,88,'#f2ede2','stroke="#100f12" stroke-width="6"')+
   rep(12,i=>at(209,192,rect(-3,-80,6,12,K),i*30))+
   rect(144,174,130,36,'#17151b','rx="4"')+txt(209,199,'00:00.00',21,Y,'swRead m','middle')+
   at(209,192,layer('swHand',line('M0 10V-68',R,5,'stroke-linecap="round"')))))+
  layer('swLapsBox',at(464,24,rect(10,12,238,386,K)+rect(0,0,238,386,W,'stroke="#100f12" stroke-width="5"')+
   rect(10,10,218,40,K)+txt(119,37,'SPLIT LAPS',18,Y,'','middle')))+
  layer('swHero',at(718,22,layer('swStar',star(132,188,136,'#a459ff',10))+
   cir(132,188,116,'#efe2ff','class="swBg" stroke="#100f12" stroke-width="6"')+
   clip(cir(132,188,110),cir(132,188,110,dots)+
    layer('swF0',sprite('warriors-z',2,0,22,264))+
    layer('swF1',sprite('universe-top',1,0,18,264),'opacity="0"'))+
   tzArt('lightning-bolt',204,290,42,12,Y)))+
  layer('swTag',label(740,-2,'TIME SKIP!',188,-6)),
  '<div class="shika-sw-acts">'+
   '<button class="tzBtn swStart">'+tz('sparkles',12)+' START</button>'+
   '<button class="tzBtn sec swLap">'+tz('plus',12)+' LAP</button>'+
   '<button class="tzBtn sec swRst" aria-label="Reset stopwatch">'+tz('undo',12)+'</button>'+
  '</div>'+
  '<div class="shika-sw-laps"></div>')
 const read=$('.swRead'),hand=$('.swHand'),startBtn=$('.swStart'),lapsEl=$('.shika-sw-laps')
 const fEls=[$('.swF0'),$('.swF1')],bg=$('.swBg'),stEl=$('.swStar path'),tag=$('.swTag'),hero=$('.swHero')
 let raf,lastTs=0
 const fmt=ms=>{const s=Math.floor(ms/1000),cs=Math.floor((ms%1000)/10);return two(Math.floor(s/60))+':'+two(s%60)+'.'+two(cs)}
 function paintClock(){
  read.textContent=fmt(swState.elapsed)
  hand.setAttribute('transform','rotate('+((swState.elapsed/1000)*6%360)+')')
 }
 function tick(ts){
  if(!swState.running)return
  if(lastTs)swState={...swState,elapsed:swState.elapsed+(ts-lastTs)}
  lastTs=ts;paintClock();raf=requestAnimationFrame(tick)
 }
 function draw(silent=false){
  paintClock()
  startBtn.innerHTML=swState.running?tz('x',12)+' PAUSE':tz('sparkles',12)+' START'
  lapsEl.innerHTML=swState.laps.length?swState.laps.slice(-4).map((t,i)=>'<div class="shika-sw-lap"><b>#'+(i+1)+'</b><span>'+fmt(t)+'</span></div>').join(''):'<span class="shika-kb-emp">NO LAPS LOGGED</span>'
  const fast=swState.running||swState.laps.length>0
  fEls[0].style.opacity=fast?'0':'1';fEls[1].style.opacity=fast?'1':'0'
  bg.setAttribute('fill',fast?'#d8f5ff':'#efe2ff');stEl.setAttribute('fill',fast?'#4cd4ff':'#a459ff')
  tag.style.opacity=swState.laps.length?'1':'0'
  if(!silent)changed(root,{running:swState.running,elapsed:Math.round(swState.elapsed),laps:[...swState.laps]})
 }
 startBtn.onclick=()=>{
  swState={...swState,running:!swState.running}
  lastTs=0;cancelAnimationFrame(raf)
  if(swState.running)raf=requestAnimationFrame(tick)
  stamp(startBtn);cue('lapClick',.54);draw();announce($,swState.running?'Timer started':'Timer paused')
 }
 $('.swLap').onclick=()=>{
  const t=Math.max(120,Math.round(swState.elapsed))
  swState={...swState,elapsed:t,laps:[...swState.laps,t]}
  stamp($('.swLap'));punch(hero,300);cue('timeSkip',.56);draw();announce($,'Lap '+fmt(t))
 }
 $('.swRst').onclick=()=>{cancelAnimationFrame(raf);lastTs=0;swState={running:false,elapsed:0,laps:[]};cue('drawerShut',.44);draw();announce($,'Stopwatch reset')}
 if(swState.running)raf=requestAnimationFrame(tick)
 draw(true)
 return ()=>cancelAnimationFrame(raf)
}

let i18State={code:'en'}
function i18n(root){
 const langs={
  en:{tag:'ENGLISH · US',head:'SAIYAN CLOUD UI',sub:'Build fast comic interfaces anywhere.',price:'$29 / MO',hero:0,bg:'#e8f4ff',u:'U7'},
  ja:{tag:'JAPANESE · JP',head:'超サイヤUIシステム',sub:'ゼロ依存の高速ウェブUI。',price:'¥4,200 / 月',hero:1,bg:'#f0e8ff',u:'U7+'},
  es:{tag:'SPANISH · ES',head:'INTERFAZ CAPSULA',sub:'Componentes web con aura propia.',price:'€27 / MES',hero:1,bg:'#ffe8f0',u:'U6'},
  hi:{tag:'INDIA · IN',head:'SHIKAUI BHARAT',sub:'Tez aur shandaar comic web kit.',price:'₹2,499 / MO',hero:2,bg:'#fff1c8',u:'OMNI'}
 }
 const $=ui(root,
  layer('i18Board',at(26,22,rect(10,12,626,388,K)+rect(0,0,626,388,W,'stroke="#100f12" stroke-width="6"')+
   rect(10,10,606,46,K)+txt(26,41,'MULTIVERSE LOCALE & CURRENCY MATRIX',20,Y)+
   rect(26,72,574,142,'#17151b','stroke="#100f12" stroke-width="4"')+
   rect(42,88,154,28,Y,'rx="3"')+txt(119,108,'ENGLISH · US',14,K,'i18Tag m','middle')+
   rect(424,88,162,36,'#18f09c','rx="4"')+txt(505,113,'$29 / MO',21,K,'i18Pr m','middle')+
   txt(44,154,'SAIYAN CLOUD UI',30,W,'i18Head')+
   txt(44,190,'Build fast comic interfaces anywhere.',19,Y,'i18Sub mk')))+
  layer('i18Hero',at(664,18,layer('i18Star',star(158,188,154,'#4cd4ff',12))+
   cir(158,188,132,'#e8f4ff','class="i18Bg" stroke="#100f12" stroke-width="6"')+
   clip(cir(158,188,126),cir(158,188,126,dots)+
    layer('i18F0',sprite('legends',1,14,16,288))+
    layer('i18F1',sprite('masters',2,14,16,288),'opacity="0"')+
    layer('i18F2',sprite('super-gods',0,18,16,280),'opacity="0"'))+
   tzArt('earth',248,294,44,0,Y)))+
  layer('i18Pop',label(736,-2,'OMNI SYNC!',194,-6)),
  '<div class="shika-i18-grid">'+
   Object.entries(langs).map(([k,v])=>'<button class="shika-i18-btn" data-k="'+k+'"><b>'+tz('lang',13)+' '+k.toUpperCase()+'</b><span>'+v.price.split(' ')[0]+' · '+v.u+'</span></button>').join('')+
  '</div>')
 const btns=[...root.querySelectorAll('.shika-i18-btn')],tagEl=$('.i18Tag'),prEl=$('.i18Pr'),hdEl=$('.i18Head'),subEl=$('.i18Sub')
 const fEls=[$('.i18F0'),$('.i18F1'),$('.i18F2')],bg=$('.i18Bg'),stEl=$('.i18Star path'),pop=$('.i18Pop'),hero=$('.i18Hero')
 function draw(silent=false){
  const L=langs[i18State.code]||langs.en
  tagEl.textContent=L.tag;prEl.textContent=L.price;hdEl.textContent=L.head;subEl.textContent=L.sub
  btns.forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===i18State.code))
  fEls.forEach((f,i)=>f.style.opacity=i===L.hero?'1':'0')
  bg.setAttribute('fill',L.bg);stEl.setAttribute('fill',L.hero===2?Y:'#4cd4ff')
  pop.style.opacity=i18State.code==='hi'?'1':'0'
  if(!silent)changed(root,{code:i18State.code,price:L.price})
 }
 btns.forEach(b=>b.onclick=()=>{i18State={code:b.dataset.k};stamp(b);punch(hero,300);cue('localeFlip',.55);draw();announce($,'Locale switched to '+langs[i18State.code].tag)})
 draw(true)
 return ()=>{}
}

let tmState={cmd:'shikaui init',logs:['$ shikaui init','+ bundled 100 web controls','✓ READY IN 18MS'],tier:0}
function terminal(root){
 const cmds={
  'shikaui init':['$ npx shikaui init','+ copied 100 standalone elements','✓ ZERO DEPENDENCY READY'],
  'build --prod':['$ node tools/build.mjs','+ verified 100 ES bundles < 5MB','✓ DIST BUILT (18MS)'],
  'test --all':['$ node tools/check.mjs','+ tested audio & shadow DOM','✓ ALL 100 CONTROLS PASS'],
  'deploy':['$ shikaui deploy --edge','+ pushing capsule nodes global','✓ LIVE ON EDGE UNIVERSE 7']
 }
 const $=ui(root,
  layer('tmCrt',at(26,22,rect(10,12,626,388,K)+rect(0,0,626,388,'#15131a','stroke="#100f12" stroke-width="6"')+
   rect(0,0,626,44,K)+cir(28,22,7,R)+cir(50,22,7,Y)+cir(72,22,7,'#18f09c')+
   txt(100,30,'CAPSULE-TERM v10.0 // ZSH',18,W,'m')))+
  layer('tmHero',at(664,18,layer('tmStar',star(158,188,154,'#18f09c',12))+
   cir(158,188,132,'#e2ffe9','class="tmBg" stroke="#100f12" stroke-width="6"')+
   clip(cir(158,188,126),cir(158,188,126,dots)+
    layer('tmF0',sprite('daima-gt',3,12,18,290))+
    layer('tmF1',sprite('daima-gt',1,12,16,290),'opacity="0"')+
    layer('tmF2',sprite('super-gods',3,12,14,292),'opacity="0"'))+
   tzArt('mechanical-keyboard',242,292,48,-10,Y)))+
  layer('tmTag',label(736,-2,'DEPLOYED!',196,-6)),
  '<div class="shika-tm-wrap">'+
   '<div class="shika-tm-scr" aria-live="polite"></div>'+
   '<div class="shika-tm-chips">'+Object.keys(cmds).map(k=>'<button class="shika-tm-chip" data-c="'+k+'">'+tz('terminal',11)+' '+k+'</button>').join('')+'</div>'+
   '<div class="shika-tm-inrow"><span class="shika-tm-ps1">$</span><input class="shika-tm-in" value="shikaui init" aria-label="Terminal command"><button class="tzBtn tmRun">'+tz('arrowR',12)+' RUN</button></div>'+
  '</div>')
 const scr=$('.shika-tm-scr'),inp=$('.shika-tm-in'),chips=[...root.querySelectorAll('.shika-tm-chip')]
 const fEls=[$('.tmF0'),$('.tmF1'),$('.tmF2')],bg=$('.tmBg'),stEl=$('.tmStar path'),tag=$('.tmTag'),hero=$('.tmHero')
 const esc=s=>s.replaceAll('<','&lt;').replaceAll('&','&amp;')
 function draw(silent=false){
  scr.innerHTML=tmState.logs.map(l=>'<div class="shika-tm-line'+(l.startsWith('✓')?' ok':l.startsWith('$')?' cmd':'')+'">'+esc(l)+'</div>').join('')
  chips.forEach(b=>b.setAttribute('aria-pressed',b.dataset.c===tmState.cmd))
  fEls.forEach((f,i)=>f.style.opacity=i===tmState.tier?'1':'0')
  bg.setAttribute('fill',['#e2ffe9','#ffe2d6','#ece0ff'][tmState.tier])
  stEl.setAttribute('fill',['#18f09c',R,'#a459ff'][tmState.tier])
  tag.style.opacity=tmState.tier===2?'1':'0'
  if(!silent)changed(root,{cmd:tmState.cmd,tier:tmState.tier,lines:tmState.logs.length})
 }
 function run(c){
  const key=(c||'shikaui init').trim()
  const out=cmds[key]||['$ '+key,'+ executing capsule hook','✓ COMMAND EXIT CODE 0']
  tmState={cmd:key,logs:out,tier:key==='deploy'?2:key.includes('build')||key.includes('test')?1:0}
  inp.value=key;punch(hero,340);cue('termExec',.58)
  if(tmState.tier===2)fold(root,[[660,90,8],[950,200,32],[660,330,8]])
  draw();announce($,'Executed '+key)
 }
 chips.forEach(b=>b.onclick=()=>run(b.dataset.c))
 $('.tmRun').onclick=()=>run(inp.value)
 inp.onkeydown=e=>{if(e.key==='Enter')run(inp.value)}
 draw(true)
 return ()=>{}
}

let vwState={playing:false,pct:32,spd:1}
function voicewave(root){
 const heights=[24,48,72,56,92,40,84,100,66,38,76,94,52,88,60,34,80,96,46,68,42,28]
 const $=ui(root,
  layer('vwDeck',at(26,22,rect(10,12,626,388,K)+rect(0,0,626,388,W,'stroke="#100f12" stroke-width="6"')+
   rect(10,10,606,46,K)+txt(26,41,'SHIKAKE PODCAST WAVEFORM',20,Y)+
   rect(476,18,126,30,R,'rx="3"')+txt(539,39,'01:12 / 03:40',15,W,'vwTime m','middle')+
   rect(26,74,574,174,'#17151b','stroke="#100f12" stroke-width="4"')+
   txt(44,270,'TAP ANY WAVEFORM COLUMN TO SCRUB AUDIO PLAYHEAD',15,R,'vwHint mk')))+
  layer('vwHero',at(664,18,layer('vwStar',star(158,188,154,Y,10))+
   cir(158,188,132,'#ffefc4','class="vwBg" stroke="#100f12" stroke-width="6"')+
   clip(cir(158,188,126),cir(158,188,126,dots)+
    layer('vwF0',sprite('masters',1,12,16,290))+
    layer('vwF1',sprite('heroes-z2',1,12,14,290),'opacity="0"')+
    layer('vwF2',sprite('daima-gt',2,12,12,292),'opacity="0"'))+
   tzArt('headphones',248,292,44,12,Y)))+
  layer('vwTag',label(736,-2,'2X TURBO!',192,-6)),
  '<div class="shika-vw-bars">'+heights.map((h,i)=>'<button class="shika-vw-bar" data-i="'+i+'" style="--h:'+h+'%" aria-label="Jump to '+Math.round(i/heights.length*100)+'%"></button>').join('')+'</div>'+
  '<div class="shika-vw-ctrls">'+
   '<button class="tzBtn vwPlay">'+tz('sparkles',13)+' PLAY</button>'+
   '<button class="tzBtn sec vwSpd">1X SPEED</button>'+
  '</div>')
 const bars=[...root.querySelectorAll('.shika-vw-bar')],playBtn=$('.vwPlay'),spdBtn=$('.vwSpd'),tTxt=$('.vwTime')
 const fEls=[$('.vwF0'),$('.vwF1'),$('.vwF2')],bg=$('.vwBg'),stEl=$('.vwStar path'),tag=$('.vwTag'),hero=$('.vwHero')
 let tm
 function draw(silent=false){
  const activeIdx=Math.floor((vwState.pct/100)*bars.length)
  bars.forEach((b,i)=>{b.classList.toggle('isPast',i<=activeIdx)})
  const sec=Math.round((vwState.pct/100)*220)
  tTxt.textContent=two(Math.floor(sec/60))+':'+two(sec%60)+' / 03:40'
  playBtn.innerHTML=vwState.playing?tz('x',13)+' PAUSE':tz('sparkles',13)+' PLAY'
  spdBtn.textContent=vwState.spd+'X SPEED'
  const tier=vwState.spd>=2?2:vwState.playing?1:0
  fEls.forEach((f,i)=>f.style.opacity=i===tier?'1':'0')
  bg.setAttribute('fill',['#ffefc4','#ffe030','#ffd6df'][tier])
  stEl.setAttribute('fill',[Y,'#4cd4ff',R][tier]);tag.style.opacity=vwState.playing||vwState.spd>1?'1':'0'
  setLabel(tag,vwState.spd>1?'2X TURBO!':'ON AIR!')
  if(!silent)changed(root,{...vwState})
 }
 function syncLoop(){
  clearInterval(tm)
  if(vwState.playing)tm=setInterval(()=>{
   vwState={...vwState,pct:(vwState.pct+3*vwState.spd)%100}
   draw()
  },220)
 }
 bars.forEach(b=>b.onclick=()=>{vwState={...vwState,pct:Math.round(((+b.dataset.i+1)/bars.length)*100)};cue('wavePlay',.42);draw()})
 playBtn.onclick=()=>{vwState={...vwState,playing:!vwState.playing};stamp(playBtn);punch(hero,300);cue('wavePlay',.56);syncLoop();draw();announce($,vwState.playing?'Playing audio':'Paused audio')}
 spdBtn.onclick=()=>{const spds=[1,1.5,2];vwState={...vwState,spd:spds[(spds.indexOf(vwState.spd)+1)%3]};stamp(spdBtn);punch(hero,300);cue('modeSwitch',.48);syncLoop();draw();announce($,'Speed '+vwState.spd+'x')}
 draw(true)
 return ()=>clearInterval(tm)
}

let prState={online:['daima','piccolo','vegeta'],invited:false}
function presence(root){
 const roster=[
  {id:'daima',n:'GOKU MINI',role:'Editing Hero',sheet:'daima-gt',i:3,c:Y},
  {id:'piccolo',n:'PICCOLO',role:'Reviewing CSS',sheet:'legends-z2',i:2,c:'#18f09c'},
  {id:'vegeta',n:'SSJ4 VEGETA',role:'Perf Tuning',sheet:'daima-gt',i:1,c:'#ff2e88'},
  {id:'vegito',n:'VEGITO BLUE',role:'Deploy Gate',sheet:'super-gods',i:2,c:'#4cd4ff'}
 ]
 const $=ui(root,
  layer('prCard',at(26,22,rect(10,12,946,388,K)+rect(0,0,946,388,W,'stroke="#100f12" stroke-width="6"')+
   rect(10,10,926,48,K)+txt(26,42,'MULTIPLAYER PRESENCE & LIVE COLLABORATORS',21,Y)+
   cir(524,34,8,'#18f09c','class="prDot"')+txt(588,41,'3 LIVE',17,'#18f09c','prCnt m','middle')))+
  layer('prCluster',at(588,92,
   rep(4,k=>layer('prAv'+k,cir(92+k*74,104,76,W,'stroke="#100f12" stroke-width="5"')+
    clip(cir(92+k*74,104,70),cir(92+k*74,104,70,roster[k].c+'33')+sprite(roster[k].sheet,roster[k].i,22+k*74,34,140))))+
   tzArt('party-popper',298,214,48,-12,Y)))+
  layer('prTag',label(742,-2,'TEAM FULL!',192,-6)),
  '<div class="shika-pr-list">'+
   roster.map(r=>'<button class="shika-pr-row" data-id="'+r.id+'" style="border-left:.7cqw solid '+r.c+'"><b>'+r.n+'</b><small>'+r.role+'</small><em class="shika-pr-st">ONLINE</em></button>').join('')+
  '</div>'+
  '<div class="shika-pr-acts"><button class="tzBtn prInv">'+tz('plus',13)+' INVITE VEGITO</button><button class="tzBtn sec prAll">'+tz('check',13)+' SYNC ALL</button></div>')
 const rows=[...root.querySelectorAll('.shika-pr-row')],avs=[0,1,2,3].map(k=>$('.prAv'+k)),cnt=$('.prCnt'),tag=$('.prTag'),invBtn=$('.prInv')
 function draw(silent=false){
  let live=0
  rows.forEach((row,k)=>{
   const r=roster[k],vis=(r.id!=='vegito'||prState.invited),on=vis&&prState.online.includes(r.id)
   row.hidden=!vis;row.setAttribute('aria-pressed',on)
   row.querySelector('.shika-pr-st').textContent=on?'ONLINE':'AWAY'
   if(!vis)avs[k].style.display='none'
   else{avs[k].style.display='';avs[k].style.opacity=on?'1':'.28'}
   if(on)live++
  })
  cnt.textContent=live+' LIVE'
  invBtn.innerHTML=prState.invited?tz('x',12)+' REMOVE VEGITO':tz('plus',13)+' INVITE VEGITO'
  tag.style.opacity=live>=4?'1':'0'
  if(!silent)changed(root,{online:[...prState.online],invited:prState.invited,count:live})
 }
 rows.forEach(row=>row.onclick=()=>{
  const id=row.dataset.id
  const has=prState.online.includes(id)
  prState={...prState,online:has?prState.online.filter(x=>x!==id):[...prState.online,id]}
  stamp(row);cue('facetTick',.48);draw();announce($,id+(has?' away':' online'))
 })
 $('.prInv').onclick=()=>{
  const nxt=!prState.invited
  prState={online:nxt&&!prState.online.includes('vegito')?[...prState.online,'vegito']:prState.online,invited:nxt}
  stamp(invBtn);cue('kanbanMove',.56);if(nxt)fold(root,[[620,100,8],[940,210,28],[620,330,8]]);draw();announce($,nxt?'Vegito Blue joined':'Vegito removed')
 }
 $('.prAll').onclick=()=>{prState={online:roster.map(r=>r.id),invited:true};stamp($('.prAll'));cue('allClear',.58);draw();announce($,'All fighters synced')}
 draw(true)
 return ()=>{}
}

let mdState={raw:'# Z-DOCS\n**Beast** `Ki` v100\n- Zero deps Ready',mode:'split'}
function markdown(root){
 const $=ui(root,
  layer('mdCard',at(24,22,rect(10,12,640,388,K)+rect(0,0,640,388,W,'stroke="#100f12" stroke-width="6"')+
   rect(10,10,620,46,K)+txt(26,41,'LIVE MARKDOWN WORKBENCH',20,Y)))+
  layer('mdHero',at(676,18,layer('mdStar',star(150,188,150,'#ff2e88',12))+
   cir(150,188,128,'#fff4d9','class="mdBg" stroke="#100f12" stroke-width="6"')+
   clip(cir(150,188,122),cir(150,188,122,dots)+
    layer('mdF0',sprite('heroes-z2',2,4,16,290))+
    layer('mdF1',sprite('legends-z2',1,4,14,290),'opacity="0"')+
    layer('mdF2',sprite('super-gods',1,4,14,290),'opacity="0"'))+
   tzArt('open-book',242,292,44,-10,Y)))+
  layer('mdTag',label(740,-2,'PARSED!',190,-6)),
  '<div class="shika-md-wrap">'+
   '<div class="shika-md-bar">'+
    '<button class="shika-md-b" data-ins="# Z-POWER\n"># H1</button>'+
    '<button class="shika-md-b" data-ins="**BOLD** ">B</button>'+
    '<button class="shika-md-b" data-ins="`CODE` ">'+tz('code',12)+'</button>'+
    ['edit','split','preview'].map(m=>'<button class="shika-md-m" data-m="'+m+'">'+m.toUpperCase()+'</button>').join('')+
   '</div>'+
   '<div class="shika-md-panes mode-split">'+
    '<textarea class="shika-md-in" aria-label="Markdown source" spellcheck="false"></textarea>'+
    '<div class="shika-md-out"></div>'+
   '</div>'+
  '</div>')
 const ta=$('.shika-md-in'),out=$('.shika-md-out'),panes=$('.shika-md-panes'),mBtns=[...root.querySelectorAll('.shika-md-m')],bBtns=[...root.querySelectorAll('.shika-md-b')]
 const fEls=[$('.mdF0'),$('.mdF1'),$('.mdF2')],bg=$('.mdBg'),stEl=$('.mdStar path'),tag=$('.mdTag'),hero=$('.mdHero')
 const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
 function renderMd(raw){
  return raw.split('\n').slice(0,5).map(ln=>{
   let s=esc(ln).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/`(.+?)`/g,'<code>$1</code>')
   if(s.startsWith('# '))return '<h4>'+s.slice(2)+'</h4>'
   if(s.startsWith('- '))return '<div class="shika-md-li">• '+s.slice(2)+'</div>'
   return s?'<p>'+s+'</p>':''
  }).join('')
 }
 function draw(silent=false){
  if(ta.value!==mdState.raw)ta.value=mdState.raw
  out.innerHTML=renderMd(mdState.raw)
  panes.className='shika-md-panes mode-'+mdState.mode
  mBtns.forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===mdState.mode))
  const tier=mdState.mode==='preview'?2:mdState.raw.includes('`')?1:0
  fEls.forEach((f,i)=>f.style.opacity=i===tier?'1':'0')
  bg.setAttribute('fill',['#fff4d9','#ffe0ef','#dceeff'][tier])
  stEl.setAttribute('fill',[Y,'#ff2e88','#4cd4ff'][tier]);tag.style.opacity=tier>=1?'1':'0'
  if(!silent)changed(root,{...mdState})
 }
 ta.oninput=()=>{mdState={...mdState,raw:ta.value};cue('facetTick',.26,1,'md');draw()}
 mBtns.forEach(b=>b.onclick=()=>{mdState={...mdState,mode:b.dataset.m};stamp(b);punch(hero,300);cue('modeSwitch',.48);draw();announce($,'Mode '+mdState.mode)})
 bBtns.forEach(b=>b.onclick=()=>{mdState={...mdState,raw:mdState.raw+(mdState.raw.endsWith('\n')?'':' ')+b.dataset.ins};stamp(b);cue('fileForge',.44);draw()})
 draw(true)
 return ()=>{}
}

let pvState={analytics:true,personal:false,ads:false,saved:false}
function privacy(root){
 const items=[{k:'essential',n:'ESSENTIAL CORE',lock:true},{k:'analytics',n:'TELEMETRY'},{k:'personal',n:'THEME MEMORY'},{k:'ads',n:'PROMO BEACONS'}]
 const $=ui(root,
  layer('pvVault',at(26,22,rect(10,12,602,388,K)+rect(0,0,602,388,W,'stroke="#100f12" stroke-width="6"')+
   rect(10,10,582,46,K)+txt(26,41,'CAPSULE GDPR PRIVACY SHIELD',20,Y)+
   rect(438,18,142,30,'#18f09c','class="pvScoreBg" rx="3"')+txt(509,39,'75% SAFE',16,K,'pvScore m','middle')))+
  layer('pvHero',at(640,16,layer('pvStar',star(168,188,158,'#18f09c',10))+
   cir(168,188,142,'#e2fff2','class="pvBg" stroke="#100f12" stroke-width="6"')+
   cir(168,188,154,'none','class="pvHex" stroke="#18f09c" stroke-width="5" stroke-dasharray="14 8"')+
   clip(cir(168,188,128),cir(168,188,128,dots)+
    layer('pvF0',sprite('heroes-z2',0,24,18,288))+
    layer('pvF1',sprite('super-gods',0,24,18,288),'opacity="0"'))+
   tzArt('checkmark',254,294,44,10,'#18f09c')))+
  layer('pvTag',label(736,-2,'SHIELDED!',194,-6)),
  '<div class="shika-pv-list">'+
   items.map(it=>'<button class="shika-pv-row" data-k="'+it.k+'"'+(it.lock?' disabled':'')+'><span>'+it.n+'</span><em>'+(it.lock?'LOCKED ON':'OFF')+'</em></button>').join('')+
  '</div>'+
  '<div class="shika-pv-acts"><button class="tzBtn pvSave">'+tz('check',13)+' SAVE SHIELD</button><button class="tzBtn sec pvMin">STRICT 100%</button></div>')
 const rows=[...root.querySelectorAll('.shika-pv-row')],scTxt=$('.pvScore'),scBg=$('.pvScoreBg')
 const fEls=[$('.pvF0'),$('.pvF1')],bg=$('.pvBg'),hex=$('.pvHex'),tag=$('.pvTag'),hero=$('.pvHero')
 function draw(silent=false){
  let off=0
  rows.forEach(r=>{
   const k=r.dataset.k;if(k==='essential')return
   const on=!!pvState[k];if(!on)off++
   r.setAttribute('aria-pressed',on)
   r.querySelector('em').textContent=on?'ACTIVE':'BLOCKED'
  })
  const score=25+off*25
  scTxt.textContent=score+'% SAFE';scBg.setAttribute('fill',score>=75?'#18f09c':score===50?Y:R);scTxt.setAttribute('fill',score===25?W:K)
  const ultra=pvState.saved&&score>=75
  fEls[0].style.opacity=ultra?'0':'1';fEls[1].style.opacity=ultra?'1':'0'
  bg.setAttribute('fill',ultra?'#e5e0ff':'#e2fff2');hex.setAttribute('opacity',score>=75?'1':'.25')
  tag.style.opacity=pvState.saved?'1':'0'
  if(!silent)changed(root,{...pvState,score})
 }
 rows.forEach(r=>r.onclick=()=>{const k=r.dataset.k;if(k==='essential')return;pvState={...pvState,[k]:!pvState[k],saved:false};stamp(r);cue('facetTick',.48);draw()})
 $('.pvMin').onclick=()=>{pvState={analytics:false,personal:false,ads:false,saved:true};stamp($('.pvMin'));punch(hero,320);cue('privacySeal',.6);draw();announce($,'Maximum 100% privacy shield')}
 $('.pvSave').onclick=()=>{pvState={...pvState,saved:true};stamp($('.pvSave'));punch(hero,340);fold(root,[[640,90,8],[950,200,28],[640,330,8]]);cue('privacySeal',.56);draw();announce($,'Saved privacy shield')}
 draw(true)
 return ()=>{}
}

let usState={seats:8,gb:150}
function usagebar(root){
 const $=ui(root,
  layer('usBox',at(26,22,rect(10,12,626,388,K)+rect(0,0,626,388,W,'stroke="#100f12" stroke-width="6"')+
   rect(10,10,606,46,K)+txt(26,41,'SAAS QUOTA & SEAT SCALING',20,Y)+
   rect(456,18,148,30,Y,'rx="3"')+txt(530,39,'$98 / MO',18,K,'usPrice m','middle')+
   txt(28,84,'SEAT CAPACITY QUOTA (MAX 25)',16,K,'usLbl m')+
   rect(28,96,570,22,'#dad4cc','stroke="#100f12" stroke-width="4"')+
   rect(32,100,240,14,'#18f09c','class="usBar" rx="2"')))+
  layer('usHero',at(664,18,layer('usStar',star(158,188,154,Y,10))+
   cir(158,188,132,'#efe6ff','class="usBg" stroke="#100f12" stroke-width="6"')+
   clip(cir(158,188,126),cir(158,188,126,dots)+
    layer('usF0',sprite('villains',0,12,16,290))+
    layer('usF1',sprite('villains',1,12,16,290),'opacity="0"')+
    layer('usF2',sprite('super-gods',3,12,14,292),'opacity="0"'))+
   tzArt('game-xp-badge',246,292,44,12,Y)))+
  layer('usTag',label(736,-2,'BLACK TIER!',196,-6)),
  '<div class="shika-us-wrap">'+
   '<div class="shika-us-row"><span>ACTIVE SEATS</span><div class="shika-us-step"><button class="usSub">-</button><b class="usSeats">8</b><button class="usAdd">+</button></div></div>'+
   '<label class="shika-us-sl"><span>STORAGE NVME</span><input class="usRng" type="range" min="50" max="500" step="50" value="150"><em class="usGb">150 GB</em></label>'+
   '<button class="tzBtn usMax">'+tz('arrowUR',13)+' SCALE ENTERPRISE</button>'+
  '</div>')
 const bar=$('.usBar'),pr=$('.usPrice'),lbl=$('.usLbl'),seatsEl=$('.usSeats'),rng=$('.usRng'),gbEl=$('.usGb')
 const fEls=[$('.usF0'),$('.usF1'),$('.usF2')],bg=$('.usBg'),stEl=$('.usStar path'),tag=$('.usTag'),hero=$('.usHero')
 function draw(silent=false){
  const price=usState.seats*9+Math.round(usState.gb*0.25)
  const pct=clamp((usState.seats/25)*0.6+(usState.gb/500)*0.4)
  bar.setAttribute('width',Math.max(12,Math.round(pct*562)))
  const tier=pct>=0.78?2:pct>=0.48?1:0
  bar.setAttribute('fill',['#18f09c',Y,'#a459ff'][tier])
  pr.textContent='$'+price+' / MO';seatsEl.textContent=usState.seats;gbEl.textContent=usState.gb+' GB';rng.value=usState.gb
  lbl.textContent='QUOTA LOAD: '+Math.round(pct*100)+'% · '+(tier===2?'BLACK ENTERPRISE':tier===1?'GOLDEN SCALE':'STANDARD')
  fEls.forEach((f,i)=>f.style.opacity=i===tier?'1':'0')
  bg.setAttribute('fill',['#f3ecff','#fff3b8','#e5d2ff'][tier])
  stEl.setAttribute('fill',[Y,'#ff9d2e','#a459ff'][tier]);tag.style.opacity=tier===2?'1':'0'
  if(!silent)changed(root,{...usState,monthly:price})
 }
 $('.usSub').onclick=()=>{usState={...usState,seats:Math.max(1,usState.seats-2)};cue('beanDown',.45);draw()}
 $('.usAdd').onclick=()=>{usState={...usState,seats:Math.min(25,usState.seats+3)};punch(hero,280);cue('beanUp',.5);draw()}
 rng.oninput=()=>{usState={...usState,gb:+rng.value};cue('eqSlide',.35,.8+usState.gb/600,'us');draw()}
 $('.usMax').onclick=()=>{usState={seats:25,gb:500};stamp($('.usMax'));punch(hero,340);fold(root,[[660,90,8],[950,200,30],[660,330,8]]);cue('legendBlast',.58);draw();announce($,'Scaled to Enterprise Max')}
 draw(true)
 return ()=>{}
}

let chgState={filter:'all',exp:0,stars:14}
function changelog(root){
 const notes=[
  {v:'v3.2',tag:'FEAT',t:'100 Web Controls Milestone',d:'Added Daima Mini, SSJ4 & Zeno packs.'},
  {v:'v3.1',tag:'PERF',t:'Trazo Vector & OFL Fonts',d:'Bundled Space Grotesk, JetBrains Mono & Brush.'},
  {v:'v3.0',tag:'FIX',t:'Zero-Leak Shadow DOM Audio',d:'Synthesized Web Audio isolation per card.'}
 ]
 const $=ui(root,
  layer('clFeed',at(26,22,rect(10,12,626,388,K)+rect(0,0,626,388,W,'stroke="#100f12" stroke-width="6"')+
   rect(10,10,606,46,K)+txt(26,41,'RELEASE CHANGELOG TIMELINE',20,Y)))+
  layer('clHero',at(664,18,layer('clStar',star(158,188,154,'#4cd4ff',12))+
   cir(158,188,132,'#e5f4ff','class="clBg" stroke="#100f12" stroke-width="6"')+
   clip(cir(158,188,126),cir(158,188,126,dots)+
    layer('clF0',sprite('super-gods',1,12,16,290))+
    layer('clF1',sprite('aura',3,12,14,290),'opacity="0"')+
    layer('clF2',sprite('legends-z2',0,12,12,292),'opacity="0"'))+
   tzArt('spiral',246,292,44,12,Y)))+
  layer('clPop',label(736,-2,'RELEASED!',192,-6)),
  '<div class="shika-cl-wrap">'+
   '<div class="shika-cl-tabs">'+['all','feat','perf','fix'].map(f=>'<button class="shika-cl-t" data-f="'+f+'">'+f.toUpperCase()+'</button>').join('')+'<button class="shika-cl-star">'+tz('sparkles',12)+' <b class="clStars">14</b></button></div>'+
   '<div class="shika-cl-rows"></div>'+
  '</div>')
 const tabs=[...root.querySelectorAll('.shika-cl-t')],rows=$('.shika-cl-rows'),starCnt=$('.clStars')
 const fEls=[$('.clF0'),$('.clF1'),$('.clF2')],bg=$('.clBg'),stEl=$('.clStar path'),pop=$('.clPop'),hero=$('.clHero')
 function draw(silent=false){
  const list=notes.map((n,i)=>({...n,i})).filter(n=>chgState.filter==='all'||n.tag.toLowerCase()===chgState.filter)
  tabs.forEach(b=>b.setAttribute('aria-pressed',b.dataset.f===chgState.filter))
  starCnt.textContent=chgState.stars
  rows.innerHTML=list.map(n=>'<button class="shika-cl-row" data-i="'+n.i+'" aria-expanded="'+(chgState.exp===n.i)+'"><div class="shika-cl-hd"><em>'+n.v+'</em><span>'+n.tag+'</span><b>'+n.t+'</b></div>'+(chgState.exp===n.i?'<div class="shika-cl-d">'+n.d+'</div>':'')+'</button>').join('')
  rows.querySelectorAll('.shika-cl-row').forEach(r=>r.onclick=()=>{chgState={...chgState,exp:+r.dataset.i};stamp(r);punch(hero,280);cue('crumbStep',.46);draw();announce($,'Expanded '+notes[chgState.exp].v)})
  const tier=chgState.exp===2?2:chgState.exp===1?1:0
  fEls.forEach((f,i)=>f.style.opacity=i===tier?'1':'0')
  bg.setAttribute('fill',['#e5f4ff','#d6edff','#cfe0ff'][tier]);stEl.setAttribute('fill',[Y,'#4cd4ff',R][tier])
  pop.style.opacity=chgState.stars>=15?'1':'0'
  if(!silent)changed(root,{...chgState})
 }
 tabs.forEach(b=>b.onclick=()=>{chgState={...chgState,filter:b.dataset.f};stamp(b);cue('modeSwitch',.44);draw()})
 $('.shika-cl-star').onclick=()=>{chgState={...chgState,stars:chgState.stars+1};stamp($('.shika-cl-star'));punch(hero,320);cue('star',.56);draw();announce($,'Upvoted release ('+chgState.stars+')')}
 draw(true)
 return ()=>{}
}

let ts2State={preset:'comic',rad:8,bw:4}
function themestudio(root){
 const pms={
  comic:{bg:W,fg:K,acc:Y,h:0},
  dark:{bg:'#17151b',fg:W,acc:Y,h:1},
  cyber:{bg:'#0d1b2a',fg:'#4cd4ff',acc:'#18f09c',h:2},
  rose:{bg:'#fff0f5',fg:'#2a0814',acc:'#ff2e88',h:1}
 }
 const $=ui(root,
  layer('tsCard',at(26,22,rect(10,12,626,388,K)+rect(0,0,626,388,W,'stroke="#100f12" stroke-width="6"')+
   rect(10,10,606,46,K)+txt(26,41,'DESIGN TOKEN THEME STUDIO',20,Y)))+
  layer('tsHero',at(664,18,layer('tsStar',star(158,188,154,Y,10))+
   cir(158,188,132,W,'class="tsBg" stroke="#100f12" stroke-width="6"')+
   clip(cir(158,188,126),cir(158,188,126,dots)+
    layer('tsF0',sprite('daima-gt',3,12,16,290))+
    layer('tsF1',sprite('warriors-z',3,12,14,290),'opacity="0"')+
    layer('tsF2',sprite('daima-gt',2,12,12,292),'opacity="0"'))+
   tzArt('game-mint-gem',246,292,44,10,Y)))+
  layer('tsTag',label(736,-2,'STYLED!',190,-6)),
  '<div class="shika-ts2-wrap">'+
   '<div class="shika-ts2-preview"><span class="shika-ts2-badge">LIVE TOKEN</span><b>SHIKAUI CARD PREVIEW</b><button class="shika-ts2-cta">ACTION CTA</button></div>'+
   '<div class="shika-ts2-ctrls">'+
    '<div class="shika-ts2-pres">'+Object.keys(pms).map(p=>'<button class="shika-ts2-p" data-p="'+p+'">'+p.toUpperCase()+'</button>').join('')+'</div>'+
    '<div class="shika-ts2-rads">'+[0,8,16].map(r=>'<button class="shika-ts2-r" data-r="'+r+'">'+r+'PX</button>').join('')+
    [2,4,6].map(b=>'<button class="shika-ts2-b" data-b="'+b+'">'+b+'B</button>').join('')+'</div>'+
   '</div>'+
  '</div>')
 const prev=$('.shika-ts2-preview'),cta=$('.shika-ts2-cta'),badge=$('.shika-ts2-badge')
 const pBtns=[...root.querySelectorAll('.shika-ts2-p')],rBtns=[...root.querySelectorAll('.shika-ts2-r')],bBtns=[...root.querySelectorAll('.shika-ts2-b')]
 const fEls=[$('.tsF0'),$('.tsF1'),$('.tsF2')],bg=$('.tsBg'),stEl=$('.tsStar path'),tag=$('.tsTag'),hero=$('.tsHero')
 function draw(silent=false){
  const t=pms[ts2State.preset]||pms.comic
  prev.style.background=t.bg;prev.style.color=t.fg;prev.style.borderColor=t.acc
  prev.style.borderRadius=ts2State.rad+'px';prev.style.borderWidth=ts2State.bw+'px'
  cta.style.background=t.acc;cta.style.color=K;cta.style.borderRadius=Math.max(2,ts2State.rad-4)+'px'
  badge.style.background=t.acc;badge.style.color=K
  pBtns.forEach(b=>b.setAttribute('aria-pressed',b.dataset.p===ts2State.preset))
  rBtns.forEach(b=>b.setAttribute('aria-pressed',+b.dataset.r===ts2State.rad))
  bBtns.forEach(b=>b.setAttribute('aria-pressed',+b.dataset.b===ts2State.bw))
  fEls.forEach((f,i)=>f.style.opacity=i===t.h?'1':'0')
  bg.setAttribute('fill',t.acc+'33');stEl.setAttribute('fill',t.acc);tag.style.opacity=ts2State.preset!=='comic'?'1':'0'
  if(!silent)changed(root,{...ts2State})
 }
 pBtns.forEach(b=>b.onclick=()=>{ts2State={...ts2State,preset:b.dataset.p};stamp(b);punch(hero,300);cue('auraCharge',.52);draw();announce($,'Theme '+ts2State.preset)})
 rBtns.forEach(b=>b.onclick=()=>{ts2State={...ts2State,rad:+b.dataset.r};stamp(b);cue('facetTick',.44);draw()})
 bBtns.forEach(b=>b.onclick=()=>{ts2State={...ts2State,bw:+b.dataset.b};stamp(b);cue('facetTick',.44);draw()})
 cta.onclick=()=>{stamp(cta);punch(hero,320);cue('legendBlast',.55)}
 draw(true)
 return ()=>{}
}

let dpState={last:'KICK',hits:0,kit:'Z7'}
function drumpad(root){
 const pads=[
  {n:'KICK',cue:'padKick',c:R,h:0},{n:'SNARE',cue:'kanbanMove',c:Y,h:1},
  {n:'SYNTH',cue:'padSynth',c:'#4cd4ff',h:2},{n:'WARP',cue:'timeSkip',c:'#a459ff',h:3},
  {n:'BASS',cue:'hakaiBlast',c:'#ff8c2e',h:1},{n:'CHIME',cue:'qrPulse',c:'#18f09c',h:0},
  {n:'SLASH',cue:'swordSlash',c:'#ff2e88',h:2},{n:'OVER9',cue:'zenkaiMax',c:Y,h:3}
 ]
 const $=ui(root,
  layer('dpMpc',at(26,22,rect(10,12,626,388,K)+rect(0,0,626,388,'#24202b','stroke="#100f12" stroke-width="6"')+
   rect(10,10,606,46,K)+txt(26,41,'SHIKAKE 8-PAD MPC SYNTH',20,Y)+
   rect(454,18,146,30,'#18f09c','class="dpLcd" rx="3"')+txt(527,39,'HIT: KICK',16,K,'dpTxt m','middle')))+
  layer('dpHero',at(664,18,layer('dpStar',star(158,188,154,Y,10))+
   cir(158,188,132,'#ffeec2','class="dpBg" stroke="#100f12" stroke-width="6"')+
   clip(cir(158,188,126),cir(158,188,126,dots)+
    layer('dpF0',sprite('fusion',2,12,16,290))+
    layer('dpF1',sprite('aura',2,12,14,290),'opacity="0"')+
    layer('dpF2',sprite('universe-top',2,12,14,290),'opacity="0"')+
    layer('dpF3',sprite('universe-top',0,12,14,290),'opacity="0"'))+
   tzArt('cassette',244,292,44,12,Y)))+
  layer('dpTag',label(736,-2,'DROP BEAT!',194,-6)),
  '<div class="shika-dp-grid">'+
   pads.map((p,i)=>'<button class="shika-dp-pad" data-i="'+i+'" style="--pc:'+p.c+'"><b>'+p.n+'</b><small>SFX 0'+(i+1)+'</small></button>').join('')+
  '</div>')
 const pEls=[...root.querySelectorAll('.shika-dp-pad')],txtEl=$('.dpTxt'),lcd=$('.dpLcd')
 const fEls=[$('.dpF0'),$('.dpF1'),$('.dpF2'),$('.dpF3')],bg=$('.dpBg'),stEl=$('.dpStar path'),tag=$('.dpTag'),hero=$('.dpHero')
 function draw(silent=false){
  const cur=pads.find(x=>x.n===dpState.last)||pads[0]
  pEls.forEach(b=>b.setAttribute('aria-pressed',pads[+b.dataset.i].n===dpState.last))
  txtEl.textContent=dpState.last+' · #'+dpState.hits;lcd.setAttribute('fill',cur.c)
  fEls.forEach((f,i)=>f.style.opacity=i===cur.h?'1':'0')
  bg.setAttribute('fill',cur.c+'44');stEl.setAttribute('fill',cur.c);tag.style.opacity=dpState.hits>0?'1':'0'
  if(!silent)changed(root,{...dpState})
 }
 pEls.forEach(b=>b.onclick=()=>{
  const p=pads[+b.dataset.i]
  dpState={last:p.n,hits:dpState.hits+1,kit:dpState.kit}
  stamp(b);punch(hero,300);cue(p.cue,.62)
  if(p.n==='OVER9')fold(root,[[660,90,8],[950,200,32],[660,330,8]])
  draw();announce($,'Triggered pad '+p.n)
 })
 draw(true)
 return ()=>{}
}

let zkState={hero:0,lvl:100,crowned:false}
function zenkai(root){
 const champs=[
  {n:'SSJ4 GOGETA',s:'daima-gt',i:2,c:R,bg:'#ffd8dc',stats:[96,98,94,88,92]},
  {n:'VEGITO BLUE',s:'super-gods',i:2,c:'#4cd4ff',bg:'#d4f2ff',stats:[95,96,99,90,94]},
  {n:'BLACK FRIEZA',s:'super-gods',i:3,c:'#a459ff',bg:'#ead9ff',stats:[99,97,96,95,88]},
  {n:'ZENO OMNI',s:'super-gods',i:0,c:Y,bg:'#fff4b8',stats:[100,100,100,100,100]}
 ]
 const axes=['STR','SPD','KI','DEF','UI']
 const pt=(cx,cy,r,a)=>[cx+r*Math.cos(a),cy+r*Math.sin(a)]
 const $=ui(root,
  layer('zkCard',at(22,20,rect(10,12,952,394,K)+rect(0,0,952,394,W,'stroke="#100f12" stroke-width="6"')+
   rect(10,10,932,50,K)+txt(28,43,'SHIKAUI #100 ZENKAI COLLECTOR PASS',22,Y)+
   rect(476,18,142,34,R,'rx="4"')+txt(547,42,'100 / 100',19,W,'m','middle')+
   at(180,226,
    rep(3,r=>path('M'+axes.map((_,k)=>pt(0,0,(r+1)*36,-Math.PI/2+k*2*Math.PI/5).map(n=>n.toFixed(1)).join(' ')).join('L')+'Z','none','#adaaa3',2))+
    rep(5,k=>line('M0 0L'+pt(0,0,108,-Math.PI/2+k*2*Math.PI/5).map(n=>n.toFixed(1)).join(' '),'#cfc8ba',2))+
    path('M0 -98L94 -30L58 84L-58 84L-94 -30Z','rgba(240,6,36,.32)',R,4,'class="zkPoly"')+
    axes.map((lbl,k)=>{const [ax,ay]=pt(0,0,128,-Math.PI/2+k*2*Math.PI/5);return txt(ax,ay+6,lbl,15,K,'m','middle')}).join(''))))+
  layer('zkHero',at(662,74,layer('zkStar',star(150,164,148,Y,12))+
   cir(150,164,128,'#ffd8dc','class="zkBg" stroke="#100f12" stroke-width="6"')+
   cir(150,164,138,'none','class="zkHalo" stroke="#ffe030" stroke-width="5" stroke-dasharray="18 8"')+
   clip(cir(150,164,122),cir(150,164,122,dots)+
    champs.map((ch,idx)=>layer('zkF'+idx,sprite(ch.s,ch.i,12,8,274),idx?'opacity="0"':'')).join(''))+
   tzArt('trophy',246,282,42,10,Y)+tzArt('crown-rays',14,282,40,-10,Y)))+
  layer('zkTag',label(742,-2,'100 LEGACY!',202,-5)),
  '<div class="shika-zk-mid">'+
   '<div class="shika-zk-title br">Legendary #100 Milestone</div>'+
   '<div class="shika-zk-champs">'+champs.map((c,i)=>'<button class="shika-zk-ch" data-i="'+i+'">'+c.n+'</button>').join('')+'</div>'+
   '<label class="shika-zk-lvl"><span>PWR</span><input class="zkRng" type="range" min="40" max="100" value="100"><em class="zkLvl">100</em></label>'+
   '<button class="tzBtn zkCrown">'+tz('sparkles',13)+' ASCEND #100</button>'+
  '</div>')
 const chBtns=[...root.querySelectorAll('.shika-zk-ch')],poly=$('.zkPoly'),rng=$('.zkRng'),lvlTxt=$('.zkLvl')
 const fEls=champs.map((_,i)=>$('.zkF'+i)),bg=$('.zkBg'),stEl=$('.zkStar path'),tag=$('.zkTag'),hero=$('.zkHero'),titleEl=$('.shika-zk-title')
 function draw(silent=false){
  const cur=champs[zkState.hero]||champs[0],scale=zkState.lvl/100
  const pts=cur.stats.map((s,k)=>pt(0,0,s*1.08*scale,-Math.PI/2+k*2*Math.PI/5).map(n=>n.toFixed(1)).join(' '))
  poly.setAttribute('d','M'+pts.join('L')+'Z');poly.setAttribute('fill',cur.c+'55');poly.setAttribute('stroke',cur.c)
  chBtns.forEach(b=>b.setAttribute('aria-pressed',+b.dataset.i===zkState.hero))
  lvlTxt.textContent=zkState.lvl;rng.value=zkState.lvl
  titleEl.textContent=zkState.crowned?('MAXED '+cur.n+'!'):cur.n
  fEls.forEach((f,i)=>f.style.opacity=i===zkState.hero?'1':'0')
  bg.setAttribute('fill',cur.bg);stEl.setAttribute('fill',cur.c)
  tag.style.opacity=zkState.crowned?'1':'0'
  if(!silent)changed(root,{fighter:cur.n,lvl:zkState.lvl,crowned:zkState.crowned})
 }
 chBtns.forEach(b=>b.onclick=()=>{zkState={...zkState,hero:+b.dataset.i};stamp(b);punch(hero,320);cue('zenkaiMax',.55);draw();announce($,'Champion '+champs[zkState.hero].n)})
 rng.oninput=()=>{zkState={...zkState,lvl:+rng.value};cue('eqSlide',.34,.8+zkState.lvl/150,'zk');draw()}
 $('.zkCrown').onclick=()=>{zkState={...zkState,lvl:100,crowned:true};stamp($('.zkCrown'));punch(hero,380);fold(root,[[380,90,10],[940,210,36],[380,350,10]]);cue('zenkaiMax',.72);draw();announce($,'100/100 ZenKai Legacy Unlocked!')}
 draw(true)
 return ()=>{}
}
