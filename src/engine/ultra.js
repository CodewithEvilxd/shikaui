let tableState={sort:'pwr',dir:'desc',row:0}
function table(root){
 const roster=[
  {id:'jiren',name:'JIREN',form:'FULL PWR',pwr:99,spd:92,sheet:'universe-top',idx:0,bg:'#f00624'},
  {id:'goku',name:'GOKU',form:'ULTRA INST',pwr:98,spd:99,sheet:'aura',idx:3,bg:'#4cd4ff'},
  {id:'gohan',name:'GOHAN',form:'BEAST MODE',pwr:97,spd:95,sheet:'legends-z2',idx:1,bg:'#ff2e88'},
  {id:'vegeta',name:'VEGETA',form:'ULTRA EGO',pwr:96,spd:91,sheet:'legends-z2',idx:3,bg:'#a459ff'}
 ]
 const pics=roster.map(r=>layer('tbP tbP_'+r.id,sprite(r.sheet,r.idx,34,12,318),'opacity="0"')).join('')
 const $=ui(root,
  layer('tbBoard',at(32,42,rect(12,14,578,354,K)+rect(0,0,578,354,W,'stroke="#100f12" stroke-width="6"')+
   rect(10,10,558,48,K)+txt(28,42,'TOURNAMENT POWER LEDGER',22,Y)))+
  layer('tbHero',at(614,16,layer('tbStar',star(186,196,172,Y,10))+
   cir(186,196,150,W,'class="tbBg" stroke="#100f12" stroke-width="6"')+
   clip(cir(186,196,144),cir(186,196,144,dots)+pics)))+
  layer('tbTag',label(692,16,'#1 SEED!',200,-8)),
  '<div class="shika-tbl">'+
   '<div class="shika-tbl-h">'+
    '<span>FIGHTER</span><span>FORM</span>'+
    '<button class="shika-tbl-sort" data-col="pwr">PWR '+tz('chevron',11)+'</button>'+
    '<button class="shika-tbl-sort" data-col="spd">SPD '+tz('chevron',11)+'</button>'+
   '</div>'+
   '<div class="shika-tbl-rows" role="listbox" aria-label="Power rankings"></div>'+
  '</div>')
 const rowsEl=$('.shika-tbl-rows'),sorts=[...root.querySelectorAll('.shika-tbl-sort')],hero=$('.tbHero'),bg=$('.tbBg'),tbStar=$('.tbStar path'),tag=$('.tbTag')
 function sorted(){
  const mul=tableState.dir==='desc'?-1:1
  return [...roster].sort((a,b)=>(a[tableState.sort]-b[tableState.sort])*mul)
 }
 function draw(silent=false){
  const list=sorted()
  const active=list[tableState.row]||list[0]
  sorts.forEach(s=>{
   const on=s.dataset.col===tableState.sort
   s.innerHTML=s.dataset.col.toUpperCase()+(on?(tableState.dir==='desc'?' '+tz('chevron',11):' '+tz('chevron',11,'rot180')):'')
   s.setAttribute('aria-pressed',on)
  })
  rowsEl.innerHTML=list.map((r,idx)=>'<button class="shika-tbl-row" role="option" data-i="'+idx+'" aria-selected="'+(idx===tableState.row)+'"><b>'+r.name+'</b><em>'+r.form+'</em><span>'+r.pwr+'</span><span>'+r.spd+'</span></button>').join('')
  rowsEl.querySelectorAll('.shika-tbl-row').forEach(btn=>btn.onclick=()=>{
   tableState={...tableState,row:+btn.dataset.i}
   stamp(btn);punch(hero,320);cue('rowPick',.5);draw()
   const sel=sorted()[tableState.row]
   announce($,'Inspecting '+sel.name+' ('+sel.form+' · PWR '+sel.pwr+')')
  })
  roster.forEach(r=>{const el=$('.tbP_'+r.id);if(el)el.style.opacity=r.id===active.id?'1':'0'})
  bg.setAttribute('fill',active.bg);tbStar.setAttribute('fill',active.id==='jiren'?R:active.bg)
  tag.style.opacity=tableState.row===0?'1':'0'
  if(!silent)changed(root,{...tableState})
 }
 sorts.forEach(s=>s.onclick=()=>{
  const col=s.dataset.col
  tableState={sort:col,dir:tableState.sort===col&&tableState.dir==='desc'?'asc':'desc',row:0}
  stamp(s);punch(hero,340);cue('tableSort',.54);draw()
  announce($,'Sorted by '+col.toUpperCase()+' ('+tableState.dir+') — #1 '+sorted()[0].name)
 })
 draw(true)
 return ()=>{}
}

