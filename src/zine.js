let knobVal=100
function knob(root){
 const host=root.getRootNode().host
 const maxG=host?.hasAttribute('max')?clamp(+host.getAttribute('max'),100,1000):500
 knobVal=host?.hasAttribute('value')?clamp(+host.getAttribute('value'),1,maxG):clamp(knobVal,1,maxG)
 const ticks=rep(11,i=>{
  const a=(-135+i*27)*Math.PI/180,x1=Math.sin(a)*164,y1=-Math.cos(a)*164,x2=Math.sin(a)*184,y2=-Math.cos(a)*184
  return line('M'+x1.toFixed(1)+' '+y1.toFixed(1)+'L'+x2.toFixed(1)+' '+y2.toFixed(1),i>=8?R:K,i%2?3:5)
 })
 const $=ui(root,
  layer('knobHero',at(560,12,layer('kStar',star(196,204,174,Y,10))+
   layer('kF0',sprite('masters',3,38,14,332))+
   layer('kF1',sprite('aura',0,32,8,348),'opacity="0"')+
   layer('kF2',sprite('heroes-z2',1,26,4,358),'opacity="0"')+
   layer('kF3',sprite('aura',3,32,8,348),'opacity="0"')))+
  layer('dialBody',at(292,248,ticks+cir(6,10,152,K)+cir(0,0,152,W,'stroke="#100f12" stroke-width="6"')+
   cir(0,0,130,'#e8e2d5','stroke="#100f12" stroke-width="4"')+
   layer('dialRotor',cir(0,0,92,K)+rect(-8,-118,16,38,R,'rx="4"')+cir(0,0,46,Y,'stroke="#faf6eb" stroke-width="4"'))+
   at(-86,158,rect(4,6,172,52,K)+rect(0,0,172,52,K,'stroke="#faf6eb" stroke-width="3"')+txt(86,36,'100 G',34,Y,'knobTxt','middle')))),
  '<button class="hit knobHit" role="slider" aria-label="Gravity level" aria-valuemin="1" aria-valuemax="'+maxG+'" aria-valuenow="'+knobVal+'" style="left:11%;top:14%;width:36%;height:70%;border-radius:50%"></button>'+
  '<button class="btn knobStep" style="left:3%;top:3%;font-size:2cqw;padding:.55cqw 1.2cqw">500G MAX</button>')
 const rotor=$('.dialRotor'),txtEl=$('.knobTxt'),hitBtn=$('.knobHit'),hero=$('.knobHero')
 const forms=[$('.kF0'),$('.kF1'),$('.kF2'),$('.kF3')],starWrap=$('.knobHero svg, .knobHero g')
 const findStar=$('.kStar path')
 let origin=knobVal,lastTick=0
 function setG(raw,silent=false){
  const prev=knobVal
  knobVal=clamp(Math.round(raw),1,maxG)
  const t=(knobVal-1)/(maxG-1),ang=-135+t*270
  rotor.setAttribute('transform','rotate('+ang.toFixed(1)+')')
  txtEl.textContent=knobVal+' G'
  hitBtn.setAttribute('aria-valuenow',knobVal)
  const tier=t>=.85?3:t>=.55?2:t>=.25?1:0
  forms.forEach((f,k)=>f.style.opacity=k===tier?'1':'0')
  findStar.setAttribute('fill',['#8ae2ff','#ffe030','#ff9d2e','#c7dcff'][tier])
  if(!silent&&prev!==knobVal){
   changed(root,knobVal)
   const prevTier=(prev-1)/(maxG-1)>=.85?3:(prev-1)/(maxG-1)>=.55?2:(prev-1)/(maxG-1)>=.25?1:0
   if(tier!==prevTier){
    punch(hero,340)
    if(tier===3){fold(root,[[380,90,8],[910,200,32],[390,350,8]]);cue('dialMax',.58)}
   }
   const now=performance.now()
   if(now-lastTick>55){lastTick=now;cue('dialTick',.36,.85+t*.45,'knob')}
   announce($,'Gravity '+knobVal+'G'+(tier===3?' — Ultra Instinct!':tier===2?' — SSJ3!':tier===1?' — Super Saiyan!':''))
  }
 }
 grab(hitBtn,{
  start(){origin=knobVal},
  move(dx,dy){setG(origin+(dx-dy)*(maxG/240))},
  tap(){setG(knobVal>=maxG?1:Math.min(maxG,knobVal+125))}
 })
 hitBtn.onkeydown=e=>{
  const d={ArrowRight:25,ArrowUp:25,ArrowLeft:-25,ArrowDown:-25,Home:-maxG,End:maxG}[e.key];if(d==null)return
  e.preventDefault();setG(knobVal+d)
 }
 $('.knobStep').onclick=()=>{setG(knobVal>=maxG?100:maxG);stamp($('.knobStep'))}
 setG(knobVal,true)
 return ()=>{}
}

