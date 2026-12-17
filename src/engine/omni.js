let pricingState={cycle:'monthly',price:19,selected:false}
function pricing(root){
 const $=ui(root,
  layer('priceSlab',at(52,84,rect(12,14,884,344)+rect(0,0,884,344,W,'stroke="#100f12" stroke-width="6"')+
   rect(14,14,856,56,K)+txt(34,51,'CAPSULE CORP · PRO TIER',24,Y)+
   rect(612,20,242,42,Y,'class="saveBadge" rx="4"')+txt(733,48,'SAVE 20% YEARLY',18,K,'saveBadgeTxt','middle')+
   txt(44,172,'$19',98,K,'priceNum')+txt(218,168,'/ MONTH',26,G,'priceUnit')+
   tzArt('checkmark',44,196,24,0,'#18f09c')+txt(74,216,'UNLIMITED CAPSULES · CUSTOM AUDIO · MIT',18,K,'m')+
   rect(42,248,386,52,K,'rx="6"')+
   rect(48,254,186,40,Y,'class="cycleThumb" rx="4"'),-1.5))+
  layer('carTrack',at(650,14,layer('vipStar',star(120,116,122,R,8),'opacity="0"')+
   cir(120,116,104,Y,'class="vipRing" stroke="#100f12" stroke-width="5"')+cir(120,116,104,dots)+
   layer('carBase',sprite('machines',2,-8,0,248))+
   layer('carVip',sprite('warriors-z',0,12,14,224),'opacity="0"'),6))+
  layer('planStamp',label(642,20,'PICKED!',210,-10)),
  '<div class="shika-bill-toggle" role="group" aria-label="Billing cycle">'+
   '<button class="shika-bill-btn" data-cycle="monthly" aria-pressed="true">MONTHLY</button>'+
   '<button class="shika-bill-btn" data-cycle="yearly" aria-pressed="false">YEARLY</button>'+
  '</div>'+
  '<button class="btn pickPlan" style="left:55.5%;top:62.5%;font-size:2.55cqw;padding:.85cqw 1.8cqw">PICK PRO PLAN</button>')
 const num=$('.priceNum'),unit=$('.priceUnit'),thumb=$('.cycleThumb'),badge=$('.saveBadge'),bTxt=$('.saveBadgeTxt')
 const car=$('.carTrack'),carBase=$('.carBase'),carVip=$('.carVip'),vStar=$('.vipStar'),vRing=$('.vipRing')
 const stampTag=$('.planStamp'),pickBtn=$('.pickPlan'),cycleBtns=[...root.querySelectorAll('.shika-bill-btn')]
 stampTag.style.opacity='0'
 function draw(silent=false){
  const yr=pricingState.cycle==='yearly',sel=pricingState.selected
  pricingState.price=yr?15:19
  num.textContent='$'+pricingState.price
  unit.textContent=yr?'/ MO (BILLED YEARLY)':'/ MONTH'
  thumb.setAttribute('x',yr?236:48)
  badge.setAttribute('fill',yr?R:Y);bTxt.setAttribute('fill',yr?W:K)
  carBase.style.opacity=yr||sel?'0':'1'
  carVip.style.opacity=yr||sel?'1':'0'
  vRing.setAttribute('fill',sel?'#4cd4ff':yr?Y:Y)
  vStar.style.opacity=yr||sel?'1':'0'
  stampTag.style.opacity=sel?'1':'0'
  pickBtn.textContent=sel?'PRO ACTIVE':'PICK PRO PLAN'
  cycleBtns.forEach(b=>b.setAttribute('aria-pressed',b.dataset.cycle===pricingState.cycle))
  if(!silent)changed(root,{...pricingState})
 }
 cycleBtns.forEach(b=>b.onclick=()=>{
  if(pricingState.cycle===b.dataset.cycle)return
  pricingState.cycle=b.dataset.cycle
  punch(car,340);cue('planFlip',.52);draw();announce($,'Switched to '+pricingState.cycle+' billing: $'+pricingState.price)
 })
 pickBtn.onclick=()=>{
  pricingState.selected=!pricingState.selected
  stamp(pickBtn);punch(car,360)
  if(pricingState.selected)fold(root,[[880,100,8],[140,220,30],[890,350,8]])
  cue('planSelect',.58);draw();announce($,pricingState.selected?'Pro plan selected — SSB Vegeta VIP':'Plan deselected')
 }
 draw(true)
 return ()=>{}
}

