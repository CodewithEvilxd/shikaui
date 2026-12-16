let promptState={mode:'deep',text:'',runs:0}
function prompt(root){
 const modes=[
  {id:'fast',lbl:'FAST',hero:'masters',idx:3,col:'#8ae2ff',out:'TURBO REPLY: Instant Scouter scan ready.'},
  {id:'deep',lbl:'DEEP',hero:'universe-top',idx:1,col:'#4cd4ff',out:'SSB KAIO-KEN ×20: Multi-step reasoning online.'},
  {id:'ultra',lbl:'ULTRA',hero:'aura',idx:3,col:'#c7dcff',out:'AUTONOMOUS UI: Zero latency neural synthesis!'}
 ]
 const pics=modes.map(m=>layer('pmP_'+m.id,sprite(m.hero,m.idx,28,12,332),'opacity="0"')).join('')
 const $=ui(root,
  layer('prmBox',at(32,32,rect(12,14,552,350,K)+rect(0,0,552,350,W,'stroke="#100f12" stroke-width="6"')+
   rect(10,10,532,46,K)+txt(26,40,'ORACLE AI PROMPT COMPOSER',21,Y)+
   txt(420,40,'0/90','16',W,'pmCnt m')+
   rect(24,274,504,52,'#f1ece1','stroke="#100f12" stroke-width="3"')+
   txt(38,306,'MODE READY · HIT GENERATE',17,K,'pmOut m')))+
  layer('prmHero',at(598,12,layer('pmStar',star(188,196,166,Y,10))+
   layer('pmHalo',cir(188,196,154,'none','stroke="#4cd4ff" stroke-width="6" stroke-dasharray="22 12"'))+
   cir(188,196,144,W,'class="pmBg" stroke="#100f12" stroke-width="6"')+
   clip(cir(188,196,138),cir(188,196,138,dots)+pics)))+
  layer('pmTag',label(692,14,'GENERATED!',210,-8)),
  '<div class="shika-prm-wrap">'+
   '<div class="shika-prm-modes" role="radiogroup" aria-label="Model tier">'+
    modes.map(m=>'<button class="shika-prm-m" role="radio" data-m="'+m.id+'" aria-checked="'+(m.id===promptState.mode)+'">'+m.lbl+'</button>').join('')+
   '</div>'+
   '<textarea class="shika-prm-in" maxlength="90" placeholder="Ask Oracle Staff or click Generate..." aria-label="Prompt input">'+(promptState.text||'')+'</textarea>'+
   '<div class="shika-prm-foot"><button class="shika-prm-chip" data-t="Power level analysis?">+ PROMPT</button><button class="shika-prm-go">GENERATE '+tz('sparkles',13)+'</button></div>'+
  '</div>')
 const hero=$('.prmHero'),bg=$('.pmBg'),pStar=$('.pmStar path'),outEl=$('.pmOut'),cntEl=$('.pmCnt'),tag=$('.pmTag'),txtIn=$('.shika-prm-in')
 const modeBtns=[...root.querySelectorAll('.shika-prm-m')]
 function draw(silent=false){
  const cur=modes.find(m=>m.id===promptState.mode)||modes[1]
  modeBtns.forEach(b=>b.setAttribute('aria-checked',b.dataset.m===cur.id))
  modes.forEach(m=>{const el=$('.pmP_'+m.id);if(el)el.style.opacity=m.id===cur.id?'1':'0'})
  bg.setAttribute('fill',cur.col);pStar.setAttribute('fill',cur.id==='ultra'?R:cur.col)
  cntEl.textContent=txtIn.value.length+'/90'
  outEl.textContent=promptState.runs>0?cur.out.slice(0,36)+'...':('MODE: '+cur.lbl+' · READY')
  tag.style.opacity=promptState.runs>0?'1':'0'
  root.classList.toggle('pmSpin',promptState.runs>0)
  if(!silent)changed(root,{...promptState})
 }
 modeBtns.forEach(b=>b.onclick=()=>{
  promptState={...promptState,mode:b.dataset.m};stamp(b);punch(hero,300);cue('modeSwitch',.48);draw()
  announce($,'Oracle mode: '+b.dataset.m.toUpperCase())
 })
 $('.shika-prm-chip').onclick=()=>{txtIn.value='Analyze Ultra Instinct defense!';promptState={...promptState,text:txtIn.value};cntEl.textContent=txtIn.value.length+'/90';cue('cardexFlip',.42);txtIn.focus()}
 txtIn.oninput=()=>{promptState={...promptState,text:txtIn.value};cntEl.textContent=txtIn.value.length+'/90'}
 $('.shika-prm-go').onclick=()=>{
  promptState={...promptState,text:txtIn.value||'Ultra Instinct scan',runs:promptState.runs+1}
  stamp($('.shika-prm-go'));punch(hero,360);fold(root,[[580,90,8],[920,200,32],[580,340,8]])
  cue('promptSend',.6);draw();announce($,'Generated '+promptState.mode.toUpperCase()+' response (#'+promptState.runs+')!')
 }
 draw(true)
 return ()=>{root.classList.remove('pmSpin')}
}