let skelLoaded=false
function skeleton(root){
 const $=ui(root,
  layer('skCard',at(36,42,rect(12,14,580,350,K)+rect(0,0,580,350,W,'stroke="#100f12" stroke-width="6"')+
   rect(12,12,556,48,K)+txt(28,44,'WARRIOR PROFILE STREAM',22,Y)+
   layer('skWire',
    rect(28,84,210,26,'#c9c3b8','class="skBar" rx="4"')+
    rect(28,128,440,34,'#dad4cc','class="skBar" rx="4"')+
    rect(28,180,360,22,'#c9c3b8','class="skBar" rx="4"')+
    rect(28,220,480,22,'#dad4cc','class="skBar" rx="4"')+
    rect(28,274,170,48,'#c9c3b8','class="skBar" rx="4"'))+
   layer('skLive',
    txt(28,112,'GOKU · SSB KAIO-KEN ×20',29,K)+
    txt(28,148,'Universe 7 · Autonomous Spirit Multiplier','18',K,'a')+
    rect(28,176,512,32,'#e8e2d5','stroke="#100f12" stroke-width="3"')+
    rect(31,179,482,26,R)+txt(42,199,'ATK 98% · OVERDRIVE',16,W,'m')+
    rect(28,224,512,32,'#e8e2d5','stroke="#100f12" stroke-width="3"')+
    rect(31,227,450,26,'#4cd4ff')+txt(42,247,'KI RESERVES 94%',16,K,'m')+
    txt(28,306,'STATUS: HYDRATED & READY',21,R,'m'),'opacity="0"')))+
  layer('skHero',at(614,14,layer('skStar',star(186,196,166,Y,10))+
   layer('skIdle',sprite('masters',3,20,16,328),'opacity="0.34"')+
   layer('skFull',sprite('universe-top',1,6,4,358),'opacity="0"')))+
  layer('skTag',label(692,16,'HYDRATED!',210,-8)),
  '<button class="btn skLoadBtn" aria-pressed="'+skelLoaded+'" style="left:6.5%;top:72%">HYDRATE DATA</button>')
 const wire=$('.skWire'),live=$('.skLive'),idle=$('.skIdle'),full=$('.skFull'),skStar=$('.skStar path'),tag=$('.skTag'),btn=$('.skLoadBtn'),hero=$('.skHero')
 function draw(silent=false){
  root.classList.toggle('skLoading',!skelLoaded)
  wire.style.opacity=skelLoaded?'0':'1';live.style.opacity=skelLoaded?'1':'0'
  idle.style.opacity=skelLoaded?'0':'0.34';full.style.opacity=skelLoaded?'1':'0'
  skStar.setAttribute('fill',skelLoaded?R:'#dad4cc')
  tag.style.opacity=skelLoaded?'1':'0'
  btn.textContent=skelLoaded?'RESET SKELETON':'HYDRATE DATA'
  btn.style.background=skelLoaded?'var(--paper)':'var(--yellow)'
  btn.setAttribute('aria-pressed',skelLoaded)
  if(!silent){
   changed(root,skelLoaded)
   punch(hero,360)
   if(skelLoaded){fold(root,[[580,80,8],[910,200,32],[580,350,8]]);cue('skelHydrate',.6);announce($,'Hydrated card — SSB Kaio-Ken Goku!')}
   else{cue('skelShimmer',.45);announce($,'Skeleton loading wireframe active')}
  }
 }
 btn.onclick=()=>{skelLoaded=!skelLoaded;stamp(btn);draw()}
 draw(true)
 return ()=>{root.classList.remove('skLoading')}
}

let hotkeyVal='shift+k'
function hotkey(root){
 const macros=[
  {id:'shift+k',keys:'SHIFT+K',name:'KEFLA SSJ2',sheet:'universe-top',idx:2,bg:'#18f09c'},
  {id:'shift+j',keys:'SHIFT+J',name:'JIREN FULL',sheet:'universe-top',idx:0,bg:R},
  {id:'shift+b',keys:'SHIFT+B',name:'LSSJ BROLY',sheet:'aura',idx:2,bg:'#18f09c'},
  {id:'base',keys:'ESC',name:'KID GOKU',sheet:'legends',idx:0,bg:Y}
 ]
 const forms=macros.map((m,i)=>layer('hkF hk_'+i,sprite(m.sheet,m.idx,34,10,324))).join('')
 const $=ui(root,
  layer('hkBoard',at(34,42,rect(12,14,552,350,K)+rect(0,0,552,350,W,'stroke="#100f12" stroke-width="6"')+
   rect(10,10,532,48,K)+txt(28,42,'Z-COMBO MECHANICAL HOTKEYS',22,Y)+
   line('M40 314H512',K,4)+txt(276,336,'TAP KEYCAP OR PRESS K / J / B / ESC',16,K,'m','middle')))+
  layer('hkHero',at(598,16,layer('hkStar',star(188,196,168,Y,10))+
   cir(188,196,144,W,'class="hkBg" stroke="#100f12" stroke-width="6"')+
   clip(cir(188,196,138),cir(188,196,138,dots)+forms)))+
  layer('hkTag',label(692,16,'COMBO!',200,-8)),
  '<div class="shika-keys-grid" role="group" aria-label="Keyboard shortcuts">'+
   macros.map(m=>'<button class="shika-keycap" data-id="'+m.id+'" aria-pressed="'+(m.id===hotkeyVal)+'"><b>'+m.keys+'</b><em>'+m.name+'</em></button>').join('')+
  '</div>')
 const btns=[...root.querySelectorAll('.shika-keycap')],fEls=macros.map((_,i)=>$('.hk_'+i)),bg=$('.hkBg'),hkStar=$('.hkStar path'),tag=$('.hkTag'),hero=$('.hkHero')
 function setKey(id,silent=false){
  const prev=hotkeyVal
  hotkeyVal=id
  const curIdx=Math.max(0,macros.findIndex(m=>m.id===id)),cur=macros[curIdx]
  btns.forEach(b=>b.setAttribute('aria-pressed',b.dataset.id===id))
  fEls.forEach((f,k)=>f.style.opacity=k===curIdx?'1':'0')
  bg.setAttribute('fill',cur.bg);hkStar.setAttribute('fill',cur.bg)
  tag.style.opacity=id==='base'?'0':'1'
  if(!silent){
   if(prev!==id)changed(root,id)
   punch(hero,340);cue('keyThock',.56)
   if(id!=='base'){fold(root,[[560,100,8],[910,200,32],[560,340,8]]);cue('comboBoom',.54)}
   announce($,'Triggered '+cur.keys+' — '+cur.name+'!')
  }
 }
 btns.forEach(b=>{
  b.onclick=()=>{stamp(b);setKey(b.dataset.id)}
  b.onkeydown=e=>{
   const map={k:'shift+k',K:'shift+k',j:'shift+j',J:'shift+j',b:'shift+b',B:'shift+b',Escape:'base'}
   if(!map[e.key])return
   e.preventDefault();setKey(map[e.key])
  }
 })
 setKey(hotkeyVal,true)
 return ()=>{}
}