let pagerVal=1
function pager(root){
 const host=root.getRootNode().host
 const total=host?.hasAttribute('total')?clamp(+host.getAttribute('total'),3,7):5
 pagerVal=clamp(pagerVal,1,total)
 const shards=Array.from({length:total},(_,i)=>at(184+i*(632/Math.max(1,total-1)),242,
  layer('shard shard'+i,
   path('M0 -56L48 -14L32 52H-32L-48 -14Z',K,'none')+
   path('M-4 -60L44 -18L28 48H-36L-52 -18Z',W,'#100f12',5,'class="shardBg'+i+'"')+
   txt(-4,12,two(i+1),30,K,'shardTxt'+i,'middle'))))
 const $=ui(root,
  layer('shardTrack',path('M64 256L220 198L500 226L780 198L936 256L890 314L110 314Z','#241d31','none',0)+
   line('M184 242H816','#9e7bff',8))+
  shards.join('')+
  layer('hitGhostA',cir(0,0,38,'#9e7bff66','stroke="#9e7bff" stroke-width="3"')+clip(cir(0,0,34),sprite('warriors-z',2,-40,-38,80)),'opacity="0"')+
  layer('hitGhostB',cir(0,0,42,'#6ef3ff88','stroke="#6ef3ff" stroke-width="3"')+clip(cir(0,0,38),sprite('warriors-z',2,-44,-42,88)),'opacity="0"')+
  layer('hitHero',star(0,0,72,'#9e7bff',14)+cir(0,0,50,W,'class="hitRim" stroke="#100f12" stroke-width="5"')+
   clip(cir(0,0,46),sprite('warriors-z',2,-54,-52,108))),
  '<div class="shika-pager-hits">'+
   Array.from({length:total},(_,i)=>'<button class="shika-page-btn" data-p="'+(i+1)+'" aria-label="Page '+(i+1)+'">'+(i+1)+'</button>').join('')+
  '</div>'+
  '<button class="btn pgPrev" aria-label="Previous page" style="left:6%;top:72%">PREV</button>'+
  '<button class="btn pgNext" aria-label="Next page" style="left:75%;top:72%">NEXT</button>')
 const hero=$('.hitHero'),ghostA=$('.hitGhostA'),ghostB=$('.hitGhostB'),rim=$('.hitRim'),prev=$('.pgPrev'),next=$('.pgNext'),pBtns=[...root.querySelectorAll('.shika-page-btn')]
 pBtns.forEach((b,i)=>{const cx=184+i*(632/Math.max(1,total-1));b.style.left=(cx/10-5)+'%'})
 function go(p,silent=false){
  const prevP=pagerVal
  pagerVal=clamp(Math.round(p),1,total)
  const cx=184+(pagerVal-1)*(632/Math.max(1,total-1)),px=184+(prevP-1)*(632/Math.max(1,total-1))
  pose(hero,cx,104)
  pose(ghostA,px,104);pose(ghostB,(px+cx)/2,104)
  rim.setAttribute('fill',pagerVal>1?'#c9b3ff':W)
  for(let i=0;i<total;i++){
   const on=i+1===pagerVal
   $('.shardBg'+i).setAttribute('fill',on?R:W)
   $('.shardTxt'+i).setAttribute('fill',on?W:K)
   pBtns[i].setAttribute('aria-current',on?'page':'false')
  }
  prev.disabled=pagerVal<=1;next.disabled=pagerVal>=total
  if(!silent&&prevP!==pagerVal){
   changed(root,pagerVal)
   ghostA.style.opacity='.65';ghostB.style.opacity='.82'
   action(ghostA,[[0,0,0,0,1,1,.65],[1,0,0,0,.7,.7,0]],360)
   action(ghostB,[[0,0,0,0,1,1,.82],[1,0,0,0,.85,.85,0]],300)
   action(hero,[[0,0,0,0,.3,1.5,.2],[.45,0,-12,0,1.16,.9,1],rest],320)
   fold(root,[[px,242,8],[cx,242,26]],pagerVal>prevP,340)
   cue('timeSkip',.56);announce($,'Time-Skip to page '+pagerVal+' of '+total)
  }
 }
 pBtns.forEach(b=>b.onclick=()=>go(+b.dataset.p))
 prev.onclick=()=>go(pagerVal-1);next.onclick=()=>go(pagerVal+1)
 go(pagerVal,true)
 return ()=>{}
}