let timelineVal={pct:15,playing:false}
function timeline(root){
 const chaps=[{p:15,l:'00:15 CHARGE'},{p:50,l:'00:50 CLASH'},{p:100,l:'01:40 FINAL!'}]
 const $=ui(root,
  layer('tlArena',at(34,32,rect(12,14,918,266,K)+rect(0,0,918,266,W,'stroke="#100f12" stroke-width="6"')+
   rect(12,12,894,242,'#0c1220','class="tlBg"')+rect(12,12,894,242,dots)+
   sprite('warriors-z',0,18,16,248)+
   rect(240,126,340,26,'#4cd4ff','class="tlBeam" rx="13" stroke="#ffffff" stroke-width="4"')+
   cir(440,139,34,'#ffe030','class="tlOrb" stroke="#ffffff" stroke-width="5"')+
   layer('tlF0',sprite('warriors-z',1,648,14,246))+
   layer('tlF1',sprite('universe-top',2,640,8,256),'opacity="0"')+
   layer('tlF2',sprite('universe-top',0,640,8,256),'opacity="0"')))+
  layer('tlBar',at(46,316,rect(8,10,894,56,K)+rect(0,0,894,56,W,'stroke="#100f12" stroke-width="5"')+
   rect(14,16,866,24,'#dad4cc','stroke="#100f12" stroke-width="3"')+
   rect(14,16,130,24,R,'class="tlFill"')+
   cir(144,28,16,Y,'class="tlHead" stroke="#100f12" stroke-width="4"')))+
  layer('tlTag',label(384,18,'CLIMAX!',190,-5)),
  '<button class="hit tlHit" role="slider" aria-label="Beam timeline scrubber" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+timelineVal.pct+'" style="left:5.5%;top:62%;width:89%;height:14%"></button>'+
  '<div class="shika-tl-ctrl">'+
   '<button class="shika-tl-play" aria-pressed="false">'+tz('arrowR',12)+' PLAY</button>'+
   chaps.map(c=>'<button class="shika-tl-ch" data-p="'+c.p+'">'+c.l+'</button>').join('')+
  '</div>')
 const fill=$('.tlFill'),head=$('.tlHead'),beam=$('.tlBeam'),orb=$('.tlOrb'),hitBtn=$('.tlHit'),playBtn=$('.tlPlay')||$('.shika-tl-play'),tag=$('.tlTag')
 const fEls=[$('.tlF0'),$('.tlF1'),$('.tlF2')],chBtns=[...root.querySelectorAll('.shika-tl-ch')]
 let iv,lastS=0
 function setPct(raw,silent=false){
  const prev=timelineVal.pct
  timelineVal={...timelineVal,pct:clamp(Math.round(raw),0,100)}
  const t=timelineVal.pct/100
  fill.setAttribute('width',Math.max(8,t*866))
  head.setAttribute('cx',14+t*866)
  beam.setAttribute('width',160+t*260);beam.setAttribute('fill',t>=.85?'#ff2e88':t>=.45?'#ffe030':'#4cd4ff')
  orb.setAttribute('cx',310+t*190);orb.setAttribute('r',16+t*36)
  const tier=t>=.85?2:t>=.45?1:0
  fEls.forEach((f,k)=>f.style.opacity=k===tier?'1':'0')
  tag.style.opacity=tier===2?'1':'0'
  hitBtn.setAttribute('aria-valuenow',timelineVal.pct)
  chBtns.forEach(b=>b.setAttribute('aria-pressed',Math.abs(+b.dataset.p-timelineVal.pct)<=5))
  if(!silent&&prev!==timelineVal.pct){
   changed(root,{...timelineVal})
   if(tier===2)cue('beamExplosion',.58)
   else{const n=performance.now();if(n-lastS>75){lastS=n;cue('beamScrub',.38,.9+t*.4,'tl')}}
   announce($,'Timeline '+timelineVal.pct+'% — '+(tier===2?'Full Power Jiren Clash!':tier===1?'SSJ2 Kefla Burst!':'SSB Vegeta vs Goku'))
  }
 }
 grab(hitBtn,{
  start(e){setPct((X(root,e)-60)/866*100)},
  move(_dx,_dy,e){setPct((X(root,e)-60)/866*100)},
  tap(){setPct(timelineVal.pct>=95?15:100)}
 })
 chBtns.forEach(b=>b.onclick=()=>{stamp(b);setPct(+b.dataset.p)})
 playBtn.onclick=()=>{
  const nextPlay=!timelineVal.playing
  timelineVal={...timelineVal,playing:nextPlay}
  playBtn.innerHTML=nextPlay?'<svg class="tzIco" width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="4" y="4" width="6" height="16"/><rect x="14" y="4" width="6" height="16"/></svg> PAUSE':tz('arrowR',12)+' PLAY';playBtn.setAttribute('aria-pressed',nextPlay)
  clearInterval(iv)
  if(nextPlay){iv=setInterval(()=>{setPct(timelineVal.pct>=100?0:timelineVal.pct+10)},160)}
  else changed(root,{...timelineVal})
 }
 hitBtn.onkeydown=e=>{const d={ArrowRight:10,ArrowLeft:-10,Home:-100,End:100}[e.key];if(d==null)return;e.preventDefault();setPct(timelineVal.pct+d)}
 setPct(timelineVal.pct,true)
 return ()=>clearInterval(iv)
}

