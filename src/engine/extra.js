let searchState={query:'',scope:'all'}
function search(root){
 const host=root.getRootNode().host
 const placeholder=host?.getAttribute('placeholder')||'Search fighters or gear...'
 const scopeNames=['all','cast','gear'],scopeLabels=['ALL','CAST','GEAR']
 let blips=rep(5,i=>{
  const a=i*1.28+.4,d=28+i*12
  return cir((Math.cos(a)*d).toFixed(1),(Math.sin(a)*d).toFixed(1),6.5,Y,'class="blip blip'+i+'" opacity="0"')
 })
 const $=ui(root,
  layer('scoutCard',at(46,8,clip(rect(0,0,280,224),star(140,124,132,R,8)+sprite('cast-plus',0,6,8,266)+
   at(134,124,layer('visor',rect(-34,-14,68,26,'#18f09c','opacity="0" rx="4" stroke="#100f12" stroke-width="3"')+
    line('M-24 -1H24M0 -10V8',K,2)),-6))))+
  layer('radarProp',at(824,210,cir(6,8,154,K)+cir(0,0,154,W,'stroke="#100f12" stroke-width="6"')+
   cir(0,0,132,'#c7f7ce','stroke="#100f12" stroke-width="4"')+
   line('M-130 0H130M0 -130V130M-92 -92H92V92H-92Z','#100f122a',2.5)+
   sprite('props-plus',0,-126,-132,252)+
   layer('sweep',path('M0 0L84 -28A88 88 0 0 1 84 28Z',Y,'none',0),'opacity=".42"')+blips))+
  layer('matchTag',at(332,36,rect(8,10,308,64)+rect(0,0,308,64,K,'stroke="#100f12" stroke-width="5"')+
   txt(154,44,'RADAR READY',32,Y,'matchTxt','middle'),-2))+
  at(38,210,rect(10,12,620,118)+rect(0,0,620,118,W,'stroke="#100f12" stroke-width="6"')+
   rect(14,14,16,90,R),-2),
  '<input type="search" class="shika-search-input" aria-label="Search Dragon Radar" placeholder="'+placeholder.replaceAll('"','&quot;')+'" style="left:6.8%;top:42.2%;width:43.5%;height:19%;transform:rotate(-2deg)">'+
  '<button class="btn shika-clear" hidden aria-label="Clear search" style="left:50.5%;top:44%">CLEAR ×</button>'+
  '<div class="shika-scopes" role="group" aria-label="Search scope" style="left:11%;top:69.5%;width:46%">'+
   scopeNames.map((n,i)=>'<button class="shika-scope" data-scope="'+n+'" aria-pressed="'+(searchState.scope===n)+'">'+scopeLabels[i]+'</button>').join('')+
  '</div>')
 const input=$('.shika-search-input'),clearBtn=$('.shika-clear'),scopes=[...root.querySelectorAll('.shika-scope')]
 const matchTxt=$('.matchTxt'),visor=$('.visor'),radar=$('.radarProp'),dotsList=[...root.querySelectorAll('.blip')]
 input.value=searchState.query
 function sync(silent=false){
  const q=searchState.query.trim(),has=q.length>0,nonAll=searchState.scope!=='all'
  const count=has?((q.length*3+searchState.scope.length)%7)+1:0
  clearBtn.hidden=!has
  root.classList.toggle('scanning',has||nonAll)
  visor.style.opacity=has||nonAll?'.85':'0'
  matchTxt.textContent=has?count+' TARGET'+(count===1?'':'S'):nonAll?searchState.scope.toUpperCase()+' MODE':'RADAR READY'
  dotsList.forEach((el,i)=>el.setAttribute('opacity',has&&i<count?'1':'0'))
  if(!silent){
   changed(root,{query:searchState.query,scope:searchState.scope})
   announce($,has?count+' targets matched for '+q:'')
  }
 }
 input.oninput=()=>{
  searchState.query=input.value
  sync();cue('radarPing',.34,1+.04*(input.value.length%5),'radar')
 }
 input.onkeydown=e=>{if(e.key==='Escape'&&searchState.query){e.preventDefault();clearBtn.click()}}
 clearBtn.onclick=()=>{
  searchState.query='';input.value='';input.focus()
  punch(radar,380);fold(root,[[760,310,8],[190,260,36],[780,120,8]],true,460)
  sync();cue('radarClear',.48)
 }
 scopes.forEach(btn=>btn.onclick=()=>{
  const next=btn.dataset.scope
  if(next===searchState.scope)return
  searchState.scope=next
  scopes.forEach(b=>b.setAttribute('aria-pressed',b===btn))
  punch($('.scoutCard'),320);stamp(btn);sync();cue('radarPing',.42,1.1,'radar')
 })
 sync(true)
 return ()=>{root.classList.remove('scanning')}
}

