let fcState={ext:'tsx',files:['hero.tsx']}
function filecreate(root){
 const exts=['tsx','css','json']
 const previews={
  tsx:n=>'export const '+n.replace(/[^a-zA-Z0-9]/g,'')+' = () => <Capsule/>',
  css:n=>'/* '+n+' */ .ki-aura { border: 3px solid #100f12 }',
  json:n=>'{"file":"'+n+'","capsule":"#09","bp":9001}'
 }
 const cols={tsx:'#4cd4ff',css:'#ff2e88',json:'#18f09c'}
 const $=ui(root,
  layer('fcCard',at(32,30,rect(12,14,548,352,K)+rect(0,0,548,352,W,'stroke="#100f12" stroke-width="6"')+
   rect(10,10,528,46,K)+txt(28,41,'CAPSULE FILE FORGE',21,Y)+
   rect(402,17,124,32,'#18f09c','rx="3"')+txt(464,39,'1 FILE',17,K,'fcCountTxt m','middle')+
   rect(24,250,500,34,'#16141a','stroke="#100f12" stroke-width="3"')+
   txt(38,273,'export const card = () => <Capsule/>',15,Y,'fcCodePrev m')))+
  layer('fcHero',at(590,14,layer('fcStar',star(190,196,170,Y,12))+
   cir(190,196,146,W,'class="fcBg" stroke="#100f12" stroke-width="6"')+
   cir(190,196,158,'none','class="fcAura" stroke="#18f09c" stroke-width="4" stroke-dasharray="18 10" opacity="0"')+
   clip(cir(190,196,140),cir(190,196,140,dots)+
    layer('fcF0',sprite('legends',0,38,48,304))+
    layer('fcF1',sprite('aura',0,38,46,304),'opacity="0"')+
    layer('fcF2',sprite('aura',3,38,46,304),'opacity="0"'))+
   tzArt('floppy-disk',24,22,48,-12,'#777bb1')+
   tzArt('sparkle-four',310,20,44,12,Y)))+
  layer('fcTag',label(692,16,'FORGED!',200,-8)),
  '<div class="shika-fc-wrap">'+
   '<div class="shika-fc-bar"><input class="shika-fc-in" maxlength="20" placeholder="component name" value="card" aria-label="New file name"><div class="shika-fc-exts" role="group" aria-label="Extension">'+
    exts.map(x=>'<button class="shika-fc-ext" data-ext="'+x+'" aria-pressed="'+(x===fcState.ext)+'">.'+x.toUpperCase()+'</button>').join('')+
   '</div></div>'+
   '<div class="shika-fc-list" aria-label="Created files"></div>'+
   '<div class="shika-fc-acts">'+
    '<button class="tzBtn fcGo">'+tz('plus',14)+' CREATE FILE</button>'+
    '<button class="tzBtn sec fcReset" aria-label="Reset files">'+tz('undo',14)+' RESET</button>'+
   '</div>'+
  '</div>')
 const inp=$('.shika-fc-in'),listEl=$('.shika-fc-list'),extBtns=[...root.querySelectorAll('.shika-fc-ext')]
 const cntTxt=$('.fcCountTxt'),prevTxt=$('.fcCodePrev'),f0=$('.fcF0'),f1=$('.fcF1'),f2=$('.fcF2'),bg=$('.fcBg'),aura=$('.fcAura'),starEl=$('.fcStar path'),tag=$('.fcTag'),hero=$('.fcHero')
 function draw(silent=false){
  extBtns.forEach(b=>b.setAttribute('aria-pressed',b.dataset.ext===fcState.ext))
  listEl.innerHTML=fcState.files.slice(-4).map((f,i)=>{
   const ext=(f.split('.').pop()||'tsx')
   return '<span class="shika-fc-chip" style="border-left:.75cqw solid '+(cols[ext]||Y)+'">'+tz('code',11)+' #0'+(i+1)+' '+f.replaceAll('<','&lt;')+'</span>'
  }).join('')
  const latest=fcState.files.at(-1)||'hero.tsx'
  const lex=latest.split('.').pop()||'tsx'
  cntTxt.textContent=fcState.files.length+(fcState.files.length===1?' FILE':' FILES')
  prevTxt.textContent=(previews[lex]||previews.tsx)(latest).slice(0,48)
  const n=fcState.files.length,tier=n>=3?2:n===2?1:0
  f0.style.opacity=tier===0?'1':'0';f1.style.opacity=tier===1?'1':'0';f2.style.opacity=tier===2?'1':'0'
  bg.setAttribute('fill',['#ffe030','#18f09c','#c7dcff'][tier]);starEl.setAttribute('fill',tier===2?R:Y)
  aura.setAttribute('opacity',tier>=1?'1':'0')
  tag.style.opacity=n>=2?'1':'0'
  if(!silent)changed(root,{ext:fcState.ext,files:[...fcState.files]})
 }
 extBtns.forEach(b=>b.onclick=()=>{fcState={...fcState,ext:b.dataset.ext};stamp(b);cue('modeSwitch',.45);draw();announce($,'Extension .'+fcState.ext)})
 $('.fcGo').onclick=()=>{
  const raw=(inp.value||'module').trim().replace(/[^a-zA-Z0-9_-]/g,'')||'capsule'
  let name=raw+'.'+fcState.ext
  if(fcState.files.includes(name))name=raw+'-'+(fcState.files.length+1)+'.'+fcState.ext
  fcState={...fcState,files:[...fcState.files.slice(-3),name]}
  stamp($('.fcGo'));punch(hero,340)
  if(fcState.files.length>=3)fold(root,[[580,90,8],[920,200,32],[580,340,8]])
  cue('fileForge',.58);draw();announce($,'Created '+name)
 }
 $('.fcReset').onclick=()=>{fcState={ext:'tsx',files:['hero.tsx']};stamp($('.fcReset'));cue('drawerShut',.44);draw();announce($,'Reset workspace files')}
 draw(true)
 return ()=>{}
}

let fdState={view:'work',files:['config.env','secret.key','build.log'],trash:[]}
function filedelete(root){
 const fm=typeof images!=='undefined'&&images['fox-mask']||'fox-mask.webp'
 const $=ui(root,
  layer('fdCard',at(32,30,rect(12,14,548,352,K)+rect(0,0,548,352,W,'stroke="#100f12" stroke-width="6"')+
   rect(10,10,528,46,K)+txt(28,41,'HAKAI FILE MANAGER',21,Y)+
   rect(402,17,124,32,'#dad4cc','class="fdStatPill" rx="3"')+txt(464,39,'NAP MODE',16,K,'fdStatTxt m','middle')))+
  layer('fdHero',at(590,14,layer('fdStar',star(190,196,170,'#a459ff',12))+
   cir(190,196,146,W,'class="fdBg" stroke="#100f12" stroke-width="6"')+
   cir(190,196,158,'none','class="fdOrb" stroke="#c64dff" stroke-width="5" stroke-dasharray="18 10" opacity="0"')+
   clip(cir(190,196,140),cir(190,196,140,dots)+
    layer('fdSleep','<image href="'+fm+'" x="-206" y="22" width="528" height="264"/>')+
    layer('fdAwake','<image href="'+fm+'" x="52" y="55" width="552" height="276"/>','opacity="0"'))+
   tzArt('anger-mark',306,20,46,-10,'#ff2e88')))+
  layer('fdTag',label(692,16,'HAKAI!',190,-8)),
  '<div class="shika-fd-wrap">'+
   '<div class="shika-fd-tabs" role="tablist">'+
    '<button class="shika-fd-tab" role="tab" data-v="work" aria-selected="true">WORKSPACE (3)</button>'+
    '<button class="shika-fd-tab" role="tab" data-v="trash" aria-selected="false">TRASH (0)</button>'+
   '</div>'+
   '<div class="shika-fd-rows"></div>'+
   '<button class="tzBtn sec fdPurge" style="align-self:flex-start">'+tz('sparkles',13)+' HAKAI TOP FILE</button>'+
  '</div>')
 const tabs=[...root.querySelectorAll('.shika-fd-tab')],rows=$('.shika-fd-rows'),purge=$('.fdPurge')
 const sleep=$('.fdSleep'),awake=$('.fdAwake'),orb=$('.fdOrb'),bg=$('.fdBg'),pill=$('.fdStatPill'),stTxt=$('.fdStatTxt'),starEl=$('.fdStar path'),tag=$('.fdTag'),hero=$('.fdHero')
 function draw(silent=false){
  tabs[0].textContent='WORKSPACE ('+fdState.files.length+')'
  tabs[1].textContent='TRASH ('+fdState.trash.length+')'
  tabs.forEach(t=>t.setAttribute('aria-selected',t.dataset.v===fdState.view))
  const list=fdState.view==='trash'?fdState.trash:fdState.files
  rows.innerHTML=list.length?list.map(f=>'<div class="shika-fd-row"><span>'+tz('code',12)+' '+f+'</span><button class="shika-fd-act" data-f="'+f+'">'+(fdState.view==='trash'?tz('undo',12)+' RESTORE':tz('x',12)+' DELETE')+'</button></div>').join(''):'<span class="shika-tr-empty">'+(fdState.view==='trash'?'TRASH BIN EMPTY':'ALL FILES ERASED!')+'</span>'
  rows.querySelectorAll('.shika-fd-act').forEach(b=>b.onclick=()=>{
   const f=b.dataset.f
   if(fdState.view==='trash'){
    fdState={...fdState,trash:fdState.trash.filter(x=>x!==f),files:[...fdState.files,f]}
    cue('trashRestore',.54);punch(hero,300);draw();announce($,'Restored '+f)
   }else{
    fdState={...fdState,files:fdState.files.filter(x=>x!==f),trash:[...fdState.trash,f]}
    cue('hakaiBlast',.58);punch(hero,360);fold(root,[[580,90,8],[920,200,32],[580,340,8]]);draw();announce($,'Beerus erased '+f)
   }
  })
  const trashed=fdState.trash.length>0
  sleep.style.opacity=trashed?'0':'1';awake.style.opacity=trashed?'1':'0';orb.style.opacity=trashed?'1':'0'
  bg.setAttribute('fill',trashed?'#8f3dff':'#e8e2d5');starEl.setAttribute('fill',trashed?R:'#a459ff')
  pill.setAttribute('fill',trashed?'#ff2e88':'#dad4cc');stTxt.setAttribute('fill',trashed?W:K)
  stTxt.textContent=trashed?fdState.trash.length+' IN BIN':'NAP MODE'
  tag.style.opacity=trashed?'1':'0'
  purge.innerHTML=fdState.trash.length?tz('undo',13)+' RESTORE ALL':tz('sparkles',13)+' HAKAI TOP FILE'
  if(!silent)changed(root,{view:fdState.view,files:[...fdState.files],trash:[...fdState.trash]})
 }
 tabs.forEach(t=>t.onclick=()=>{fdState={...fdState,view:t.dataset.v};stamp(t);cue('modeSwitch',.44);draw()})
 purge.onclick=()=>{
  if(fdState.trash.length){
   fdState={view:'work',files:[...fdState.files,...fdState.trash],trash:[]}
   cue('trashRestore',.55);punch(hero,320);draw();announce($,'All files restored')
  }else if(fdState.files.length){
   const first=fdState.files[0]
   fdState={...fdState,files:fdState.files.slice(1),trash:[...fdState.trash,first]}
   cue('hakaiBlast',.6);punch(hero,360);fold(root,[[580,90,8],[920,200,32],[580,340,8]]);draw();announce($,'Hakai deleted '+first)
  }
 }
 draw(true)
 return ()=>{}
}