let checkoutState={promo:false,method:'card',paid:false}
function checkout(root){
 const $=ui(root,
  layer('payCard',at(34,32,rect(12,14,552,350,K)+rect(0,0,552,350,W,'stroke="#100f12" stroke-width="6"')+
   rect(10,10,532,46,K)+txt(26,40,'CAPSULE EXPRESS CHECKOUT',21,Y)+
   txt(26,90,'CAPSULE PRO PACK · V2',24,K)+
   txt(512,92,'$49',40,R,'payPrice','end')+
   rect(24,108,504,2,K)))+
  layer('payHero',at(598,12,layer('pyStar',star(188,196,166,Y,10))+
   layer('py0',sprite('cast-plus',2,20,24,240)+sprite('props-plus',1,196,136,156))+
   layer('py1',sprite('machines',1,18,16,326),'opacity="0"')+
   layer('py2',sprite('legends-z2',0,12,10,352),'opacity="0"')))+
  layer('pyTag',label(692,14,'PAID!',190,-8)),
  '<div class="shika-pay-wrap">'+
   '<button class="shika-pay-promo" aria-pressed="false">APPLY PROMO: DBZ50 (50% OFF)</button>'+
   '<div class="shika-pay-meths" role="radiogroup" aria-label="Payment method">'+
    '<button class="shika-pay-m" role="radio" data-m="card" aria-checked="true">CARD ••4242</button>'+
    '<button class="shika-pay-m" role="radio" data-m="capsule" aria-checked="false">CAPSULE PAY</button>'+
   '</div>'+
   '<button class="btn shika-pay-go">PAY $49</button>'+
  '</div>')
 const priceEl=$('.payPrice'),promoBtn=$('.shika-pay-promo'),methBtns=[...root.querySelectorAll('.shika-pay-m')],goBtn=$('.shika-pay-go')
 const pEls=[$('.py0'),$('.py1'),$('.py2')],starEl=$('.pyStar path'),tag=$('.pyTag'),hero=$('.payHero')
 function draw(silent=false){
  const amt=checkoutState.promo?24:49
  priceEl.textContent='$'+amt
  promoBtn.setAttribute('aria-pressed',checkoutState.promo)
  promoBtn.innerHTML=checkoutState.promo?tz('check',13)+' PROMO DBZ50 ACTIVE (-50%)':'APPLY PROMO: DBZ50 (50% OFF)'
  methBtns.forEach(b=>b.setAttribute('aria-checked',b.dataset.m===checkoutState.method))
  const tier=checkoutState.paid?2:checkoutState.promo?1:0
  pEls.forEach((p,k)=>p.style.opacity=k===tier?'1':'0')
  starEl.setAttribute('fill',['#ffe030','#4cd4ff','#ff2e88'][tier])
  tag.style.opacity=checkoutState.paid?'1':'0'
  goBtn.textContent=checkoutState.paid?'PAID · RESET':'PAY $'+amt
  goBtn.style.background=checkoutState.paid?'#18f09c':'var(--yellow)'
  if(!silent)changed(root,{...checkoutState})
 }
 promoBtn.onclick=()=>{checkoutState={...checkoutState,promo:!checkoutState.promo,paid:false};stamp(promoBtn);punch(hero,300);cue('promoApply',.52);draw();announce($,checkoutState.promo?'DBZ50 applied — Capsule Pod ready ($24)!':'Promo removed ($49)')}
 methBtns.forEach(b=>b.onclick=()=>{checkoutState={...checkoutState,method:b.dataset.m};stamp(b);cue('modeSwitch',.45);draw()})
 goBtn.onclick=()=>{
  const next=!checkoutState.paid
  checkoutState={...checkoutState,paid:next}
  stamp(goBtn);punch(hero,360)
  if(next){fold(root,[[580,90,8],[920,200,32],[580,340,8]]);cue('payChime',.6);announce($,'Paid $'+(checkoutState.promo?24:49)+' — Gogeta Blue Dispatched!')}
  else{cue('drawerShut',.45);announce($,'Checkout reset')}
  draw()
 }
 draw(true)
 return ()=>{}
}

let inboxVal=[1,2,3]
function inbox(root){
 const msgs=[
  {id:1,txt:'FRIEZA ARMADA DETECTED'},
  {id:2,txt:'CELL TOURNAMENT NOTICE'},
  {id:3,txt:'BROLY KI SURGE ALERT'}
 ]
 const $=ui(root,
  layer('ibCard',at(32,34,rect(12,14,556,342,K)+rect(0,0,556,342,W,'stroke="#100f12" stroke-width="6"')+
   rect(10,10,536,46,K)+txt(26,40,'SCOUTER INBOX ALERTS',21,Y)+
   rect(406,18,124,30,R,'class="ibBadge" rx="4"')+txt(468,39,'3 UNREAD',16,W,'ibBadgeTxt m','middle')))+
  layer('ibHero',at(598,12,layer('ibStar',star(188,196,166,R,10))+
   layer('ibWarn',sprite('villains',1,16,12,336))+
   layer('ibCool',sprite('masters',2,16,12,336),'opacity="0"')+
   layer('ibPeace',sprite('legends',0,12,14,344),'opacity="0"')))+
  layer('ibTag',label(692,14,'INBOX ZERO!',210,-8)),
  '<div class="shika-ibx-list"></div>'+
  '<button class="btn shika-ibx-all" style="left:6%;top:72%;font-size:2cqw;padding:.65cqw 1.4cqw">MARK ALL READ</button>')
 const listEl=$('.shika-ibx-list'),badge=$('.ibBadge'),bTxt=$('.ibBadgeTxt'),starEl=$('.ibStar path'),tag=$('.ibTag'),hero=$('.ibHero'),allBtn=$('.shika-ibx-all')
 const hEls=[$('.ibWarn'),$('.ibCool'),$('.ibPeace')]
 function draw(silent=false){
  const n=inboxVal.length
  bTxt.textContent=n?n+' UNREAD':'0 UNREAD'
  badge.setAttribute('fill',n?R:'#18f09c')
  listEl.innerHTML=msgs.map(m=>{
   const un=inboxVal.includes(m.id)
   return '<button class="shika-ibx-row" data-id="'+m.id+'" aria-pressed="'+(!un)+'"><span>'+(un?'<svg class="tzIco" width="10" height="10" viewBox="0 0 24 24" fill="#ed0623" aria-hidden="true"><circle cx="12" cy="12" r="9"/></svg> ':tz('check',12)+' ')+m.txt+'</span><em>'+(un?'MARK READ':'READ')+'</em></button>'
  }).join('')
  listEl.querySelectorAll('.shika-ibx-row').forEach(b=>b.onclick=()=>{
   const id=+b.dataset.id
   inboxVal=inboxVal.includes(id)?inboxVal.filter(k=>k!==id):[...inboxVal,id]
   stamp(b);punch(hero,300);cue(inboxVal.length?'inboxRead':'inboxZero',.55);draw()
   announce($,inboxVal.length?inboxVal.length+' alerts remaining':'Inbox Zero — Peace on Nimbus!')
  })
  const tier=n===0?2:n<=2?1:0
  hEls.forEach((h,k)=>h.style.opacity=k===tier?'1':'0')
  starEl.setAttribute('fill',[R,'#4cd4ff','#18f09c'][tier])
  tag.style.opacity=n===0?'1':'0'
  allBtn.textContent=n===0?'RESTORE ALERTS':'MARK ALL READ'
  if(!silent){
   changed(root,[...inboxVal])
   if(n===0)fold(root,[[580,90,8],[920,200,32],[580,340,8]])
  }
 }
 allBtn.onclick=()=>{
  inboxVal=inboxVal.length?[]:[1,2,3]
  stamp(allBtn);punch(hero,340);cue(inboxVal.length?'drawerShut':'inboxZero',.58);draw()
  announce($,inboxVal.length?'Restored 3 alerts':'All caught up — Inbox Zero!')
 }
 draw(true)
 return ()=>{}
}