let senzuCount=3
function stepper(root){
 const host=root.getRootNode().host
 const min=host?.hasAttribute('min')?+host.getAttribute('min'):1
 const max=host?.hasAttribute('max')?+host.getAttribute('max'):10
 const startVal=host?.hasAttribute('value')?clamp(+host.getAttribute('value'),min,max):clamp(senzuCount,min,max)
 senzuCount=startVal
 const beanSlots=rep(max-min+1,i=>{
  const a=(i-(max-min)/2)*.21,bx=610+Math.sin(a)*174,by=148-Math.cos(a)*54
  return at(bx,by,'<g class="bean bean'+i+'"><ellipse cx="0" cy="0" rx="18" ry="12" fill="#7be038" stroke="#100f12" stroke-width="4"/><path d="M-8 -3Q0 -8 8 -2" fill="none" stroke="#faf6eb" stroke-width="2.5"/></g>',(i*29-40)%45)
 })
 const $=ui(root,
  layer('krillin',at(194,218,cir(8,10,148,K)+cir(0,0,148,Y,'stroke="#100f12" stroke-width="6"')+
   cir(0,0,128,R)+cir(0,0,128,dots)+
   clip(cir(0,0,124)+rect(-150,-220,300,220),sprite('cast-plus',1,-148,-178,300))))+
  layer('pouch',at(776,34,star(102,112,96,Y,16)+sprite('props-plus',3,6,14,198),6))+
  layer('beans',beanSlots)+
  at(356,222,rect(10,12,424,158)+rect(0,0,424,158,W,'stroke="#100f12" stroke-width="6"')+
   rect(14,14,102,130,Y,'stroke="#100f12" stroke-width="4"')+txt(65,98,'−',66,K,'mTxt','middle')+
   rect(126,14,172,130,K)+txt(212,96,two(senzuCount),76,Y,'countTxt','middle')+txt(212,124,'SENZU PACK',15,W,'m','middle')+
   rect(134,132,156,7,'#38333a')+rect(134,132,156,7,R,'class="fillBar"')+
   rect(308,14,102,130,R,'stroke="#100f12" stroke-width="4"')+txt(359,100,'+',66,W,'pTxt','middle'),-2),
  hit('minus','Decrease Senzu count',370,234,102,132)+
  '<button class="hit scrub" role="spinbutton" aria-label="Senzu quantity" aria-valuemin="'+min+'" aria-valuemax="'+max+'" aria-valuenow="'+senzuCount+'" style="left:48.2%;top:46%;width:17.2%;height:26%"></button>'+
  hit('plus','Increase Senzu count',664,234,102,132))
 const minus=$('.minus'),plus=$('.plus'),scrub=$('.scrub'),countTxt=$('.countTxt'),fill=$('.fillBar'),hero=$('.krillin'),bag=$('.pouch')
 const beans=[...root.querySelectorAll('.bean')]
 let origin=senzuCount
 function draw(v,silent=false){
  const prev=senzuCount
  senzuCount=clamp(Math.round(v),min,max)
  const ratio=(senzuCount-min)/Math.max(1,max-min)
  countTxt.textContent=two(senzuCount)
  fill.setAttribute('width',Math.max(8,156*ratio))
  scrub.setAttribute('aria-valuenow',senzuCount)
  beans.forEach((b,i)=>{
   const on=i<senzuCount-min+1
   b.style.opacity=on?'1':'.16'
   b.style.scale=on?'1':'.72'
  })
  minus.disabled=senzuCount<=min
  plus.disabled=senzuCount>=max
  if(!silent&&prev!==senzuCount){
   const dir=senzuCount>prev?1:-1
   changed(root,senzuCount)
   announce($,senzuCount+' Senzu beans selected')
   punch(hero,310);action(bag,[[0],[.35,0,-8*dir,5*dir,1.08,.94],rest],280)
   const activeBean=beans[senzuCount-min]
   if(activeBean)stamp(activeBean)
   cue(dir>0?'beanUp':'beanDown',.5,.88+ratio*.24,'senzu')
  }
 }
 minus.onclick=()=>{draw(senzuCount-1);stamp(minus)}
 plus.onclick=()=>{draw(senzuCount+1);stamp(plus)}
 scrub.onkeydown=e=>{
  const d={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1,Home:-max,End:max}[e.key]
  if(!d)return
  e.preventDefault();draw(senzuCount+d)
 }
 grab(scrub,{
  start(){origin=senzuCount},
  move(dx){draw(origin+Math.round(dx*1000/(root.clientWidth*36)))},
  tap(){draw(senzuCount<max?senzuCount+1:min)}
 })
 draw(senzuCount,true)
 return ()=>{}
}