let rangeVal={min:20,max:75}
function range(root){
 const host=root.getRootNode().host
 const rMin=host?.hasAttribute('min')?+host.getAttribute('min'):0
 const rMax=host?.hasAttribute('max')?+host.getAttribute('max'):100
 const span=Math.max(10,rMax-rMin)
 const $=ui(root,
  layer('beamArena',at(224,224,rect(10,12,552,66,K)+rect(0,0,552,66,W,'stroke="#100f12" stroke-width="5"')+
   rect(16,18,520,30,K,'rx="15"')+rect(26,22,220,22,Y,'class="clashBar" rx="11"')+
   cir(250,33,22,'#ffe030','class="clashOrb" stroke="#100f12" stroke-width="3" opacity=".8"')+
   cir(0,33,24,'#4cd4ff','class="loKnob" stroke="#100f12" stroke-width="5"')+
   cir(0,33,24,R,'class="hiKnob" stroke="#100f12" stroke-width="5"')))+
  layer('vegLeft',at(20,54,layer('vAura',star(106,136,108,'#4cd4ff',10))+sprite('warriors-z',0,0,14,224)))+
  layer('gokuRight',at(752,54,layer('gAura',star(114,136,108,Y,-10))+sprite('warriors-z',1,4,14,224)))+
  layer('rangeReadout',at(292,38,rect(8,10,416,66,K)+rect(0,0,416,66,W,'stroke="#100f12" stroke-width="5"')+
   rect(12,12,392,42,K)+txt(208,42,'RANGE: $20 – $75',28,Y,'rangeTxt','middle'),-1)),
  '<button class="hit loHit" role="slider" aria-label="Minimum bound" aria-valuemin="'+rMin+'" aria-valuemax="'+rMax+'" aria-valuenow="'+rangeVal.min+'" style="left:21%;top:40%;width:14%;height:24%"></button>'+
  '<button class="hit hiHit" role="slider" aria-label="Maximum bound" aria-valuemin="'+rMin+'" aria-valuemax="'+rMax+'" aria-valuenow="'+rangeVal.max+'" style="left:65%;top:40%;width:14%;height:24%"></button>')
 const loK=$('.loKnob'),hiK=$('.hiKnob'),bar=$('.clashBar'),orb=$('.clashOrb'),txtEl=$('.rangeTxt'),loB=$('.loHit'),hiB=$('.hiHit'),vl=$('.vegLeft'),gr=$('.gokuRight')
 const vAura=$('.vAura'),gAura=$('.gAura')
 let lastHum=0
 function draw(silent=false){
  const tLo=(rangeVal.min-rMin)/span,tHi=(rangeVal.max-rMin)/span
  const lx=30+tLo*492,hx=30+tHi*492,gap=Math.max(.05,tHi-tLo),fierce=gap<.4
  loK.setAttribute('cx',lx);hiK.setAttribute('cx',hx)
  bar.setAttribute('x',lx);bar.setAttribute('width',Math.max(12,hx-lx))
  bar.setAttribute('fill',fierce?R:Y)
  orb.setAttribute('cx',(lx+hx)/2);orb.setAttribute('r',16+(1-gap)*20);orb.setAttribute('fill',fierce?'#ff5277':Y)
  vAura.querySelector('path').setAttribute('fill',fierce?Y:'#4cd4ff');gAura.querySelector('path').setAttribute('fill',fierce?R:Y)
  txtEl.textContent='RANGE: $'+rangeVal.min+' – $'+rangeVal.max
  loB.style.left=((224+lx)/10-6)+'%';hiB.style.left=((224+hx)/10-6)+'%'
  loB.setAttribute('aria-valuenow',rangeVal.min);hiB.setAttribute('aria-valuenow',rangeVal.max)
  if(!silent){
   changed(root,{...rangeVal})
   const now=performance.now()
   if(now-lastHum>65){lastHum=now;cue(gap<=.25?'beamClash':'beamHum',.42,1+.24*(1-gap),'range')}
  }
 }
 grab(loB,{
  move(_dx,_dy,e){
   const v=Math.round(rMin+clamp((X(root,e)-254)/492)*span)
   rangeVal={min:Math.min(v,rangeVal.max-5),max:rangeVal.max};draw();punch(vl,220);announce($,'Min '+rangeVal.min+', Max '+rangeVal.max)
  }
 })
 grab(hiB,{
  move(_dx,_dy,e){
   const v=Math.round(rMin+clamp((X(root,e)-254)/492)*span)
   rangeVal={min:rangeVal.min,max:Math.max(v,rangeVal.min+5)};draw();punch(gr,220);announce($,'Min '+rangeVal.min+', Max '+rangeVal.max)
  }
 })
 loB.onkeydown=e=>{
  const d={ArrowRight:5,ArrowUp:5,ArrowLeft:-5,ArrowDown:-5}[e.key];if(!d)return;e.preventDefault()
  rangeVal={min:clamp(rangeVal.min+d,rMin,rangeVal.max-5),max:rangeVal.max};draw();punch(vl,240)
 }
 hiB.onkeydown=e=>{
  const d={ArrowRight:5,ArrowUp:5,ArrowLeft:-5,ArrowDown:-5}[e.key];if(!d)return;e.preventDefault()
  rangeVal={min:rangeVal.min,max:clamp(rangeVal.max+d,rangeVal.min+5,rMax)};draw();punch(gr,240)
 }
 draw(true)
 return ()=>{}
}