let crumbVal={line:'goku',step:1}
function crumb(root){
 const trees={
  goku:[
   {lbl:'KID',sheet:'legends',idx:0,bg:'#ffe030',title:'KID GOKU'},
   {lbl:'BASE',sheet:'masters',idx:3,bg:'#8ae2ff',title:'BASE GOKU'},
   {lbl:'SSJ',sheet:'aura',idx:0,bg:'#ffe030',title:'SUPER SAIYAN'},
   {lbl:'ULTRA',sheet:'aura',idx:3,bg:'#c7dcff',title:'ULTRA INSTINCT'}
  ],
  vegeta:[
   {lbl:'SCOUT',sheet:'voices',idx:0,bg:'#dad4cc',title:'SCOUTER VEGETA'},
   {lbl:'SSJ',sheet:'masks',idx:0,bg:'#ffe030',title:'SUPER VEGETA'},
   {lbl:'BLUE',sheet:'warriors-z',idx:0,bg:'#4cd4ff',title:'SSB VEGETA'},
   {lbl:'EGO',sheet:'legends-z2',idx:3,bg:'#a459ff',title:'ULTRA EGO'}
  ]
 }
 const pics=[...trees.goku,...trees.vegeta].map((s,i)=>layer('cbP cbP_'+i,sprite(s.sheet,s.idx,34,14,322),'opacity="0"')).join('')
 const $=ui(root,
  layer('cbCard',at(32,38,rect(12,14,552,334,K)+rect(0,0,552,334,W,'stroke="#100f12" stroke-width="6"')+
   rect(10,10,532,46,K)+txt(26,40,'EVOLUTION BREADCRUMB TRAIL',21,Y)+
   txt(28,286,'STAGE 2/4 · BASE GOKU',28,K,'cbStatTitle')+
   txt(28,320,'Click any ancestor pill or swap bloodline',17,R,'m')))+
  layer('cbHero',at(598,12,layer('cbStar',star(188,196,166,Y,10))+
   cir(188,196,144,W,'class="cbBg" stroke="#100f12" stroke-width="6"')+
   clip(cir(188,196,138),cir(188,196,138,dots)+pics)))+
  layer('cbTag',label(692,14,'PEAK FORM!',210,-8)),
  '<div class="shika-crb-wrap">'+
   '<div class="shika-crb-lines" role="group" aria-label="Bloodline">'+
    '<button class="shika-crb-ln" data-l="goku" aria-pressed="true">GOKU LINE</button>'+
    '<button class="shika-crb-ln" data-l="vegeta" aria-pressed="false">VEGETA LINE</button>'+
   '</div>'+
   '<nav class="shika-crb-nav" aria-label="Transformation breadcrumb"></nav>'+
  '</div>')
 const lnBtns=[...root.querySelectorAll('.shika-crb-ln')],navEl=$('.shika-crb-nav'),tEl=$('.cbStatTitle'),bg=$('.cbBg'),cStar=$('.cbStar path'),tag=$('.cbTag'),hero=$('.cbHero')
 function draw(silent=false){
  const list=trees[crumbVal.line]||trees.goku,sIdx=clamp(crumbVal.step,0,3),cur=list[sIdx]
  const flatIdx=(crumbVal.line==='vegeta'?4:0)+sIdx
  lnBtns.forEach(b=>b.setAttribute('aria-pressed',b.dataset.l===crumbVal.line))
  navEl.innerHTML=list.map((it,i)=>(i?'<span class="shika-crb-sep">/</span>':'')+
   '<button class="shika-crb-step" data-i="'+i+'" aria-current="'+(i===sIdx?'step':'false')+'">'+it.lbl+'</button>').join('')
  navEl.querySelectorAll('.shika-crb-step').forEach(b=>b.onclick=()=>{
   crumbVal={...crumbVal,step:+b.dataset.i};stamp(b);punch(hero,340);cue('crumbStep',.54);draw()
   announce($,'Path '+trees[crumbVal.line].map(x=>x.lbl).slice(0,crumbVal.step+1).join(' / '))
  })
  for(let k=0;k<8;k++){const el=$('.cbP_'+k);if(el)el.style.opacity=k===flatIdx?'1':'0'}
  tEl.textContent='TIER '+(sIdx+1)+'/4 · '+cur.title
  bg.setAttribute('fill',cur.bg);cStar.setAttribute('fill',sIdx===3?R:cur.bg)
  tag.style.opacity=sIdx===3?'1':'0'
  if(!silent){changed(root,{...crumbVal});if(sIdx===3)fold(root,[[580,90,8],[920,200,32],[580,340,8]])}
 }
 lnBtns.forEach(b=>b.onclick=()=>{crumbVal={line:b.dataset.l,step:crumbVal.step};stamp(b);punch(hero,320);cue('crumbStep',.5);draw();announce($,'Bloodline switched to '+b.dataset.l.toUpperCase())})
 draw(true)
 return ()=>{}
}