let droppedFile=null
function upload(root){
 const host=root.getRootNode().host
 const accept=host?.getAttribute('accept')||''
 const puffs=rep(6,i=>{
  const a=i*Math.PI/3
  return cir((Math.cos(a)*76).toFixed(1),(Math.sin(a)*50).toFixed(1),34,i%2?W:Y,'stroke="#100f12" stroke-width="5"')
 })
 const $=ui(root,
  layer('dropCard',at(154,68,rect(12,12,776,342)+rect(0,0,776,342,W,'stroke="#100f12" stroke-width="6"')+
   layer('zoneBg',rect(20,20,736,302,'#eef5ff','stroke="#100f12" stroke-width="4" stroke-dasharray="18 10"'))+
   layer('idleZone',at(296,24,sprite('props-plus',1,-8,0,204))+
    at(146,244,rect(0,0,484,56,K)+txt(242,36,'DROP FILE OR CLICK CAPSULE #09',25,Y,'','middle')))+
   layer('loadedZone',rect(26,26,724,200,R)+rect(26,26,724,200,dots)+
    rect(44,44,688,164,W,'stroke="#100f12" stroke-width="5"')+
    at(56,54,sprite('props-plus',1,0,0,126))+
    txt(206,94,'CAPSULE LOADED',22,R,'m')+
    txt(206,144,'FILENAME.PNG',42,K,'fileName')+
    txt(206,182,'0 KB',22,K,'fileMeta m')),-2))+
  layer('bulma',at(144,142,cir(6,8,112,K)+cir(0,0,112,W,'stroke="#100f12" stroke-width="6"')+
   cir(0,0,96,Y,'stroke="#100f12" stroke-width="4"')+cir(0,0,96,dots)+
   clip(cir(0,0,92)+rect(-120,-160,240,160),sprite('cast-plus',2,-112,-104,218))))+
  at(552,226,layer('poof',puffs)),
  '<button class="hit drop" aria-label="Drop a file here or click to browse" style="left:16%;top:13%;width:77%;height:67%"></button>'+
  '<button class="btn eject" hidden aria-label="Eject uploaded file" style="left:71%;top:62%">EJECT ×</button>'+
  '<input class="shika-file" type="file" '+(accept?'accept="'+accept.replaceAll('"','&quot;')+'" ':'')+'hidden>')
 const fileInput=$('.shika-file'),dropBtn=$('.drop'),ejectBtn=$('.eject'),idle=$('.idleZone'),loaded=$('.loadedZone'),bg=$('.zoneBg rect'),nameTxt=$('.fileName'),metaTxt=$('.fileMeta'),poof=$('.poof')
 poof.style.opacity='0'
 const fmtSize=b=>b>=1048576?(b/1048576).toFixed(1)+' MB':Math.max(1,Math.round(b/1024))+' KB'
 function renderFile(f,silent=false){
  if(f){
   const clean=f.name.length>18?f.name.slice(0,14)+'...'+f.name.slice(-4):f.name
   nameTxt.textContent=clean.toUpperCase()
   metaTxt.textContent=fmtSize(f.size)+' · '+(f.type?f.type.split('/').pop().toUpperCase():'FILE')
   const payload={name:f.name,size:f.size,type:f.type}
   Object.defineProperty(payload,'file',{value:f})
   droppedFile=payload
  }else{
   droppedFile=null
  }
  const has=!!droppedFile
  idle.style.opacity=+!has;loaded.style.opacity=+has;ejectBtn.hidden=!has;dropBtn.hidden=has
  if(!silent){
   changed(root,droppedFile)
   announce($,has?'Uploaded '+f.name:'Capsule ejected')
  }
 }
 function acceptFile(f){
  if(!f)return
  bg.setAttribute('fill','#eef5ff')
  renderFile(f)
  punch($('.bulma'),360);punch($('.dropCard'),420)
  fold(root,[[235,95,8],[915,140,22],[240,360,8]],false,480)
  action(poof,[[0,0,0,0,.3,.3,1],[.45,0,0,22,1.35,1.25,.95],[1,0,0,40,1.65,1.65,0]],460)
  cue('capsuleDrop',.54)
 }
 dropBtn.onclick=()=>fileInput.click()
 fileInput.onchange=()=>{if(fileInput.files?.[0])acceptFile(fileInput.files[0]);fileInput.value=''}
 for(const ev of ['dragenter','dragover'])dropBtn.addEventListener(ev,e=>{e.preventDefault();bg.setAttribute('fill',Y)})
 dropBtn.addEventListener('dragleave',()=>bg.setAttribute('fill','#eef5ff'))
 dropBtn.addEventListener('drop',e=>{
  e.preventDefault();bg.setAttribute('fill','#eef5ff')
  if(e.dataTransfer?.files?.[0])acceptFile(e.dataTransfer.files[0])
 })
 ejectBtn.onclick=()=>{
  renderFile(null);dropBtn.focus()
  punch($('.dropCard'),340);fold(root,[[915,340,8],[235,210,16],[900,100,8]],true,420)
  cue('capsuleEject',.5)
 }
 renderFile(null,true)
 return ()=>{}
}

