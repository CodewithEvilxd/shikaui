let sliderVal=4500
function slider(root){
 const host=root.getRootNode().host
 const min=host?.hasAttribute('min')?+host.getAttribute('min'):0
 const max=host?.hasAttribute('max')?+host.getAttribute('max'):10000
 const step=host?.hasAttribute('step')?Math.max(1,+host.getAttribute('step')):100
 const initVal=host?.hasAttribute('value')?clamp(+host.getAttribute('value'),min,max):clamp(sliderVal,min,max)
 sliderVal=initVal
 const span=Math.max(1,max-min)
 const fmt=n=>Math.round(n).toLocaleString('en-US')
 const $=ui(root,
  layer('scouterShell',
   path('M44 108Q44 36 124 36H342Q390 36 404 96L964 114L960 320L388 334Q370 392 316 392H112Q44 392 44 316Z',K,'none')+
   path('M34 98Q34 26 114 26H332Q380 26 394 86L954 104L950 310L378 324Q360 382 306 382H102Q34 382 34 306Z',W,K,6))+
  layer('friezaCard',
   clip(rect(58,48,298,312,'rx="34"'),
    rect(58,48,298,312,'#84f5a8','class="friezaBg" rx="34"')+
    line('M58 144H356M58 248H356M158 48V360M258 48V360','#100f1224',2)+
    layer('friezaBase',sprite('villains',0,46,56,316))+
    layer('friezaGold',sprite('villains',1,46,56,316),'opacity="0"'))+
   rect(58,48,298,312,'none','rx="34" stroke="#100f12" stroke-width="5"'))+
  layer('plReadout',
   at(404,116,
    rect(0,0,524,42,K)+txt(18,30,'SCOUTER POWER LEVEL',21,Y)+
    rect(348,6,166,30,'#18f09c','class="plBadgeBg" rx="3"')+txt(431,28,'NORMAL',19,K,'plBadgeTxt','middle')+
    txt(16,112,fmt(sliderVal),68,K,'plNum')+txt(514,108,'MAX '+fmt(max),20,G,'m','end')))+
  layer('plMeter',
   rect(418,238,496,28,K,'rx="14"')+
   rect(424,244,220,16,'#18f09c','class="plFill" rx="8"')+
   rep(5,i=>{const tx=428+i*119;return line('M'+tx+' 276V288',K,3)+txt(tx,305,fmt(min+span*(i/4)),13,K,'m','middle')})+
   layer('plKnob',cir(0,0,24,'#18f09c','stroke="#100f12" stroke-width="5" class="knobRing"')+
    line('M-13 0H13M0 -13V13',K,3)+cir(0,0,6,W,'stroke="#100f12" stroke-width="3"')))+
  layer('overTag',label(20,14,'OVER 9000!',254,-9)),
  '<button class="hit plTrack" role="slider" aria-label="Power level" aria-valuemin="'+min+'" aria-valuemax="'+max+'" aria-valuenow="'+sliderVal+'" style="left:39%;top:42%;width:56%;height:26%"></button>')
 const track=$('.plTrack'),friezaBase=$('.friezaBase'),friezaGold=$('.friezaGold'),friezaBg=$('.friezaBg'),friezaCard=$('.friezaCard')
 const plNum=$('.plNum'),plFill=$('.plFill'),plKnob=$('.plKnob'),badgeBg=$('.plBadgeBg'),badgeTxt=$('.plBadgeTxt'),knobRing=$('.knobRing'),overTag=$('.overTag')
 overTag.style.opacity='0'
 let lastBeep=0
 function setVal(raw,silent=false){
  const prev=sliderVal
  const snapped=min+Math.round((clamp(raw,min,max)-min)/step)*step
  sliderVal=clamp(snapped,min,max)
  const t=(sliderVal-min)/span
  const over=sliderVal>=9000||(max<9000&&t>=.85)
  plNum.textContent=fmt(sliderVal)
  plFill.setAttribute('width',Math.max(20,484*t))
  plFill.setAttribute('fill',over?R:t>.55?Y:'#18f09c')
  knobRing.setAttribute('fill',over?Y:'#18f09c')
  pose(plKnob,428+476*t,252)
  friezaGold.style.opacity=over?'1':'0'
  friezaBase.style.opacity=over?'0':'1'
  friezaBg.setAttribute('fill',over?Y:'#84f5a8')
  overTag.style.opacity=over?'1':'0'
  badgeBg.setAttribute('fill',over?R:t>.55?Y:'#18f09c')
  badgeTxt.setAttribute('fill',over?W:K)
  badgeTxt.textContent=over?'OVER 9000!':t>.55?'SURGING':'NORMAL'
  track.setAttribute('aria-valuenow',sliderVal)
  if(!silent&&prev!==sliderVal){
   changed(root,sliderVal)
   announce($,'Power level '+fmt(sliderVal)+(over?' — OVER 9000! Golden Frieza active':''))
   const prevOver=prev>=9000||(max<9000&&(prev-min)/span>=.85)
   if(over&&!prevOver){
    punch(friezaCard,380)
    fold(root,[[340,120,10],[940,210,36],[350,320,8]])
    action(overTag,[[0,-35,-20,-12,1.5,1.5,0],[.42,0,4,2,.92,.92],rest],380)
    cue('overNine',.58)
   }else{
    const now=performance.now()
    if(now-lastBeep>65){lastBeep=now;cue('scouterBeep',.34,.85+t*.45,'slider')}
   }
  }
 }
 grab(track,{
  start(e){setVal(min+clamp((X(root,e)-428)/476)*span)},
  move(_dx,_dy,e){setVal(min+clamp((X(root,e)-428)/476)*span)}
 })
 track.onkeydown=e=>{
  const d={ArrowRight:step,ArrowUp:step,ArrowLeft:-step,ArrowDown:-step,PageUp:step*5,PageDown:-step*5,Home:-span,End:span}[e.key]
  if(d==null)return
  e.preventDefault();setVal(sliderVal+d)
 }
 setVal(sliderVal,true)
 return ()=>{}
}