let diffState={split:false,applied:false}
function diff(root){
 const $=ui(root,
  layer('dfCard',at(32,34,rect(12,14,552,340,K)+rect(0,0,552,340,W,'stroke="#100f12" stroke-width="6"')+
   rect(10,10,532,46,K)+txt(26,40,'POWER-PATCH GIT DIFF',21,Y)))+
  layer('dfHero',at(598,12,layer('dfStar',star(188,196,166,Y,10))+
   layer('dfBase',sprite('villains',0,16,12,338))+
   layer('dfGold',sprite('villains',1,16,12,338),'opacity="0"')))+
  layer('dfTag',label(692,14,'GOLDEN!',200,-8)),
  '<div class="shika-dif-wrap">'+
   '<div class="shika-dif-code"></div>'+
   '<div class="shika-dif-acts">'+
    '<button class="shika-dif-mode" aria-pressed="false">SPLIT VIEW</button>'+
    '<button class="btn shika-dif-go">APPLY PATCH</button>'+
   '</div>'+
  '</div>')
 const codeEl=$('.shika-dif-code'),mBtn=$('.shika-dif-mode'),goBtn=$('.shika-dif-go'),bEl=$('.dfBase'),gEl=$('.dfGold'),starEl=$('.dfStar path'),tag=$('.dfTag'),hero=$('.dfHero')
 function draw(silent=false){
  mBtn.setAttribute('aria-pressed',diffState.split)
  mBtn.textContent=diffState.split?'UNIFIED VIEW':'SPLIT VIEW'
  if(diffState.applied){
   codeEl.innerHTML='<div class="shika-dif-ok">'+tz('check',13)+' COMMIT: goldenForm: true</div><div class="shika-dif-ok">'+tz('check',13)+' COMMIT: powerLevel: "OVER 99,999+"</div>'
  }else if(diffState.split){
   codeEl.innerHTML='<div class="shika-dif-grid"><span class="dRem">- form: "FINAL"</span><span class="dAdd">+ form: "GOLDEN"</span><span class="dRem">- bp: "9,000"</span><span class="dAdd">+ bp: "99,999+"</span></div>'
  }else{
   codeEl.innerHTML='<div class="dRem">- form: "FINAL" · bp: "9,000"</div><div class="dAdd">+ form: "GOLDEN" · bp: "99,999+"</div>'
  }
  bEl.style.opacity=diffState.applied?'0':'1';gEl.style.opacity=diffState.applied?'1':'0'
  starEl.setAttribute('fill',diffState.applied?Y:'#dad4cc')
  tag.style.opacity=diffState.applied?'1':'0'
  goBtn.textContent=diffState.applied?'REVERT PATCH':'APPLY PATCH'
  goBtn.style.background=diffState.applied?'var(--paper)':'var(--yellow)'
  if(!silent)changed(root,{...diffState})
 }
 mBtn.onclick=()=>{diffState={...diffState,split:!diffState.split};stamp(mBtn);cue('modeSwitch',.45);draw()}
 goBtn.onclick=()=>{
  diffState={...diffState,applied:!diffState.applied}
  stamp(goBtn);punch(hero,360)
  if(diffState.applied){fold(root,[[580,90,8],[920,200,32],[580,340,8]]);cue('patchApply',.6);announce($,'Patch applied — Golden Frieza unlocked!')}
  else{cue('drawerShut',.45);announce($,'Reverted to Final Form Frieza')}
  draw()
 }
 draw(true)
 return ()=>{}
}

let checklistVal=['kaioken','ssj']
function checklist(root){
 const tasks=[
  {id:'kaioken',lbl:'LEARN KAIO-KEN ×20'},
  {id:'ssj',lbl:'AWAKEN SUPER SAIYAN'},
  {id:'grav',lbl:'SURVIVE 500G CHAMBER'},
  {id:'ui',lbl:'UNLOCK ULTRA INSTINCT'}
 ]
 const forms=[
  sprite('legends',0,18,12,332),
  sprite('aura',1,16,8,342),
  sprite('aura',0,16,8,342),
  sprite('heroes-z2',1,12,4,350),
  sprite('aura',3,16,8,342)
 ]
 const $=ui(root,
  layer('chkCard',at(32,34,rect(12,14,552,342,K)+rect(0,0,552,342,W,'stroke="#100f12" stroke-width="6"')+
   rect(10,10,532,46,K)+txt(26,40,'SAIYAN MASTERY TRIALS',21,Y)+
   txt(512,40,'2/4',21,Y,'chkProg m','end')))+
  layer('chkHero',at(598,12,layer('ckStar',star(188,196,166,Y,10))+
   forms.map((f,i)=>layer('ckF_'+i,f,'opacity="0"')).join('')))+
  layer('ckTag',label(692,14,'MASTERED!',210,-8)),
  '<div class="shika-chk-wrap">'+
   '<button class="shika-chk-all" aria-checked="mixed">[-] SELECT ALL TRIALS (2/4)</button>'+
   '<div class="shika-chk-rows"></div>'+
  '</div>')
 const allBtn=$('.shika-chk-all'),rowsEl=$('.shika-chk-rows'),progEl=$('.chkProg'),starEl=$('.ckStar path'),tag=$('.ckTag'),hero=$('.chkHero')
 function draw(silent=false){
  const n=checklistVal.length
  progEl.textContent=n+'/4'
  allBtn.setAttribute('aria-checked',n===4?'true':n===0?'false':'mixed')
  allBtn.innerHTML=(n===4?tz('check',13)+' ALL MASTERED (4/4)':n===0?'[ ] CHECK ALL TRIALS (0/4)':'[-] SELECT ALL TRIALS ('+n+'/4)')
  rowsEl.innerHTML=tasks.map(t=>{
   const on=checklistVal.includes(t.id)
   return '<button class="shika-chk-item" role="checkbox" data-id="'+t.id+'" aria-checked="'+on+'">'+(on?tz('check',12):'<svg class="tzIco" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="3"/></svg>')+' '+t.lbl+'</button>'
  }).join('')
  rowsEl.querySelectorAll('.shika-chk-item').forEach(b=>b.onclick=()=>{
   const id=b.dataset.id
   checklistVal=checklistVal.includes(id)?checklistVal.filter(x=>x!==id):[...checklistVal,id]
   stamp(b);punch(hero,320);cue(checklistVal.length===4?'allClear':'checkTick',.55);draw()
   announce($,'Completed '+checklistVal.length+'/4 trials')
  })
  for(let k=0;k<5;k++){const el=$('.ckF_'+k);if(el)el.style.opacity=k===n?'1':'0'}
  starEl.setAttribute('fill',['#dad4cc',R,Y,'#ff9d2e','#c7dcff'][n])
  tag.style.opacity=n===4?'1':'0'
  if(!silent){changed(root,[...checklistVal]);if(n===4)fold(root,[[580,90,8],[920,200,32],[580,340,8]])}
 }
 allBtn.onclick=()=>{
  checklistVal=checklistVal.length===4?[]:tasks.map(t=>t.id)
  stamp(allBtn);punch(hero,350);cue(checklistVal.length===4?'allClear':'drawerShut',.58);draw()
  announce($,checklistVal.length===4?'All 4 trials mastered — Ultra Instinct!':'Trials cleared to Kid Goku')
 }
 draw(true)
 return ()=>{}
}