let modalOpen=false
function modal(root){
 const host=root.getRootNode().host
 const titleTxt=(host?.getAttribute('heading')||'SAIYAN POD CHECKOUT').toUpperCase()
 const bodyTxt=host?.getAttribute('text')||'Ready to confirm this dialog action inside the Saiyajin capsule?'
 modalOpen=host?.hasAttribute('open')?true:modalOpen
 const $=ui(root,
  layer('podScene',
   cir(504,206,162,'#ffe03033')+
   layer('podBody',sprite('machines',0,334,26,332))+
   layer('podVegeta',at(18,30,star(160,180,154,'#4cd4ff',12)+sprite('warriors-z',0,10,18,306)),'opacity="0"'))+
  layer('dialogBox',at(356,64,rect(12,14,598,324,K)+rect(0,0,598,324,W,'stroke="#100f12" stroke-width="6"')+
   rect(14,14,570,52,K)+txt(299,49,titleTxt.slice(0,26),24,Y,'','middle'),0),'opacity="0"'),
  '<button class="btn podOpenBtn" aria-haspopup="dialog" aria-expanded="'+modalOpen+'" style="left:36%;top:72%">OPEN DIALOG</button>'+
  '<div class="shika-modal-msg" hidden style="left:38.5%;top:27.5%;width:54%">'+bodyTxt.replaceAll('<','&lt;')+'</div>'+
  '<button class="btn podConfirm" hidden style="left:39%;top:57%">CONFIRM</button>'+
  '<button class="btn podClose" hidden aria-label="Close modal" style="left:67%;top:57%;background:var(--paper)">CANCEL</button>')
 const pod=$('.podBody'),veg=$('.podVegeta'),dlg=$('.dialogBox'),msg=$('.shika-modal-msg'),openBtn=$('.podOpenBtn'),okBtn=$('.podConfirm'),closeBtn=$('.podClose')
 dlg.style.opacity='0';veg.style.opacity='0'
 function sync(next,silent=false,msgNote=''){
  modalOpen=next
  openBtn.hidden=next;openBtn.setAttribute('aria-expanded',next)
  pod.style.opacity=next?'0':'1'
  veg.style.opacity=next?'1':'0'
  dlg.style.opacity=next?'1':'0';msg.hidden=!next;okBtn.hidden=!next;closeBtn.hidden=!next
  if(!silent){
   changed(root,next)
   if(next){
    punch(veg,380);action(dlg,[[0,40,20,0,.78,.78,0],[.45,0,-6,0,1.04,1.04,1],rest],340)
    fold(root,[[340,120,8],[920,210,30],[350,330,8]])
    cue('hatchOpen',.58);closeBtn.focus();announce($,'SSB Vegeta emerged — '+titleTxt)
   }else{
    fold(root,[[340,100,8],[890,220,30],[350,340,8]],true,360)
    cue('hatchShut',.56);openBtn.focus();announce($,msgNote||'Pod sealed shut')
   }
  }
 }
 openBtn.onclick=()=>sync(true)
 okBtn.onclick=()=>sync(false,false,'Dialog confirmed!')
 closeBtn.onclick=()=>sync(false,false,'Dialog dismissed')
 root.addEventListener('keydown',e=>{if(e.key==='Escape'&&modalOpen)sync(false)})
 sync(modalOpen,true)
 return ()=>{}
}