let comparePct=50
function compare(root){
 const $=ui(root,
  layer('riftFrame',at(92,38,rect(12,14,816,386,K)+rect(0,0,816,386,W,'stroke="#100f12" stroke-width="6"'))+
   clip(rect(108,52,390,358,K,'class="leftClip"'),
    rect(108,52,784,358,Y)+rect(108,52,784,358,dots)+
    sprite('heroes-z2',3,310,30,380)+
    at(124,66,rect(0,0,176,38,K)+txt(88,26,'SSJ VEGITO',21,Y,'','middle')))+
   clip(rect(498,52,394,358,K,'class="rightClip"'),
    rect(108,52,784,358,'#4cd4ff')+rect(108,52,784,358,dots)+
    sprite('legends-z2',0,310,30,380)+
    at(700,66,rect(0,0,180,38,K)+txt(90,26,'GOGETA BLUE',21,'#6ef3ff','','middle')))+
   layer('curtainBar',line('M0 44V418',K,10)+line('M0 44V418',R,4)+
    cir(0,231,26,Y,'stroke="#100f12" stroke-width="5"')+path('M-11 231L-2 223V239ZM11 231L2 223V239Z',K,'none'))),
  '<button class="hit cmpHit" role="slider" aria-label="Before after comparison" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+comparePct+'" style="left:11%;top:10%;width:78%;height:70%"></button>')
 const lClip=$('.leftClip'),rClip=$('.rightClip'),bar=$('.curtainBar'),hitBtn=$('.cmpHit')
 let lastW=0
 function setSplit(pct,silent=false){
  const prev=comparePct
  comparePct=clamp(Math.round(pct),5,95)
  const x=108+(comparePct/100)*784
  lClip.setAttribute('width',Math.max(4,x-108))
  rClip.setAttribute('x',x);rClip.setAttribute('width',Math.max(4,892-x))
  pose(bar,x,0)
  hitBtn.setAttribute('aria-valuenow',comparePct)
  if(!silent&&prev!==comparePct){
   changed(root,comparePct)
   const now=performance.now()
   if(now-lastW>90){lastW=now;cue('riftWipe',.4,.9+(comparePct/200),'cmp')}
   announce($,'Comparison '+comparePct+'% Vegito vs Gogeta Blue')
  }
 }
 grab(hitBtn,{
  start(e){setSplit((X(root,e)-108)/784*100)},
  move(_dx,_dy,e){setSplit((X(root,e)-108)/784*100)},
  tap(){setSplit(comparePct<50?82:18)}
 })
 hitBtn.onkeydown=e=>{
  const d={ArrowRight:10,ArrowUp:10,ArrowLeft:-10,ArrowDown:-10,Home:-100,End:100}[e.key];if(d==null)return
  e.preventDefault();setSplit(comparePct+d)
 }
 setSplit(comparePct,true)
 return ()=>{}
}

let drawerOpen=false,drawerPage='HOME'
function drawer(root){
 const navs=[
  {id:'HOME',bg:R,desc:'/HOME · BASE'},
  {id:'CAPSULES',bg:'#2884e1',desc:'/CAPSULES · LAB'},
  {id:'ARENA',bg:'#ff6b2e',desc:'/ARENA · DECK'},
  {id:'SHOP',bg:'#18f09c',desc:'/SHOP · SENZU'}
 ]
 const hex=(r,fill,sw)=>'<polygon points="'+Array.from({length:6},(_,k)=>{const a=(k*60-30)*Math.PI/180;return (Math.cos(a)*r).toFixed(1)+','+(Math.sin(a)*r).toFixed(1)}).join(' ')+'" fill="'+fill+'" stroke="#18f09c" stroke-width="'+sw+'"/>'
 const $=ui(root,
  layer('vaultScene',at(46,38,rect(12,14,908,368,K)+rect(0,0,908,368,W,'stroke="#100f12" stroke-width="6"')+
   rect(14,14,880,340,R,'class="vBg"')+rect(14,14,880,340,dots)))+
   layer('vRoutePill',at(472,64,rect(4,5,244,40,K)+rect(0,0,244,40,K,'stroke="#faf6eb" stroke-width="3"')+txt(122,27,'/HOME · BASE',18,Y,'vRouteTxt','middle')))+
   clip(rect(60,52,880,340),
    layer('vBarrier',at(686,238,
     layer('hexSpin',cir(0,0,174,'none','stroke="#18f09c" stroke-width="5" stroke-dasharray="28 14"'))+
     hex(154,'#18f09c36',5)+hex(110,'#18f09c24',3)),'opacity="0"')+
    layer('vCalm',sprite('heroes-z2',2,510,56,342))+
    layer('vHero',sprite('heroes-z2',0,510,56,342),'opacity="0"')+
    layer('drawerSlide',at(60,52,
     rect(10,0,398,340,K)+rect(0,0,398,340,W,'stroke="#100f12" stroke-width="5"')+
     rect(8,8,382,50,K)+txt(26,42,'KAME VAULT NAV',23,Y)+
     rect(342,0,56,340,K)+line('M362 128V212',Y,4)+line('M374 128V212',Y,4)+
     txt(370,114,'MENU',16,W,'m','middle'))))+
   layer('guardTag',label(742,16,'BARRIER!',185,-7)),
  '<button class="hit spineHit" aria-label="Drag or tap drawer handle" style="left:6%;top:11%;width:8%;height:58%"></button>'+
  '<button class="btn dwToggle" aria-expanded="'+drawerOpen+'" style="left:6%;top:72%">PULL DRAWER</button>'+
  '<div class="shika-drawer-nav" hidden>'+
   navs.map(n=>'<button class="shika-dw-link" data-nav="'+n.id+'" aria-current="'+(n.id===drawerPage?'page':'false')+'">'+n.id+' '+tz('arrowR',12)+'</button>').join('')+
  '</div>')
 const panel=$('.drawerSlide'),navBox=$('.shika-drawer-nav'),tog=$('.dwToggle'),calm=$('.vCalm'),hero=$('.vHero'),orb=$('.vBarrier'),gTag=$('.guardTag'),vBg=$('.vBg'),rTxt=$('.vRouteTxt'),spine=$('.spineHit')
 const links=[...root.querySelectorAll('.shika-dw-link')]
 let progress=drawerOpen?1:0,startP=0
 const slideMotor=motor(p=>renderSlide(p))
 function renderSlide(p){
  progress=clamp(p)
  const sx=60-342*(1-progress)
  pose(panel,sx,52)
  const shieldOn=progress>0.25
  orb.style.opacity=shieldOn?((progress-0.25)/0.75).toFixed(2):'0'
  pose(orb,686,238,0,0.68+0.34*progress)
  calm.style.opacity=progress>0.48?'0':'1'
  hero.style.opacity=progress>0.48?'1':'0'
  gTag.style.opacity=progress>0.82?'1':'0'
  navBox.hidden=progress<0.92
  spine.style.left=(6+progress*33)+'%'
 }
 function syncRoute(){
  const cur=navs.find(n=>n.id===drawerPage)||navs[0]
  rTxt.textContent=cur.desc
  vBg.setAttribute('fill',cur.bg)
  links.forEach(l=>l.setAttribute('aria-current',l.dataset.nav===drawerPage?'page':'false'))
 }
 function setOpen(next,silent=false){
  const prev=drawerOpen
  drawerOpen=next
  root.classList.toggle('dwOpen',next)
  tog.setAttribute('aria-expanded',next)
  tog.textContent=next?'CLOSE':'PULL DRAWER'
  slideMotor(progress,next?1:0,300)
  if(!silent){
   if(prev!==next)changed(root,next)
   if(next){
    punch(hero,360);fold(root,[[450,80,8],[920,200,32],[460,340,8]])
    cue('drawerSlide',.55);announce($,'Drawer open ('+drawerPage+') — Android 17 Barrier!')
   }else{
    cue('drawerShut',.52);announce($,'Navigation drawer closed')
   }
  }
 }
 grab(spine,{
  start(){slideMotor.stop();startP=progress},
  move(dx){renderSlide(startP+dx/(root.clientWidth*0.34))},
  end(_c,moved){if(moved)setOpen(progress>=0.45)},
  tap(){setOpen(!drawerOpen);stamp(tog)}
 })
 tog.onclick=()=>{setOpen(!drawerOpen);stamp(tog)}
 links.forEach(l=>l.onclick=()=>{
  drawerPage=l.dataset.nav;syncRoute();stamp(l);punch(hero,240);cue('dialTick',.48);announce($,'Navigated to '+drawerPage+' — Android 17 Barrier!')
 })
 syncRoute();renderSlide(drawerOpen?1:0);setOpen(drawerOpen,true)
 return ()=>{slideMotor.stop();root.classList.remove('dwOpen')}
}

let meterPct=40,meterPeak=40
function meter(root){
 const scalePts=rep(21,i=>{
  const a=(-75+i*7.5)*Math.PI/180,inR=i%5===0?184:198,outR=224,x1=Math.sin(a)*inR,y1=-Math.cos(a)*inR,x2=Math.sin(a)*outR,y2=-Math.cos(a)*outR
  return line('M'+x1.toFixed(1)+' '+y1.toFixed(1)+'L'+x2.toFixed(1)+' '+y2.toFixed(1),i>=17?R:K,i%5===0?5:2.5)
 })
 const nums=[0,25,50,75,100].map((v,i)=>{
  const a=(-75+i*37.5)*Math.PI/180,x=Math.sin(a)*168,y=-Math.cos(a)*168+7
  return txt(x.toFixed(1),y.toFixed(1),v,20,K,'m','middle')
 }).join('')
 const $=ui(root,
  layer('meterHero',at(588,12,layer('mStar',star(186,192,168,Y,10))+
   cir(186,192,10,'#4cd4ff44','class="mOrb" stroke="#4cd4ff" stroke-width="5"')+
   layer('m0',sprite('masters',3,16,14,336))+
   layer('m1',sprite('aura',1,10,8,348),'opacity="0"')+
   layer('m2',sprite('aura',0,10,8,348),'opacity="0"')+
   layer('m3',sprite('heroes-z2',1,4,2,360),'opacity="0"')))+
  layer('vuCase',at(332,326,
   path('M-276 42A276 276 0 0 1 276 42Z',K)+
   path('M-266 32A266 266 0 0 1 266 32Z',W,K,6,'class="vuFace"')+
   path('M-220 28A220 220 0 0 1 -140 -140','none','#18f09c',18)+
   path('M-134 -144A220 220 0 0 1 18 -190','none','#4cd4ff',18)+
   path('M24 -190A220 220 0 0 1 156 -110','none',Y,18)+
   path('M162 -104A220 220 0 0 1 220 28','none',R,18)+
   scalePts+nums+
   layer('vuPeak',line('M0 0V-208','#ff9d2e',4))+
   layer('vuNeedle',rect(-6,-208,12,212,R,'stroke="#100f12" stroke-width="3"')+cir(0,0,26,K)+cir(0,0,12,Y))+
   rect(-92,-62,184,48,K,'rx="4"')+txt(0,-28,'40%',32,Y,'vuTxt','middle')+txt(0,-72,'GENKI SPIRIT VU',15,K,'m','middle')))+
  layer('vuOverTag',label(724,18,'OVERDRIVE!',215,-8),'opacity="0"'),
  '<button class="hit vuHit" role="slider" aria-label="System load gauge" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+meterPct+'" style="left:6%;top:10%;width:54%;height:66%"></button>'+
  '<div class="shika-presets" style="left:9.5%;top:79%;width:47%">'+
   [[20,'20% BASE'],[65,'65% SSJ'],[100,'100% MAX']].map(([v,lbl])=>'<button class="shika-preset vuPre" data-v="'+v+'">'+lbl+'</button>').join('')+
  '</div>')
 const needle=$('.vuNeedle'),peakEl=$('.vuPeak'),txtEl=$('.vuTxt'),hitBtn=$('.vuHit'),hero=$('.meterHero'),face=$('.vuFace'),orb=$('.mOrb'),oTag=$('.vuOverTag')
 const forms=[$('.m0'),$('.m1'),$('.m2'),$('.m3')],mStar=$('.mStar path'),preBtns=[...root.querySelectorAll('.vuPre')]
 let lastS=0
 const peakDecay=motor(v=>{meterPeak=v;peakEl.setAttribute('transform','rotate('+(-75+(v/100)*150).toFixed(1)+')')})
 function setM(val,silent=false){
  const prev=meterPct
  meterPct=clamp(Math.round(val),0,100)
  if(meterPct>=meterPeak){meterPeak=meterPct;peakEl.setAttribute('transform','rotate('+(-75+(meterPeak/100)*150).toFixed(1)+')');peakDecay(meterPeak,meterPct,900)}
  else peakDecay(meterPeak,meterPct,1100)
  const ang=-75+(meterPct/100)*150,tier=meterPct>=85?3:meterPct>=55?2:meterPct>=25?1:0
  needle.setAttribute('transform','rotate('+ang.toFixed(1)+')')
  txtEl.textContent=meterPct+'%'
  hitBtn.setAttribute('aria-valuenow',meterPct)
  forms.forEach((f,k)=>f.style.opacity=k===tier?'1':'0')
  mStar.setAttribute('fill',[ '#8ae2ff','#ff4e50',Y,R ][tier])
  face.setAttribute('fill',['#faf6eb','#fff4ee','#fffce0','#ffe4e8'][tier])
  orb.setAttribute('r',12+meterPct*1.35)
  orb.setAttribute('stroke',['#4cd4ff','#f00624','#ffe030','#4cd4ff'][tier])
  oTag.style.opacity=tier===3?'1':'0'
  preBtns.forEach(b=>b.setAttribute('aria-pressed',+b.dataset.v===meterPct))
  if(!silent&&prev!==meterPct){
   changed(root,meterPct)
   const pt=prev>=85?3:prev>=55?2:prev>=25?1:0
   if(tier!==pt){punch(hero,340);if(tier===3){fold(root,[[560,90,8],[910,200,32],[560,350,8]]);cue('dialMax',.58)}}
   const now=performance.now()
   if(now-lastS>65){lastS=now;cue('needleSweep',.38,.85+meterPct/180,'vu')}
   announce($,'Meter '+meterPct+'%'+(tier===3?' — SSJ3 Overdrive!':tier===2?' — Super Saiyan!':tier===1?' — Kaio-Ken!':' — Base Goku'))
  }
 }
 function fromAngle(e){
  const dx=X(root,e)-332,dy=326-Ypos(root,e)
  if(dy<8&&Math.abs(dx)<28)return meterPct
  const deg=clamp(Math.atan2(dx,Math.max(12,dy))*180/Math.PI,-75,75)
  return (deg+75)/150*100
 }
 grab(hitBtn,{
  start(e){setM(fromAngle(e))},
  move(_dx,_dy,e){setM(fromAngle(e))},
  tap(){setM(meterPct>=95?20:Math.min(100,meterPct+25))}
 })
 preBtns.forEach(b=>b.onclick=()=>{setM(+b.dataset.v);stamp(b)})
 hitBtn.onkeydown=e=>{
  const d={ArrowRight:10,ArrowUp:10,ArrowLeft:-10,ArrowDown:-10,Home:-100,End:100}[e.key];if(d==null)return
  e.preventDefault();setM(meterPct+d)
 }
 setM(meterPct,true)
 return ()=>{peakDecay.stop()}
}

let selectVal='adult-gohan'
function select(root){
 const opts=[
  {id:'adult-gohan',name:'ADULT GOHAN (BASE)',sheet:'heroes-z2',idx:2,bg:'#dad4cc'},
  {id:'gohan-beast',name:'GOHAN BEAST',sheet:'legends-z2',idx:1,bg:'#ff2e88'},
  {id:'orange-piccolo',name:'ORANGE PICCOLO',sheet:'legends-z2',idx:2,bg:'#ff8c2e'},
  {id:'ultra-ego',name:'ULTRA EGO VEGETA',sheet:'legends-z2',idx:3,bg:'#a459ff'}
 ]
 let isOpen=false
 const layers=opts.map((o,i)=>layer('selForm sel'+i,sprite(o.sheet,o.idx,34,12,332))).join('')
 const $=ui(root,
  layer('selHero',at(582,22,cir(200,206,178,K)+cir(194,198,178,Y,'class="selRing" stroke="#100f12" stroke-width="6"')+
   clip(cir(194,198,162),cir(194,198,162,'#dad4cc','class="selBg"')+layers)))+
  layer('selBox',at(34,42,rect(10,12,534,108,K)+rect(0,0,534,108,W,'stroke="#100f12" stroke-width="6"')+
   rect(14,14,16,80,Y),'-1'))+
  layer('selPop',at(34,160,rect(10,12,534,240,K)+rect(0,0,534,240,W,'stroke="#100f12" stroke-width="5"'),'-1'),'opacity="0"'),
  '<button class="shika-sel-btn" aria-haspopup="listbox" aria-expanded="false"><span>ADULT GOHAN (BASE)</span> '+tz('chevron',14)+'</button>'+
  '<div class="shika-sel-list" role="listbox" hidden>'+
   opts.map(o=>'<button class="shika-sel-opt" role="option" data-id="'+o.id+'" aria-selected="'+(o.id===selectVal)+'">'+o.name+'</button>').join('')+
  '</div>')
 const btn=$('.shika-sel-btn'),list=$('.shika-sel-list'),pop=$('.selPop'),bg=$('.selBg'),hero=$('.selHero')
 const optBtns=[...root.querySelectorAll('.shika-sel-opt')],fEls=opts.map((_,i)=>$('.sel'+i))
 pop.style.opacity='0'
 function draw(silent=false){
  const curIdx=Math.max(0,opts.findIndex(o=>o.id===selectVal)),cur=opts[curIdx]
  btn.innerHTML='<span>'+cur.name+'</span> '+tz('chevron',14)
  btn.setAttribute('aria-expanded',isOpen)
  list.hidden=!isOpen;pop.style.opacity=isOpen?'1':'0'
  bg.setAttribute('fill',cur.bg)
  fEls.forEach((f,k)=>f.style.opacity=k===curIdx?'1':'0')
  optBtns.forEach(b=>b.setAttribute('aria-selected',b.dataset.id===selectVal))
  if(!silent)changed(root,selectVal)
 }
 btn.onclick=()=>{isOpen=!isOpen;cue('cardexFlip',.48);draw(true)}
 optBtns.forEach(b=>b.onclick=()=>{
  selectVal=b.dataset.id;isOpen=false;punch(hero,340);cue('cardexFlip',.56);draw()
  announce($,'Selected '+opts.find(o=>o.id===selectVal).name)
 })
 draw(true)
 return ()=>{}
}

let spoilerOpen=false
function spoiler(root){
 const host=root.getRootNode().host
 const codeTxt=(host?.getAttribute('code')||'VEGITO99').toUpperCase()
 const $=ui(root,
  layer('spHero',at(650,12,layer('spStar',star(168,200,158,Y,10))+
   layer('spBase',sprite('villains',3,12,18,322))+
   layer('spMid',sprite('forms-plus',1,6,14,334),'opacity="0"')+
   layer('spGold',sprite('heroes-z2',3,0,10,342),'opacity="0"')))+
  layer('spTicket',at(34,70,rect(12,14,616,288,K)+rect(0,0,616,288,W,'stroke="#100f12" stroke-width="6"')+
   rect(14,14,588,52,K)+txt(30,48,'SECRET CAPSULE CODE',23,Y)+
   rect(438,22,150,36,Y,'rx="3"')+txt(513,47,'0% WIPED',18,K,'spPct m','middle')+
   rect(26,90,564,154,Y,'stroke="#100f12" stroke-width="4"')+
   txt(308,180,codeTxt,62,K,'','middle')+
   txt(308,218,'CLICK COPY BUTTON BELOW TO CLAIM',17,K,'m','middle')))+
  layer('spTag',label(692,16,'VEGITO!',200,-8)),
  '<canvas class="spCanvas" width="564" height="154" aria-hidden="true"></canvas>'+
  '<button class="hit spHit" aria-pressed="'+spoilerOpen+'" aria-label="Scratch off ink foil to reveal secret code" style="left:6%;top:31.37%;width:56.4%;height:30.2%"></button>'+
  '<div class="spActions" hidden>'+
   '<button class="btn spCopy">COPY '+codeTxt+'</button>'+
   '<button class="btn spReset" style="background:var(--paper);transform:rotate(3deg)">RE-MASK</button>'+
  '</div>')
 const cvs=$('.spCanvas'),ctx=cvs.getContext('2d',{willReadFrequently:true})
 const spBase=$('.spBase'),spMid=$('.spMid'),spGold=$('.spGold'),spTag=$('.spTag'),pctTxt=$('.spPct')
 const hitBtn=$('.spHit'),actBox=$('.spActions'),copyBtn=$('.spCopy'),rstBtn=$('.spReset'),spStar=$('.spStar path')
 spTag.style.opacity='0';spMid.style.opacity='0';spGold.style.opacity='0'
 let pct=spoilerOpen?100:0,lastG=0,lastPt=null,disposed=false
 function paintFoil(){
  ctx.globalCompositeOperation='source-over'
  ctx.clearRect(0,0,564,154)
  ctx.fillStyle='#100f12';ctx.fillRect(0,0,564,154)
  ctx.fillStyle='#2a2630'
  for(let i=-160;i<720;i+=26){
   ctx.beginPath();ctx.moveTo(i,0);ctx.lineTo(i+13,0);ctx.lineTo(i-141,154);ctx.lineTo(i-154,154);ctx.closePath();ctx.fill()
  }
  ctx.strokeStyle='#ffe030';ctx.lineWidth=4;ctx.strokeRect(2,2,560,150)
  ctx.fillStyle='#ffe030';ctx.font='900 30px Anton,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle'
  ctx.fillText('SCRATCH FOIL TO REVEAL!',282,77)
 }
 function measureScratch(){
  const d=ctx.getImageData(0,0,564,154).data
  let cleared=0,total=0
  for(let y=12;y<144;y+=16)for(let x=14;x<550;x+=18){
   total++
   if(d[(y*564+x)*4+3]<128)cleared++
  }
  return Math.round(cleared/total*100)
 }
 function eraseAt(cx,cy){
  ctx.globalCompositeOperation='destination-out'
  ctx.fillStyle='#000';ctx.strokeStyle='#000';ctx.lineWidth=44;ctx.lineCap='round';ctx.lineJoin='round'
  ctx.beginPath()
  if(lastPt)ctx.moveTo(lastPt[0],lastPt[1]);else ctx.moveTo(cx,cy)
  ctx.lineTo(cx,cy);ctx.stroke()
  ctx.beginPath();ctx.arc(cx,cy,22,0,Math.PI*2);ctx.fill()
  lastPt=[cx,cy]
  pct=measureScratch()
  pctTxt.textContent=pct+'% WIPED'
  if(pct>=10&&!spoilerOpen){
   spBase.style.opacity='0';spMid.style.opacity='1';spStar.setAttribute('fill','#ff9d2e')
   announce($,'Scraping foil ('+pct+'%) — Super Saiyan Trunks!')
  }
  if(pct>=44&&!spoilerOpen)setRevealed(true)
 }
 function setRevealed(next,silent=false){
  const prev=spoilerOpen
  spoilerOpen=next
  if(next){
   ctx.globalCompositeOperation='destination-out';ctx.fillRect(0,0,564,154);pct=100;pctTxt.textContent='UNVEILED!'
   cvs.style.opacity='0'
  }else{
   cvs.style.opacity='1';paintFoil();pct=0;pctTxt.textContent='0% WIPED'
  }
  spBase.style.opacity=next?'0':'1';spMid.style.opacity='0';spGold.style.opacity=next?'1':'0'
  spTag.style.opacity=next?'1':'0';hitBtn.hidden=next;actBox.hidden=!next
  copyBtn.textContent='COPY '+codeTxt
  hitBtn.setAttribute('aria-pressed',next)
  spStar.setAttribute('fill',next?R:Y)
  if(!silent&&prev!==next){
   changed(root,next)
   if(next){
    punch($('.spHero'),360);fold(root,[[620,140,8],[60,260,30],[630,360,8]])
    cue('scratchPop',.6);announce($,'Revealed secret code '+codeTxt+' — Super Vegito!')
   }else{
    cue('drawerShut',.45);announce($,'Secret code masked — Future Trunks')
   }
  }
 }
 const ptOnCanvas=e=>[clamp((X(root,e)-60),0,564),clamp((Ypos(root,e)-160),0,154)]
 grab(hitBtn,{
  start(e){lastPt=ptOnCanvas(e);eraseAt(...lastPt)},
  move(_dx,_dy,e){
   if(spoilerOpen)return
   eraseAt(...ptOnCanvas(e))
   const now=performance.now()
   if(now-lastG>75){lastG=now;cue('scratchGrind',.44,.95+(pct/200),'scr')}
  },
  end(){lastPt=null},
  tap(){if(!spoilerOpen)setRevealed(true)}
 })
 hitBtn.onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();setRevealed(true)}}
 copyBtn.onclick=async()=>{
  stamp(copyBtn)
  try{
   await navigator.clipboard.writeText(codeTxt)
   if(!disposed){copyBtn.textContent='COPIED!';cue('scratchPop',.54);announce($,'Copied '+codeTxt+' to clipboard!')}
  }catch{
   if(!disposed){copyBtn.textContent=codeTxt;announce($,'Code ready: '+codeTxt)}
  }
 }
 rstBtn.onclick=()=>{stamp(rstBtn);setRevealed(false);hitBtn.focus()}
 setRevealed(spoilerOpen,true)
 return ()=>{disposed=true}
}