let patternVal=[0,1,2,4,6]
function pattern(root){
 const pts=Array.from({length:9},(_,i)=>[(i%3)*108+157,Math.floor(i/3)*86+128])
 const $=ui(root,
  layer('ptBoard',at(34,32,rect(12,14,504,352,K)+rect(0,0,504,352,W,'stroke="#100f12" stroke-width="6"')+
   rect(10,10,484,44,K)+txt(26,39,'3×3 MAJIN SEAL LOCK',21,Y)))+
  layer('ptWeb',path('','none',R,9,'class="ptLine" stroke-linecap="round" stroke-linejoin="round"'))+
  layer('ptHero',at(554,14,layer('ptStar',star(200,196,174,Y,10))+
   layer('pt0',sprite3('buu',0,66,34,274,284))+
   layer('pt1',sprite3('buu',1,66,34,274,284),'opacity="0"')+
   layer('pt2',sprite3('buu',2,66,34,274,284),'opacity="0"')))+
  layer('ptTag',label(692,14,'UNCHAINED!',210,-8)),
  '<div class="shika-pat-grid" role="group" aria-label="Pattern nodes">'+
   Array.from({length:9},(_,i)=>'<button class="shika-pat-dot" data-n="'+i+'">'+(i+1)+'</button>').join('')+
  '</div>'+
  '<div class="shika-pat-acts">'+
   '<button class="shika-pat-btn ptZ">Z-SIGIL '+tz('sparkles',13)+'</button>'+
   '<button class="shika-pat-btn ptClear">CLEAR '+tz('undo',13)+'</button>'+
  '</div>')
 const ln=$('.ptLine'),dotsEl=[...root.querySelectorAll('.shika-pat-dot')],hero=$('.ptHero'),pStar=$('.ptStar path'),tag=$('.ptTag')
 const bEls=[$('.pt0'),$('.pt1'),$('.pt2')]
 function draw(silent=false){
  const n=patternVal.length
  const dStr=n>1?'M'+patternVal.map(i=>pts[i][0]+' '+pts[i][1]).join(' L'):''
  ln.setAttribute('d',dStr)
  dotsEl.forEach(d=>d.setAttribute('aria-pressed',patternVal.includes(+d.dataset.n)))
  const tier=n>=5?2:n>=3?1:0
  bEls.forEach((b,k)=>b.style.opacity=k===tier?'1':'0')
  pStar.setAttribute('fill',['#ff94d4','#ff52a8',R][tier])
  tag.style.opacity=tier===2?'1':'0'
  if(!silent)changed(root,[...patternVal])
 }
 dotsEl.forEach(d=>d.onclick=()=>{
  const id=+d.dataset.n
  patternVal=patternVal.includes(id)?patternVal.filter(k=>k!==id):[...patternVal,id]
  stamp(d);punch(hero,300);cue('nodeZap',.52,.85+patternVal.length*.08,'pat');draw()
  announce($,'Seal nodes '+patternVal.length+'/9 — '+(patternVal.length>=5?'Kid Buu Unchained!':patternVal.length>=3?'Super Buu!':'Innocent Buu'))
 })
 $('.ptZ').onclick=()=>{patternVal=[0,1,2,4,6,7,8];stamp($('.ptZ'));punch(hero,360);fold(root,[[530,90,8],[920,200,32],[530,340,8]]);cue('allClear',.6);draw();announce($,'Z-Sigil locked — Kid Buu Unchained!')}
 $('.ptClear').onclick=()=>{patternVal=[];stamp($('.ptClear'));cue('drawerShut',.46);draw();announce($,'Pattern cleared — Innocent Buu')}
 draw(true)
 return ()=>{}
}