let frState={editing:false,name:'draft-v1.md'}
function filerename(root){
 const presets=['draft-v1.md','capsule-spec.md','release-v2.md']
 const $=ui(root,
  layer('frCard',at(32,30,rect(12,14,548,352,K)+rect(0,0,548,352,W,'stroke="#100f12" stroke-width="6"')+
   rect(10,10,528,46,K)+txt(28,41,'INLINE FILE RENAME',21,Y)+
   rect(24,254,240,56,'#f2ede2','stroke="#100f12" stroke-width="3"')+txt(38,275,'FROM (ORIGINAL)',13,R,'m')+txt(38,298,'draft-v1.md',18,K,'m')+
   rect(278,254,246,56,Y,'class="frDiffBox" stroke="#100f12" stroke-width="3"')+txt(292,275,'ACTIVE TARGET',13,K,'m')+txt(292,298,'draft-v1.md',18,K,'frNewTxt m')))+
  layer('frHero',at(590,14,layer('frStar',star(190,196,170,Y,12))+
   cir(190,196,146,W,'class="frBg" stroke="#100f12" stroke-width="6"')+
   cir(190,196,158,'none','class="frAura" stroke="#ff2e88" stroke-width="4" stroke-dasharray="16 10" opacity="0"')+
   clip(cir(190,196,140),cir(190,196,140,dots)+
    layer('frBase',sprite('heroes-z2',2,36,48,308))+
    layer('frBeast',sprite('legends-z2',1,34,46,312),'opacity="0"'))+
   tzArt('curly-arrow',306,20,44,14,'#f48f48')+
   tzArt('sparkle-four',24,22,42,-12,'#ff2e88')))+
  layer('frTag',label(692,16,'RENAMED!',200,-8)),
  '<div class="shika-fr-wrap">'+
   '<div class="shika-fr-display"><span class="shika-fr-fname">'+tz('code',15)+' <b>'+frState.name+'</b></span><button class="tzBtn frEditBtn">'+tz('pencil',13)+' RENAME</button></div>'+
   '<div class="shika-fr-editrow" hidden><input class="shika-fr-in" maxlength="24" value="'+frState.name+'" aria-label="Rename filename"><button class="tzBtn frSaveBtn">'+tz('check',13)+' SAVE</button><button class="tzBtn sec frCancelBtn" aria-label="Cancel rename">'+tz('x',13)+'</button></div>'+
   '<div class="shika-fr-pres" role="group" aria-label="Quick names">'+
    presets.map(p=>'<button class="shika-fr-p" data-n="'+p+'">'+p+'</button>').join('')+
   '</div>'+
  '</div>')
 const disp=$('.shika-fr-display'),editRow=$('.shika-fr-editrow'),fname=$('.shika-fr-fname b'),inp=$('.shika-fr-in')
 const editBtn=$('.frEditBtn'),saveBtn=$('.frSaveBtn'),cancelBtn=$('.frCancelBtn'),preBtns=[...root.querySelectorAll('.shika-fr-p')]
 const base=$('.frBase'),beast=$('.frBeast'),bg=$('.frBg'),aura=$('.frAura'),diffBox=$('.frDiffBox'),newTxt=$('.frNewTxt'),starEl=$('.frStar path'),tag=$('.frTag'),hero=$('.frHero')
 function draw(silent=false){
  disp.hidden=frState.editing;editRow.hidden=!frState.editing
  fname.textContent=frState.name
  newTxt.textContent=frState.name.slice(0,20)
  const shifted=frState.name!=='draft-v1.md'
  diffBox.setAttribute('fill',shifted?'#18f09c':Y)
  base.style.opacity=shifted?'0':'1';beast.style.opacity=shifted?'1':'0'
  bg.setAttribute('fill',shifted?'#ff2e88':'#dad4cc');starEl.setAttribute('fill',shifted?R:Y);aura.setAttribute('opacity',shifted?'1':'0')
  tag.style.opacity=shifted?'1':'0'
  preBtns.forEach(b=>b.setAttribute('aria-pressed',b.dataset.n===frState.name))
  if(!silent)changed(root,{...frState})
 }
 editBtn.onclick=()=>{frState={...frState,editing:true};inp.value=frState.name;cue('modeSwitch',.44);draw();inp.focus();inp.select()}
 cancelBtn.onclick=()=>{frState={...frState,editing:false};cue('drawerShut',.42);draw()}
 saveBtn.onclick=()=>{
  const next=(inp.value||'').trim().replace(/\s+/g,'-')||'untitled.md'
  frState={editing:false,name:next};stamp(saveBtn);punch(hero,340);fold(root,[[580,90,8],[920,200,32],[580,340,8]]);cue('renameSave',.58);draw();announce($,'Renamed to '+next)
 }
 inp.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();saveBtn.click()}else if(e.key==='Escape'){cancelBtn.click()}}
 preBtns.forEach(b=>b.onclick=()=>{
  frState={editing:false,name:b.dataset.n};stamp(b);punch(hero,320);cue('renameSave',.54);draw();announce($,'Switched name to '+b.dataset.n)
 })
 draw(true)
 return ()=>{}
}