let cmdLast=''
function command(root){
 const actions=[
  {id:'go-home',title:'GO TO DASHBOARD',key:'G H'},
  {id:'new-deploy',title:'DEPLOY PRODUCTION',key:'CTRL+D'},
  {id:'toggle-theme',title:'SWITCH NIGHT MODE',key:'CTRL+T'},
  {id:'export-json',title:'EXPORT REGISTRY',key:'CTRL+E'}
 ]
 const $=ui(root,
  layer('kaiCard',at(22,34,layer('kaiStar',star(140,174,132,'#8ae2ff',8))+cir(140,174,116,W,'stroke="#100f12" stroke-width="5"')+
   layer('kaiBase',sprite('legends',1,-6,26,292))+
   layer('kaiRed',sprite('aura',1,-10,16,304),'opacity="0"')))+
  layer('cmdConsole',at(332,36,rect(10,12,626,374,K)+rect(0,0,626,374,W,'stroke="#100f12" stroke-width="6"')+
   rect(14,14,598,52,K)+txt(30,48,'NORTH KAI · COMMANDS',24,Y)+
   rect(490,22,108,34,R,'rx="4"')+txt(544,46,'CTRL+K',17,W,'','middle'),-1))+
  layer('cmdBadge',label(24,18,'KAIO-KEN!',204,-8)),
  '<input type="search" class="shika-cmd-in" placeholder="Filter commands..." aria-label="Filter commands">'+
  '<div class="shika-cmd-list" role="menu" aria-label="Quick commands"></div>')
 const list=$('.shika-cmd-list'),inp=$('.shika-cmd-in'),kai=$('.kaiCard'),kaiBase=$('.kaiBase'),kaiRed=$('.kaiRed'),kaiStar=$('.kaiStar'),badge=$('.cmdBadge')
 badge.style.opacity='0';kaiRed.style.opacity='0'
 function renderList(filter=''){
  const q=filter.trim().toLowerCase()
  const items=actions.filter(a=>!q||a.title.toLowerCase().includes(q)||a.id.includes(q))
  list.innerHTML=items.length?items.map(a=>'<button class="shika-cmd-item" role="menuitem" data-cmd="'+a.id+'"><span>'+a.title+'</span><em>'+a.key+'</em></button>').join(''):'<div class="shika-cmd-empty">No matching command</div>'
  list.querySelectorAll('.shika-cmd-item').forEach(b=>b.onclick=()=>run(b.dataset.cmd,b))
 }
 function run(id,btn){
  cmdLast=id
  if(btn)stamp(btn)
  badge.style.opacity='1';kaiBase.style.opacity='0';kaiRed.style.opacity='1';kaiStar.querySelector('path').setAttribute('fill',R)
  punch(kai,380);action(badge,[[0,-20,-10,-12,1.4,1.4,0],rest],340)
  cue('kaiRun',.58);changed(root,id);announce($,'Kaio-Ken executed: '+id)
 }
 inp.oninput=()=>{
  renderList(inp.value);cue('kaiBlip',.35,1.05,'cmd')
  if(!inp.value.trim()&&!cmdLast){kaiBase.style.opacity='1';kaiRed.style.opacity='0';kaiStar.querySelector('path').setAttribute('fill','#8ae2ff')}
 }
 renderList('')
 return ()=>{}
}

let deckSlide=0
function carousel(root){
 const slides=[
  {tag:'01 / 04 · KID GOKU',head:'ZERO DEPENDENCIES',sub:'Pure Web Components + Shadow DOM'},
  {tag:'02 / 04 · BASE GOKU',head:'WEB AUDIO SFX',sub:'Original synthesized MIT sound kit'},
  {tag:'03 / 04 · SUPER SAIYAN',head:'DRAGON BALL INK',sub:'90s comic halftone + cutout springs'},
  {tag:'04 / 04 · ULTRA INSTINCT',head:'35 WEB CONTROLS',sub:'Drop straight into any HTML or React app'}
 ]
 const $=ui(root,
  layer('deckBg',at(146,136,rect(10,12,708,230,K)+rect(0,0,708,230,W,'stroke="#100f12" stroke-width="6"')+
   rect(14,14,680,202,dots)+
   rect(14,14,680,44,K)+txt(34,44,'01 / 04 · KID GOKU',21,Y,'slideTag')+
   txt(354,126,'ZERO DEPENDENCIES',40,K,'slideHead','middle')+
   txt(354,166,'Pure Web Components + Shadow DOM',21,K,'slideSub a','middle'),1))+
  layer('nimbus',
   layer('dkStar',star(0,0,76,Y,10))+
   layer('dk0',sprite('legends',0,-102,-94,204))+
   layer('dk1',sprite('masters',3,-92,-88,184),'opacity="0"')+
   layer('dk2',sprite('aura',0,-96,-94,192),'opacity="0"')+
   layer('dk3',sprite('aura',3,-96,-94,192),'opacity="0"')),
  '<button class="btn dkPrev" aria-label="Previous slide" style="left:4%;top:42%">‹</button>'+
  '<button class="btn dkNext" aria-label="Next slide" style="left:89%;top:42%">›</button>'+
  '<div class="shika-dots" role="tablist" aria-label="Choose slide">'+
   slides.map((s,i)=>'<button class="shika-dot" role="tab" data-idx="'+i+'" aria-selected="'+(i===deckSlide)+'"></button>').join('')+
  '</div>')
 const nimbus=$('.nimbus'),tagEl=$('.slideTag'),headEl=$('.slideHead'),subEl=$('.slideSub'),dotsBtns=[...root.querySelectorAll('.shika-dot')],card=$('.deckBg')
 const dkStar=$('.dkStar'),forms=[$('.dk0'),$('.dk1'),$('.dk2'),$('.dk3')]
 function go(idx,silent=false){
  const prev=deckSlide
  deckSlide=((Math.round(idx)%4)+4)%4
  const s=slides[deckSlide]
  tagEl.textContent=s.tag;headEl.textContent=s.head;subEl.textContent=s.sub
  pose(nimbus,230+deckSlide*180,104,deckSlide>prev?5:-5)
  forms.forEach((f,k)=>f.style.opacity=k===deckSlide?'1':'0')
  dkStar.querySelector('path').setAttribute('fill',['#ffe030','#ff8c2e','#ffe030','#c7dcff'][deckSlide])
  dotsBtns.forEach((d,k)=>d.setAttribute('aria-selected',k===deckSlide))
  if(!silent&&prev!==deckSlide){
   changed(root,deckSlide)
   punch(card,300);action(nimbus,[[0,-24*(deckSlide>prev?1:-1),14,deckSlide>prev?-12:12],rest],360)
   cue('nimbusWhoosh',.54);announce($,'Slide '+(deckSlide+1)+' of 4: '+s.head)
  }
 }
 $('.dkPrev').onclick=()=>go(deckSlide-1);$('.dkNext').onclick=()=>go(deckSlide+1)
 dotsBtns.forEach(d=>d.onclick=()=>go(+d.dataset.idx))
 go(deckSlide,true)
 return ()=>{}
}