let accOpen=false
function accordion(root){
 const host=root.getRootNode().host
 const qTitle=(host?.getAttribute('title')||'WHAT POWERS SHIKAUI?').toUpperCase()
 const qBody=host?.getAttribute('body')||'Zero-dependency Web Components with Shadow DOM, inline Web Audio SFX, and vintage Akira Toriyama style manga ink animation.'
 accOpen=host?.hasAttribute('open')?true:accOpen
 const $=ui(root,
  layer('accDrawer',at(294,162,path('M10 12H656L672 252H18Z',K)+path('M0 0H646L662 240H8Z',W,K,6)+
   path('M12 12H636L640 42L12 16Z',dots)+rect(16,204,630,16,Y),1))+
  layer('accSeal',at(326,188,path('M0 0L606 18L598 76L8 56Z',K)+txt(303,46,'CAPSULE SEALED · SLICE BANNER TO READ',21,Y,'','middle'),-1.5))+
  layer('accHead',at(292,38,path('M10 12H658L670 124H20Z',K)+path('M0 0H648L660 112H10Z',W,K,6)+
   rect(14,14,96,84,R)+txt(62,68,'FAQ',36,W,'','middle')+
   txt(126,70,qTitle.length>26?qTitle.slice(0,25)+'…':qTitle,27,K,'accTitle')+
   rect(512,22,120,66,Y,'class="pillBox" stroke="#100f12" stroke-width="4"')+txt(572,65,'OPEN +',25,K,'pillTxt','middle'),-2))+
  layer('trunksCard',at(18,22,star(140,210,136,Y,-8)+
   layer('trBase',sprite('villains',3,-18,18,322))+
   layer('trSsj',sprite('forms-plus',1,-18,18,322),'opacity="0"')))+
  layer('swordFlash',at(300,-12,clip(rect(0,0,280,450),sprite('fusion',3,0,0,460))),'opacity="0"'),
  '<div class="shika-acc-panel" id="acc-panel" hidden>'+qBody.replaceAll('<','&lt;')+'</div>'+
  '<button class="hit accBtn" aria-expanded="'+accOpen+'" aria-controls="acc-panel" aria-label="'+qTitle.replaceAll('"','&quot;')+'" style="left:30%;top:7%;width:66%;height:24%"></button>')
 const btn=$('.accBtn'),drawer=$('.accDrawer'),seal=$('.accSeal'),panel=$('.shika-acc-panel')
 const pillBox=$('.pillBox'),pillTxt=$('.pillTxt'),trCard=$('.trunksCard'),sword=$('.swordFlash'),trBase=$('.trBase'),trSsj=$('.trSsj')
 sword.style.opacity='0'
 function draw(next,silent=false){
  accOpen=next
  btn.setAttribute('aria-expanded',next)
  panel.hidden=!next
  seal.style.opacity=next?'0':'1'
  drawer.style.opacity=next?'1':'0'
  trBase.style.opacity=next?'0':'1'
  trSsj.style.opacity=next?'1':'0'
  pillBox.setAttribute('fill',next?K:Y)
  pillTxt.setAttribute('fill',next?Y:K)
  pillTxt.textContent=next?'CLOSE ×':'OPEN +'
  if(!silent){
   changed(root,next)
   if(next){
    punch(trCard,360)
    fold(root,[[940,95,8],[310,200,36],[950,365,8]],false,430)
    action(sword,[[0,-110,-60,-35,1,1,1],[.45,190,110,18,1.15,1.15,.95],[1,480,220,38,1,1,0]],420)
    action(drawer,[[0,0,-24,0,1,.4,0],[.5,0,4,0,1.02,1.03,1],rest],360)
    cue('swordSlash',.58);announce($,'Accordion opened — '+qBody)
   }else{
    punch($('.accHead'),300)
    cue('swordSheathe',.5);announce($,'Accordion sealed shut')
   }
  }
 }
 btn.onclick=()=>draw(!accOpen)
 draw(accOpen,true)
 return ()=>{}
}