let clState={copies:0}
function fileclone(root){
 const $=ui(root,
  layer('clCard',at(32,30,rect(12,14,548,352,K)+rect(0,0,548,352,W,'stroke="#100f12" stroke-width="6"')+
   rect(10,10,528,46,K)+txt(28,41,'MULTI-FORM CLONER',21,Y)+
   txt(512,41,'0/3 COPIES',18,Y,'clCntTxt m','end')+
   layer('clFan',
    rect(34,76,434,110,'#f2ede2','stroke="#100f12" stroke-width="4"')+
    rect(34,76,434,26,K)+txt(48,95,'SHEET 00 · bundle.min.js (42 KB)',15,Y,'m')+
    txt(48,136,'export default capsuleConfig',18,'#6d6870','m')+
    layer('clC1',at(18,34,rect(34,76,434,110,Y,'stroke="#100f12" stroke-width="4"')+
     rect(34,76,434,26,K)+txt(48,95,'CLONE 01 · bundle-copy-1.js',15,Y,'m')+txt(48,142,'Multi-Form Duplicate Ready',18,K,'m')),'opacity="0"')+
    layer('clC2',at(36,68,rect(34,76,434,110,'#18f09c','stroke="#100f12" stroke-width="4"')+
     rect(34,76,434,26,K)+txt(48,95,'CLONE 02 · bundle-copy-2.js',15,Y,'m')+txt(48,142,'Piccolo Afterimage #2',18,K,'m')),'opacity="0"')+
    layer('clC3',at(54,102,rect(34,76,434,110,'#4cd4ff','stroke="#100f12" stroke-width="4"')+
     rect(34,76,434,26,K)+txt(48,95,'CLONE 03 · bundle-copy-3.js',15,Y,'m')+txt(48,142,'Orange Piccolo Peak Stack',18,K,'m')),'opacity="0"'))))+
  layer('clHero',at(590,14,layer('clStar',star(190,196,170,'#18f09c',12))+
   cir(190,196,146,W,'class="clBg" stroke="#100f12" stroke-width="6"')+
   cir(190,196,158,'none','class="clGhost" stroke="#ff8c2e" stroke-width="5" stroke-dasharray="18 10" opacity="0"')+
   clip(cir(190,196,140),cir(190,196,140,dots)+
    layer('clP0',sprite3('crew',2,52,32,276,345))+
    layer('clP1',sprite3('mask-crew',2,52,32,276,345),'opacity="0"')+
    layer('clP2',sprite('legends-z2',2,36,46,308),'opacity="0"'))+
   tzArt('sparkle-four',24,22,44,-12,'#18f09c')))+
  layer('clTag',label(692,16,'CLONED!',200,-8)),
  '<div class="shika-cl-acts">'+
   '<button class="tzBtn clDup">'+tz('copy',14)+' DUPLICATE (0/3)</button>'+
   '<button class="tzBtn sec clClear">'+tz('undo',14)+' CLEAR</button>'+
  '</div>')
 const cEls=[$('.clC1'),$('.clC2'),$('.clC3')],pEls=[$('.clP0'),$('.clP1'),$('.clP2')]
 const bg=$('.clBg'),ghost=$('.clGhost'),cnt=$('.clCntTxt'),starEl=$('.clStar path'),tag=$('.clTag'),hero=$('.clHero'),dupBtn=$('.clDup')
 function draw(silent=false){
  const n=clState.copies,tier=n>=2?2:n===1?1:0
  cEls.forEach((el,k)=>el.style.opacity=k<n?'1':'0')
  pEls.forEach((p,k)=>p.style.opacity=k===tier?'1':'0')
  ghost.style.opacity=n>=1?'1':'0'
  bg.setAttribute('fill',['#c7f7ce','#ffe030','#ff8c2e'][tier]);starEl.setAttribute('fill',tier===2?'#ff8c2e':'#18f09c')
  cnt.textContent=n+'/3 COPIES'
  tag.style.opacity=n>=1?'1':'0'
  dupBtn.innerHTML=tz('copy',14)+' DUPLICATE ('+n+'/3)'
  if(!silent)changed(root,{copies:clState.copies})
 }
 dupBtn.onclick=()=>{
  const next=clState.copies>=3?0:clState.copies+1
  clState={copies:next};stamp(dupBtn);punch(hero,340)
  if(next>=2)fold(root,[[580,90,8],[920,200,32],[580,340,8]])
  cue('cloneSnap',.56,.9+next*.1,'cl');draw();announce($,'Cloned '+next+'/3 file copies')
 }
 $('.clClear').onclick=()=>{clState={copies:0};stamp($('.clClear'));cue('drawerShut',.44);draw();announce($,'Copies cleared')}
 draw(true)
 return ()=>{}
}

let pmState={vis:'private',r:true,w:false,x:false}
function fileperm(root){
 const $=ui(root,
  layer('pmCard',at(32,30,rect(12,14,548,352,K)+rect(0,0,548,352,W,'stroke="#100f12" stroke-width="6"')+
   rect(10,10,528,46,K)+txt(28,41,'CHMOD VAULT ACCESS',21,Y)+
   rect(386,17,138,32,Y,'class="pmModePill" rx="3"')+txt(455,39,'400',19,K,'pmOctal m','middle')+
   rect(24,250,500,60,'#16141a','stroke="#100f12" stroke-width="3"')+
   txt(40,278,'-r-------- · PRIVATE SEAL ACTIVE',18,Y,'pmMaskTxt m')+
   txt(40,300,'Toggle visibility or R/W/X permission bits above',13,'#cfc8ba','m')))+
  layer('pmHero',at(590,14,layer('pmStar',star(190,196,170,Y,12))+
   cir(190,196,146,W,'class="pmBg" stroke="#100f12" stroke-width="6"')+
   clip(cir(190,196,140),cir(190,196,140,dots)+
    layer('pmPriv',sprite('villains',3,36,48,308))+
    layer('pmPub',sprite('forms-plus',1,34,46,312),'opacity="0"')+
    layer('pmBars',line('M110 56V336M190 56V336M270 56V336','#100f12',8)))+
   tzArt('game-coral-key',306,18,50,14,'#bc5457')))+
  layer('pmTag',label(692,16,'PUBLIC!',200,-8)),
  '<div class="shika-pm-wrap">'+
   '<div class="shika-pm-vis" role="group" aria-label="File visibility">'+
    '<button class="shika-pm-v" data-v="private" aria-pressed="true">PRIVATE VAULT</button>'+
    '<button class="shika-pm-v" data-v="public" aria-pressed="false">PUBLIC ACCESS</button>'+
   '</div>'+
   '<div class="shika-pm-bits" role="group" aria-label="Permissions"></div>'+
  '</div>')
 const bitsEl=$('.shika-pm-bits'),vBtns=[...root.querySelectorAll('.shika-pm-v')],octTxt=$('.pmOctal'),pill=$('.pmModePill'),maskTxt=$('.pmMaskTxt')
 const priv=$('.pmPriv'),pub=$('.pmPub'),bars=$('.pmBars'),bg=$('.pmBg'),starEl=$('.pmStar path'),tag=$('.pmTag'),hero=$('.pmHero')
 function draw(silent=false){
  const u=(pmState.r?4:0)+(pmState.w?2:0)+(pmState.x?1:0),g=pmState.vis==='public'?u:0
  const sym=(pmState.r?'r':'-')+(pmState.w?'w':'-')+(pmState.x?'x':'-')
  const world=pmState.vis==='public'?sym:'---'
  octTxt.textContent=''+u+g+g+' CHMOD'
  const unsealed=pmState.vis==='public'||(pmState.w&&pmState.x)
  pill.setAttribute('fill',unsealed?'#18f09c':Y)
  maskTxt.textContent='-'+sym+world+world+' · '+(unsealed?'WORLD READABLE':'SEALED VAULT')
  maskTxt.setAttribute('fill',unsealed?'#18f09c':Y)
  vBtns.forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===pmState.vis))
  const list=[['r','READ (4)'],['w','WRITE (2)'],['x','EXEC (1)']]
  bitsEl.innerHTML=list.map(([k,lbl])=>{
   const on=pmState[k]
   return '<button class="shika-pm-bit" data-b="'+k+'" aria-pressed="'+on+'">'+(on?tz('check',13):tz('x',13))+' '+lbl+'</button>'
  }).join('')
  bitsEl.querySelectorAll('.shika-pm-bit').forEach(b=>b.onclick=()=>{
   const k=b.dataset.b
   pmState={...pmState,[k]:!pmState[k]};stamp(b);punch(hero,300);cue('lockTurn',.52);draw();announce($,'Toggled '+k.toUpperCase()+' bit')
  })
  priv.style.opacity=unsealed?'0':'1';pub.style.opacity=unsealed?'1':'0'
  bars.style.opacity=unsealed?'0':'.55'
  bg.setAttribute('fill',unsealed?'#ffe030':'#dad4cc');starEl.setAttribute('fill',unsealed?R:'#8ae2ff')
  tag.style.opacity=unsealed?'1':'0'
  if(!silent)changed(root,{...pmState})
 }
 vBtns.forEach(b=>b.onclick=()=>{pmState={...pmState,vis:b.dataset.v};stamp(b);punch(hero,340);cue('lockTurn',.58);draw();announce($,'Visibility: '+pmState.vis)})
 draw(true)
 return ()=>{}
}