let activeTab=0
function tabs(root){
 const host=root.getRootNode().host
 const custom=(host?.getAttribute('options')||'').split(',').map(s=>s.trim()).filter(Boolean)
 const names=custom.length===3?custom:['GOOD BUU','SUPER BUU','KID BUU']
 const cardW=252,gap=18
 const panels=rep(3,i=>at(i*(cardW+gap),0,
  layer('buuCard buuCard'+i,
   rect(8,10,cardW,286)+rect(0,0,cardW,286,W,'stroke="#100f12" stroke-width="5"')+
   rect(10,10,cardW-20,266,R,'class="tint'+i+'"')+rect(10,10,cardW-20,266,dots)+
   sprite3('buu',i,8,10,cardW-16,272)+
   at(12,12,rect(0,0,48,36,K)+txt(24,27,two(i+1),22,Y,'','middle')))))
 const $=ui(root,
  at(104,16,panels)+
  at(96,338,rect(10,12,808,112)+rect(0,0,808,112,W,'stroke="#100f12" stroke-width="6"')+
   layer('pill',rect(10,10,256,92,K)+rect(10,88,256,14,R)),-2),
  '<div role="tablist" aria-label="Choose form" style="position:absolute;left:9.6%;top:66.3%;width:80.8%;height:22%;transform:rotate(-2deg)">'+
   names.map((n,i)=>'<button class="shika-tab-hit" role="tab" aria-selected="'+(i===activeTab)+'" style="left:'+(i*33.33)+'%;top:0;width:33.33%;height:100%">'+n+'</button>').join('')+
  '</div>')
 const buttons=[...root.querySelectorAll('[role=tab]')],pill=$('.pill'),cards=[...root.querySelectorAll('.buuCard')]
 const tabsList=$('[role=tablist]')
 const drawPill=pos=>{
  const x=10+clamp(pos,0,2)*266
  pose(pill,x-10,0)
 }
 const slide=motor(drawPill)
 let cur=activeTab,origin=activeTab
 function selectTab(i,silent=false){
  const next=clamp(Math.round(i),0,2)
  activeTab=next
  buttons.forEach((b,k)=>b.setAttribute('aria-selected',k===next))
  cards.forEach((c,k)=>{
   const on=k===next
   c.style.opacity=on?'1':'.44'
   c.querySelector('.tint'+k).setAttribute('fill',on?Y:R)
  })
  if(!silent){
   slide(cur,next,260);cur=next
   punch(cards[next],340)
   changed(root,next)
   announce($,names[next]+' active')
   cue('formShift',.46,.9+next*.14,'buu')
  }else{
   cur=next;drawPill(next)
  }
 }
 grab(tabsList,{
  start(){slide.stop();origin=cur},
  move(dx){cur=clamp(origin+dx*1000/(root.clientWidth*266),0,2);drawPill(cur)},
  end(cancel,moved){if(!moved)return;selectTab(cancel?activeTab:cur)},
  tap(e){
   const b=e.target.closest('[role=tab]')
   if(b)selectTab(buttons.indexOf(b))
  }
 })
 buttons.forEach((b,i)=>{
  b.onclick=e=>{if(!e.detail)selectTab(i)}
  b.onkeydown=e=>{
   const d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1,Home:-3,End:3}[e.key]
   if(!d)return
   e.preventDefault();const n=clamp(i+d,0,2);selectTab(n);buttons[n].focus()
  }
 })
 selectTab(activeTab,true)
 return slide.stop
}