let toastOpen=false
function toast(root){
 const host=root.getRootNode().host
 const msgText=host?.getAttribute('message')||'Kamehameha! Settings saved & live.'
 const durMs=host?.hasAttribute('duration')?Math.max(1200,+host.getAttribute('duration')):4200
 const $=ui(root,
  layer('roshiCard',at(22,34,star(160,186,158,R,14)+star(160,186,128,Y,-6)+
   layer('roshiIdle',sprite('masters',0,4,14,312))+
   layer('roshiBuff',sprite('masters',1,0,16,320),'opacity="0"')))+
  layer('kameBeam',path('M240 245L414 96L414 236Z',Y,K,4)+path('M246 245L422 122L422 212Z','#6ef3ff',K,2),'opacity="0"')+
  layer('toastIdleCard',at(356,118,path('M14 14H592L572 190H0Z',K)+path('M6 4H582L562 178H-6Z',W,K,6)+
   path('M6 4H582L562 178H-6Z',dots)+
   rect(18,16,536,42,K)+txt(286,45,'SHIKAKE FM · INSTANT ALERT',22,Y,'','middle')+
   txt(286,102,'FIRE KAMEHAMEHA TOAST',28,K,'','middle'),-1.5))+
  layer('toastCard',at(352,44,path('M14 14L618 4L598 214L4 202Z',K)+path('M4 4L608 -6L588 204L-6 192Z',W,K,6)+
   rect(14,14,564,44,K)+txt(30,45,'LIVE NOTIFICATION · SAVED',22,Y)+
   tzArt('lightning-bolt',504,54,48,10,R)+
   rect(24,162,544,20,K)+rect(28,166,536,12,Y,'class="fuseBar"'),1.5),'opacity="0"')+
  '<div class="shika-toast-msg" hidden>'+msgText.replaceAll('<','&lt;')+'</div>'+
  '<button class="btn dismissBtn" hidden aria-label="Dismiss notification" style="left:79.4%;top:22.2%;font-size:2.2cqw;padding:.65cqw 1.3cqw">DISMISS</button>'+
  '<button class="btn blastBtn" aria-label="Trigger toast notification" style="left:50.5%;top:57%">LAUNCH TOAST</button>')
 const roshiIdle=$('.roshiIdle'),roshiBuff=$('.roshiBuff'),beam=$('.kameBeam')
 const idleCard=$('.toastIdleCard'),liveCard=$('.toastCard'),msgBox=$('.shika-toast-msg'),fuse=$('.fuseBar')
 const blastBtn=$('.blastBtn'),dismissBtn=$('.dismissBtn')
 beam.style.opacity='0';liveCard.style.opacity='0'
 let raf,startAt=0
 function stopFuse(){cancelAnimationFrame(raf)}
 function setToast(next,silent=false){
  toastOpen=next
  stopFuse()
  roshiIdle.style.opacity=next?'0':'1'
  roshiBuff.style.opacity=next?'1':'0'
  beam.style.opacity=next?'1':'0'
  idleCard.style.opacity=next?'0':'1'
  liveCard.style.opacity=next?'1':'0'
  msgBox.hidden=!next
  dismissBtn.hidden=!next
  blastBtn.textContent=next?'RE-FIRE BLAST':'LAUNCH TOAST'
  if(next){
   startAt=performance.now()
   const tick=now=>{
    const p=1-clamp((now-startAt)/durMs)
    fuse.setAttribute('width',Math.max(4,536*p))
    if(p<=0){setToast(false);return}
    if(toastOpen)raf=requestAnimationFrame(tick)
   }
   raf=requestAnimationFrame(tick)
  }else{
   fuse.setAttribute('width',0)
  }
  if(!silent){
   changed(root,next)
   if(next){
    punch($('.roshiCard'),380)
    action(liveCard,[[0,-60,24,4,.84,.84,0],[.4,6,-4,-1,1.04,1.04,1],rest],360)
    cue('kameFire',.58);announce($,'Toast shown: '+msgText)
   }else{
    cue('kameDismiss',.46);announce($,'Toast dismissed')
   }
  }
 }
 blastBtn.onclick=()=>{toastOpen=false;setToast(true);stamp(blastBtn)}
 dismissBtn.onclick=()=>{setToast(false);blastBtn.focus()}
 setToast(toastOpen,true)
 return stopFuse
}