let navState={route:'docs',mobile:false,dark:false,menuOpen:false}
function navbar(root){
 const routes=['docs','blocks','pricing','login']
 const info={docs:['API REFERENCE','Components · Hooks · A11y Guide'],blocks:['80 UI CONTROLS','Zero-dep comic blocks library'],pricing:['CAPSULE PRO · $15/MO','MIT core + lifetime pro audio'],login:['CAPSULE ID SIGN-IN','Biometric & Scouter token auth']}
 const $=ui(root,
  layer('nvWin',rect(48,36,908,334,K,'class="nvShadow"')+rect(36,24,908,334,W,'class="nvSurface" stroke="#100f12" stroke-width="6"')+
   rect(36,24,908,68,K,'class="nvHead"')+txt(62,68,'ShikaUI',32,Y,'nvLogo br')+
   layer('nvBody',
    rect(60,114,578,84,Y,'class="nvCardA" stroke="#100f12" stroke-width="4"')+
    txt(82,148,'API REFERENCE',24,K,'nvRouteTxt')+
    txt(82,178,'Components · Hooks · A11y Guide',16,K,'nvSub m')+
    rect(60,214,280,114,'#e8e2d5','class="nvCardB" stroke="#100f12" stroke-width="4"')+
    txt(82,250,'ACTIVE ROUTE',17,R,'m')+txt(82,286,'/DOCS',26,K,'nvSlug')+
    rect(358,214,280,114,'#16141a','class="nvCardC" stroke="#100f12" stroke-width="4"')+
    txt(380,252,'VIEWPORT',17,Y,'m')+txt(380,286,'908PX DESKTOP',23,W,'nvSizeTxt')+
    layer('nvH0',at(686,104,cir(112,114,104,Y,'stroke="#100f12" stroke-width="5"')+clip(cir(112,114,98),sprite('cast-plus',2,6,4,212))))+
    layer('nvH1',at(686,104,cir(112,114,104,'#4cd4ff','stroke="#faf6eb" stroke-width="5"')+clip(cir(112,114,98),sprite('aura',3,0,0,224))),'opacity="0"'))),
  '<div class="shika-nv-bar">'+
   '<div class="shika-nv-links">'+routes.map(r=>'<button class="shika-nv-a" data-r="'+r+'" aria-current="'+(r==='docs'?'page':'false')+'">'+r.toUpperCase()+'</button>').join('')+'</div>'+
   '<div class="shika-nv-tools">'+
    '<button class="shika-nv-t nvMob" aria-pressed="false" aria-label="Toggle mobile width">'+tz('grid',13)+' DESKTOP</button>'+
    '<button class="shika-nv-t nvDark" aria-pressed="false" aria-label="Toggle dark surface">'+tz('moon',13)+' DARK</button>'+
    '<button class="shika-nv-t nvBurg" hidden aria-expanded="false" aria-label="Toggle mobile menu">MENU '+tz('chevron',12)+'</button>'+
   '</div>'+
  '</div>'+
  '<div class="shika-nv-drop" hidden>'+
   routes.map(r=>'<button class="shika-nv-da" data-r="'+r+'">/'+r.toUpperCase()+'</button>').join('')+
  '</div>')
 const shad=$('.nvShadow'),surf=$('.nvSurface'),head=$('.nvHead'),logo=$('.nvLogo')
 const rTxt=$('.nvRouteTxt'),sub=$('.nvSub'),slug=$('.nvSlug'),szTxt=$('.nvSizeTxt'),cA=$('.nvCardA'),cB=$('.nvCardB'),h0=$('.nvH0'),h1=$('.nvH1')
 const links=[...root.querySelectorAll('.shika-nv-a,.shika-nv-da')],mobBtn=$('.nvMob'),darkBtn=$('.nvDark'),burgBtn=$('.nvBurg'),dropEl=$('.shika-nv-drop'),barEl=$('.shika-nv-bar')
 function draw(silent=false){
  const dk=navState.dark,mb=navState.mobile
  const x=mb?180:36,w=mb?640:908
  shad.setAttribute('x',x+12);shad.setAttribute('width',w)
  surf.setAttribute('x',x);surf.setAttribute('width',w);surf.setAttribute('fill',dk?'#16141a':W)
  head.setAttribute('x',x);head.setAttribute('width',w)
  logo.setAttribute('x',x+24)
  cA.setAttribute('x',x+24);cA.setAttribute('width',mb?370:578)
  cB.setAttribute('x',x+24);cB.setAttribute('width',mb?178:280)
  $('.nvCardC').setAttribute('x',x+(mb?214:322));$('.nvCardC').setAttribute('width',mb?180:280)
  rTxt.setAttribute('x',x+44);sub.setAttribute('x',x+44);slug.setAttribute('x',x+44);szTxt.setAttribute('x',x+(mb?232:344))
  pose(h0,mb?584:686,104);pose(h1,mb?584:686,104)
  const [hd,sd]=info[navState.route]||info.docs
  rTxt.textContent=hd;sub.textContent=sd;slug.textContent='/'+navState.route.toUpperCase();szTxt.textContent=mb?'430PX MOBILE':'908PX DESKTOP'
  h0.style.opacity=dk?'0':'1';h1.style.opacity=dk?'1':'0'
  mobBtn.innerHTML=tz('grid',13)+' '+(mb?'MOBILE':'DESKTOP');mobBtn.setAttribute('aria-pressed',mb)
  darkBtn.innerHTML=tz(dk?'sun':'moon',13)+' '+(dk?'LIGHT':'DARK');darkBtn.setAttribute('aria-pressed',dk)
  root.querySelector('.shika-nv-links').hidden=mb
  burgBtn.hidden=!mb;burgBtn.setAttribute('aria-expanded',navState.menuOpen)
  dropEl.hidden=!(mb&&navState.menuOpen)
  barEl.classList.toggle('nvMobMode',mb)
  links.forEach(a=>a.setAttribute('aria-current',a.dataset.r===navState.route?'page':'false'))
  if(!silent)changed(root,{...navState})
 }
 links.forEach(a=>a.onclick=()=>{navState={...navState,route:a.dataset.r,menuOpen:false};stamp(a);cue('navSnap',.52);draw();announce($,'Navigated to /'+navState.route)})
 mobBtn.onclick=()=>{navState={...navState,mobile:!navState.mobile,menuOpen:false};stamp(mobBtn);cue('modeSwitch',.48);draw()}
 darkBtn.onclick=()=>{navState={...navState,dark:!navState.dark};stamp(darkBtn);punch($('.nvBody'),300);cue('navSnap',.55);draw()}
 burgBtn.onclick=()=>{navState={...navState,menuOpen:!navState.menuOpen};cue('menuPop',.46);draw(true)}
 draw(true)
 return ()=>{}
}

let ftrState={link:'changelog',subscribed:false}
function footer(root){
 const links=['changelog','docs','privacy','license']
 const $=ui(root,
  layer('ftWin',rect(48,46,908,334,K)+rect(36,34,908,334,K,'stroke="#faf6eb" stroke-width="5"')+
   rect(52,50,876,52,Y)+txt(72,85,'SHIKAUI · CAPSULE FOOTER',24,K)+
   tzArt('paper-plane',866,38,50,-12,'#8abbe0')+
   layer('ftHero',at(62,114,cir(110,118,96,'#18f09c','class="ftRing" stroke="#faf6eb" stroke-width="4"')+
    clip(cir(110,118,90),
     layer('ftShen',sprite('cast-plus',3,-8,-8,236))+
     layer('ftPoru',sprite('forms-plus',3,-8,-8,236),'opacity="0"'))))+
   txt(312,152,'ACTIVE FOOTER ROUTE: /CHANGELOG',21,Y,'ftRoute')+
   txt(312,184,'SHIKAKE FM RADIO · ZERO DEPENDENCIES · MIT',18,W,'mk'))+
  layer('ftTag',label(692,16,'JOINED!',196,-8)),
  '<div class="shika-ft-wrap">'+
   '<div class="shika-ft-cols" role="navigation" aria-label="Footer sitemap">'+
    links.map(l=>'<button class="shika-ft-lnk" data-l="'+l+'" aria-current="'+(l==='changelog'?'page':'false')+'">'+l.toUpperCase()+'</button>').join('')+
   '</div>'+
   '<div class="shika-ft-form"><input class="shika-ft-in" type="email" placeholder="you@capsule.dev" aria-label="Newsletter email"><button class="tzBtn ftSub">'+tz('arrowR',13)+' SUBSCRIBE</button></div>'+
  '</div>')
 const rTxt=$('.ftRoute'),shen=$('.ftShen'),poru=$('.ftPoru'),tag=$('.ftTag'),hero=$('.ftHero'),subBtn=$('.ftSub'),inEl=$('.shika-ft-in')
 const lnkEls=[...root.querySelectorAll('.shika-ft-lnk')]
 function draw(silent=false){
  rTxt.textContent='ACTIVE FOOTER ROUTE: /'+ftrState.link.toUpperCase()
  lnkEls.forEach(b=>b.setAttribute('aria-current',b.dataset.l===ftrState.link?'page':'false'))
  shen.style.opacity=ftrState.subscribed?'0':'1';poru.style.opacity=ftrState.subscribed?'1':'0'
  tag.style.opacity=ftrState.subscribed?'1':'0'
  subBtn.innerHTML=ftrState.subscribed?tz('check',13)+' SUBSCRIBED':tz('arrowR',13)+' SUBSCRIBE'
  subBtn.style.background=ftrState.subscribed?'#18f09c':Y
  if(!silent)changed(root,{...ftrState})
 }
 lnkEls.forEach(b=>b.onclick=()=>{ftrState={...ftrState,link:b.dataset.l};stamp(b);cue('crumbStep',.46);draw();announce($,'Footer link /'+ftrState.link)})
 subBtn.onclick=()=>{
  ftrState={...ftrState,subscribed:!ftrState.subscribed}
  stamp(subBtn);punch(hero,360)
  if(ftrState.subscribed){fold(root,[[300,110,8],[910,210,30],[310,330,8]]);cue('footerSub',.6);announce($,'Subscribed '+((inEl.value||'warrior@capsule.dev')))}
  else cue('drawerShut',.44)
  draw()
 }
 draw(true)
 return ()=>{}
}