let transferVal=['piccolo','17']
function transfer(root){
 const all=[
  {id:'gohan',name:'GOHAN'},
  {id:'piccolo',name:'PICCOLO'},
  {id:'17',name:'ANDROID 17'},
  {id:'krillin',name:'KRILLIN'}
 ]
 const $=ui(root,
  layer('trBoard',at(26,42,rect(12,14,616,350,K)+rect(0,0,616,350,W,'stroke="#100f12" stroke-width="6"')+
   rect(10,10,248,44,K)+txt(134,40,'BENCH POOL',19,Y,'','middle')+
   rect(358,10,248,44,K)+txt(482,40,'ACTIVE SQUAD',19,Y,'','middle')))+
  layer('trHero',at(650,16,layer('trStar',star(172,196,158,Y,10))+
   layer('tr0',sprite('heroes-z2',2,8,12,326))+
   layer('tr1',sprite('heroes-z2',0,8,12,326),'opacity="0"')+
   layer('tr2',sprite('legends-z2',2,4,10,334),'opacity="0"')+
   layer('tr3',sprite('legends-z2',1,4,10,334),'opacity="0"')))+
  layer('trTag',label(692,16,'U7 SQUAD!',210,-8)),
  '<div class="shika-tr-wrap">'+
   '<div class="shika-tr-col shika-tr-left" aria-label="Available pool"></div>'+
   '<div class="shika-tr-mid">'+
    '<button class="shika-tr-act trAdd" aria-label="Add fighter to squad">ADD '+tz('arrowR',12)+'</button>'+
    '<button class="shika-tr-act trDrop" aria-label="Remove fighter from squad">'+tz('arrowL',12)+' DROP</button>'+
    '<button class="shika-tr-act trAll" aria-label="Draft full squad">ALL '+tz('sparkles',12)+'</button>'+
   '</div>'+
   '<div class="shika-tr-col shika-tr-right" aria-label="Active squad"></div>'+
  '</div>')
 const leftEl=$('.shika-tr-left'),rightEl=$('.shika-tr-right'),hero=$('.trHero'),trStar=$('.trStar path'),tag=$('.trTag')
 const forms=[$('.tr0'),$('.tr1'),$('.tr2'),$('.tr3')]
 function renderCols(silent=false){
  const inRight=new Set(transferVal)
  const pool=all.filter(x=>!inRight.has(x.id)),squad=all.filter(x=>inRight.has(x.id))
  leftEl.innerHTML=pool.length?pool.map(x=>'<button class="shika-tr-item" data-side="left" data-id="'+x.id+'">+ '+x.name+'</button>').join(''):'<span class="shika-tr-empty">EMPTY</span>'
  rightEl.innerHTML=squad.length?squad.map(x=>'<button class="shika-tr-item" data-side="right" data-id="'+x.id+'">'+tz('check',12)+' '+x.name+'</button>').join(''):'<span class="shika-tr-empty">NO FIGHTERS</span>'
  leftEl.querySelectorAll('.shika-tr-item').forEach(b=>b.onclick=()=>{
   transferVal=[...transferVal,b.dataset.id];cue('shuttleMove',.52);renderCols()
  })
  rightEl.querySelectorAll('.shika-tr-item').forEach(b=>b.onclick=()=>{
   transferVal=transferVal.filter(k=>k!==b.dataset.id);cue('shuttleMove',.46);renderCols()
  })
  const n=transferVal.length,tier=n>=4?3:n===3?2:n>=1?1:0
  forms.forEach((f,k)=>f.style.opacity=k===tier?'1':'0')
  trStar.setAttribute('fill',['#dad4cc','#18f09c','#ff8c2e','#ff2e88'][tier])
  tag.style.opacity=n>=3?'1':'0'
  if(!silent){
   changed(root,[...transferVal])
   punch(hero,320)
   if(n>=3)fold(root,[[610,90,8],[920,200,32],[610,350,8]])
   announce($,'Squad ('+n+'/4): '+(n?transferVal.map(x=>x.toUpperCase()).join(', '):'Empty'))
  }
 }
 $('.trAdd').onclick=()=>{
  const next=all.find(x=>!transferVal.includes(x.id))
  if(!next)return
  transferVal=[...transferVal,next.id];stamp($('.trAdd'));cue('shuttleMove',.55);renderCols()
 }
 $('.trDrop').onclick=()=>{
  if(!transferVal.length)return
  transferVal=transferVal.slice(0,-1);stamp($('.trDrop'));cue('shuttleMove',.45);renderCols()
 }
 $('.trAll').onclick=()=>{
  transferVal=all.map(x=>x.id);stamp($('.trAll'));cue('comboBoom',.56);renderCols()
 }
 renderCols(true)
 return ()=>{}
}