let otpCode=''
function otp(root){
 const host=root.getRootNode().host
 const expected=(host?.getAttribute('code')||'').trim()
 const $=ui(root,
  layer('whisCard',at(178,208,cir(6,8,154,K)+cir(0,0,154,'#8ae2ff','stroke="#100f12" stroke-width="6"')+
   cir(0,0,126,W,'class="whisBg" stroke="#100f12" stroke-width="5"')+cir(0,0,126,dots)+
   clip(cir(0,0,120)+rect(-140,-190,280,190),sprite('masters',2,-128,-166,256))))+
  layer('vaultBox',at(350,62,rect(8,10,606,56)+rect(0,0,606,56,K,'stroke="#100f12" stroke-width="5"')+
   txt(303,38,'ANGELIC VAULT · 4-DIGIT PIN',24,Y,'','middle'),-2)+
   at(350,318,rect(6,8,388,44,K)+rect(0,0,388,44,W,'stroke="#100f12" stroke-width="4"')+
    txt(194,30,expected?'HOST PIN REQUIRED':'ANY 4 DIGITS UNLOCK',18,K,'vaultHint m','middle'),1))+
  layer('vaultBadge',label(20,16,'VERIFIED!',224,-8)),
  '<div class="shika-otp-grid" role="group" aria-label="Four digit PIN">'+
   rep(4,i=>'<input class="shika-otp-box" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="1" autocomplete="one-time-code" aria-label="Digit '+(i+1)+'" style="transform:rotate('+([-4,3,-3,4][i])+'deg)">')+
  '</div>'+
  '<button class="btn otpClear" hidden aria-label="Clear PIN" style="left:75.5%;top:60.5%">CLEAR ×</button>')
 const boxes=[...root.querySelectorAll('.shika-otp-box')],clearBtn=$('.otpClear'),whisCard=$('.whisCard'),whisBg=$('.whisBg'),vaultBox=$('.vaultBox'),hint=$('.vaultHint'),badge=$('.vaultBadge')
 badge.style.opacity='0'
 function checkCode(silent=false){
  const cur=boxes.map(b=>b.value).join('')
  clearBtn.hidden=!cur.length
  if(cur.length<4){
   badge.style.opacity='0';whisBg.setAttribute('fill',W)
   hint.textContent=expected?'HOST PIN REQUIRED':'ANY 4 DIGITS UNLOCK'
   if(!silent&&otpCode!==''){otpCode='';changed(root,'')}
   return
  }
  const ok=!expected||cur===expected
  if(ok){
   otpCode=cur
   badge.style.opacity='1';whisBg.setAttribute('fill',Y)
   hint.textContent='VAULT UNLOCKED · '+cur
   if(!silent){
    changed(root,cur)
    punch(whisCard,380);fold(root,[[330,100,8],[945,205,34],[340,350,8]])
    action(badge,[[0,-30,-20,-10,1.5,1.5,0],[.42,0,4,2,.94,.94],rest],360)
    cue('vaultOpen',.58);announce($,'PIN '+cur+' verified!')
   }
  }else{
   badge.style.opacity='0';whisBg.setAttribute('fill',R)
   hint.textContent='INCORRECT PIN — TRY AGAIN'
   if(!silent){
    changed(root,'')
    action(vaultBox,[[0,-14],[.25,14],[.5,-10],[.75,8],rest],320)
    cue('vaultReject',.56);announce($,'Incorrect PIN')
   }
  }
 }
 if(otpCode.length===4){[...otpCode].forEach((ch,i)=>{boxes[i].value=ch});checkCode(true)}
 boxes.forEach((box,i)=>{
  box.oninput=()=>{
   const d=box.value.replace(/\D/g,'').slice(-1)
   box.value=d
   if(d){cue('staffTap',.42,.92+i*.08,'otp');if(i<3)boxes[i+1].focus()}
   checkCode()
  }
  box.onkeydown=e=>{
   if(e.key==='Backspace'&&!box.value&&i>0){boxes[i-1].value='';boxes[i-1].focus();checkCode()}
   if(e.key==='ArrowLeft'&&i>0){e.preventDefault();boxes[i-1].focus()}
   if(e.key==='ArrowRight'&&i<3){e.preventDefault();boxes[i+1].focus()}
  }
  box.onpaste=e=>{
   const digits=(e.clipboardData?.getData('text')||'').replace(/\D/g,'').slice(0,4)
   if(!digits)return
   e.preventDefault()
   ;[...digits].forEach((ch,k)=>{boxes[k].value=ch})
   boxes[Math.min(3,digits.length-1)].focus()
   checkCode()
  }
 })
 clearBtn.onclick=()=>{
  boxes.forEach(b=>{b.value=''});otpCode='';boxes[0].focus();checkCode()
  cue('kameDismiss',.44)
 }
 return ()=>{}
}