let hcState={layout:'split',launched:false}
function herocta(root){
 const layouts=['split','centered','minimal']
 const $=ui(root,
  layer('hcWin',rect(48,38,908,340,K)+rect(36,26,908,340,W,'class="hcBg" stroke="#100f12" stroke-width="6"')+
   rect(36,26,908,46,K)+txt(58,57,'SAIYAN HERO SECTION COMPOSER',21,Y)+
   tzArt('rocket',874,18,52,12,'#f48f48')+
   layer('hcStage',
    layer('hcH0',at(614,88,star(134,132,120,Y,10)+clip(cir(134,132,110),sprite('heroes-z2',3,6,4,256))))+
    layer('hcH1',at(648,96,star(118,118,108,'#4cd4ff',10)+clip(cir(118,118,98),sprite('legends-z2',0,4,4,228)))+
     at(64,96,star(118,118,108,R,10)+clip(cir(118,118,98),sprite('warriors-z',0,4,4,228))),'opacity="0"')+
    layer('hcH2',at(676,102,rect(0,0,224,224,K,'stroke="#100f12" stroke-width="4"')+txt(112,126,'80',92,Y,'','middle')+txt(112,172,'WEB CONTROLS',22,W,'','middle')),'opacity="0"'))+
   txt(68,144,'BUILD FASTER',48,K,'hcHeadline','start')+
   txt(68,186,'Comic web UI with zero dependencies',24,K,'hcSub mk','start'))+
  layer('hcTag',label(692,16,'LAUNCHED!',204,-8)),
  '<div class="shika-hc-sw" role="group" aria-label="Hero layout">'+
   layouts.map(l=>'<button class="shika-hc-l" data-l="'+l+'" aria-pressed="'+(l==='split')+'">'+l.toUpperCase()+'</button>').join('')+
  '</div>'+
  '<button class="tzBtn hcGo" style="left:6.8%;top:56%">'+tz('sparkles',14)+' LAUNCH HERO</button>')
 const h0=$('.hcH0'),h1=$('.hcH1'),h2=$('.hcH2'),head=$('.hcHeadline'),sub=$('.hcSub'),bg=$('.hcBg'),tag=$('.hcTag'),go=$('.hcGo'),swBtns=[...root.querySelectorAll('.shika-hc-l')],swWrap=$('.shika-hc-sw')
 function draw(silent=false){
  const l=hcState.layout
  swBtns.forEach(b=>b.setAttribute('aria-pressed',b.dataset.l===l))
  h0.style.opacity=l==='split'?'1':'0';h1.style.opacity=l==='centered'?'1':'0';h2.style.opacity=l==='minimal'?'1':'0'
  const ctr=l==='centered'
  head.setAttribute('x',ctr?490:68);head.setAttribute('text-anchor',ctr?'middle':'start')
  sub.setAttribute('x',ctr?490:68);sub.setAttribute('text-anchor',ctr?'middle':'start')
  swWrap.style.left=ctr?'34%':'6.8%'
  go.style.left=ctr?'38%':'6.8%'
  bg.setAttribute('fill',hcState.launched?'#fff7cc':W)
  tag.style.opacity=hcState.launched?'1':'0'
  go.innerHTML=hcState.launched?tz('check',14)+' DEPLOYED!':tz('sparkles',14)+' LAUNCH HERO'
  if(!silent)changed(root,{...hcState})
 }
 swBtns.forEach(b=>b.onclick=()=>{hcState={...hcState,layout:b.dataset.l};stamp(b);cue('heroShift',.52);draw();announce($,'Hero layout: '+hcState.layout)})
 go.onclick=()=>{hcState={...hcState,launched:!hcState.launched};stamp(go);punch($('.hcStage'),340);if(hcState.launched)fold(root,[[580,90,8],[920,200,32],[580,340,8]]);cue('heroShift',.6);draw()}
 draw(true)
 return ()=>{}
}

let mmState={open:'components'}
function megamenu(root){
 const cats=[
  {id:'components',lbl:'COMPONENTS',title:'SSJ3 UI PRIMITIVES',links:[['Buttons & Badges','Cutout paper CTA pack'],['Form Inputs','OTP, password & sliders'],['Data Tables','Sort & rank grids'],['Modals & Drawers','Pod hatch & side vault']],sheet:'heroes-z2',idx:1,bg:'#ffe030'},
  {id:'resources',lbl:'RESOURCES',title:'WHIS ANGEL GUIDES',links:[['Quickstart CLI','npx shadcn add shikaui'],['Shadow DOM Spec','Zero-leak web standards'],['Audio Engine','Web Audio SFX synthesizer'],['Trazo SVG Pack','Hand-drawn vector pack']],sheet:'masters',idx:2,bg:'#8ae2ff'},
  {id:'company',lbl:'COMPANY',title:'CAPSULE CORP LAB',links:[['About ShikaUI','Shikake FM design system'],['Release Notes','v3.0 — 80 web controls'],['MIT License','Open source attribution'],['GitHub Repo','codewithevilxd/shikaui']],sheet:'cast-plus',idx:2,bg:'#18f09c'}
 ]
 const pics=cats.map(c=>layer('mmP_'+c.id,sprite(c.sheet,c.idx,18,12,232),'opacity="0"')).join('')
 const $=ui(root,
  layer('mmBar',rect(46,38,908,68,K)+rect(36,28,908,68,W,'stroke="#100f12" stroke-width="5"')+
   rect(36,28,220,68,K)+txt(146,72,'ShikaUI',32,Y,'br','middle'))+
  layer('mmDrop',at(36,110,rect(10,12,908,274,K)+rect(0,0,908,274,W,'stroke="#100f12" stroke-width="6"')+
   rect(14,14,268,246,'#ffe030','class="mmSide" stroke="#100f12" stroke-width="4"')+
   clip(rect(16,16,264,242),pics)+
   txt(312,48,'SSJ3 UI PRIMITIVES',22,K,'mmTitle')+
   rect(312,226,574,32,'#16141a','rx="3"')+txt(328,248,'SELECT ANY ROUTE CARD TO INSPECT SPECS',15,Y,'mmFoot m'))),
  '<div class="shika-mm-triggers" role="menubar" aria-label="Mega menu">'+
   cats.map(c=>'<button class="shika-mm-trig" role="menuitem" data-c="'+c.id+'" aria-expanded="'+(mmState.open===c.id)+'">'+c.lbl+' '+tz('chevron',11)+'</button>').join('')+
  '</div>'+
  '<div class="shika-mm-grid"></div>')
 const drop=$('.mmDrop'),grid=$('.shika-mm-grid'),title=$('.mmTitle'),footTxt=$('.mmFoot'),side=$('.mmSide'),trigs=[...root.querySelectorAll('.shika-mm-trig')]
 function draw(silent=false){
  const cur=cats.find(c=>c.id===mmState.open)
  trigs.forEach(t=>t.setAttribute('aria-expanded',t.dataset.c===mmState.open))
  drop.style.opacity=cur?'1':'0';grid.hidden=!cur
  if(cur){
   title.textContent=cur.title;side.setAttribute('fill',cur.bg)
   cats.forEach(c=>{const el=$('.mmP_'+c.id);if(el)el.style.opacity=c.id===cur.id?'1':'0'})
   grid.innerHTML=cur.links.map(([l,sub])=>'<button class="shika-mm-item" data-item="'+l+'"><b>'+tz('compass',12)+' '+l+'</b><small>'+sub+'</small></button>').join('')
   grid.querySelectorAll('.shika-mm-item').forEach(b=>b.onclick=()=>{
    stamp(b);footTxt.textContent='ROUTE OPENED: /'+cur.id+'/'+b.dataset.item.toLowerCase().replace(/[^a-z0-9]+/g,'-');cue('megaDrop',.5);announce($,'Opened '+b.dataset.item)
   })
  }
  if(!silent)changed(root,mmState.open)
 }
 trigs.forEach(t=>t.onclick=()=>{
  const id=t.dataset.c
  mmState={open:mmState.open===id?null:id};stamp(t);if(mmState.open)punch(drop,280);cue('megaDrop',.54);draw();announce($,mmState.open?'Mega menu: '+mmState.open:'Menu collapsed')
 })
 draw(true)
 return ()=>{}
}