let progState={percent:0,stage:'idle'}
function progress(root){
 const stages=[
  {percent:0,stage:'idle',text:'0% · BASE BLACK'},
  {percent:35,stage:'build',text:'35% · COMPILING KI'},
  {percent:75,stage:'bundle',text:'75% · INLINING SFX'},
  {percent:100,stage:'ready',text:'100% · SUPER SAIYAN ROSÉ!'}
 ]
 let idx=0
 const $=ui(root,
  layer('roseHero',at(652,18,layer('rStar',star(164,194,158,'#adaaa3',12))+
   layer('rBase',sprite('forms-plus',0,8,10,336))+
   layer('rSsj',sprite('warriors-z',3,8,10,336),'opacity="0"')))+
  layer('progCard',at(34,74,rect(10,12,616,248,K)+rect(0,0,616,248,W,'stroke="#100f12" stroke-width="6"')+
   rect(14,14,588,48,K)+txt(30,47,'DIVINE BUILD PIPELINE',23,Y)+
   rect(30,96,556,42,K,'rx="21"')+rect(36,102,12,30,'#ff2e88','class="progFill" rx="15"')+
   txt(308,186,'0% · BASE BLACK',34,'#100f12','progTxt','middle'),-2)),
  '<button class="btn progBtn" style="left:16%;top:66%">CHARGE BUILD</button>')
 const fill=$('.progFill'),txtEl=$('.progTxt'),btn=$('.progBtn'),hero=$('.roseHero'),rBase=$('.rBase'),rSsj=$('.rSsj'),rStar=$('.rStar')
 function draw(silent=false){
  const cur=stages[idx],roseOn=idx>=2
  progState={percent:cur.percent,stage:cur.stage}
  fill.setAttribute('width',Math.max(24,544*(cur.percent/100)))
  fill.setAttribute('fill',cur.percent===100?'#ff2e88':cur.percent>=75?'#c84bff':'#ffe030')
  txtEl.textContent=cur.text
  rBase.style.opacity=roseOn?'0':'1'
  rSsj.style.opacity=roseOn?'1':'0'
  rStar.querySelector('path').setAttribute('fill',idx===3?'#ff2e88':idx===2?'#c84bff':idx===1?Y:'#adaaa3')
  btn.textContent=idx===3?'RESET CYCLE':'CHARGE BUILD'
  if(!silent){
   changed(root,{...progState})
   punch(hero,360)
   if(idx===3){fold(root,[[620,100,8],[40,220,30],[630,330,8]]);cue('roseFull',.62)}
   else cue('roseCharge',.5,.9+idx*.12,'prog')
   announce($,'Progress '+cur.text)
  }
 }
 btn.onclick=()=>{idx=(idx+1)%4;stamp(btn);draw()}
 draw(true)
 return ()=>{}
}