let wishGranted=false
function confirm(root){
 const host=root.getRootNode().host
 const labelText=(host?.getAttribute('label')||'HOLD TO GRANT').toUpperCase()
 const balls=rep(7,i=>{
  const angle=-Math.PI*.84+i*(Math.PI*.68/6),bx=500+Math.cos(angle)*296,by=274+Math.sin(angle)*214
  return at(bx,by,'<g class="dball dball'+i+'"><circle cx="0" cy="0" r="21" fill="#adaaa3" stroke="#100f12" stroke-width="4.5"/><path d="M0 -10L2.8 -2.8L10 -2.8L3.8 1.8L6.2 9.2L0 4.6L-6.2 9.2L-3.8 1.8L-10 -2.8L-2.8 -2.8Z" fill="#f00624"/></g>')
 })
 const $=ui(root,
  layer('sky',rect(46,24,908,430,K,'rx="4"')+
   layer('bolts',path('M170 48L240 160L205 168L268 270',Y,K,5)+path('M830 58L760 165L795 174L732 272',Y,K,5)),'opacity="0"')+
  layer('cluster',at(344,54,sprite('props-plus',2,0,0,312)))+
  layer('shenron',at(266,8,sprite('cast-plus',3,0,0,464)),'opacity="0"')+
  balls+
  at(222,318,rect(10,12,556,120)+rect(0,0,556,120,W,'stroke="#100f12" stroke-width="6"')+
   rect(10,10,0,100,Y,'class="chargeFill"')+
   txt(288,78,labelText,42,K,'btnTxt','middle'),-2)+
  layer('grantTag',label(64,34,'GRANTED!',228,-8)),
  '<button class="hit wishBtn" aria-label="'+labelText+'" aria-pressed="'+wishGranted+'" style="left:22.2%;top:62.4%;width:55.6%;height:23.5%"></button>')
 const btn=$('.wishBtn'),fill=$('.chargeFill'),btnTxt=$('.btnTxt'),sky=$('.sky'),dragon=$('.shenron'),cluster=$('.cluster'),tag=$('.grantTag'),orbEls=[...root.querySelectorAll('.dball')]
 sky.style.opacity='0';dragon.style.opacity='0';tag.style.opacity='0'
 let p=+wishGranted,litCount=wishGranted?7:0,holding=false,raf,lastTick=0
 const setP=v=>{
  p=clamp(v)
  fill.setAttribute('width',536*p)
  const count=Math.floor(p*7+0.01)
  orbEls.forEach((orb,i)=>{
   const on=i<count
   orb.querySelector('circle').setAttribute('fill',on?Y:'#adaaa3')
   orb.style.scale=on?'1.14':'1'
  })
  if(holding&&count>litCount){
   litCount=count;cue('wishTick',.44,.82+count*.05,'wish')
   if(!reduce.matches)punch(orbEls[count-1],240)
  }
  litCount=count
 }
 const unwind=motor(setP)
 function setGranted(next,silent=false){
  wishGranted=next
  btn.setAttribute('aria-pressed',next)
  sky.style.opacity=next?'.92':'0'
  dragon.style.opacity=next?'1':'0'
  cluster.style.opacity=next?'.22':'1'
  tag.style.opacity=next?'1':'0'
  btnTxt.textContent=next?'WISH GRANTED · RESET':labelText
  setP(next?1:0)
  if(!silent){
   changed(root,next)
   if(next){
    fold(root,[[110,380,10],[895,250,48],[105,120,10]])
    action(dragon,[[0,0,90,0,.72,.72,0],[.38,0,-14,0,1.06,1.06,1],rest],520)
    action(tag,[[0,55,-45,16,1.6,1.6,0],[.4,-4,4,-2,.94,.82],rest],420,90)
    cue('wishGrant',.62);announce($,'Shenron summoned — wish granted!')
   }else{
    cue('wishCancel',.42);announce($,'Dragon Balls reset')
   }
  }
 }
 function startHold(){
  if(wishGranted||holding)return
  unwind.stop();holding=true;lastTick=performance.now();litCount=0
  const dur=reduce.matches?120:820
  function step(now){
   if(!holding)return
   const next=p+(now-lastTick)/dur;lastTick=now
   if(next>=1){holding=false;setGranted(true);return}
   setP(next);raf=requestAnimationFrame(step)
  }
  raf=requestAnimationFrame(step)
 }
 function abortHold(){
  if(!holding)return
  holding=false;cancelAnimationFrame(raf)
  if(p<1){unwind(p,0,340);cue('wishCancel',.4,1,'wish');announce($,'Hold until all 7 Dragon Balls charge')}
 }
 btn.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0)return
  if(wishGranted){setGranted(false);return}
  btn.setPointerCapture(e.pointerId);startHold()
 })
 for(const t of ['pointerup','pointercancel','lostpointercapture'])btn.addEventListener(t,abortHold)
 btn.addEventListener('keydown',e=>{
  if(e.repeat||(e.key!==' '&&e.key!=='Enter'))return
  e.preventDefault()
  if(wishGranted){setGranted(false);return}
  startHold()
 })
 btn.addEventListener('keyup',e=>{if(e.key===' '||e.key==='Enter')abortHold()})
 btn.addEventListener('blur',abortHold)
 setGranted(wishGranted,true)
 return ()=>{holding=false;cancelAnimationFrame(raf);unwind.stop()}
}