let wizardStep=0
function steps(root){
 const host=root.getRootNode().host
 const custom=(host?.getAttribute('options')||'').split(',').map(s=>s.trim().toUpperCase()).filter(Boolean)
 const names=custom.length===4?custom:['PLAN','BUILD','CHECK','SHIP']
 const xs=[152,384,616,848]
 const twinkles=rep(10,i=>star((92+i*91)%900+46,(54+((i*47)%170)),8+(i%3)*4,i%2?Y:'#6ef3ff',i*21))
 const nodes=rep(4,i=>at(xs[i],214,
  layer('stepNode stepNode'+i,
   cir(4,6,34,K)+cir(0,0,34,W,'class="nodeFill'+i+'" stroke="#100f12" stroke-width="5"')+
   txt(0,11,two(i+1),27,K,'nodeTxt'+i,'middle'))))
 const $=ui(root,
  layer('warpBg',at(32,46,rect(10,12,936,272,'#df0021')+rect(0,0,936,272,K,'stroke="#faf6eb" stroke-width="4"')+
   path('M0 162Q468 38 936 162','none','#faf6eb33',3)+twinkles,-.5))+
  at(310,10,rect(4,6,380,38,K)+rect(0,0,380,38,Y,'stroke="#100f12" stroke-width="4"')+txt(190,26,'INSTANT TRANSMISSION · WIZARD',21,K,'','middle'),-1)+
  line('M152 214H848','#5c5864',12)+
  line('M152 214H152',R,12).replace('<path','<path class="warpTrail"')+
  nodes+
  layer('gokuWarp',star(0,0,64,W,12)+cir(0,0,48,Y,'stroke="#100f12" stroke-width="5"')+
   clip(cir(0,0,44),sprite('masters',3,-52,-48,104))+tzArt('rocket',34,-54,36,18,R)),
  '<div class="shika-steps-labels">'+
   names.map((n,i)=>'<button class="shika-step-btn" data-step="'+i+'" aria-current="'+(i===wizardStep?'step':'false')+'">'+n+'</button>').join('')+
  '</div>'+
  '<button class="btn stepPrev" aria-label="Previous step" style="left:6%;top:72%">BACK</button>'+
  '<button class="btn stepNext" aria-label="Next step" style="left:69%;top:72%">WARP NEXT</button>')
 const goku=$('.gokuWarp'),trail=$('.warpTrail'),stepBtns=[...root.querySelectorAll('.shika-step-btn')],prev=$('.stepPrev'),next=$('.stepNext')
 const nodeFills=rep(4,i=>i).split('').map(i=>$('.nodeFill'+i)),nodeTxts=rep(4,i=>i).split('').map(i=>$('.nodeTxt'+i))
 function go(n,silent=false){
  const clamped=clamp(Math.round(n),0,3)
  const prevStep=wizardStep
  wizardStep=clamped
  pose(goku,xs[clamped],122)
  trail.setAttribute('d','M152 214H'+xs[clamped])
  stepBtns.forEach((b,k)=>b.setAttribute('aria-current',k===clamped?'step':'false'))
  nodeFills.forEach((f,k)=>{
   const done=k<clamped,cur=k===clamped
   f.setAttribute('fill',cur?R:done?Y:W)
   nodeTxts[k].setAttribute('fill',cur?W:K)
   nodeTxts[k].textContent=done?'OK':two(k+1)
  })
  prev.disabled=clamped===0
  next.textContent=clamped===3?'RESTART':'WARP NEXT'
  if(!silent&&prevStep!==clamped){
   changed(root,clamped)
   action(goku,[[0,0,0,0,.3,1.5,.2],[.45,0,-14,0,1.16,.9,1],rest],320)
   fold(root,[[xs[prevStep],214,8],[xs[clamped],214,26]],clamped>prevStep,340)
   cue(clamped===3?'warpDone':'warpBlip',.56)
   announce($,'Step '+(clamped+1)+' of 4: '+names[clamped])
  }
 }
 stepBtns.forEach(b=>b.onclick=()=>go(+b.dataset.step))
 prev.onclick=()=>go(wizardStep-1)
 next.onclick=()=>go(wizardStep<3?wizardStep+1:0)
 go(wizardStep,true)
 return ()=>{}
}