let sbState={collapsed:false,tab:'overview'}
function sidebar(root){
 const tabs=[
  {id:'overview',lbl:'OVERVIEW',ico:'grid',sheet:'masters',idx:3,title:'BASE DASHBOARD',kpi:'9,001 BP',sub:'Kame System Online · 60 FPS',bg:'#ffe030',bars:[34,52,44,72,64]},
  {id:'analytics',lbl:'SCOUTER',ico:'compass',sheet:'voices',idx:0,title:'POWER METRICS',kpi:'48.2K REQ',sub:'Latency 11ms · Zero Drops',bg:'#18f09c',bars:[64,38,76,54,86]},
  {id:'settings',lbl:'SHIELD',ico:'code',sheet:'heroes-z2',idx:0,title:'ACCESS RULES',kpi:'100% LOCK',sub:'Shadow DOM Isolation Active',bg:'#4cd4ff',bars:[82,78,86,80,90]},
  {id:'logs',lbl:'ULTRA LOG',ico:'terminal',sheet:'aura',idx:3,title:'REALTIME STREAM',kpi:'0 ERRORS',sub:'Ultra Instinct Daemon Healthy',bg:'#c7dcff',bars:[46,68,90,74,94]}
 ]
 const pics=tabs.map(t=>layer('sbP_'+t.id,sprite(t.sheet,t.idx,16,12,220),'opacity="0"')).join('')
 const $=ui(root,
  layer('sbWin',rect(46,38,908,340,K)+rect(36,28,908,340,W,'stroke="#100f12" stroke-width="6"')+
   rect(36,28,236,340,K,'class="sbRailSvg"')+
   tzArt('solid-star',868,36,44,12,'#9be3a3')+
   layer('sbMain',txt(12,48,'BASE DASHBOARD',26,K,'sbTitle')+txt(12,78,'Kame System Online · 60 FPS',20,R,'sbSub mk')+
    rect(12,102,296,88,'#f2ede2','stroke="#100f12" stroke-width="4"')+
    txt(28,136,'TELEMETRY',15,K,'m')+txt(28,174,'9,001 BP',34,K,'sbKpi')+
    rect(12,208,296,94,'#16141a','stroke="#100f12" stroke-width="4"')+
    rep(5,i=>rect(34+i*54,284-i*10,36,12+i*10,'#18f09c','class="sbBar'+i+'"'))+
    at(348,26,cir(128,128,112,'#ffe030','class="sbOrb" stroke="#100f12" stroke-width="5"')+clip(cir(128,128,106),cir(128,128,106,dots)+pics)))),
  '<div class="shika-sb-rail" aria-label="Workspace navigation">'+
   '<button class="shika-sb-col" aria-expanded="true" aria-label="Collapse sidebar">'+tz('arrowL',13)+' <span>COLLAPSE</span></button>'+
   tabs.map(t=>'<button class="shika-sb-item" data-t="'+t.id+'" aria-current="'+(t.id==='overview'?'page':'false')+'">'+tz(t.ico,14)+' <span>'+t.lbl+'</span></button>').join('')+
   '<div class="shika-sb-user">'+tz('sparkles',12)+' <span>KAME ADMIN</span></div>'+
  '</div>')
 const railSvg=$('.sbRailSvg'),main=$('.sbMain'),railHtml=$('.shika-sb-rail'),colBtn=$('.shika-sb-col'),tEl=$('.sbTitle'),sEl=$('.sbSub'),kEl=$('.sbKpi'),orb=$('.sbOrb')
 const items=[...root.querySelectorAll('.shika-sb-item')],bars=[0,1,2,3,4].map(i=>$('.sbBar'+i))
 function draw(silent=false){
  const col=sbState.collapsed,cur=tabs.find(t=>t.id===sbState.tab)||tabs[0]
  railSvg.setAttribute('width',col?84:236)
  pose(main,col?146:296,38)
  railHtml.classList.toggle('sbCol',col)
  colBtn.setAttribute('aria-expanded',!col)
  colBtn.innerHTML=tz(col?'arrowR':'arrowL',13)+(col?'':' <span>COLLAPSE</span>')
  tEl.textContent=cur.title;sEl.textContent=cur.sub;kEl.textContent=cur.kpi;orb.setAttribute('fill',cur.bg)
  cur.bars.forEach((h,i)=>{bars[i].setAttribute('y',288-h);bars[i].setAttribute('height',h);bars[i].setAttribute('fill',cur.bg)})
  tabs.forEach(t=>{const el=$('.sbP_'+t.id);if(el)el.style.opacity=t.id===cur.id?'1':'0'})
  items.forEach(b=>b.setAttribute('aria-current',b.dataset.t===cur.id?'page':'false'))
  if(!silent)changed(root,{...sbState})
 }
 colBtn.onclick=()=>{sbState={...sbState,collapsed:!sbState.collapsed};cue('railSlide',.5);draw();announce($,sbState.collapsed?'Sidebar collapsed':'Sidebar expanded')}
 items.forEach(b=>b.onclick=()=>{sbState={...sbState,tab:b.dataset.t};stamp(b);punch(main,280);cue('railSlide',.54);draw();announce($,'Opened '+sbState.tab)})
 draw(true)
 return ()=>{}
}

let umState={items:[{name:'sprites.webp',pct:40},{name:'manifest.json',pct:70}],done:false}
function uploadmulti(root){
 const pool=['tokens.css','audio.wav','manifest.json','theme.json']
 const $=ui(root,
  layer('umCard',at(32,30,rect(12,14,548,352,K)+rect(0,0,548,352,W,'stroke="#100f12" stroke-width="6"')+
   rect(10,10,528,46,K)+txt(28,41,'CAPSULE BATCH UPLOAD',21,Y)+
   rect(394,17,132,32,Y,'class="umPctBg" rx="3"')+txt(460,39,'55% AVG',17,K,'umPctTxt m','middle')+
   rect(24,292,500,36,'#16141a','rx="3"')+
   txt(274,316,'CLICK ANY FILE ROW TO BOOST +30% PROGRESS',14,Y,'umHint m','middle')))+
  layer('umHero',at(590,14,layer('umStar',star(190,196,170,Y,12))+
   cir(190,196,146,W,'class="umBg" stroke="#100f12" stroke-width="6"')+
   clip(cir(190,196,140),cir(190,196,140,dots)+
    layer('umWait',sprite('machines',1,68,74,244))+
    layer('umDone',sprite('universe-top',2,36,48,308),'opacity="0"'))+
   tzArt('trophy',310,18,50,-8,'#ebb444')))+
  layer('umTag',label(692,16,'ALL SENT!',200,-8)),
  '<div class="shika-um-wrap">'+
   '<div class="shika-um-list"></div>'+
   '<div class="shika-um-acts">'+
    '<button class="tzBtn sec umAdd">'+tz('plus',13)+' ADD ASSET</button>'+
    '<button class="tzBtn umSend">'+tz('sparkles',13)+' UPLOAD ALL</button>'+
   '</div>'+
  '</div>')
 const listEl=$('.shika-um-list'),pctTxt=$('.umPctTxt'),pctBg=$('.umPctBg'),wait=$('.umWait'),doneEl=$('.umDone'),bg=$('.umBg'),starEl=$('.umStar path'),tag=$('.umTag'),hero=$('.umHero')
 function draw(silent=false){
  const avg=Math.round(umState.items.reduce((s,x)=>s+x.pct,0)/Math.max(1,umState.items.length))
  pctTxt.textContent=avg+'% AVG'
  pctBg.setAttribute('fill',umState.done?'#18f09c':Y)
  listEl.innerHTML=umState.items.map((it,idx)=>'<div class="shika-um-row"><button class="shika-um-boost" data-i="'+idx+'" title="Boost upload progress">'+tz('code',11)+' '+it.name+'</button><span class="shika-um-bar"><i style="width:'+it.pct+'%"></i></span><em>'+it.pct+'%</em><button class="shika-um-rm" data-i="'+idx+'" aria-label="Remove '+it.name+'">'+tz('x',11)+'</button></div>').join('')
  listEl.querySelectorAll('.shika-um-boost').forEach(b=>b.onclick=()=>{
   const i=+b.dataset.i
   const items=umState.items.map((x,k)=>k===i?{...x,pct:Math.min(100,x.pct+30)}:x)
   umState={items,done:items.every(x=>x.pct===100)};cue('fileForge',.48);draw()
  })
  listEl.querySelectorAll('.shika-um-rm').forEach(b=>b.onclick=()=>{
   const i=+b.dataset.i
   if(umState.items.length<=1)return
   const next=umState.items.filter((_,k)=>k!==i)
   umState={items:next,done:next.every(x=>x.pct===100)};cue('drawerShut',.44);draw()
  })
  wait.style.opacity=umState.done?'0':'1';doneEl.style.opacity=umState.done?'1':'0'
  bg.setAttribute('fill',umState.done?'#18f09c':'#8ae2ff');starEl.setAttribute('fill',umState.done?R:Y)
  tag.style.opacity=umState.done?'1':'0'
  if(!silent)changed(root,{done:umState.done,items:umState.items.map(x=>({...x}))})
 }
 $('.umAdd').onclick=()=>{
  const pick=pool[umState.items.length%pool.length]
  umState={done:false,items:[...umState.items.slice(-2),{name:pick,pct:25}]};stamp($('.umAdd'));cue('fileForge',.48);draw();announce($,'Queued '+pick)
 }
 $('.umSend').onclick=()=>{
  umState={done:true,items:umState.items.map(x=>({...x,pct:100}))}
  stamp($('.umSend'));punch(hero,360);fold(root,[[580,90,8],[920,200,32],[580,340,8]]);cue('batchDone',.6);draw();announce($,'Uploaded '+umState.items.length+' assets!')
 }
 draw(true)
 return ()=>{}
}

