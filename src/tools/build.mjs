import {readFileSync} from 'node:fs'
import {Script} from 'node:vm'
import {specs} from './spec.mjs'
import {put,read} from './files.mjs'
import {soundtrack,queueBeat} from './sample.mjs'
const src=name=>read('src/engine/'+name+'.js')
const inline=(file,mime)=>'data:'+mime+';base64,'+readFileSync(file).toString('base64')
// The original player and the individual scripts use the same source.
// Fail fast when a class or scene boundary is renamed.
function part(text,start,end){
 const a=text.indexOf(start),b=end?text.indexOf(end,a+1):text.length
 if(a<0||b<=a)throw Error('Missing source section '+start+' to '+end)
 return text.slice(a,b)
}
const select=(text,map)=>Object.fromEntries(map.map(([key,from,until])=>[key,part(text,from,until)]))
const el=src('elements'),more=src('more'),css=read('src/engine/style.css')
const bodies={
 ...select(el,[['assignee','class Assignee','class Password'],['password','class Password','class Save'],['save','class Save','/* MORE_CONTROLS */']]),
 ...select(more,[['scratch','class Scratch','customElements.define'],['mute','class Mute','/* UNDO */']]),
 undo:src('undo'),
 ...select(src('actions'),[['copy','function carbon','function mic'],['voice','function mic','const songs='],['queue','const songs=']]),
 ...select(src('studio'),[['avatar','let chosenPortrait','let starsValue'],['rating','let starsValue','let dark='],['theme','let dark=']]),
 ...select(src('extra'),[['search','let searchState','let senzuCount'],['stepper','let senzuCount','let droppedFile'],['upload','let droppedFile','let activeTab'],['tabs','let activeTab','let wishGranted'],['confirm','let wishGranted=']]),
 ...select(src('mega'),[['slider','let sliderVal','let accOpen'],['accordion','let accOpen','let toastOpen'],['toast','let toastOpen','let otpCode'],['otp','let otpCode','let wizardStep'],['steps','let wizardStep','let pickedTags'],['tags','let pickedTags','let timerState'],['timer','let timerState','let swatchVal'],['swatch','let swatchVal=']]),
 ...select(src('omni'),[['pricing','let pricingState','let pagerVal'],['pager','let pagerVal','let rangeVal'],['range','let rangeVal','let modalOpen'],['modal','let modalOpen','let cmdLast'],['command','let cmdLast','let deckSlide'],['carousel','let deckSlide','let progState'],['progress','let progState','let shareState'],['share','let shareState','let dateState'],['date','let dateState','let bannerState'],['banner','let bannerState=']]),
 ...select(src('zine'),[['knob','let knobVal','let comparePct'],['compare','let comparePct','let drawerOpen'],['drawer','let drawerOpen','let meterPct'],['meter','let meterPct','let selectVal'],['select','let selectVal','let spoilerOpen'],['spoiler','let spoilerOpen','let popOpen'],['popover','let popOpen','let flipState'],['flip','let flipState','let tickerState'],['ticker','let tickerState','let moodVal'],['mood','let moodVal=']]),
 ...select(src('ultra'),[['table','let tableState','let skelLoaded'],['skeleton','let skelLoaded','let hotkeyVal'],['hotkey','let hotkeyVal','let transferVal'],['transfer','let transferVal','let contextVal'],['context','let contextVal','let splitPct'],['splitpane','let splitPct','let treeVal'],['tree','let treeVal','let tourStep'],['tour','let tourStep','let pollVal'],['poll','let pollVal','let mentionVal'],['mention','let mentionVal=']]),
 ...select(src('cosmos'),[['prompt','let promptState','let timelineVal'],['timeline','let timelineVal','let checkoutState'],['checkout','let checkoutState','let inboxVal'],['inbox','let inboxVal','let crumbVal'],['crumb','let crumbVal','let diffState'],['diff','let diffState','let checklistVal'],['checklist','let checklistVal','let patternVal'],['pattern','let patternVal','let mixerVal'],['mixer','let mixerVal','let unboxState'],['unbox','let unboxState=']]),
 ...select(src('nova'),[['filecreate','let fcState','let fdState'],['filedelete','let fdState','let frState'],['filerename','let frState','let clState'],['fileclone','let clState','let pmState'],['fileperm','let pmState','let navState'],['navbar','let navState','let ftrState'],['footer','let ftrState','let hcState'],['herocta','let hcState','let mmState'],['megamenu','let mmState','let sbState'],['sidebar','let sbState','let umState'],['uploadmulti','let umState','let deState'],['diffeditor','let deState','let tsState'],['toaststack','let tsState','let stState'],['statusbar','let stState','let nfState'],['notfound','let nfState=']]),
 ...select(src('titan'),[['kanban','let kbState','let spkState'],['sparkline','let spkState','let qrState'],['qrcode','let qrState','let fcFlt'],['facet','let fcFlt','let cvState'],['cardvault','let cvState','let apiState'],['apitester','let apiState','let bgState'],['layoutgrid','let bgState','let hmState'],['heatmap','let hmState','let swState'],['stopwatch','let swState','let i18State'],['i18n','let i18State','let tmState'],['terminal','let tmState','let vwState'],['voicewave','let vwState','let prState'],['presence','let prState','let mdState'],['markdown','let mdState','let pvState'],['privacy','let pvState','let usState'],['usagebar','let usState','let chgState'],['changelog','let chgState','let ts2State'],['themestudio','let ts2State','let dpState'],['drumpad','let dpState','let zkState'],['zenkai','let zkState=']])
}
const letters=part(css,'.letters{','@media(max-width:620px)').replaceAll('#sideA ','').replace('shika-scratch ',':host(shika-scratch) ')
const stageCSS=[
 ':host{display:block;width:min(100%,750px);--ink:#100f12;--paper:#faf6eb;--yellow:#ffe030;--red:#f00624;--fg:var(--shika-text,var(--ink));font:16px ShikaBody,Archivo,sans-serif} :host([hidden]){display:none} *{box-sizing:border-box}button{padding:0;font:inherit}',
 part(css,'button{cursor','\n#sound,'),part(css,'section{position','\n.info{'),
 part(css,'[hidden]{display','\n.night section'),part(css,'.picture{','@font-face'),
 part(css,'.landing{').replaceAll('.night ', 'section.night '),letters,
 'section.night{filter:drop-shadow(0 0 1px var(--paper))}section>.status{top:102%} .hit{min-height:0}'
].join('\n')
const art={djArt:'dj',maskedDJ:'mask-dj',castArt:'crew',maskedCrew:'mask-crew',studioArt:'poses',maskedLoud:'mask-loud'}
function sideA(id){
 const audio=part(more,'function createMix','const clamp=').replace('/* AUDIO_ENGINE */',()=>src('platter')+'\n'+src('sound'))
 const vars=Object.entries(art).map(([name,file])=>'const '+name+'=images["'+file+'"]').join('\n')
 const controls=part(el,'function portrait','class Assignee')
  .replace('const reduce=matchMedia(\'(prefers-reduced-motion:reduce)\')','')
  .replace('this.$=s=>this.surface.querySelector(s)',`this.$=s=>this.surface.querySelector(s)
  const extra=document.createElement("style")
  extra.textContent=${JSON.stringify(letters+' .caption,.status{color:var(--shika-text,var(--ink))}') }
  this.surface.append(extra)
  printLabels(this.surface)`)
  .replace("this.dispatchEvent(new CustomEvent('change',{bubbles:true,detail:{value}}))","ShikaUI.change(this,value)")
 return [vars,controls,'const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n))',
  ['scratch','undo'].includes(id)?audio:'',bodies[id],'customElements.define(tag,'+id[0].toUpperCase()+id.slice(1)+')'].join('\n')
}
function sideB({id,scene,initial}){
 let body=bodies[id]
 if(id==='voice'||id==='copy'||id==='queue')body=body.replaceAll("'beat.wav'", "images.beat")
 body=body.replace("'masks.webp'",'images.masks')
 const more=id==='theme'?src('fox').replace('href="fox-mask.webp"','href="${images[\'fox-mask\']}"'):id==='queue'?src('masks'):''
 return `
${part(src('motion'),'const rest=','// Save the outgoing')}
${more}
customElements.define(tag,class extends HTMLElement{
 constructor(){
  super()
  this.attachShadow({mode:'open'})
 }
 connectedCallback(){
  this.value=${JSON.stringify(initial)}
  this.shadowRoot.innerHTML='<style>'+ ${JSON.stringify(stageCSS)} +'</style><section></section>'
  const root=this.shadowRoot.querySelector('section')
  this.cleanup=mount(root)
 }
 disconnectedCallback(){ this.cleanup?.() }
})
function mount(stage){
 ${body}
 return ${scene}(stage)
}
`
}
const mixes=soundtrack()
for(const item of specs){
 const {id,tag,scene,assets,sounds}=item
 const images=Object.fromEntries(assets.map(key=>[key,inline('src/site/assets/'+key+'.webp','image/webp')]))
 if(id==='queue')images.beat=queueBeat()
 const kit=Object.fromEntries(sounds.map(name=>{
  if(!mixes[name])throw Error('Missing cue '+name)
  return [name,mixes[name]]
 }))
 const code=[
  '// ShikaUI · '+item.name+' · MIT code · github.com/codewithevilxd/shikaui',
  '// Original synthesized Web Audio SFX (MIT). See README for details.',
  '// Generated by tools/build.mjs. Licenses for the code, art, audio and fonts follow.',
  '/*!\n'+['LICENSE','src/site/fonts/anton-OFL.txt','src/site/fonts/archivoblack-OFL.txt','src/site/fonts/jetbrainsmono-OFL.txt','src/site/fonts/spacegrotesk-OFL.txt','src/site/fonts/caveatbrush-OFL.txt','src/site/fonts/kaushanscript-OFL.txt'].map(read).join('\n')+'*/',
  '(()=>{','const tag="'+tag+'"','if(customElements.get(tag))return',read('src/engine/core.js'),
  'const displayFont="'+inline('src/site/fonts/anton.woff2','font/woff2')+'"',
  'ShikaUI.font("Anton",displayFont); ShikaUI.font("ShikaUI",displayFont)',
  'ShikaUI.font("Archivo","'+inline('src/site/fonts/archivo.woff2','font/woff2')+'")',
  'ShikaUI.font("ShikaMono","'+inline('src/site/fonts/mono.woff2','font/woff2')+'",{weight:"100 900"})',
  'ShikaUI.font("ShikaBody","'+inline('src/site/fonts/body.woff2','font/woff2')+'",{weight:"100 900"})',
  'ShikaUI.font("ShikaMarker","'+inline('src/site/fonts/marker.woff2','font/woff2')+'")',
  'ShikaUI.font("ShikaBrush","'+inline('src/site/fonts/brush.woff2','font/woff2')+'")',
  'const images='+JSON.stringify(images),
  src('cues').replace('/* KIT */',()=>JSON.stringify(kit)),
  (scene?src('common').replaceAll("'+sheet+'.webp","'+images[sheet]+'"):part(src('common'),'const K=','function sprite')+"const reduce=matchMedia('(prefers-reduced-motion:reduce)')"),
  src('lettering'),src('trazo'),scene?sideB(item):sideA(id), '})();\n'
 ].join('\n')
 if(Buffer.byteLength(code)>=5*1024*1024)throw Error(id+' exceeds the shadcn registry file limit')
 new Script(code,{filename:id+'.js'})
 put('packages/z-capsule/'+id+'/'+id+'.js',code)
}
console.log(specs.length+' standalone elements checked')