let pickedTags=['ssj']
function tags(root){
 const host=root.getRootNode().host
 const custom=(host?.getAttribute('options')||'').split(',').map(s=>s.trim()).filter(Boolean)
 const labels=(custom.length===4?custom:['SSJ','KI BLAST','SPEED','GUARD']).map(s=>s.toUpperCase())
 const keys=labels.map(s=>s.toLowerCase())
 const $=ui(root,
  layer('tagArena',
   star(500,148,220,'#f0062418',12)+
   line('M120 148H880','#100f1233',4)+
   layer('kidTrunks',rect(-98,-112,212,232)+rect(-108,-120,212,232,W,'stroke="#100f12" stroke-width="5"')+
    clip(rect(-100,-112,196,216),rect(-100,-112,196,216,Y)+rect(-100,-112,196,216,dots)+sprite('fusion',0,-108,-112,212)))+
   layer('kidGoten',rect(-98,-112,212,232)+rect(-108,-120,212,232,W,'stroke="#100f12" stroke-width="5"')+
    clip(rect(-100,-112,196,216),rect(-100,-112,196,216,R)+rect(-100,-112,196,216,dots)+sprite('fusion',1,-108,-112,212)))+
   layer('gotenksHero',at(500,146,star(0,0,152,Y,10)+
    rect(-122,-112,260,224,K)+rect(-130,-120,260,224,W,'stroke="#100f12" stroke-width="6"')+
    clip(rect(-120,-110,240,204),rect(-120,-110,240,204,Y)+rect(-120,-110,240,204,dots)+sprite('fusion',2,-114,-112,226))),'opacity="0"')+
   layer('fusionLabel',label(250,16,'FUSION!',192,-9))),
  '<div class="shika-tags-bar" role="group" aria-label="Select battle tags">'+
   labels.map((lbl,i)=>'<button class="shika-tag" role="switch" data-tag="'+keys[i]+'" aria-pressed="'+pickedTags.includes(keys[i])+'">'+lbl+'</button>').join('')+
  '</div>')
 const tr=$('.kidTrunks'),gt=$('.kidGoten'),hero=$('.gotenksHero'),fTag=$('.fusionLabel'),btns=[...root.querySelectorAll('.shika-tag')]
 hero.style.opacity='0';fTag.style.opacity='0'
 function sync(silent=false){
  const n=pickedTags.length,fused=n>=2
  hero.style.opacity=fused?'1':'0'
  fTag.style.opacity=fused?'1':'0'
  tr.style.opacity=fused?'0':'1'
  gt.style.opacity=fused?'0':'1'
  if(!fused){
   pose(tr,n===1?352:248,148,n===1?-3:-8)
   pose(gt,n===1?648:752,148,n===1?3:8)
  }
  btns.forEach(b=>b.setAttribute('aria-pressed',pickedTags.includes(b.dataset.tag)))
  if(!silent){
   changed(root,[...pickedTags])
   if(fused){
    punch(hero,380);fold(root,[[280,140,12],[720,140,36],[500,260,12]])
    cue('fusionBoom',.6);announce($,n+' tags selected — Gotenks Fused!')
   }else{
    cue('wishTick',.44,.95,'tags');announce($,n+' tag active — pick 2+ to fuse')
   }
  }
 }
 btns.forEach(b=>b.onclick=()=>{
  const k=b.dataset.tag
  pickedTags=pickedTags.includes(k)?pickedTags.filter(x=>x!==k):[...pickedTags,k]
  stamp(b);sync()
 })
 sync(true)
 return ()=>{}
}