let deState={valid:true,saved:false,text:'{"hero":"Goku","bp":9001}'}
function diffeditor(root){
 const samples=[['GOKU','{"hero":"Goku","bp":9001}'],['EGO','{"form":"Ultra Ego","tier":"S+"}'],['TEST ERR','{"broken": }']]
 const $=ui(root,
  layer('deCard',at(32,30,rect(12,14,548,352,K)+rect(0,0,548,352,W,'stroke="#100f12" stroke-width="6"')+
   rect(10,10,528,46,K)+txt(28,41,'ZEN JSON EDITOR',21,Y)+
   txt(512,41,'26 BYTES',17,Y,'deBytes m','end')))+
  layer('deHero',at(590,14,layer('deStar',star(190,196,170,'#a459ff',12))+
   cir(190,196,146,W,'class="deBg" stroke="#100f12" stroke-width="6"')+
   clip(cir(190,196,140),cir(190,196,140,dots)+
    layer('deEgo',sprite('legends-z2',3,34,46,312))+
    layer('deErr',sprite('villains',0,36,48,308),'opacity="0"'))+
   layer('deStOk',tzArt('checkmark',306,18,50,-8,'#73c276'))+
   layer('deStBad',tzArt('hand-drawn-x',306,18,50,8,'#d95961'),'opacity="0"')))+
  layer('deTag',label(692,16,'SAVED!',200,-8)),
  '<div class="shika-de-wrap">'+
   '<div class="shika-de-top"><span class="shika-de-badge" data-ok="true">'+tz('check',12)+' VALID JSON</span><div class="shika-de-pres">'+samples.map(([l,v])=>'<button class="shika-de-pre" data-v="'+v.replaceAll('"','&quot;')+'">'+l+'</button>').join('')+'</div></div>'+
   '<div class="shika-de-ed"><div class="shika-de-gut" aria-hidden="true">01<br>02<br>03</div><textarea class="shika-de-in" spellcheck="false" aria-label="JSON configuration">'+deState.text+'</textarea></div>'+
   '<div class="shika-de-acts">'+
    '<button class="tzBtn sec deFmt">'+tz('code',13)+' FORMAT</button>'+
    '<button class="tzBtn deSave">'+tz('sparkles',13)+' SAVE JSON</button>'+
   '</div>'+
  '</div>')
 const badge=$('.shika-de-badge'),bytes=$('.deBytes'),inp=$('.shika-de-in'),ego=$('.deEgo'),err=$('.deErr'),okArt=$('.deStOk'),badArt=$('.deStBad')
 const bg=$('.deBg'),starEl=$('.deStar path'),tag=$('.deTag'),hero=$('.deHero')
 function draw(silent=false){
  const ok=deState.valid
  badge.dataset.ok=ok;badge.innerHTML=ok?tz('check',12)+' VALID JSON':tz('x',12)+' SYNTAX ERR'
  bytes.textContent=deState.text.length+' BYTES'
  ego.style.opacity=ok?'1':'0';err.style.opacity=ok?'0':'1'
  okArt.style.opacity=ok?'1':'0';badArt.style.opacity=ok?'0':'1'
  bg.setAttribute('fill',ok?'#a459ff':R);starEl.setAttribute('fill',ok?Y:R)
  tag.style.opacity=ok&&deState.saved?'1':'0'
  if(!silent)changed(root,{...deState})
 }
 inp.oninput=()=>{
  let ok=true;try{JSON.parse(inp.value)}catch{ok=false}
  deState={valid:ok,saved:false,text:inp.value};draw()
 }
 root.querySelectorAll('.shika-de-pre').forEach(b=>b.onclick=()=>{
  inp.value=b.dataset.v
  let ok=true;try{JSON.parse(inp.value)}catch{ok=false}
  deState={valid:ok,saved:false,text:inp.value};stamp(b);punch(hero,300);cue(ok?'modeSwitch':'hakaiBlast',.5);draw()
 })
 $('.deFmt').onclick=()=>{
  try{
   const pretty=JSON.stringify(JSON.parse(inp.value),null,2)
   inp.value=pretty;deState={valid:true,saved:false,text:pretty};stamp($('.deFmt'));cue('modeSwitch',.48);draw();announce($,'JSON formatted')
  }catch{
   inp.value='{"hero":"Goku","bp":9001}';deState={valid:true,saved:false,text:inp.value};cue('jsonSave',.5);draw();announce($,'Repaired to valid JSON')
  }
 }
 $('.deSave').onclick=()=>{
  if(!deState.valid)return
  deState={...deState,saved:true};stamp($('.deSave'));punch(hero,360);fold(root,[[580,90,8],[920,200,32],[580,340,8]]);cue('jsonSave',.6);draw();announce($,'Saved valid config!')
 }
 draw(true)
 return ()=>{}
}

let tsState=['info']
function toaststack(root){
 const msgs={info:'CAPSULE BUILD READY',warn:'HIGH GRAVITY 500G'}
 let stacked=false
 const $=ui(root,
  layer('tsCard',at(32,30,rect(12,14,548,352,K)+rect(0,0,548,352,W,'stroke="#100f12" stroke-width="6"')+
   rect(10,10,528,46,K)+txt(28,41,'STACKED ALERT QUEUE',21,Y)+
   txt(512,41,'1/3',19,Y,'tsCnt m','end')))+
  layer('tsHero',at(590,14,layer('tsStar',star(190,196,170,Y,12))+
   cir(190,196,146,W,'class="tsBg" stroke="#100f12" stroke-width="6"')+
   clip(cir(190,196,140),cir(190,196,140,dots)+
    layer('ts0',sprite('cast-plus',1,36,48,308))+
    layer('ts1',sprite('cast-plus',0,36,48,308),'opacity="0"')+
    layer('ts2',sprite('aura',2,34,46,312),'opacity="0"'))+
   tzArt('speech-bubble',306,18,50,10,'#b8e1f7')))+
  layer('tsTag',label(692,16,'OVERLOAD!',210,-8)),
  '<div class="shika-ts-wrap">'+
   '<div class="shika-ts-list"></div>'+
   '<div class="shika-ts-acts">'+
    '<button class="tzBtn tsPush" data-k="info">'+tz('plus',13)+' INFO</button>'+
    '<button class="tzBtn tsPush" data-k="warn" style="background:var(--red);color:#fff">'+tz('plus',13)+' WARN</button>'+
    '<button class="tzBtn sec tsFold" aria-pressed="false">'+tz('chevron',12)+' STACK</button>'+
    '<button class="tzBtn sec tsClear" aria-label="Clear alerts">'+tz('undo',13)+'</button>'+
   '</div>'+
  '</div>')
 const listEl=$('.shika-ts-list'),cntTxt=$('.tsCnt'),foldBtn=$('.tsFold'),f0=$('.ts0'),f1=$('.ts1'),f2=$('.ts2')
 const bg=$('.tsBg'),starEl=$('.tsStar path'),tag=$('.tsTag'),hero=$('.tsHero')
 function draw(silent=false){
  const n=tsState.length,tier=n>=3?2:n===2?1:0
  cntTxt.textContent=n+'/3'
  listEl.classList.toggle('isStacked',stacked)
  listEl.innerHTML=n?tsState.map((k,i)=>'<div class="shika-ts-item" data-k="'+k+'" style="--i:'+(n-1-i)+'"><span>'+tz('sparkles',12)+' '+msgs[k]+'</span><button class="shika-ts-rm" data-i="'+i+'" aria-label="Dismiss toast">'+tz('x',11)+'</button></div>').join(''):'<span class="shika-tr-empty">NO ACTIVE ALERTS</span>'
  listEl.querySelectorAll('.shika-ts-rm').forEach(b=>b.onclick=()=>{
   const idx=+b.dataset.i
   tsState=tsState.filter((_,k)=>k!==idx);cue('drawerShut',.44);draw()
  })
  f0.style.opacity=tier===0?'1':'0';f1.style.opacity=tier===1?'1':'0';f2.style.opacity=tier===2?'1':'0'
  bg.setAttribute('fill',['#8ae2ff','#ff9d2e',R][tier]);starEl.setAttribute('fill',tier===2?R:Y)
  tag.style.opacity=n>=3?'1':'0'
  foldBtn.setAttribute('aria-pressed',stacked)
  if(!silent)changed(root,[...tsState])
 }
 root.querySelectorAll('.tsPush').forEach(b=>b.onclick=()=>{
  tsState=[...tsState.slice(-2),b.dataset.k];stamp(b);punch(hero,320)
  if(tsState.length>=3)fold(root,[[580,90,8],[920,200,32],[580,340,8]])
  cue('stackPop',.56);draw();announce($,'Stacked '+tsState.length+'/3 alerts')
 })
 foldBtn.onclick=()=>{stacked=!stacked;stamp(foldBtn);cue('modeSwitch',.44);draw(true)}
 $('.tsClear').onclick=()=>{tsState=[];stamp($('.tsClear'));cue('drawerShut',.42);draw();announce($,'Alerts cleared')}
 draw(true)
 return ()=>{}
}