let popOpen=false
function popover(root){
 const $=ui(root,
  layer('popHero',at(46,38,cir(154,188,148,K)+cir(148,180,148,Y,'class="pRing" stroke="#100f12" stroke-width="6"')+
   clip(cir(148,180,136),cir(148,180,136,'#dad4cc','class="pBg"')+
    layer('pCalm',sprite('heroes-z2',2,-2,28,296))+
    layer('pBeast',sprite('legends-z2',1,-8,22,308),'opacity="0"'))))+
  layer('popBubble',at(356,44,
   path('M36 42L606 24L592 316L54 316L0 184L44 134Z',K)+
   path('M28 32L596 14L582 306L46 306L-8 174L36 124Z',W,K,6)+
   rect(42,36,522,46,K)+txt(62,67,'GOHAN BEAST MODE SPEC',22,Y)+
   txt(62,134,'Shadow DOM isolated · zero CSS leaks',23,K,'a')+
   txt(62,172,'Touch + keyboard WAI-ARIA compliant',23,K,'a')+
   txt(62,210,'Transforms directly from Glasses Gohan!',23,K,'a'),-1),'opacity="0"'),
  '<button class="btn popTrigger" aria-expanded="'+popOpen+'" aria-label="Toggle info popover" style="left:28%;top:64%">INFO ?</button>'+
  '<button class="btn popClose" hidden aria-label="Close popover" style="left:82%;top:53%;font-size:2.2cqw;padding:.6cqw 1.3cqw">GOT IT</button>')
 const bub=$('.popBubble'),trig=$('.popTrigger'),cls=$('.popClose'),hero=$('.popHero'),pCalm=$('.pCalm'),pBeast=$('.pBeast'),pBg=$('.pBg')
 bub.style.opacity='0';pBeast.style.opacity='0'
 function sync(next,silent=false){
  popOpen=next
  trig.setAttribute('aria-expanded',next);cls.hidden=!next;bub.style.opacity=next?'1':'0'
  pCalm.style.opacity=next?'0':'1';pBeast.style.opacity=next?'1':'0'
  pBg.setAttribute('fill',next?'#ff2e88':'#dad4cc')
  if(!silent){
   changed(root,next)
   punch(hero,360)
   if(next){
    action(bub,[[0,-30,12,0,.78,.78,0],rest],280)
    cue('popoverIn',.54);announce($,'Popover open — Gohan Beast!')
   }else{
    cue('drawerShut',.46);announce($,'Popover closed')
   }
  }
 }
 trig.onclick=()=>{sync(!popOpen);stamp(trig)}
 cls.onclick=()=>{sync(false);trig.focus()}
 sync(popOpen,true)
 return ()=>{}
}