let contextVal='scan'
function context(root){
 const acts=[
  {id:'scan',lbl:'SCAN KI (99K+)'},
  {id:'copy',lbl:tz('copy',12)+' COPY ID TAG'},
  {id:'berserk',lbl:tz('sparkles',12)+' BERSERK LSSJ'},
  {id:'reset',lbl:tz('undo',12)+' RESET BASE'}
 ]
 const $=ui(root,
  layer('ctxArena',at(34,42,rect(12,14,918,354,K)+rect(0,0,918,354,W,'stroke="#100f12" stroke-width="6"')+
   rect(12,12,894,330,'#e8e2d5','class="ctxBg"')+rect(12,12,894,330,dots)+
   rect(12,12,894,50,K)+txt(30,44,'RIGHT-CLICK ANYWHERE IN ARENA OR TAP MENU',21,Y)))+
  layer('ctxHero',at(546,24,layer('ctxStar',star(194,194,166,Y,10))+
   layer('ctxBase',sprite('universe-top',3,26,14,332))+
   layer('ctxGoku',sprite('universe-top',1,20,8,344),'opacity="0"')+
   layer('ctxLssj',sprite('aura',2,14,2,358),'opacity="0"')))+
  layer('ctxReadout',at(64,134,rect(6,8,448,186,K)+rect(0,0,448,186,W,'stroke="#100f12" stroke-width="5"')+
   txt(24,52,'SCOUTER: BASE BROLY',26,K,'ctxTitle')+
   txt(24,96,'STATUS: CALM / STANDBY',18,R,'ctxSub m')+
   txt(24,142,'POWER READ: 18,400 BP',19,K,'ctxRead m')))+
  layer('ctxTag',label(708,16,'BERSERK!',200,-8)),
  '<button class="hit ctxZone" aria-label="Right-click or press for context menu" style="left:4.5%;top:19%;width:52%;height:56%"></button>'+
  '<button class="btn ctxBtn" aria-haspopup="menu" aria-expanded="false" style="left:6.5%;top:70%;font-size:2.2cqw;padding:.7cqw 1.4cqw">MENU</button>'+
  '<div class="shika-ctx-menu" role="menu" hidden style="left:18%;top:28%">'+
   acts.map(a=>'<button class="shika-ctx-item" role="menuitem" data-a="'+a.id+'">'+a.lbl+'</button>').join('')+
  '</div>')
 const menu=$('.shika-ctx-menu'),btn=$('.ctxBtn'),zone=$('.ctxZone'),bg=$('.ctxBg'),tEl=$('.ctxTitle'),sEl=$('.ctxSub'),rEl=$('.ctxRead'),hero=$('.ctxHero'),tag=$('.ctxTag')
 const bEl=$('.ctxBase'),gEl=$('.ctxGoku'),lEl=$('.ctxLssj')
 let menuOpen=false,disposed=false
 function openMenu(px,py){
  menuOpen=true;menu.hidden=false;btn.setAttribute('aria-expanded','true')
  menu.style.left=clamp(px,8,52)+'%'
  menu.style.top=clamp(py,20,44)+'%'
  cue('menuPop',.5)
 }
 function closeMenu(){menuOpen=false;menu.hidden=true;btn.setAttribute('aria-expanded','false')}
 function applyAct(act,silent=false){
  contextVal=act==='reset'?'scan':act
  closeMenu()
  bEl.style.opacity=contextVal==='scan'?'1':'0'
  gEl.style.opacity=contextVal==='copy'?'1':'0'
  lEl.style.opacity=contextVal==='berserk'?'1':'0'
  tag.style.opacity=contextVal==='berserk'?'1':'0'
  bg.setAttribute('fill',contextVal==='berserk'?'#caffdc':contextVal==='copy'?'#dff6ff':'#e8e2d5')
  if(contextVal==='berserk'){tEl.textContent='BROLY · LSSJ BERSERK!';sEl.textContent='POWER: MAXIMUM OVERLOAD';rEl.textContent='READ: OVER 99,999+'}
  else if(contextVal==='copy'){tEl.textContent='SSB KAIO-KEN ×20!';sEl.textContent='COPIED: BROLY-DBS-99';rEl.textContent='LINK SAVED TO CLIPBOARD'}
  else{tEl.textContent='SCOUTER: BASE BROLY';sEl.textContent='STATUS: CALM / STANDBY';rEl.textContent='POWER READ: 18,400 BP'}
  if(!silent){
   changed(root,contextVal)
   punch(hero,350)
   if(contextVal==='berserk'){fold(root,[[500,80,8],[920,200,32],[500,340,8]]);cue('legendBlast',.6);announce($,'Context action BERSERK — LSSJ Broly!')}
   else if(contextVal==='copy'){navigator.clipboard?.writeText('BROLY-DBS-99').catch(()=>{});cue('dialMax',.54);announce($,'Copied BROLY-DBS-99 — SSB Kaio-Ken Goku!')}
   else{cue('scouterBeep',.5);announce($,'Scouter scanned Base Broly')}
  }
 }
 zone.oncontextmenu=e=>{e.preventDefault();openMenu(X(root,e)/10,Ypos(root,e)/5.1)}
 zone.onclick=e=>openMenu(X(root,e)/10,Ypos(root,e)/5.1)
 btn.onclick=()=>{stamp(btn);menuOpen?closeMenu():openMenu(14,34)}
 root.querySelectorAll('.shika-ctx-item').forEach(it=>it.onclick=()=>applyAct(it.dataset.a))
 applyAct(contextVal,true)
 return ()=>{disposed=true}
}