let stState={branch:'main',synced:true,drawer:false}
function statusbar(root){
 const $=ui(root,
  layer('stWin',rect(46,38,908,334,K)+rect(36,28,908,334,W,'stroke="#100f12" stroke-width="6"')+
   rect(36,28,908,48,K)+txt(58,60,'IDE WORKSPACE · SCOUTER STATUS BAR',21,Y)+
   tzArt('exclamation-mark',870,22,48,12,'#94c974')+
   rect(58,92,518,186,'#16141a','stroke="#100f12" stroke-width="4"')+
   txt(76,124,'// BRANCH: MAIN · capsule.config.ts',16,Y,'stCodeHead m')+
   txt(76,154,'01  export const form = "SUPER SAIYAN";',16,'#b8ffdc','stCodeL1 m')+
   txt(76,180,'02  export const status = "SYNCED";',16,W,'stCodeL2 m')+
   rect(58,200,518,78,'#26222c','class="stDrawerBox" stroke="#100f12" stroke-width="3" opacity="0"')+
   txt(76,246,'[OUTPUT] CAPSULE BUILD OK · 0 WARNINGS',17,'#18f09c','stLogTxt m','start')+
   layer('stHero',at(614,82,cir(146,104,96,'#ffe030','class="stOrb" stroke="#100f12" stroke-width="5"')+
    clip(cir(146,104,90),
     layer('stMain',sprite('masks',1,36,-4,222))+
     layer('stDev',sprite('warriors-z',3,36,-4,222),'opacity="0"'))))),
  '<div class="shika-st-bar" role="status">'+
   '<button class="shika-st-btn stBr">'+tz('terminal',12)+' main</button>'+
   '<button class="shika-st-btn stSync" aria-pressed="true">'+tz('redo',12)+' SYNCED</button>'+
   '<span class="shika-st-meta">LN 14:28 · UTF-8 · TSX</span>'+
   '<button class="shika-st-btn stLog" aria-expanded="false">'+tz('chevron',12)+' OUTPUT (0)</button>'+
  '</div>')
 const brBtn=$('.stBr'),syBtn=$('.stSync'),lgBtn=$('.stLog'),hEl=$('.stCodeHead'),l1=$('.stCodeL1'),l2=$('.stCodeL2'),orb=$('.stOrb'),mEl=$('.stMain'),dEl=$('.stDev'),dBox=$('.stDrawerBox'),logTxt=$('.stLogTxt'),hero=$('.stHero')
 logTxt.style.opacity='0'
 function draw(silent=false){
  const dev=stState.branch==='dev'
  brBtn.innerHTML=tz('terminal',12)+' '+stState.branch
  syBtn.innerHTML=tz('redo',12)+' '+(stState.synced?'SYNCED':'UNSYNCED')
  syBtn.setAttribute('aria-pressed',stState.synced)
  lgBtn.setAttribute('aria-expanded',stState.drawer)
  hEl.textContent='// BRANCH: '+stState.branch.toUpperCase()+' · capsule.config.ts'
  l1.textContent='01  export const form = "'+(dev?'GOKU BLACK ROSE':'SUPER SAIYAN')+'";'
  l1.setAttribute('fill',dev?'#ff8cd9':'#b8ffdc')
  l2.textContent='02  export const sync = "'+(stState.synced?'SYNCED':'DIRTY')+'";'
  mEl.style.opacity=dev?'0':'1';dEl.style.opacity=dev?'1':'0'
  orb.setAttribute('fill',dev?'#ff2e88':'#ffe030')
  dBox.setAttribute('opacity',stState.drawer?'1':'0')
  logTxt.style.opacity=stState.drawer?'1':'0'
  if(!silent)changed(root,{...stState})
 }
 brBtn.onclick=()=>{stState={...stState,branch:stState.branch==='main'?'dev':'main'};stamp(brBtn);punch(hero,320);cue('statusSync',.52);draw();announce($,'Branch '+stState.branch)}
 syBtn.onclick=()=>{stState={...stState,synced:!stState.synced};stamp(syBtn);punch(hero,300);cue('statusSync',.56);draw()}
 lgBtn.onclick=()=>{stState={...stState,drawer:!stState.drawer};cue('menuPop',.46);draw()}
 draw(true)
 return ()=>{}
}

let nfState={route:'/home',warped:false}
function notfound(root){
 const dests=['/home','/docs','/capsules']
 const $=ui(root,
  layer('nfWin',rect(46,38,908,334,K)+rect(36,26,908,334,W,'class="nfBg" stroke="#100f12" stroke-width="6"')+
   rect(36,26,908,48,K)+txt(58,58,'TIMELINE RECOVERY PORTAL',21,Y))+
  layer('nfHero',at(598,40,layer('nfStar',star(172,172,152,Y,12))+
   cir(172,172,140,'none','stroke="#100f12" stroke-width="4" stroke-dasharray="20 10" opacity=".45"')+
   cir(172,172,126,W,'class="nfRing" stroke="#100f12" stroke-width="6"')+
   clip(cir(172,172,120),cir(172,172,120,dots)+
    layer('nfLost',sprite('machines',0,58,58,228))+
    layer('nfBack',sprite('warriors-z',1,38,40,268),'opacity="0"'))+
   layer('nfQArt',tzArt('question-mark',280,14,50,12,'#f9dc70'))+
   layer('nfRArt',tzArt('rocket',280,14,50,-12,'#f48f48'),'opacity="0"')))+
  layer('nfCodeBadge',rect(66,102,162,90,K,'class="nfCodeBg" stroke="#100f12" stroke-width="4"')+txt(147,168,'404',68,Y,'nfBig','middle'))+
  txt(248,142,'Lost in Time Rift',28,R,'nfSub br')+
  txt(248,174,'TARGET ROUTE: /HOME',18,K,'nfDest m')+
  layer('nfTag',label(692,14,'WARPED!',200,-8)),
  '<div class="shika-nf-wrap">'+
   '<div class="shika-nf-dests" role="group" aria-label="Recovery destination">'+
    dests.map(d=>'<button class="shika-nf-d" data-d="'+d+'" aria-pressed="'+(d===nfState.route)+'">'+d.toUpperCase()+'</button>').join('')+
   '</div>'+
   '<button class="tzBtn nfWarp">'+tz('arrowR',14)+' WARP HOME</button>'+
  '</div>')
 const big=$('.nfBig'),cBg=$('.nfCodeBg'),sub=$('.nfSub'),destTxt=$('.nfDest'),lost=$('.nfLost'),back=$('.nfBack'),qArt=$('.nfQArt'),rArt=$('.nfRArt')
 const bg=$('.nfBg'),ring=$('.nfRing'),starEl=$('.nfStar path'),tag=$('.nfTag'),hero=$('.nfHero'),warpBtn=$('.nfWarp'),dBtns=[...root.querySelectorAll('.shika-nf-d')]
 function draw(silent=false){
  const w=nfState.warped
  big.textContent=w?'200':'404';big.setAttribute('fill',w?K:Y);cBg.setAttribute('fill',w?'#18f09c':K)
  sub.textContent=w?'Arrived at Timeline 7!':'Lost in Time Rift';sub.setAttribute('fill',w?K:R)
  destTxt.textContent=(w?'ACTIVE ROUTE: ':'TARGET ROUTE: ')+nfState.route.toUpperCase()
  lost.style.opacity=w?'0':'1';back.style.opacity=w?'1':'0'
  qArt.style.opacity=w?'0':'1';rArt.style.opacity=w?'1':'0'
  bg.setAttribute('fill',w?'#dffef0':W);ring.setAttribute('fill',w?'#4cd4ff':'#ffe030');starEl.setAttribute('fill',w?R:Y)
  tag.style.opacity=w?'1':'0'
  warpBtn.innerHTML=w?tz('undo',14)+' RESET 404':tz('arrowR',14)+' WARP '+nfState.route.toUpperCase()
  dBtns.forEach(b=>b.setAttribute('aria-pressed',b.dataset.d===nfState.route))
  if(!silent)changed(root,{...nfState})
 }
 dBtns.forEach(b=>b.onclick=()=>{nfState={route:b.dataset.d,warped:false};stamp(b);cue('modeSwitch',.46);draw();announce($,'Target set to '+nfState.route)})
 warpBtn.onclick=()=>{
  nfState={...nfState,warped:!nfState.warped};stamp(warpBtn);punch(hero,360)
  if(nfState.warped){fold(root,[[580,90,8],[920,200,32],[580,340,8]]);cue('portalWarp',.6)}else cue('drawerShut',.44)
  draw();announce($,nfState.warped?'Warped to '+nfState.route:'Returned to 404 screen')
 }
 draw(true)
 return ()=>{}
}