let mixerVal={bass:45,mid:50,treble:40}
function mixer(root){
 const presets={chill:{bass:30,mid:45,treble:35},rock:{bass:70,mid:60,treble:65},over:{bass:100,mid:95,treble:100}}
 const $=ui(root,
  layer('mxDeck',at(32,30,rect(12,14,552,352,K)+rect(0,0,552,352,W,'stroke="#100f12" stroke-width="6"')+
   rect(10,10,532,46,K)+txt(26,40,'KAME HOUSE 3-BAND EQ',21,Y)+
   rect(424,18,104,30,R,'class="mxDbBg" rx="4"')+txt(476,40,'135 DB',19,W,'mxDb m','middle')+
   rect(24,68,504,104,'#141218','stroke="#100f12" stroke-width="4"')+
   rep(12,i=>rect(38+i*40,152,28,10,'#18f09c','class="mxEqBar" rx="2"'))) )+
  layer('mxHero',at(598,14,layer('mxStar',star(188,196,174,Y,12))+
   cir(188,196,154,'#e8e2d5','class="mxBg" stroke="#100f12" stroke-width="6"')+
   cir(188,196,164,'none','class="mxRing" stroke="#ed0623" stroke-width="4" stroke-dasharray="18 10" opacity="0"')+
   clip(cir(188,196,148),cir(188,196,148,dots)+
    layer('mx0',sprite('masters',0,20,16,336))+
    layer('mx1',sprite('masters',1,16,10,344),'opacity="0"')+
    layer('mx2',sprite('universe-top',0,12,6,354),'opacity="0"'))+
   tzArt('lightning-bolt',304,16,48,12,Y)))+
  layer('mxTag',label(692,16,'MAX BASS!',210,-8)),
  '<div class="shika-mix-wrap">'+
   '<div class="shika-mix-sliders">'+
    ['bass','mid','treble'].map(k=>'<label class="shika-mix-row"><span>'+k.toUpperCase()+'</span><input class="shika-mix-rng" type="range" min="0" max="100" data-b="'+k+'" value="'+mixerVal[k]+'"><em>'+mixerVal[k]+'</em></label>').join('')+
   '</div>'+
   '<div class="shika-mix-pres">'+
    [['chill','CHILL'],['rock','ROCK'],['over','OVERDRIVE']].map(([id,lbl])=>'<button class="shika-mix-p" data-p="'+id+'">'+(id==='over'?tz('sparkles',12)+' ':'')+lbl+'</button>').join('')+
   '</div>'+
  '</div>')
 const bars=[...root.querySelectorAll('.mxEqBar')],rngs=[...root.querySelectorAll('.shika-mix-rng')],pres=[...root.querySelectorAll('.shika-mix-p')],vals=[...root.querySelectorAll('.shika-mix-row em')]
 const dbTxt=$('.mxDb'),dbBg=$('.mxDbBg'),starEl=$('.mxStar path'),bg=$('.mxBg'),ring=$('.mxRing'),tag=$('.mxTag'),hero=$('.mxHero'),fEls=[$('.mx0'),$('.mx1'),$('.mx2')]
 let lastE=0
 function draw(silent=false){
  const {bass,mid,treble}=mixerVal
  const sum=bass+mid+treble
  dbTxt.textContent=sum+' DB'
  dbBg.setAttribute('fill',sum>=230?R:sum>=165?'#ff8c2e':'#18f09c')
  dbTxt.setAttribute('fill',sum>=230?W:K)
  bars.forEach((b,i)=>{
   const src=i<4?bass:i<8?mid:treble
   const h=Math.max(8,Math.round(src*(0.65+(i%2)*0.32)*0.78))
   b.setAttribute('y',162-h);b.setAttribute('height',h)
   b.setAttribute('fill',sum>=230?R:sum>=165?Y:'#18f09c')
  })
  rngs.forEach((r,k)=>{const v=mixerVal[r.dataset.b];r.value=v;vals[k].textContent=v})
  const tier=sum>=230?2:sum>=165?1:0
  fEls.forEach((f,k)=>f.style.opacity=k===tier?'1':'0')
  bg.setAttribute('fill',['#f5ecd2','#ffe030','#ff8c2e'][tier])
  starEl.setAttribute('fill',['#ffe030','#ff9d2e',R][tier])
  ring.setAttribute('opacity',tier>=1?'1':'0')
  tag.style.opacity=tier===2?'1':'0'
  pres.forEach(p=>p.setAttribute('aria-pressed',JSON.stringify(presets[p.dataset.p])===JSON.stringify(mixerVal)))
  if(!silent){
   changed(root,{...mixerVal})
   const n=performance.now()
   if(n-lastE>70){lastE=n;cue('eqSlide',.38,.8+sum/450,'mx')}
  }
 }
 rngs.forEach(r=>r.oninput=()=>{mixerVal={...mixerVal,[r.dataset.b]:+r.value};draw()})
 pres.forEach(p=>p.onclick=()=>{
  mixerVal={...presets[p.dataset.p]}
  stamp(p);punch(hero,340)
  if(p.dataset.p==='over'){fold(root,[[580,90,8],[920,200,32],[580,340,8]]);cue('beamExplosion',.56)}
  else cue('modeSwitch',.48)
  draw();announce($,'EQ preset '+p.dataset.p.toUpperCase())
 })
 draw(true)
 return ()=>{}
}