let splitPct=52
function splitpane(root){
 const $=ui(root,
  layer('spFrame',at(46,40,rect(12,14,908,364,K)+rect(0,0,908,364,W,'stroke="#100f12" stroke-width="6"')))+
  clip(rect(56,50,460,344,K,'class="spLClip"'),
   rect(56,50,888,344,W)+rect(56,50,888,344,dots))+
  clip(rect(516,50,428,344,K,'class="spRClip"'),
   rect(56,50,888,344,'#fff4d6','class="spRBg"')+rect(56,50,888,344,dots)+
   layer('spF0',sprite('villains',3,544,44,352))+
   layer('spF1',sprite('forms-plus',1,544,44,352),'opacity="0"')+
   layer('spF2',sprite('universe-top',1,536,36,366),'opacity="0"'))+
  layer('spSash',line('M0 44V402',K,10)+line('M0 44V402',Y,4)+
   rect(-16,184,32,76,K,'rx="6"')+line('M-5 204V240M5 204V240',W,3)),
  '<div class="shika-sp-left" style="width:45%">'+
   '<div class="shika-sp-hd">CHAMBER SPECS · <b class="spPctLbl">52%</b></div>'+
   '<div class="shika-sp-grid">'+
    '<div class="shika-sp-card"><b>PANE A</b><span>REFLOW GRID</span></div>'+
    '<div class="shika-sp-card"><b>PANE B</b><span>CHAMBER VIEW</span></div>'+
   '</div>'+
  '</div>'+
  '<button class="hit spSashHit" role="slider" aria-label="Resize split panes" aria-valuemin="20" aria-valuemax="80" aria-valuenow="'+splitPct+'" style="left:48%;top:10%;width:8%;height:70%"></button>'+
  '<button class="btn spEvenBtn" style="left:6.5%;top:72%;font-size:2cqw;padding:.55cqw 1.2cqw">SNAP 50/50</button>')
 const lClip=$('.spLClip'),rClip=$('.spRClip'),sash=$('.spSash'),hitBtn=$('.spSashHit'),lPane=$('.shika-sp-left'),pctLbl=$('.spPctLbl'),rBg=$('.spRBg')
 const f0=$('.spF0'),f1=$('.spF1'),f2=$('.spF2')
 let lastS=0
 function setSplit(raw,silent=false){
  const prev=splitPct
  splitPct=clamp(Math.round(raw),20,80)
  const x=56+(splitPct/100)*888
  lClip.setAttribute('width',Math.max(10,x-56))
  rClip.setAttribute('x',x);rClip.setAttribute('width',Math.max(10,944-x))
  pose(sash,x,0)
  hitBtn.style.left=(x/10-4)+'%'
  hitBtn.setAttribute('aria-valuenow',splitPct)
  lPane.style.width=(splitPct*0.85)+'%'
  lPane.classList.toggle('spWide',splitPct>=46)
  pctLbl.textContent=splitPct+'% / '+(100-splitPct)+'%'
  const tier=splitPct<=36?2:splitPct>=64?1:0
  f0.style.opacity=tier===0?'1':'0';f1.style.opacity=tier===1?'1':'0';f2.style.opacity=tier===2?'1':'0'
  rBg.setAttribute('fill',['#fff4d6','#ffe3b8','#dff6ff'][tier])
  if(!silent&&prev!==splitPct){
   changed(root,splitPct)
   const now=performance.now()
   if(now-lastS>75){lastS=now;cue('paneSlide',.4)}
   announce($,'Split '+splitPct+'% — '+(tier===2?'Widescreen SSB Kaio-Ken Goku!':tier===1?'Super Saiyan Trunks!':'Future Trunks Base'))
  }
 }
 grab(hitBtn,{
  start(e){setSplit((X(root,e)-56)/888*100)},
  move(_dx,_dy,e){setSplit((X(root,e)-56)/888*100)},
  tap(){setSplit(splitPct>55?28:splitPct<45?72:50)}
 })
 $('.spEvenBtn').onclick=()=>{setSplit(50);stamp($('.spEvenBtn'))}
 hitBtn.onkeydown=e=>{
  const d={ArrowRight:8,ArrowUp:8,ArrowLeft:-8,ArrowDown:-8,Home:-100,End:100}[e.key];if(d==null)return
  e.preventDefault();setSplit(splitPct+d)
 }
 setSplit(splitPct,true)
 return ()=>{}
}