let flipState={index:0,flipped:false}
function flip(root){
 const cards=[
  {front:'villains',fi:3,back:'legends-z2',bi:0,title:'TRUNKS -> GOGETA BLUE',stat:'PWR 99,000'},
  {front:'heroes-z2',fi:2,back:'legends-z2',bi:1,title:'GOHAN -> BEAST MODE',stat:'ATK OVERFLOW'},
  {front:'villains',fi:0,back:'legends-z2',bi:2,title:'FRIEZA -> ORANGE PICCOLO',stat:'DEFENSE S+'}
 ]
 const fronts=cards.map((c,i)=>layer('cf cf'+i,sprite(c.front,c.fi,32,20,256))).join('')
 const backs=cards.map((c,i)=>layer('cb cb'+i,sprite(c.back,c.bi,32,20,256))).join('')
 const $=ui(root,
  layer('cardWrap',at(334,26,
   layer('cardFront',rect(12,14,328,382,K)+rect(0,0,328,382,W,'stroke="#100f12" stroke-width="6"')+
    rect(14,14,300,320,Y,'stroke="#100f12" stroke-width="4"')+rect(14,14,300,320,dots)+fronts+
    at(0,334,rect(14,0,300,36,K)+txt(164,25,'BASE CARD · CLICK TO FLIP',18,Y,'flCardTitle','middle')))+
   layer('cardBack',rect(12,14,328,382,K)+rect(0,0,328,382,K,'stroke="#faf6eb" stroke-width="6"')+
    rect(14,14,300,320,'#ff2e88','stroke="#faf6eb" stroke-width="4"')+star(164,168,144,Y,10)+backs+
    at(0,334,rect(14,0,300,36,Y)+txt(164,25,'PWR 99,000',21,K,'flCardStat','middle')),'opacity="0"'))),
  '<button class="btn flFlip" style="left:5%;top:42%;font-size:2.4cqw;padding:.9cqw 1.6cqw">FLIP CARD</button>'+
  '<button class="btn flNext" style="left:72%;top:42%;font-size:2.4cqw;padding:.9cqw 1.6cqw">NEXT CARD</button>')
 const wrap=$('.cardWrap'),front=$('.cardFront'),back=$('.cardBack'),tEl=$('.flCardTitle'),sEl=$('.flCardStat')
 const fEls=cards.map((_,i)=>$('.cf'+i)),bEls=cards.map((_,i)=>$('.cb'+i))
 back.style.opacity='0'
 function draw(silent=false){
  const cur=cards[flipState.index],fl=flipState.flipped
  front.style.opacity=fl?'0':'1';back.style.opacity=fl?'1':'0'
  fEls.forEach((f,k)=>f.style.opacity=k===flipState.index?'1':'0')
  bEls.forEach((b,k)=>b.style.opacity=k===flipState.index?'1':'0')
  tEl.textContent=cur.title;sEl.textContent=cur.stat+' · '+cur.title
  if(!silent)changed(root,{...flipState})
 }
 $('.flFlip').onclick=()=>{
  flipState={...flipState,flipped:!flipState.flipped}
  action(wrap,[[0,0,0,0,.15,1.06,1],rest],280)
  cue('cardFlip',.56);draw();announce($,(flipState.flipped?'Transformed: ':'Base: ')+cards[flipState.index].title)
 }
 $('.flNext').onclick=()=>{
  flipState={index:(flipState.index+1)%3,flipped:false}
  action(wrap,[[0,-40,14,-6,.9,.95,1],rest],260)
  cue('cardexFlip',.5);draw();announce($,'Card '+(flipState.index+1)+': '+cards[flipState.index].title)
 }
 draw(true)
 return ()=>{}
}