let unboxState={taps:0,rarity:0}
function unbox(root){
 const drops=[
  {name:'GOGETA BLUE',tier:'LR ★',sheet:'legends-z2',idx:0,bg:'#4cd4ff'},
  {name:'GOHAN BEAST',tier:'SSR+',sheet:'legends-z2',idx:1,bg:'#ff2e88'},
  {name:'ORANGE PICCOLO',tier:'SSR+',sheet:'legends-z2',idx:2,bg:'#ff8c2e'},
  {name:'ULTRA EGO',tier:'UR ★',sheet:'legends-z2',idx:3,bg:'#a459ff'},
  {name:'FULL JIREN',tier:'LR ★',sheet:'universe-top',idx:0,bg:R}
 ]
 const ssrPics=drops.map((d,i)=>layer('ubSSR_'+i,
  rect(44,34,296,320,W,'stroke="#100f12" stroke-width="6"')+
  rect(56,46,272,240,d.bg,'stroke="#100f12" stroke-width="4"')+
  rect(56,46,272,240,dots)+
  sprite(d.sheet,d.idx,46,34,292)+
  rect(56,288,272,54,K)+
  txt(192,324,d.name,24,Y,'','middle')+
  at(48,38,rect(0,0,76,34,R)+txt(38,24,d.tier.replace(' ★',''),18,W,'','middle')),'opacity="0"')).join('')
 const $=ui(root,
  layer('ubBox',at(32,30,rect(12,14,528,352,K)+rect(0,0,528,352,W,'stroke="#100f12" stroke-width="6"')+
   rect(10,10,508,46,K)+txt(28,41,'SSR MYSTERY CAPSULE CRATE',20,Y)+
   txt(28,90,'INTEGRITY: 100% SEALED',24,K,'ubStatTitle')+
   rect(28,104,472,26,'#dad4cc','stroke="#100f12" stroke-width="4"')+
   rect(32,108,464,18,'#18f09c','class="ubMeter" rx="2"')+
   txt(28,154,'TAP 3X TO SHATTER SHELL & PULL SSR!',19,R,'ubHint mk')+
   rep(3,i=>rect(28+i*158,168,150,32,Y,'class="ubPip'+i+'" stroke="#100f12" stroke-width="3" rx="3"')+txt(103+i*158,190,['CRACK 1','FRACTURE 2','BURST 3'][i],16,K,'','middle'))) )+
  layer('ubHero',at(578,12,layer('ubStar',star(192,196,174,Y,12))+
   layer('ubSealed',
    cir(192,196,150,'#f2ede2','class="ubShellBg" stroke="#100f12" stroke-width="6"')+
    cir(192,196,150,dots)+
    sprite('props-plus',1,56,64,272))+
   layer('ubCrack1',line('M160 112L204 166L172 212',Y,7)+line('M220 120L192 172',W,4),'opacity="0"')+
   layer('ubCrack2',line('M140 124L228 196L156 268',R,9)+line('M250 116L176 204L244 274',Y,6),'opacity="0"')+
   ssrPics+
   tzArt('trophy',312,18,52,-8,Y)))+
  layer('ubTag',label(692,14,'SSR PULL!',200,-8)),
  '<button class="btn ubTap" style="left:6.8%;top:51.5%;font-size:2.25cqw;padding:.75cqw 1.4cqw">TAP TO CRACK (0/3)</button>'+
  '<button class="btn ubReset" hidden style="left:34%;top:51.5%;background:var(--paper);font-size:2.15cqw;padding:.75cqw 1.3cqw">NEW CAPSULE</button>')
 const meter=$('.ubMeter'),title=$('.ubStatTitle'),hint=$('.ubHint'),sealed=$('.ubSealed'),shellBg=$('.ubShellBg'),c1=$('.ubCrack1'),c2=$('.ubCrack2'),ubStar=$('.ubStar path'),tag=$('.ubTag'),hero=$('.ubHero')
 const tapBtn=$('.ubTap'),rstBtn=$('.ubReset'),pips=[$('.ubPip0'),$('.ubPip1'),$('.ubPip2')]
 function draw(silent=false){
  const t=unboxState.taps,open=t>=3
  const left=Math.max(0,3-t)
  meter.setAttribute('width',Math.max(6,Math.round((left/3)*464)))
  meter.setAttribute('fill',t===2?R:t===1?Y:'#18f09c')
  shellBg.setAttribute('fill',t===2?'#ffccd2':t===1?'#fff2ad':'#f2ede2')
  c1.style.opacity=t>=1&&!open?'1':'0';c2.style.opacity=t>=2&&!open?'1':'0'
  pips.forEach((p,k)=>p.setAttribute('fill',k<t?(k===2?R:Y):'#dad4cc'))
  sealed.style.opacity=open?'0':'1'
  drops.forEach((_,k)=>{const el=$('.ubSSR_'+k);if(el)el.style.opacity=open&&k===unboxState.rarity?'1':'0'})
  const pick=drops[unboxState.rarity]
  title.textContent=open?('PULLED: '+pick.name+'!'):t===2?'CRITICAL CRACKS · 1 MORE!':t===1?'SHELL CRACKING...':'INTEGRITY: 100% SEALED'
  hint.textContent=open?'SSR COLLECTOR CARD UNLOCKED!':'TAP 3X TO SHATTER SHELL & PULL SSR!'
  ubStar.setAttribute('fill',open?pick.bg:t===2?R:Y)
  tag.style.opacity=open?'1':'0'
  tapBtn.hidden=open;rstBtn.hidden=!open
  tapBtn.textContent='TAP TO CRACK ('+t+'/3)'
  if(!silent)changed(root,{...unboxState})
 }
 tapBtn.onclick=()=>{
  if(unboxState.taps>=3)return
  const nt=unboxState.taps+1
  unboxState={taps:nt,rarity:nt>=3?(unboxState.rarity+1)%drops.length:unboxState.rarity}
  stamp(tapBtn);punch(hero,360)
  if(nt>=3){fold(root,[[550,80,8],[920,200,32],[550,350,8]]);cue('capsuleBurst',.64);announce($,'SSR Unlocked: '+drops[unboxState.rarity].name+'!')}
  else{cue('capsuleCrack',.56);announce($,'Capsule cracking ('+nt+'/3)...')}
  draw()
 }
 rstBtn.onclick=()=>{unboxState={...unboxState,taps:0};stamp(rstBtn);cue('drawerShut',.48);draw();announce($,'Fresh Mystery Capsule loaded')}
 draw(true)
 return ()=>{}
}