let treeVal='core-500g'
function tree(root){
 const nodes=[
  {id:'core-500g',label:'500G-CORE.JSON',folder:'CAPSULE-CORP',size:'4.2 KB',sheet:'props-plus',idx:1,spec:'GRAVITY UNIT READY'},
  {id:'jet-cad',label:'CAPSULE-JET.CAD',folder:'CAPSULE-CORP',size:'18.6 KB',sheet:'machines',idx:2,spec:'AERODYNAMIC HULL'},
  {id:'jiren-dat',label:'JIREN-SCAN.DAT',folder:'TOURNAMENT-TOP',size:'99.9 KB',sheet:'universe-top',idx:0,spec:'UNIVERSE 11 THREAT'},
  {id:'belt-sig',label:'CHAMP-BELT.SIG',folder:'TOURNAMENT-TOP',size:'1.8 KB',sheet:'machines',idx:3,spec:'WORLD TITLE SIGNED'}
 ]
 const foldOpen={'CAPSULE-CORP':true,'TOURNAMENT-TOP':true}
 const pics=nodes.map(n=>layer('trP_'+n.id,sprite(n.sheet,n.idx,180,96,216),'opacity="0"')).join('')
 const $=ui(root,
  layer('treeBox',at(34,30,rect(12,14,504,358,K)+rect(0,0,504,358,W,'stroke="#100f12" stroke-width="6"')+
   rect(10,10,484,44,K)+txt(26,39,'CAPSULE EXPLORER TREE',21,Y)))+
  layer('treeInsp',at(554,28,rect(12,14,412,366,K)+rect(0,0,412,366,W,'stroke="#100f12" stroke-width="6"')+
   rect(10,10,392,46,K)+txt(28,40,'INSPECTOR · BULMA LAB',19,Y,'trInspHead')+
   sprite('cast-plus',2,8,98,214)+pics+
   rect(12,306,388,48,K)+txt(28,337,'4.2 KB · GRAVITY UNIT READY',17,Y,'trMeta m'))),
  '<div class="shika-tree" role="tree" aria-label="Capsule files"></div>')
 const treeEl=$('.shika-tree'),metaEl=$('.trMeta'),insp=$('.treeInsp')
 function draw(silent=false){
  const folders=['CAPSULE-CORP','TOURNAMENT-TOP']
  treeEl.innerHTML=folders.map(fn=>{
   const open=foldOpen[fn]
   const children=nodes.filter(n=>n.folder===fn)
   return '<button class="shika-tree-dir" role="treeitem" aria-expanded="'+open+'" data-dir="'+fn+'">'+(open?tz('chevron',11):tz('arrowR',11))+' '+tz('grid',13)+' '+fn+'</button>'+
    (open?children.map(c=>'<button class="shika-tree-file" role="treeitem" aria-selected="'+(c.id===treeVal)+'" data-id="'+c.id+'">'+tz('code',12)+' '+c.label+'</button>').join(''):'')
  }).join('')
  treeEl.querySelectorAll('.shika-tree-dir').forEach(b=>b.onclick=()=>{
   foldOpen[b.dataset.dir]=!foldOpen[b.dataset.dir];cue('treeToggle',.46);draw(true)
  })
  treeEl.querySelectorAll('.shika-tree-file').forEach(b=>b.onclick=()=>{
   treeVal=b.dataset.id;stamp(b);punch(insp,280);cue('treeToggle',.54);draw()
   const sel=nodes.find(n=>n.id===treeVal)
   announce($,'Selected '+sel.label+' ('+sel.size+')')
  })
  const cur=nodes.find(n=>n.id===treeVal)||nodes[0]
  metaEl.textContent=cur.size+' · '+cur.spec
  nodes.forEach(n=>{const el=$('.trP_'+n.id);if(el)el.style.opacity=n.id===cur.id?'1':'0'})
  if(!silent)changed(root,treeVal)
 }
 draw(true)
 return ()=>{}
}