let timerState={running:false,remaining:30,duration:30}
function timer(root){
 const host=root.getRootNode().host
 const defDur=host?.hasAttribute('duration')?clamp(+host.getAttribute('duration'),5,3600):30
 timerState={running:false,remaining:defDur,duration:defDur}
 const fmt=s=>two(Math.floor(s/60))+':'+two(s%60)
 const $=ui(root,
  layer('cellCard',
   path('M520 396L612 246H936L988 396Z','#7be038',K,5,'class="cellBg"')+
   line('M590 284H950M555 340H970M740 246L700 396M845 246L875 396',K,3)+
   layer('cellAura',star(788,186,162,Y,16)+path('M646 74L688 134L662 150L700 202M928 84L886 142L914 156L876 206','none',Y,6),'opacity="0"')+
   sprite('villains',2,616,14,344))+
  layer('clockCard',at(26,42,rect(10,12,566,356)+rect(0,0,566,356,W,'stroke="#100f12" stroke-width="6"')+
   rect(14,14,538,50,K)+txt(26,48,'CELL GAMES CLOCK',23,Y)+
   rect(24,78,518,138,K)+txt(283,180,fmt(timerState.remaining),98,Y,'clockTxt','middle')+
   rect(24,228,518,16,'#322d36')+rect(24,228,518,16,'#7be038','class="clockBar"'),-1.5))+
  layer('timeUpTag',label(648,14,'TIME UP!',220,-8)),
  '<div class="shika-presets" role="group" aria-label="Timer presets" style="left:29.5%;top:11.8%;width:27%">'+
   [10,30,60].map(s=>'<button class="shika-preset" data-sec="'+s+'" aria-pressed="'+(timerState.duration===s)+'">'+s+'S</button>').join('')+
  '</div>'+
  '<button class="btn timerStart" style="left:8%;top:62%">START</button>'+
  '<button class="btn timerReset" style="left:33%;top:62%">RESET</button>')
 const txtEl=$('.clockTxt'),bar=$('.clockBar'),cellBg=$('.cellBg'),cellCard=$('.cellCard'),cellAura=$('.cellAura'),upTag=$('.timeUpTag')
 const startBtn=$('.timerStart'),resetBtn=$('.timerReset'),presets=[...root.querySelectorAll('.shika-preset')]
 upTag.style.opacity='0'
 let iv=null
 const stop=()=>{clearInterval(iv);iv=null}
 function emit(){
  changed(root,{running:timerState.running,remaining:timerState.remaining,duration:timerState.duration})
 }
 function draw(){
  const r=timerState.remaining,d=Math.max(1,timerState.duration),frac=r/d,low=r>0&&r<=5
  txtEl.textContent=fmt(r)
  txtEl.setAttribute('fill',r===0||low?R:Y)
  bar.setAttribute('width',Math.max(6,518*frac))
  bar.setAttribute('fill',r===0||low?R:frac<.4?Y:'#7be038')
  cellBg.setAttribute('fill',r===0?R:low?Y:'#7be038')
  cellAura.style.opacity=timerState.running||r===0||low?'1':'0'
  upTag.style.opacity=r===0?'1':'0'
  startBtn.textContent=timerState.running?'PAUSE':'START'
  presets.forEach(p=>p.setAttribute('aria-pressed',+p.dataset.sec===timerState.duration))
 }
 function start(){
  if(timerState.running)return
  if(timerState.remaining<=0)timerState.remaining=timerState.duration
  timerState.running=true;draw();emit();cue('ringGong',.45);announce($,'Timer running')
  iv=setInterval(()=>{
   if(!timerState.running)return
   timerState.remaining=Math.max(0,timerState.remaining-1)
   draw()
   if(timerState.remaining===0){
    stop();timerState.running=false;draw();emit()
    punch(cellCard,400);fold(root,[[320,90,8],[945,210,32],[330,360,8]])
    cue('ringGong',.65);announce($,'Time up!')
   }else{
    cue('clockTick',timerState.remaining<=5?.52:.28,timerState.remaining<=5?1.15:1,'clock')
   }
  },1000)
 }
 startBtn.onclick=()=>{
  if(timerState.running){stop();timerState.running=false;draw();emit();cue('clockTick',.42,.8,'clock');announce($,'Timer paused')}
  else start()
 }
 resetBtn.onclick=()=>{stop();timerState={running:false,remaining:timerState.duration,duration:timerState.duration};draw();emit();cue('clockTick',.44,.9,'clock');announce($,'Timer reset')}
 presets.forEach(p=>p.onclick=()=>{
  stop();const sec=+p.dataset.sec
  timerState={running:false,remaining:sec,duration:sec};draw();emit();stamp(p);cue('clockTick',.45,1.1,'clock');announce($,'Preset '+sec+' seconds')
 })
 draw()
 if(host)host.value={...timerState}
 return stop
}