let tickerState={playing:true,speed:1}
function ticker(root){
 const reel=x=>at(x,126,cir(4,6,82,K)+cir(0,0,82,W,'stroke="#100f12" stroke-width="5"')+
  layer('reelSpin',cir(0,0,58,Y,'stroke="#100f12" stroke-width="4"')+line('M-52 0H52M0 -52V52',K,4)+cir(0,0,18,K)))
 const $=ui(root,
  layer('tkDeck',reel(192)+reel(442)+
   at(42,238,rect(10,12,556,118,K)+rect(0,0,556,118,K,'stroke="#faf6eb" stroke-width="4"')+
    clip(rect(12,12,532,94),rect(12,12,532,94,K)+txt(28,70,'SHIKAKE FM LIVE // OVER 9000 HITS',29,Y,'marqueeTxt'))))+
  layer('tkHero',at(614,18,layer('tkStar',star(182,190,156,'#ffe030',10))+
   layer('tk0',sprite('masters',3,16,14,332))+
   layer('tk1',sprite('heroes-z2',1,6,4,348),'opacity="0"'))),
  '<button class="btn tkPlay" aria-pressed="true" style="left:6%;top:74%">PAUSE</button>'+
  '<button class="btn tkFast" aria-pressed="false" style="left:33%;top:74%;background:var(--paper)">2X TURBO</button>')
 const playBtn=$('.tkPlay'),fastBtn=$('.tkFast'),hero=$('.tkHero'),t0=$('.tk0'),t1=$('.tk1'),tStar=$('.tkStar path')
 t1.style.opacity='0'
 function draw(silent=false){
  const pl=tickerState.playing,trb=tickerState.speed===2
  root.classList.toggle('tkPlaying',pl)
  root.classList.toggle('tkFast',pl&&trb)
  playBtn.textContent=pl?'PAUSE':'PLAY';playBtn.setAttribute('aria-pressed',pl)
  fastBtn.style.background=trb?'var(--yellow)':'var(--paper)';fastBtn.setAttribute('aria-pressed',trb)
  t0.style.opacity=pl&&trb?'0':'1';t1.style.opacity=pl&&trb?'1':'0'
  tStar.setAttribute('fill',!pl?'#adaaa3':trb?R:Y)
  if(!silent)changed(root,{...tickerState})
 }
 playBtn.onclick=()=>{tickerState={...tickerState,playing:!tickerState.playing};stamp(playBtn);cue('tapeClick',.5);draw();announce($,tickerState.playing?'Ticker playing':'Ticker paused')}
 fastBtn.onclick=()=>{tickerState={playing:true,speed:tickerState.speed===2?1:2};stamp(fastBtn);punch(hero,340);cue(tickerState.speed===2?'dialMax':'tapeClick',.55);draw();announce($,tickerState.speed===2?'SSJ3 2x Turbo!':'1x normal speed')}
 draw(true)
 return ()=>{root.classList.remove('tkPlaying','tkFast')}
}