let shareState={open:false,channel:null}
function share(root){
 const dirs=[
  {ch:'link',lbl:'LINK',x:14,y:18},
  {ch:'post',lbl:'POST',x:74,y:18},
  {ch:'mail',lbl:'MAIL',x:14,y:66},
  {ch:'code',lbl:'EMBED',x:74,y:66}
 ]
 const $=ui(root,
  layer('dendeHub',
   line('M500 230L210 110M500 230L790 110M500 230L210 340M500 230L790 340','#18f09c',8,'class="webLines" opacity=".28"')+
   star(500,230,158,'#18f09c',8)+cir(500,230,136,W,'stroke="#100f12" stroke-width="6"')+
   cir(500,230,118,'#100f12','class="shBg" stroke="#100f12" stroke-width="4"')+
   clip(cir(500,230,114),
    cir(500,230,114,'#c7f7ce','class="shDay"')+
    layer('shDende',sprite('legends',2,374,108,252))+
    layer('shPorunga',sprite('forms-plus',3,364,104,272),'opacity="0"'))+
   tzArt('paper-plane',298,46,56,-14,Y)+tzArt('sparkle-four',662,36,44,12,'#18f09c')),
  '<button class="btn shareRoot" aria-expanded="false" style="left:38%;top:72%">SHARE PULSE</button>'+
  dirs.map(d=>'<button class="btn shika-share-petal" data-ch="'+d.ch+'" style="left:'+d.x+'%;top:'+d.y+'%">'+d.lbl+'</button>').join(''))
 const rootBtn=$('.shareRoot'),lines=$('.webLines'),hub=$('.dendeHub'),shDende=$('.shDende'),shPorunga=$('.shPorunga'),shDay=$('.shDay')
 const petals=[...root.querySelectorAll('.shika-share-petal')]
 shPorunga.style.opacity='0'
 function draw(silent=false){
  const active=shareState.open||!!shareState.channel
  rootBtn.setAttribute('aria-expanded',shareState.open)
  lines.setAttribute('opacity',active?'1':'.28')
  shDende.style.opacity=active?'0':'1'
  shPorunga.style.opacity=active?'1':'0'
  shDay.setAttribute('fill',active?'#100f12':'#c7f7ce')
  petals.forEach(p=>p.style.background=p.dataset.ch===shareState.channel?'var(--red)':'var(--yellow)')
  petals.forEach(p=>p.style.color=p.dataset.ch===shareState.channel?'#fff':'var(--ink)')
  if(!silent)changed(root,{...shareState})
 }
 rootBtn.onclick=()=>{
  shareState={open:!shareState.open,channel:shareState.channel}
  stamp(rootBtn);punch(hub,340);cue('healBloom',.54);draw()
  announce($,shareState.open?'Porunga summoned — pick a share petal':'Share collapsed')
 }
 petals.forEach(p=>p.onclick=()=>{
  shareState={open:true,channel:p.dataset.ch}
  stamp(p);punch(hub,340);cue('healSend',.58);draw();announce($,'Porunga shared via '+p.dataset.ch.toUpperCase())
 })
 draw(true)
 return ()=>{}
}

let dateState={day:'WED',slot:'14:00',booked:false}
function date(root){
 const days=['MON','TUE','WED','THU','FRI'],slots=['10:00','14:00','18:00']
 const $=ui(root,
  layer('timeShip',at(652,18,layer('tStar',star(160,186,154,'#8ae2ff',10))+
   layer('tmBase',sprite('machines',1,16,14,300))+
   layer('tmSsj',sprite('forms-plus',1,8,10,316),'opacity="0"')))+
  layer('chronoCard',at(26,38,rect(10,12,616,356,K)+rect(0,0,616,356,W,'stroke="#100f12" stroke-width="6"')+
   rect(14,14,588,48,K)+txt(30,47,'HOPE!! TIME MACHINE BOOKING',23,Y)+
   txt(30,224,'SELECTED: WED · 14:00',24,K,'dateSummary'),-1.5))+
  layer('bookBadge',label(696,18,'BOOKED!',210,-8)),
  '<div class="shika-days" role="group" aria-label="Choose day">'+
   days.map(d=>'<button class="shika-chrono-btn" data-day="'+d+'" aria-pressed="'+(d===dateState.day)+'">'+d+'</button>').join('')+
  '</div>'+
  '<div class="shika-slots" role="group" aria-label="Choose time slot">'+
   slots.map(s=>'<button class="shika-chrono-btn" data-slot="'+s+'" aria-pressed="'+(s===dateState.slot)+'">'+s+'</button>').join('')+
  '</div>'+
  '<button class="btn bookBtn" style="left:7.2%;top:57.5%;font-size:2.5cqw;padding:.85cqw 1.8cqw">BOOK TIME SLOT</button>')
 const sumEl=$('.dateSummary'),badge=$('.bookBadge'),ship=$('.timeShip'),tmBase=$('.tmBase'),tmSsj=$('.tmSsj'),tStar=$('.tStar'),bookBtn=$('.bookBtn')
 const dayBtns=[...root.querySelectorAll('[data-day]')],slotBtns=[...root.querySelectorAll('[data-slot]')]
 badge.style.opacity='0';tmSsj.style.opacity='0'
 function draw(silent=false){
  const bk=dateState.booked
  sumEl.textContent=(bk?'CONFIRMED: ':'SELECTED: ')+dateState.day+' · '+dateState.slot
  badge.style.opacity=bk?'1':'0'
  tmBase.style.opacity=bk?'0':'1'
  tmSsj.style.opacity=bk?'1':'0'
  tStar.querySelector('path').setAttribute('fill',bk?Y:'#8ae2ff')
  bookBtn.textContent=bk?'TIME BOOKED':'BOOK TIME SLOT'
  dayBtns.forEach(b=>b.setAttribute('aria-pressed',b.dataset.day===dateState.day))
  slotBtns.forEach(b=>b.setAttribute('aria-pressed',b.dataset.slot===dateState.slot))
  if(!silent)changed(root,{...dateState})
 }
 dayBtns.forEach(b=>b.onclick=()=>{dateState={...dateState,day:b.dataset.day,booked:false};cue('chronoDial',.45);draw();announce($,'Day '+b.dataset.day)})
 slotBtns.forEach(b=>b.onclick=()=>{dateState={...dateState,slot:b.dataset.slot,booked:false};cue('chronoDial',.48,1.1,'date');draw();announce($,'Time '+b.dataset.slot)})
 bookBtn.onclick=()=>{
  dateState={...dateState,booked:!dateState.booked}
  stamp(bookBtn);if(dateState.booked){punch(ship,360);fold(root,[[660,120,8],[60,220,28],[670,340,8]]);cue('warpBook',.58)}else cue('chronoDial',.45)
  draw();announce($,dateState.booked?'SSJ Trunks warped — '+dateState.day+' at '+dateState.slot:'Booking cleared')
 }
 draw(true)
 return ()=>{}
}