let swatchVal={name:'gold',hex:'#ffe030'}
function swatch(root){
 const palette=[
  {name:'gold',title:'SSJ GOLD',hex:'#ffe030',fighter:'SSJ GOKU'},
  {name:'kaioken',title:'KAIOKEN',hex:'#f00624',fighter:'KAIO-KEN'},
  {name:'broly',title:'BROLY LSSJ',hex:'#18f09c',fighter:'BROLY'},
  {name:'ultra',title:'ULTRA UI',hex:'#c7dcff',fighter:'ULTRA INSTINCT'}
 ]
 const forms=palette.map((_,i)=>layer('auraForm auraForm'+i,sprite('aura',i,512,8,452))).join('')
 const $=ui(root,
  layer('swatchCard',at(32,36,rect(0,0,376,46,K)+txt(188,32,'AURA ACCENT PALETTE',23,Y,'','middle'),-2))+
  layer('auraCard',
   path('M450 28L976 12L946 410L418 424Z',Y,K,6,'class="auraBg"')+
   path('M450 28L976 12L946 410L418 424Z',dots)+
   star(726,210,185,W,14)+forms+
   at(560,368,rect(6,8,340,48,K)+rect(0,0,340,48,K,'stroke="#faf6eb" stroke-width="3"')+
    txt(170,32,'SSJ GOKU · #FFE030',22,Y,'auraMeta','middle'),-2)),
  '<div class="shika-swatches" role="radiogroup" aria-label="Choose aura accent color" style="left:4.2%;top:21%;width:36%;height:56%;gap:1.5cqw">'+
   palette.map((p,i)=>'<button class="shika-swatch" role="radio" data-idx="'+i+'" aria-checked="'+(p.name===swatchVal.name)+'" style="transform:rotate('+([-3,1.5,-2,2][i])+'deg)">'+
    '<i style="background:'+p.hex+'"></i><span><b>'+p.title+'</b><em>'+p.hex.toUpperCase()+'</em></span></button>').join('')+
  '</div>')
 const formEls=[...root.querySelectorAll('.auraForm')],bg=$('.auraBg'),meta=$('.auraMeta'),aCard=$('.auraCard')
 const btns=[...root.querySelectorAll('.shika-swatch')]
 function pick(idx,silent=false){
  const i=clamp(Math.round(idx),0,3),chosen=palette[i]
  swatchVal={name:chosen.name,hex:chosen.hex}
  bg.setAttribute('fill',chosen.hex)
  meta.textContent=chosen.fighter+' · '+chosen.hex.toUpperCase()
  formEls.forEach((f,k)=>f.style.opacity=k===i?'1':'0')
  btns.forEach((b,k)=>b.setAttribute('aria-checked',k===i))
  if(!silent){
   changed(root,swatchVal)
   punch(aCard,360)
   fold(root,[[460,100,10],[945,215,34],[470,360,8]])
   cue('auraCharge',.54,.9+i*.09,'aura')
   announce($,'Accent set to '+chosen.title+' ('+chosen.hex+')')
  }
 }
 btns.forEach(b=>b.onclick=()=>{pick(+b.dataset.idx);stamp(b)})
 btns.forEach((b,i)=>b.onkeydown=e=>{
  const d={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[e.key]
  if(!d)return
  e.preventDefault();const n=clamp(i+d,0,3);pick(n);btns[n].focus()
 })
 pick(palette.findIndex(p=>p.name===swatchVal.name),true)
 return ()=>{}
}