let moodVal='okay'
function mood(root){
 const states=[
  {id:'bad',lbl:'MEH',sheet:'warriors-z',idx:2,bg:'#dad4cc'},
  {id:'okay',lbl:'OKAY',sheet:'heroes-z2',idx:2,bg:'#ffe030'},
  {id:'great',lbl:'GREAT',sheet:'heroes-z2',idx:3,bg:'#4cd4ff'},
  {id:'legend',lbl:'LEGEND',sheet:'legends-z2',idx:3,bg:'#a459ff'}
 ]
 const forms=states.map((s,i)=>layer('mf mf'+i,sprite(s.sheet,s.idx,46,20,308))).join('')
 const $=ui(root,
  layer('moodHero',at(544,12,layer('mdStar',star(200,204,176,Y,10))+
   cir(200,204,154,W,'class="mdBg" stroke="#100f12" stroke-width="6"')+
   clip(cir(200,204,148),cir(200,204,148,dots)+forms)))+
  layer('moodBanner',at(28,46,rect(10,12,504,76,K)+rect(0,0,504,76,K,'stroke="#faf6eb" stroke-width="4"')+
   txt(252,50,'HOW DOES THIS SITE FEEL?',27,Y,'','middle'),-2))+
  layer('mdTag',label(708,16,'LEGEND!',210,-8)),
  '<div class="shika-mood-row" role="radiogroup" aria-label="Rate experience">'+
   states.map(s=>'<button class="shika-mood-btn" role="radio" data-id="'+s.id+'" aria-checked="'+(s.id===moodVal)+'">'+s.lbl+'</button>').join('')+
  '</div>')
 const hero=$('.moodHero'),bg=$('.mdBg'),mTag=$('.mdTag'),btns=[...root.querySelectorAll('.shika-mood-btn')],mEls=states.map((_,i)=>$('.mf'+i)),mdStar=$('.mdStar path')
 mTag.style.opacity='0'
 function draw(silent=false){
  const curIdx=Math.max(0,states.findIndex(s=>s.id===moodVal)),cur=states[curIdx]
  bg.setAttribute('fill',cur.bg);mdStar.setAttribute('fill',cur.id==='legend'?R:cur.bg)
  mEls.forEach((m,k)=>m.style.opacity=k===curIdx?'1':'0')
  mTag.style.opacity=cur.id==='legend'?'1':'0'
  btns.forEach(b=>b.setAttribute('aria-checked',b.dataset.id===moodVal))
  if(!silent){
   changed(root,moodVal)
   punch(hero,340)
   if(cur.id==='legend'){fold(root,[[520,100,8],[920,200,32],[530,360,8]]);cue('legendBlast',.6)}
   else cue('moodUp',.48,.85+curIdx*.12,'mood')
   announce($,'Mood '+cur.lbl+(cur.id==='legend'?' — Ultra Ego Vegeta!':''))
  }
 }
 btns.forEach((b,i)=>{
  b.onclick=()=>{moodVal=b.dataset.id;stamp(b);draw()}
  b.onkeydown=e=>{
   const d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(!d)return
   e.preventDefault();const n=clamp(i+d,0,3);moodVal=states[n].id;btns[n].focus();draw()
  }
 })
 draw(true)
 return ()=>{}
}