let bannerState={status:'pending',code:'SATAN25'}
function banner(root){
 const $=ui(root,
  layer('beltHero',at(48,14,layer('bnStar',star(140,148,140,R,10))+
   layer('satanBase',sprite('legends',3,16,8,248))+
   layer('satanGold',sprite('forms-plus',2,16,8,248),'opacity="0"'))+
   sprite('machines',3,356,-14,292))+
  layer('beltCard',at(34,196,rect(10,12,932,196,K)+rect(0,0,932,196,W,'stroke="#100f12" stroke-width="6"')+
   rect(14,14,904,46,Y,'class="beltHead" stroke="#100f12" stroke-width="4"')+
   txt(34,46,'WORLD CHAMPION PROMO · CODE: SATAN25',24,K,'beltMsg'),-1)),
  '<div class="shika-banner-row">'+
   '<button class="shika-banner-btn bnAccept">'+tz('check',14)+' ACCEPT ALL</button>'+
   '<button class="shika-banner-btn bnClaim" data-v="claim">'+tz('sparkles',14)+' CLAIM SATAN25</button>'+
   '<button class="shika-banner-btn bnDecline" data-v="dark">'+tz('x',14)+' DECLINE</button>'+
  '</div>')
 const head=$('.beltHead'),msg=$('.beltMsg'),hero=$('.beltHero'),sBase=$('.satanBase'),sGold=$('.satanGold'),bStar=$('.bnStar')
 sGold.style.opacity='0'
 function draw(silent=false){
  const st=bannerState.status,superOn=st==='accepted'||st==='claimed'
  sBase.style.opacity=superOn?'0':'1'
  sGold.style.opacity=superOn?'1':'0'
  bStar.querySelector('path').setAttribute('fill',superOn?Y:R)
  head.setAttribute('fill',st==='accepted'?'#18f09c':st==='declined'?'#dad4cc':st==='claimed'?R:Y)
  msg.setAttribute('fill',st==='claimed'?W:K)
  msg.textContent=st==='accepted'?'SUPER SATAN UNLOCKED · CONSENT SAVED!':st==='claimed'?'SUPER SATAN · SATAN25 COPIED!':st==='declined'?'ESSENTIAL ONLY · SAVED':'WORLD CHAMPION PROMO · CODE: SATAN25'
  if(!silent)changed(root,{...bannerState})
 }
 $('.bnAccept').onclick=e=>{bannerState={...bannerState,status:'accepted'};stamp(e.target);punch(hero,360);cue('beltTrumpet',.58);draw();announce($,'Super Satan accepted!')}
 $('.bnClaim').onclick=e=>{bannerState={...bannerState,status:'claimed'};stamp(e.target);punch(hero,360);fold(root,[[400,200,10],[880,260,28],[380,340,8]]);cue('beltTrumpet',.58);draw();announce($,'Super Satan — promo SATAN25 claimed!')}
 $('.bnDecline').onclick=e=>{bannerState={...bannerState,status:'declined'};stamp(e.target);cue('beltDismiss',.46);draw();announce($,'Non-essential declined')}
 draw(true)
 return ()=>{}
}