let tourStep=0
function tour(root){
 const spots=[
  {x:68,y:64,w:560,h:54,title:'01 · HEADER NAV',desc:'Highlights primary brand bar & sound controls.',hero:'legends',hi:0,lbl:'KID GOKU'},
  {x:68,y:134,w:318,h:64,title:'02 · RADAR SEARCH',desc:'Guides new visitors straight to filter & discovery.',hero:'masters',hi:3,lbl:'BASE GOKU'},
  {x:68,y:216,w:318,h:148,title:'03 · STATS MODULE',desc:'Explains live telemetry inside the main grid.',hero:'aura',hi:0,lbl:'SSJ GOKU'},
  {x:404,y:248,w:224,h:116,title:'04 · DEPLOY LIVE!',desc:'Final callout: launch straight to production!',hero:'aura',hi:3,lbl:'ULTRA INSTINCT!'}
 ]
 const forms=spots.map((s,i)=>layer('toF_'+i,sprite(s.hero,s.hi,28,16,312))).join('')
 const $=ui(root,
  layer('tourMock',at(46,44,rect(12,14,612,352,K)+rect(0,0,612,352,W,'stroke="#100f12" stroke-width="6"'))+
   rect(68,64,560,54,Y,'stroke="#100f12" stroke-width="4"')+txt(92,98,'SHIKAKE PORTAL NAV BAR',21,K)+
   rect(68,134,318,64,'#dff6ff','stroke="#100f12" stroke-width="4"')+txt(90,174,'SEARCH DRAGON RADAR',18,K)+
   rect(68,216,318,148,'#f2ede2','stroke="#100f12" stroke-width="4"')+txt(90,264,'TELEMETRY CARDS GRID',18,K)+
   rect(404,248,224,116,R,'stroke="#100f12" stroke-width="4"')+txt(496,316,'PUBLISH',27,W,'','middle')+tzArt('rocket',560,276,48,14,Y)+
   layer('tourDim',path('M46 44H658V396H46ZM68 64V118H628V64Z',K,'none',0,'fill-rule="evenodd" opacity="0.72"'))+
   layer('tourRing',rect(66,62,564,58,'none',Y,'stroke-width="6" class="trSpotRect"')))+
  layer('tourHero',at(656,14,layer('toStar',star(178,196,158,Y,10))+forms+
   sprite('masters',2,-26,178,148)))+
  layer('toTag',label(692,16,'MASTERED!',210,-8)),
  '<div class="shika-tour-card">'+
   '<b class="toTitle">01 · HEADER NAV</b><p class="toDesc"></p>'+
   '<div class="shika-tour-acts">'+
    '<button class="shika-tbtn toBack">'+tz('arrowL',12)+' BACK</button>'+
    '<button class="shika-tbtn toNext" style="background:var(--yellow)">NEXT '+tz('arrowR',12)+'</button>'+
   '</div>'+
  '</div>')
 const dim=$('.tourDim path'),ring=$('.tourRing rect'),tEl=$('.toTitle'),dEl=$('.toDesc'),bBack=$('.toBack'),bNext=$('.toNext'),toStar=$('.toStar path'),tag=$('.toTag'),hero=$('.tourHero')
 function draw(silent=false){
  const s=spots[tourStep]
  dim.setAttribute('d','M46 44H658V396H46ZM'+s.x+' '+s.y+'V'+(s.y+s.h)+'H'+(s.x+s.w)+'V'+s.y+'Z')
  ring.setAttribute('x',s.x-3);ring.setAttribute('y',s.y-3);ring.setAttribute('width',s.w+6);ring.setAttribute('height',s.h+6)
  tEl.textContent=s.title;dEl.textContent=s.desc
  bBack.disabled=tourStep===0
  bNext.innerHTML=tourStep===3?tz('undo',12)+' RESTART':'NEXT '+tz('arrowR',12)
  spots.forEach((_,k)=>{const el=$('.toF_'+k);if(el)el.style.opacity=k===tourStep?'1':'0'})
  toStar.setAttribute('fill',tourStep===3?'#c7dcff':tourStep===2?Y:'#8ae2ff')
  tag.style.opacity=tourStep===3?'1':'0'
  if(!silent){
   changed(root,tourStep)
   punch(hero,340)
   if(tourStep===3){fold(root,[[620,90,8],[920,200,32],[620,350,8]]);cue('tourFinish',.6)}
   else cue('spotlightHop',.5)
   announce($,'Tour Step '+(tourStep+1)+'/4: '+s.title+' — '+s.lbl)
  }
 }
 bBack.onclick=()=>{if(tourStep>0){tourStep--;stamp(bBack);draw()}}
 bNext.onclick=()=>{tourStep=(tourStep+1)%4;stamp(bNext);draw()}
 draw(true)
 return ()=>{}
}

let pollVal='goku'
function poll(root){
 const opts=[
  {id:'goku',name:'UI GOKU',base:32,sheet:'aura',idx:3,bg:'#4cd4ff'},
  {id:'gohan',name:'BEAST GOHAN',base:31,sheet:'legends-z2',idx:1,bg:'#ff2e88'},
  {id:'vegeta',name:'ULTRA EGO',base:29,sheet:'legends-z2',idx:3,bg:'#a459ff'},
  {id:'jiren',name:'JIREN FULL',base:30,sheet:'universe-top',idx:0,bg:R}
 ]
 const pics=opts.map(o=>layer('plH_'+o.id,sprite(o.sheet,o.idx,34,12,326),'opacity="0"')).join('')
 const $=ui(root,
  layer('plCard',at(32,36,rect(12,14,538,340,K)+rect(0,0,538,340,W,'stroke="#100f12" stroke-width="6"')+
   rect(10,10,518,46,K)+txt(28,40,'TENKAICHI MVP POLL',22,Y)+
   txt(506,40,'127 VOTES',17,W,'plTot m','end')))+
  layer('plHero',at(582,16,layer('plStar',star(194,196,174,Y,10))+
   cir(194,196,152,W,'class="plBg" stroke="#100f12" stroke-width="6"')+
   clip(cir(194,196,146),cir(194,196,146,dots)+pics)))+
  layer('plTag',label(692,16,'LEADER!',200,-8)),
  '<div class="shika-poll-list" role="radiogroup" aria-label="MVP Vote"></div>')
 const listEl=$('.shika-poll-list'),totEl=$('.plTot'),hero=$('.plHero'),bg=$('.plBg'),plStar=$('.plStar path')
 function draw(silent=false){
  const tallies=opts.map(o=>({...o,votes:o.base+(o.id===pollVal?6:0)}))
  const sum=tallies.reduce((s,x)=>s+x.votes,0)
  totEl.textContent=sum+' VOTES'
  listEl.innerHTML=tallies.map(o=>{
   const pct=Math.round(o.votes/sum*100),sel=o.id===pollVal
   return '<button class="shika-poll-btn" role="radio" data-id="'+o.id+'" aria-checked="'+sel+'">'+
    '<span class="shika-poll-fill" style="width:'+pct+'%;background:'+o.bg+'"></span>'+
    '<b class="shika-poll-name">'+(sel?tz('check',12)+' ':'')+o.name+'</b><em class="shika-poll-pct">'+pct+'%</em>'+
   '</button>'
  }).join('')
  listEl.querySelectorAll('.shika-poll-btn').forEach(b=>b.onclick=()=>{
   pollVal=b.dataset.id;stamp(b);punch(hero,340);fold(root,[[550,90,8],[920,200,32],[550,340,8]]);cue('pollStamp',.58);draw()
   announce($,'Voted #1 '+tallies.find(x=>x.id===pollVal).name+'!')
  })
  const top=[...tallies].sort((a,b)=>b.votes-a.votes)[0]
  opts.forEach(o=>{const el=$('.plH_'+o.id);if(el)el.style.opacity=o.id===top.id?'1':'0'})
  bg.setAttribute('fill',top.bg);plStar.setAttribute('fill',top.bg)
  if(!silent)changed(root,pollVal)
 }
 draw(true)
 return ()=>{}
}

let mentionVal=['goku']
function mention(root){
 const book=[
  {id:'goku',handle:'@goku',lbl:'GOKU SSBKK',sheet:'universe-top',idx:1,bg:'#4cd4ff'},
  {id:'jiren',handle:'@jiren',lbl:'JIREN FULL',sheet:'universe-top',idx:0,bg:R},
  {id:'kefla',handle:'@kefla',lbl:'KEFLA SSJ2',sheet:'universe-top',idx:2,bg:'#18f09c'},
  {id:'gogeta',handle:'@gogeta',lbl:'GOGETA BLUE',sheet:'legends-z2',idx:0,bg:'#4cd4ff'},
  {id:'broly',handle:'@broly',lbl:'LSSJ BROLY',sheet:'aura',idx:2,bg:'#18f09c'}
 ]
 let focusId=mentionVal[0]||'goku',popOpen=false
 const pics=book.map(b=>layer('mtP_'+b.id,sprite(b.sheet,b.idx,34,14,322),'opacity="0"')).join('')
 const $=ui(root,
  layer('mtBox',at(34,42,rect(12,14,548,350,K)+rect(0,0,548,350,W,'stroke="#100f12" stroke-width="6"')+
   rect(10,10,528,48,K)+txt(28,42,'SCOUTER @MENTION PING',21,Y)))+
  layer('mtHero',at(598,16,layer('mtStar',star(188,196,166,Y,10))+
   cir(188,196,144,W,'class="mtBg" stroke="#100f12" stroke-width="6"')+
   clip(cir(188,196,138),cir(188,196,138,dots)+pics)))+
  layer('mtTag',label(692,16,'PINGED!',200,-8)),
  '<div class="shika-mnt-wrap">'+
   '<div class="shika-mnt-chips"></div>'+
   '<div class="shika-mnt-row"><input class="shika-mnt-in" placeholder="Type @fighter or add..." aria-label="Mention fighter"><button class="shika-mnt-add" aria-expanded="false">@ADD '+tz('chevron',11)+'</button></div>'+
   '<div class="shika-mnt-pop" hidden></div>'+
  '</div>')
 const chipsEl=$('.shika-mnt-chips'),inEl=$('.shika-mnt-in'),addBtn=$('.shika-mnt-add'),popEl=$('.shika-mnt-pop'),bg=$('.mtBg'),mtStar=$('.mtStar path'),hero=$('.mtHero')
 function draw(silent=false){
  chipsEl.innerHTML=mentionVal.length?mentionVal.map(id=>'<button class="shika-mnt-chip" data-id="'+id+'">@'+id.toUpperCase()+' ×</button>').join(''):'<span class="shika-tr-empty">NO PINGS</span>'
  chipsEl.querySelectorAll('.shika-mnt-chip').forEach(b=>b.onclick=()=>{
   mentionVal=mentionVal.filter(k=>k!==b.dataset.id)
   focusId=mentionVal[mentionVal.length-1]||'goku'
   cue('drawerShut',.44);draw()
  })
  const q=inEl.value.replace(/^@/,'').trim().toLowerCase()
  const matches=book.filter(b=>!q||b.id.includes(q)||b.lbl.toLowerCase().includes(q))
  popEl.hidden=!popOpen
  addBtn.setAttribute('aria-expanded',popOpen)
  popEl.innerHTML=matches.slice(0,4).map(m=>'<button class="shika-mnt-opt" data-id="'+m.id+'"><b>'+m.handle+'</b><em>'+m.lbl+'</em></button>').join('')
  popEl.querySelectorAll('.shika-mnt-opt').forEach(b=>b.onclick=()=>{
   const id=b.dataset.id
   if(!mentionVal.includes(id))mentionVal=[...mentionVal,id]
   focusId=id;inEl.value='';popOpen=false
   stamp(b);punch(hero,340);cue('mentionPing',.55);draw()
   announce($,'Pinged @'+id.toUpperCase()+' — '+book.find(x=>x.id===id).lbl)
  })
  const cur=book.find(b=>b.id===focusId)||book[0]
  book.forEach(b=>{const el=$('.mtP_'+b.id);if(el)el.style.opacity=b.id===cur.id?'1':'0'})
  bg.setAttribute('fill',cur.bg);mtStar.setAttribute('fill',cur.bg)
  if(!silent)changed(root,[...mentionVal])
 }
 inEl.oninput=()=>{popOpen=inEl.value.includes('@')||inEl.value.length>0;draw(true)}
 inEl.onkeydown=e=>{
  if(e.key==='Enter'&&popEl.firstChild){e.preventDefault();popEl.firstChild.click()}
  else if(e.key==='Escape'){popOpen=false;draw(true)}
 }
 addBtn.onclick=()=>{popOpen=!popOpen;stamp(addBtn);cue('cardexFlip',.46);draw(true)}
 draw(true)
 return ()=>{}
}
