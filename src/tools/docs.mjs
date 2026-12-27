import {specs} from './spec.mjs'
import {collections} from './collections.mjs'
import {read,put} from './files.mjs'
import {Script} from 'node:vm'
import {getHeroOrbitSlots,getEnabledSponsors,getEnabledSupportLinks,getDaysRemaining,sponsorTiers,sponsorPageConfig,sponsorsSectionConfig,renderGeometricAvatarSvg,withSponsorReferral,PUBLIC_PROFILE_URL,NPM_PACKAGE_URL,SUPPORT_EMAIL} from '../config/sponsors.mjs'
import {generatePolicyPages,renderPolicyFooterLinks} from './policies.mjs'

const repo=PUBLIC_PROFILE_URL
const npmUrl=NPM_PACKAGE_URL
const site='https://shikaui.vercel.app/'
const summary='One hundred web controls from Shikake FM, organized into modular collections with bundled art, fonts and sound.'

// Read pure MIT Trazo vector paths directly from src/trazo.js (zero emojis anywhere)
const trazoSandbox={}
new Script(read('src/engine/trazo.js').replace(/^const /gm,'var '),{filename:'trazo.js'}).runInNewContext(trazoSandbox)
const ico=(name,sz=15)=>{
 const flip=name==='arrowR'
 const d=trazoSandbox.TZ_ICO[flip?'arrowL':name]||trazoSandbox.TZ_ICO.sparkles
 return `<svg viewBox="0 0 256 256" width="${sz}" height="${sz}" fill="currentColor" aria-hidden="true">${flip?'<g transform="translate(256 0) scale(-1 1)">':''}<path d="${d}"/>${flip?'</g>':''}</svg>`
}
const cropThumb=(sheet,idx)=>{
 const col=idx%2,row=Math.floor(idx/2)
 const key=`cp_${sheet.replace(/[^a-z0-9]/gi,'')}_${idx}`
 return `<svg viewBox="0 0 100 100" aria-hidden="true"><defs><clipPath id="${key}"><rect width="100" height="100" rx="18"/></clipPath></defs><g clip-path="url(#${key})"><rect width="100" height="100" fill="#FBFAF7"/><image href="${sheet}" x="${-col*106-3}" y="${-row*106-2}" width="212" height="212"/></g></svg>`
}
const bustThumb=(sheet,idx,bg=true)=>{
 const col=idx%2,row=Math.floor(idx/2)
 const key=`bt_${sheet.replace(/[^a-z0-9]/gi,'')}_${idx}_${bg?'s':'t'}`
 return `<svg viewBox="0 0 100 120" aria-hidden="true"><defs><clipPath id="${key}"><rect width="100" height="120" rx="16"/></clipPath></defs><g clip-path="url(#${key})">${bg?'<rect width="100" height="120" fill="#FBFAF7"/>':''}<image href="${sheet}" x="${-col*118-9}" y="${-row*118-1}" width="236" height="236"/></g></svg>`
}

const items=[],cards=[],toc=[],scripts=[]
const html=s=>String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const ogImage='https://shikaui.vercel.app/gallery/og-preview.jpg?v=5'
const ogAlt='ShikaUI — 374 zero-dependency Web Components across Z-Capsule, Z-Sakuga, Z-Crayon and Z-Impact with WebGL 2 3D holo cards'
const ogTags=(title,desc,urlPath='')=>`<meta property="og:type" content="website">
<meta property="og:site_name" content="ShikaUI">
<meta property="og:title" content="${html(title)}">
<meta property="og:description" content="${html(desc)}">
<meta property="og:url" content="${site}${urlPath}">
<meta property="og:image" content="${ogImage}">
<meta property="og:image:secure_url" content="${ogImage}">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${html(ogAlt)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${html(title)}">
<meta name="twitter:description" content="${html(desc)}">
<meta name="twitter:image" content="${ogImage}">
<meta name="twitter:image:alt" content="${html(ogAlt)}">
<meta name="theme-color" content="#FFC629">`
const head=(title,base='../',urlPath='')=>`<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<link rel="icon" type="image/webp" href="${base}gallery/nano/nb-shikaui-logo.webp">
<meta name="description" content="${summary}">
${ogTags(title,summary,urlPath)}
<link rel="stylesheet" href="${base}gallery/style.css?v=font1">
<script>if(new URLSearchParams(location.search).get('embed')==='1')document.documentElement.className='embed'</script>
</head>`
const credit='<span>Original Web Audio SFX</span>'
const foot=(base='../')=>`<script defer src="${base}gallery/page.js"></script>\n</body></html>\n`
const md=(...lines)=>lines.join('\n')+'\n'

for(const s of specs){
 const {id,name,hint,tag,num,use,limits,motion}=s
 const file='packages/z-capsule/'+id+'/'+id+'.js'
 const size=Math.ceil(Buffer.byteLength(read(file))/1024)
 const element='<'+tag+'></'+tag+'>'
 const install='npx shadcn@latest add '+site+'r/'+id+'.json'
 const example='<script src="/shikaui/'+id+'.js"></script>\n'+element
 const docs='Load /shikaui/'+id+'.js as a classic script. Insert '+element+' and listen for change. Read event.detail.value. '+limits
 const prompt='Add '+name+' from '+repo+' to this page. '+hint+' Run '+install+' or copy '+file+' into public/shikaui/. '+docs+' Keep the artwork and audio inside the file. Test with touch and keyboard.'
 const script='<script defer src="'+id+'/'+id+'.js"></script>'
 scripts.push(script)
 const controls=`<div class="actions"><button data-copy="${install}">Copy install</button><button data-copy="${html(prompt)}">Copy a prompt</button></div>`
 const card=`<article id="${id}">
 <div class="stage">${element}</div>
 <div class="info"><h2><a href="${id}/"><em>${num}</em> ${name}</a></h2>
 <p>${hint}</p>${controls}</div>
</article>`
 const soloCard=`<article id="${id}">
 <div class="stage">${element}</div>
 <div class="info"><h2><a href="./"><em>${num}</em> ${name}</a></h2>
 <p>${hint}</p>${controls}</div>
</article>`
 cards.push(card)
 put('packages/z-capsule/'+id+'/index.html',head(name+' · Z-Capsule · ShikaUI','../../')+`
<body class="solo"><header><div class="h-links"><a class="h-pill" href="../">${ico('arrowL',14)} Z-Capsule (${specs.length})</a><a href="../../">Home</a></div><a href="${npmUrl}" target="_blank" rel="noopener noreferrer">npm Package</a></header>
<main>${soloCard}</main><footer>${credit}</footer>
<script defer src="${id}.js"></script>\n${foot('../../')}`)
 put('packages/z-capsule/'+id+'/README.md',md('# '+name,'',hint+' '+use,'','## Run it','',
 'From the repository root, run `node src/tools/dev.mjs` and open [the demo](http://localhost:8000/z-capsule/'+id+'/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.','',
 '## Use it','','```sh',install,'```','',
 'Or copy ['+id+'.js]('+id+'.js) ('+size+' KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.','',
 '```html',example,'<script>',"  document.querySelector('"+tag+"').addEventListener('change', event => {",
 id==='theme'?"    document.body.classList.toggle('night', event.detail.value)":"    console.log(event.detail.value)",'  })','</script>','```','',
 '| Attribute or property | Meaning |','| --- | --- |','| `hidden` | Standard HTML visibility attribute |',
 '| `.value` | Current selection, initially `'+JSON.stringify(s.initial)+'`. Read it after the element connects. |','',
 'The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.','',
 '## What happens','',motion,'','## Limits','',limits))
 items.push({name:id,type:'registry:file',title:name,description:hint+' '+motion,author:'codewithevilxd <https://github.com/codewithevilxd>',categories:[id,'z-capsule','animation'],files:[{path:file,type:'registry:file',target:'~/public/shikaui/'+id+'.js'}],docs})
 toc.push('- ['+name+']('+repo+'/tree/main/packages/z-capsule/'+id+') — '+hint+' '+docs)
}

put('src/site/registry.json',JSON.stringify({$schema:'https://ui.shadcn.com/schema/registry.json',name:'shikaui',homepage:site,items},null,2)+'\n')
const sakugaReg=JSON.parse(read('packages/z-sakuga/registry.json'))
const crayonReg=JSON.parse(read('packages/z-crayon/registry.json'))
const impactReg=JSON.parse(read('packages/z-impact/registry.json'))
const registryMap={}
for(const it of items){
 if(Object.hasOwn(registryMap,it.name))throw Error('Duplicate registry key: '+it.name)
 registryMap[it.name]={name:it.name,type:'registry:file',title:it.title,description:it.description,author:it.author,categories:it.categories,path:it.files[0].path,target:it.files[0].target,docs:it.docs}
}
for(const it of sakugaReg.items){
 const slug=it.name.replace(/^z-sakuga-/,'')
 if(Object.hasOwn(registryMap,it.name))throw Error('Duplicate registry key: '+it.name)
 const sakPath='packages/'+it.files[0].path.replace(/^(?:components|packages)\//,'')
 registryMap[it.name]={name:it.name,type:'registry:file',title:it.title,description:it.description,author:'codewithevilxd <https://github.com/codewithevilxd>',categories:[slug,'z-sakuga','vfx','animation'],path:sakPath,target:'~/public/shikaui/z-sakuga/'+slug+'.js',docs:'Load /shikaui/z-sakuga/'+slug+'.js as a classic script. Standalone Shadow DOM custom element with bundled Canvas VFX and Katakana SFX (loads ShikaUI webfonts from ../fonts/ when available).'}
}
for(const it of crayonReg.items){
 const slug=it.name.replace(/^z-crayon-/,'')
 if(Object.hasOwn(registryMap,it.name))throw Error('Duplicate registry key: '+it.name)
 const crPath='packages/'+it.files[0].path.replace(/^(?:components|packages)\//,'')
 registryMap[it.name]={name:it.name,type:'registry:file',title:it.title,description:it.description,author:'codewithevilxd <https://github.com/codewithevilxd>',categories:[slug,'z-crayon','sketchbook','wax','ui'],path:crPath,target:'~/public/shikaui/z-crayon/'+slug+'.js',docs:'Load /shikaui/z-crayon/'+slug+'.js as a classic script. Standalone zero-dependency Shadow DOM wax-crayon custom element with 9 live theme crayons, inline SVG icons & Web Audio SFX.'}
}
for(const it of impactReg.items){
 const slug=it.name.replace(/^z-impact-/,'')
 if(Object.hasOwn(registryMap,it.name))throw Error('Duplicate registry key: '+it.name)
 const imPath='packages/'+it.files[0].path.replace(/^(?:components|packages)\//,'')
 registryMap[it.name]={name:it.name,type:'registry:file',title:it.title,description:it.description,author:'codewithevilxd <https://github.com/codewithevilxd>',categories:[slug,'z-impact','manga','sfx','physics'],path:imPath,target:'~/public/shikaui/z-impact/'+slug+'.js',docs:'Load /shikaui/z-impact/'+slug+'.js as a classic script. Standalone 100% original zero-dependency Shadow DOM manga-physics custom element with elastic rail denting, halftone dots & procedural Web Audio SFX.'}
}
put('src/lib/registry-map.mjs','// Generated by src/tools/docs.mjs — do not edit by hand.\nexport const REGISTRY_MAP = '+JSON.stringify(registryMap,null,2)+'\n')
put('src/site/llms.txt',md('# ShikaUI','','> '+summary,'','Homepage: '+site,'Z-Capsule Collection (Vol. 01 · '+specs.length+' Controls): '+site+'z-capsule/','Z-Sakuga Collection (Vol. 02 · '+(collections.find(c=>c.id==='z-sakuga')?.count??100)+' VFX Controls): '+site+'z-sakuga/','Z-Crayon Collection (Vol. 03 · '+(collections.find(c=>c.id==='z-crayon')?.count??100)+' Wax Controls): '+site+'z-crayon/','Z-Impact Collection (Vol. 04 · '+(collections.find(c=>c.id==='z-impact')?.count??74)+' Manga SFX Controls): '+site+'z-impact/','Source and license: '+repo,'','## Z-Capsule Controls','',
 'Run npx shadcn@latest add '+site+'r/<slug>.json (or r/z-sakuga-<slug>.json / r/z-crayon-<slug>.json / r/z-impact-<slug>.json). Each file registers a custom element with an open shadow root. Preserve the font and MIT licenses. For more controls read '+repo+'/blob/main/src/docs/skills/shikaui/SKILL.md.','',...toc))

const totalControls=collections.reduce((sum,c)=>sum+c.count,0)
const sakugaCount=collections.find(c=>c.id==='z-sakuga')?.count??100
const crayonCount=collections.find(c=>c.id==='z-crayon')?.count??100
const impactCount=collections.find(c=>c.id==='z-impact')?.count??74
const installCmd='npx shadcn@latest add '+site+'r/kanban.json'

const sunSvg='<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>'
const volSvg='<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5L6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/></svg>'

const findSpec=id=>specs.find(s=>s.id===id)
const capsuleDock=(id,icon,tint)=>{
 const s=findSpec(id)
 return {id,icon,tint,name:s.name,num:s.num,hint:s.hint,tag:s.tag,src:`z-capsule/${id}/${id}.js`,href:`z-capsule/${id}/`,cliSrc:`/shikaui/${id}.js`}
}
const sakugaDock=[
 {id:'dial',icon:'nb-scouter.webp',tint:'warm',name:'Overdrive Dial',num:'Sakuga #30',hint:'Physics tachometer needle with wind smear, redline shake & lightning overdrive.',tag:'sakuga-dial',src:'z-sakuga/dial/dial.js',href:'z-sakuga/dial/',cliSrc:'/z-sakuga/dial/dial.js'},
 {id:'segmented',icon:'nb-ssj-crown.webp',tint:'rose',name:'Flash-Step Tier',num:'Sakuga #20',hint:'Torpedo bullet dash across Base → SSJ → Blue → MUI forms with heel-dig braking.',tag:'sakuga-segmented',src:'z-sakuga/segmented/segmented.js',href:'z-sakuga/segmented/',cliSrc:'/z-sakuga/segmented/segmented.js'},
]
const dockDefs=[
 capsuleDock('kanban','nb-sword-trunks.webp','sky'),
 capsuleDock('cardvault','nb-capsule.webp','mint'),
 sakugaDock[0],
 sakugaDock[1],
 capsuleDock('unbox','nb-dragon-ball.webp','warm'),
 capsuleDock('terminal','nb-west-city.webp','rose'),
]

const mqItems1=[
 {id:'assignee',icon:'nb-scouter.webp',num:findSpec('assignee').num,name:findSpec('assignee').name,href:'z-capsule/#assignee'},
 {id:'dial',icon:'nb-radar.webp',num:'SFX #19',name:'Overdrive Dial',href:'z-sakuga/dial/'},
 {id:'tags',icon:'nb-capsule.webp',num:'SFX #20',name:'Ki Chip Tags',href:'z-sakuga/tags/'},
 {id:'segmented',icon:'nb-ssj-crown.webp',num:'SFX #10',name:'Flash-Step Tier',href:'z-sakuga/segmented/'},
 {id:'pagination',icon:'nb-time-machine.webp',num:'SFX #21',name:'Shunkan Pagination',href:'z-sakuga/pagination/'},
 {id:'toggle',icon:'nb-dragon-ball.webp',num:'SFX #27',name:'SSJ Aura Toggle',href:'z-sakuga/toggle/'},
 {id:'combobox',icon:'nb-nimbus.webp',num:'SFX #22',name:'Scouter Combobox',href:'z-sakuga/combobox/'},
 {id:'unbox',icon:'nb-capsule.webp',num:findSpec('unbox').num,name:findSpec('unbox').name,href:'z-capsule/#unbox'},
]

const mqItems2=[
 {id:'kanban',icon:'nb-sword-trunks.webp',num:findSpec('kanban').num,name:findSpec('kanban').name,href:'z-capsule/#kanban'},
 {id:'timer',icon:'nb-seven-balls.webp',num:'SFX #23',name:'Gravity Timer',href:'z-sakuga/timer/'},
 {id:'cardvault',icon:'nb-bulma.webp',num:findSpec('cardvault').num,name:findSpec('cardvault').name,href:'z-capsule/#cardvault'},
 {id:'drawer',icon:'nb-space-pod.webp',num:'SFX #24',name:'Capsule Drawer',href:'z-sakuga/drawer/'},
 {id:'password',icon:'nb-ki-orb.webp',num:'SFX #25',name:'Scouter Password',href:'z-sakuga/password/'},
 {id:'voicewave',icon:'nb-studio-mic.webp',num:findSpec('voicewave').num,name:findSpec('voicewave').name,href:'z-capsule/#voicewave'},
 {id:'privacy',icon:'nb-shenron.webp',num:findSpec('privacy').num,name:findSpec('privacy').name,href:'z-capsule/#privacy'},
 {id:'themestudio',icon:'nb-ssj-crown.webp',num:findSpec('themestudio').num,name:findSpec('themestudio').name,href:'z-capsule/#themestudio'},
]

const starterTabs=[
 {id:'kanban',label:'Kanban',tag:findSpec('kanban').tag,src:'/shikaui/kanban.js',cli:'npx shadcn@latest add https://shikaui.vercel.app/r/kanban.json'},
 {id:'cardvault',label:'CardVault',tag:findSpec('cardvault').tag,src:'/shikaui/cardvault.js',cli:'npx shadcn@latest add https://shikaui.vercel.app/r/cardvault.json'},
 {id:'dial',label:'OverdriveDial',tag:'sakuga-dial',src:'/z-sakuga/dial/dial.js',cli:'npx shadcn@latest add https://shikaui.vercel.app/r/z-sakuga-dial.json'},
 {id:'segmented',label:'FlashTier',tag:'sakuga-segmented',src:'/z-sakuga/segmented/segmented.js',cli:'npx shadcn@latest add https://shikaui.vercel.app/r/z-sakuga-segmented.json'},
 {id:'terminal',label:'ZenTerminal',tag:findSpec('terminal').tag,src:'/shikaui/terminal.js',cli:'npx shadcn@latest add https://shikaui.vercel.app/r/terminal.json'},
 {id:'impact-button',label:'ImpactBtn',tag:'impact-button',src:'/z-impact/button/button.js',cli:'npx shadcn@latest add https://shikaui.vercel.app/r/z-impact-button.json'},
]

const navIco=k=>({
 menu:'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" aria-hidden="true"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/></svg>',
 close:'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12"/></svg>',
 arrow:'<svg class="drawer-arr" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18l6-6-6-6"/></svg>',
}[k]||'')
const navStk=(name,cls='')=>`<img class="nb nav-stk${cls?' '+cls:''}" src="gallery/nano/${name}" alt="" aria-hidden="true" decoding="async">`
const drawerStk=(name,bg,rot)=>`<span class="drawer-stk-badge" style="--badge-bg:${bg};--badge-rot:${rot}deg" aria-hidden="true"><img class="nb" src="gallery/nano/${name}" alt="" aria-hidden="true" decoding="async"></span>`
const brushSvg=`<svg class="brush" viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true"><path d="M7 13 Q50 10 93 12"/></svg>`
const sketchArrowSvg=`<svg class="sketch-arrow" viewBox="0 0 28 22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 18 C6 8 15 5 23 6"/><path d="M18 2 L24 6 L19 11"/></svg>`
const tzUsed=new Set()
const tzSymbols=[]
const stImg=(name,alt='',cls='')=>{
 const slug=name.replace(/\.svg$/,'')
 if(!tzUsed.has(slug)){
  tzUsed.add(slug)
  const raw=read('gallery/stickers/'+name)
  const vb=raw.match(/viewBox="([^"]+)"/)?.[1]||'0 0 256 256'
  const inner=raw.replace(/^<svg[^>]*>/,'').replace(/<\/svg>\s*$/,'').trim()
  tzSymbols.push(`<symbol id="tz-${slug}" viewBox="${vb}">${inner}</symbol>`)
 }
 return `<svg class="st${cls?' '+cls:''}" viewBox="0 0 256 256"${alt?` role="img" aria-label="${html(alt)}"`:' aria-hidden="true"'}><use href="#tz-${slug}"/></svg>`
}

const nbImg=(name,alt='',cls='')=>`<img class="nb${cls?' '+cls:''}" src="gallery/nano/${name}"${alt?` alt="${html(alt)}"`:' alt="" aria-hidden="true"'} decoding="async">`

const collectionCardsHtml=collections.map(c=>`
  <div class="folder-shell" data-vol="${html(c.id)}">
   <div class="folder-tab">${c.tabImg?`<img class="nb cr-head-dot" src="${html(c.tabImg)}" alt="" aria-hidden="true" decoding="async">`:nbImg(c.tabIcon||'nb-capsule.webp')}<span>${html(c.vol)} · ${html(c.id.toUpperCase())} · ${c.count}</span></div>
   <a class="folder-card" href="${c.href}">
    <div class="folder-info">
     <div class="folder-info-top">
      <div class="folder-meta">
       <span class="chip ${c.status==='new'?'warm':'live'}"><span class="para-in">${html(c.badge)}</span></span>
       <span class="chip warm"><span class="para-in">${html(c.count)} Interactive</span></span>
       <span class="chip"><span class="para-in">/${html(c.href)}</span></span>
      </div>
      <div class="folder-title-row">
       <h3>${html(c.title)}</h3>
       ${c.titleImg?`<img class="nb folder-title-ico" src="${html(c.titleImg)}" alt="" aria-hidden="true" style="border-radius:10px;border:2px solid #171D2B" decoding="async">`:nbImg(c.titleIcon||'nb-ssj-crown.webp','','folder-title-ico')}
      </div>
      <p class="folder-tagline">${html(c.summary)}</p>
      <div class="folder-grid-chips">
       ${(c.miniFeatures||[]).map(f=>`<div class="folder-mini-cap">${f.img?`<img class="nb" src="${html(f.img)}" alt="" aria-hidden="true" style="border-radius:6px;object-fit:cover" decoding="async">`:nbImg(f.icon)}<span>${html(f.label)}</span></div>`).join('')}
      </div>
     </div>
     <div class="folder-foot">
      <span class="folder-cta"><span class="para-in"><span>Open ${html(c.title)} Folder (${c.count})</span>${ico('arrowR',15)}</span></span>
      <span class="folder-count-note">Click anywhere to open folder</span>
     </div>
    </div>
    <div class="folder-pocket" aria-hidden="true">
     <div class="pocket-glare"></div>
     <div class="pocket-head">
      <span class="pocket-head-tag"><span class="para-in">${html(c.pocketTag||`FEATURED ROSTER · #01–#${c.count}`)}</span></span>
      <div class="pocket-head-stks">
       ${c.headImgs?c.headImgs.map(im=>`<img class="nb cr-head-dot" src="${html(im)}" alt="" aria-hidden="true" decoding="async">`).join('\n       '):`${nbImg('nb-dragon-ball.webp')}\n       ${nbImg('nb-shenron.webp')}`}
      </div>
     </div>
     <p class="pocket-hand">${html(c.pocketHand||'Hover to fan 5 holo forms →')}</p>
     <div class="pocket-stickers">
      ${(c.foilCards||[]).map(fc=>{const slug=c.id==='z-capsule'?String(fc.tag||'').toLowerCase():'';const attr=slug?` data-holo-card="${html(slug)}" role="button" tabindex="0" aria-label="Open ${html(fc.tag)} 3D holographic card"`:'';return `<div class="db-card${fc.center?' center':''}"${attr} style="--r:${fc.r}deg;--ty:${fc.ty}px;--hx:${fc.hx}px;--card-accent:${fc.acc};--card-foil:${fc.bg}">${fc.img?`<img class="cr-mascot" src="${html(fc.img)}" alt="" aria-hidden="true" decoding="async">`:bustThumb(fc.sheet,fc.idx,false)}<span class="db-card-tag">${html(fc.tag)}</span></div>`}).join('')}
     </div>
     <div class="pocket-lip">
      <div class="pocket-lip-l">
       ${c.lipImg?`<img class="nb cr-head-dot" src="${html(c.lipImg)}" alt="" aria-hidden="true" decoding="async">`:nbImg('nb-potara-scroll.webp')}
       <div><b>${html(c.vaultTitle||'Z-Capsule Vault')}</b><span>${html(c.vaultSub||`${c.count} live Web Components + 16-bit SFX`)}</span></div>
      </div>
      <span class="chip warm" style="white-space:nowrap;flex:none"><span class="para-in">Open ↗</span></span>
     </div>
    </div>
   </a>
  </div>`).join('\n')

const orbitSeatPrice=sponsorTiers.find(t=>t.enabled!==false)?.price??sponsorTiers[0]?.price??5
const orbitSlots=getHeroOrbitSlots()
const ORBIT_WING_STYLES=[
 '--r:-9deg;--y-off:14px;--tile-bg:#FFE9EE;--tile-night:#2A181C',
 '--r:6deg;--y-off:5px;--tile-bg:#F8F1E3;--tile-night:#262118',
 '--r:-4deg;--y-off:0px;--tile-bg:#FEF3B8;--tile-night:#292412',
 '--r:5deg;--y-off:0px;--tile-bg:#FCE2F3;--tile-night:#281924',
 '--r:-6deg;--y-off:5px;--tile-bg:#DCEBFF;--tile-night:#16202E',
 '--r:8deg;--y-off:14px;--tile-bg:#FFEEC2;--tile-night:#292014',
]
const ORBIT_SLOT_COLORS=['#FFE9EE','#F8F1E3','#FEF3B8','#FCE2F3','#DCEBFF','#FFEEC2']
const renderOrbitVisual=(sp,rootPrefix='')=>{
 if(sp.logo){
  const src=sp.logo.startsWith('/')?`${rootPrefix}${sp.logo.slice(1)}`:sp.logo
  return `<img class="nb orbit-logo" src="${html(src)}" alt="" width="64" height="64" loading="lazy" decoding="async">`
 }
 return renderGeometricAvatarSvg(sp.id,sp.name)
}
const renderOrbitTile=(slot,rootPrefix='')=>{
 const st=ORBIT_WING_STYLES[slot.slotIndex]||'--r:0deg;--y-off:0px;--tile-bg:#FAF4E6'
 const num=String(slot.slotIndex+1).padStart(2,'0')
 if(slot.occupied&&slot.sponsor){
  const sp=slot.sponsor
  const label=html(sp.name)
  const dLeft=getDaysRemaining(sp)
  const note=html(dLeft!==null?`Orbit Seat #${num} · ${dLeft}d left`:`Orbit Seat #${num}`)
  const href=sp.url?withSponsorReferral(sp.url):''
  const face=`<span class="stk-face is-sp">${renderOrbitVisual(sp,rootPrefix)}</span>`
  const expAttr=sp.expiresAt?` data-expires-at="${html(sp.expiresAt)}"`:''
  const seatMeta=` data-seat-idx="${slot.slotIndex}" data-orbit-price="${orbitSeatPrice}"${expAttr}`
  if(href){
   return `<a class="stk orbit-tile is-occupied" href="${html(href)}" target="_blank" rel="noopener noreferrer" data-orbit-id="${html(sp.id)}" data-orbit-label="${label}" data-orbit-note="${note}"${seatMeta} style="${st}" aria-label="${label}">${face}</a>`
  }
  return `<span class="stk orbit-tile is-occupied" role="img" tabindex="0" data-orbit-id="${html(sp.id)}" data-orbit-label="${label}" data-orbit-note="${note}"${seatMeta} style="${st}" aria-label="${label}">${face}</span>`
 }
 return `<a class="stk orbit-tile is-open" href="${rootPrefix}sponsor/?seat=${slot.slotIndex}#take-seat" data-orbit-id="open-${slot.slotIndex}" data-orbit-label="Book Orbit Seat #${num}" data-orbit-note="$${orbitSeatPrice} / month · 30 days" style="${st}" aria-label="Book Orbit Seat #${num} for $${orbitSeatPrice} (30 days)"><span class="stk-face"><svg class="orbit-plus" viewBox="0 0 36 36" width="28" height="28" fill="none" aria-hidden="true"><circle cx="18" cy="18" r="15.5" stroke="currentColor" stroke-opacity="0.22" stroke-width="1.4" stroke-dasharray="3.5 3.5"/><path d="M18 11.5v13M11.5 18h13" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"/></svg><span class="orbit-slot-num">#${num}</span></span></a>`
}
const orbitLeftHtml=orbitSlots.slice(0,3).map(s=>renderOrbitTile(s,'')).join('\n     ')
const orbitRightHtml=orbitSlots.slice(3,6).map(s=>renderOrbitTile(s,'')).join('\n     ')

const renderMq=items=>[...items,...items].map(m=>`<a class="mq-chip" href="${m.href||`z-capsule/#${m.id}`}"><span class="para-in">${nbImg(m.icon)}<span class="mq-num">${String(m.num).startsWith('SFX')?m.num:`#${m.num}`}</span><span>${html(m.name)}</span></span></a>`).join('')

// 1. Editorial Homepage Portal (/) matching theweekendproject.club font/UI aesthetic + Trazo multi-color stickers
put('src/site/index.html',`<!doctype html>
<html lang="en">
<head>
 <meta charset="utf-8">
 <meta name="viewport" content="width=device-width,initial-scale=1">
 <title>ShikaUI · 374 Hand-Crafted Web Components</title>
 <meta name="description" content="374 portable zero-dependency Web Components across Z-Capsule, Z-Sakuga, Z-Crayon &amp; Z-Impact — WebGL 2 3D holo cards, Canvas VFX, wax-crayon craft &amp; Web Audio SFX.">
 <link rel="canonical" href="${site}">
 ${ogTags('ShikaUI · 374 Hand-Crafted Web Components','374 portable zero-dependency Web Components across Z-Capsule (100 UI), Z-Sakuga (100 VFX), Z-Crayon (100 wax) & Z-Impact (74 manga SFX) — WebGL 2 3D holo cards, Canvas VFX & Web Audio SFX.','')}
 <link rel="icon" type="image/webp" href="gallery/nano/nb-shikaui-logo.webp">
 <link rel="stylesheet" href="gallery/home.css?v=fh1">
 <link rel="stylesheet" href="gallery/holo-viewer.css?v=1">
</head>
<body>
 <div class="topbar" role="region" aria-label="Release announcement">
  <div class="topbar-band">
   <div class="topbar-inner">
    <span class="topbar-stub">
     <img class="nb topbar-stk is-l" src="gallery/nano/nb-ticket-pass.webp" alt="" width="28" height="28">
     <span class="topbar-tag"><span class="para-in">${String(collections.length).padStart(2,'0')} FOLDERS</span></span>
     <span class="topbar-serial" aria-hidden="true">NO.${totalControls}</span>
    </span>
    <span class="topbar-perf-v" aria-hidden="true"></span>
    <span class="topbar-in">
     <img class="nb topbar-stk is-m1" src="gallery/nano/nb-z-lightning.webp" alt="" width="22" height="22">
     <b>Z-Capsule <span class="topbar-cnt">(${specs.length})</span></b>
     <span class="topbar-sep" aria-hidden="true">+</span>
     <img class="nb topbar-stk is-m2" src="gallery/nano/nb-sakuga-spark.webp" alt="" width="22" height="22">
     <b>Z-Sakuga <span class="topbar-cnt">(${sakugaCount})</span></b>
     <span class="topbar-sep" aria-hidden="true">+</span>
     <b>Z-Crayon <span class="topbar-cnt">(${crayonCount})</span></b>
     <span class="topbar-sep" aria-hidden="true">+</span>
     <b>Z-Impact <span class="topbar-cnt">(${impactCount})</span></b>
     <span class="topbar-sub">— ${totalControls} portable UI, VFX, wax &amp; SFX controls</span>
    </span>
    <span class="topbar-perf-v topbar-perf-vr" aria-hidden="true"></span>
    <span class="topbar-end">
     <img class="nb topbar-stk is-r" src="gallery/nano/nb-dragon-seal.webp" alt="" width="25" height="25">
     <a class="topbar-cta" href="#collections"><span class="para-in">Open <span class="topbar-cta-opt">Folders </span>↓</span></a>
     <button class="topbar-x" type="button" aria-label="Dismiss announcement"><span class="para-in">×</span></button>
    </span>
   </div>
  </div>
  <div class="topbar-scallop" aria-hidden="true"></div>
 </div>

 <div class="nav-wrap notch-header">
  <div class="notch-bar">
   <div class="notch-wing notch-wing-l" aria-hidden="true">
    <div class="notch-wing-fill"></div>
    <svg class="notch-svg-line" preserveAspectRatio="none">
     <line class="notch-rule-pri" x1="0" y1="39.25" x2="100%" y2="39.25"/>
     <line class="notch-rule-gold" x1="0" y1="35.5" x2="100%" y2="35.5"/>
    </svg>
   </div>

   <div class="notch-core">
    <div class="notch-slice notch-slice-l" aria-hidden="true">
     <div class="notch-slice-fill"></div>
     <svg class="notch-svg-curve" viewBox="0 0 50 64" preserveAspectRatio="none">
      <path class="notch-rule-pri" fill="none" d="M0 39.25 C25 39.25 25 63.25 50 63.25" vector-effect="non-scaling-stroke"/>
      <path class="notch-rule-gold" fill="none" d="M0 35.5 C25 35.5 25 59.5 50 59.5" vector-effect="non-scaling-stroke"/>
     </svg>
    </div>

    <div class="notch-center">
     <div class="notch-center-fill" aria-hidden="true">
      <svg class="notch-svg-line" preserveAspectRatio="none">
       <line class="notch-rule-pri" x1="0" y1="63.25" x2="100%" y2="63.25"/>
       <line class="notch-rule-gold" x1="0" y1="59.5" x2="100%" y2="59.5"/>
      </svg>
      <div class="scroll-line"></div>
     </div>

     <header class="notch-inner nav">
      <div class="notch-slot-l">
       <nav class="nav-links" aria-label="Primary">
        <a href="#showcase" data-nav-sec="showcase">${navStk('nb-nav-showcase.webp')}<span>Showcase</span></a>
        <a href="#collections" data-nav-sec="collections">${navStk('nb-nav-folders.webp')}<span>Folders</span> <span class="nav-new"><span class="para-in">${String(collections.length).padStart(2,'0')}</span></span></a>
        <a href="#playground" data-nav-sec="playground">${navStk('nb-nav-playground.webp')}<span>Playground</span></a>
       </nav>
       <button class="notch-mob-btn" type="button" data-notch-toggle aria-expanded="false" aria-controls="notch-drawer" aria-label="Toggle navigation menu">
        <span class="notch-mob-ico ico-menu">${navIco('menu')}</span>
        <span class="notch-mob-ico ico-x">${navIco('close')}</span>
       </button>
      </div>

      <a class="brand notch-brand" href="./" aria-label="ShikaUI Home">
       <img class="brand-lockup-img" src="gallery/nano/nb-shikaui-lockup.webp" alt="ShikaUI" width="600" height="354" decoding="async">
      </a>

      <div class="notch-slot-r nav-r">
       <nav class="nav-links nav-links-r" aria-label="Resources">
        <a href="#craft" data-nav-sec="craft">${navStk('nb-nav-audiocode.webp')}<span>Audio &amp; Code</span></a>
        <a href="${repo}">${navStk('nb-nav-github.webp')}<span>GitHub</span></a>
       </nav>
       <div class="notch-actions">
        <div class="ctl" role="group" aria-label="Display controls">
         <button class="ctl-b" type="button" data-day-toggle aria-pressed="false" aria-label="Toggle night theme" title="Toggle Day / Night"><span class="para-in day-pair">${navStk('nb-nav-sun.webp','day-ico-sun')}${navStk('nb-nav-moon.webp','day-ico-moon')}</span></button>
         <button class="ctl-b" type="button" data-sfx-toggle aria-pressed="true" aria-label="Toggle UI sounds" title="Toggle Sound"><span class="para-in">${volSvg}</span></button>
        </div>
        <a class="nav-in" href="#collections"><span class="para-in">${navStk('nb-nav-rocket.webp','nav-cta-stk')}<span><span class="cta-opt">Open </span>Folders</span> ${ico('arrowUR',13)}</span></a>
       </div>
      </div>
     </header>
    </div>

    <div class="notch-slice notch-slice-r" aria-hidden="true">
     <div class="notch-slice-fill"></div>
     <svg class="notch-svg-curve" viewBox="0 0 50 64" preserveAspectRatio="none">
      <path class="notch-rule-pri" fill="none" d="M0 63.25 C25 63.25 25 39.25 50 39.25" vector-effect="non-scaling-stroke"/>
      <path class="notch-rule-gold" fill="none" d="M0 59.5 C25 59.5 25 35.5 50 35.5" vector-effect="non-scaling-stroke"/>
     </svg>
    </div>
   </div>

   <div class="notch-wing notch-wing-r" aria-hidden="true">
    <div class="notch-wing-fill"></div>
    <svg class="notch-svg-line" preserveAspectRatio="none">
     <line class="notch-rule-pri" x1="0" y1="39.25" x2="100%" y2="39.25"/>
     <line class="notch-rule-gold" x1="0" y1="35.5" x2="100%" y2="35.5"/>
    </svg>
   </div>
  </div>

  <div class="notch-drawer" id="notch-drawer" data-notch-drawer hidden>
   <nav class="notch-drawer-links" aria-label="Mobile menu">
    <a href="#showcase" data-nav-sec="showcase" data-drawer-close>${drawerStk('nb-nav-showcase.webp','#FEF3C7',-5)}<span class="drawer-lbl">Showcase</span>${navIco('arrow')}</a>
    <a href="#collections" data-nav-sec="collections" data-drawer-close>${drawerStk('nb-nav-folders.webp','#FFEDD5',4)}<span class="drawer-lbl">Folders</span><span class="nav-new"><span class="para-in">${String(collections.length).padStart(2,'0')}</span></span>${navIco('arrow')}</a>
    <a href="#playground" data-nav-sec="playground" data-drawer-close>${drawerStk('nb-nav-playground.webp','#DBEAFE',-4)}<span class="drawer-lbl">Playground</span>${navIco('arrow')}</a>
    <a href="#craft" data-nav-sec="craft" data-drawer-close>${drawerStk('nb-nav-audiocode.webp','#FEE2E2',5)}<span class="drawer-lbl">Audio &amp; Code</span>${navIco('arrow')}</a>
    <a href="${repo}" data-drawer-close>${drawerStk('nb-nav-github.webp','#EDE9FE',-3)}<span class="drawer-lbl">GitHub Profile</span>${navIco('arrow')}</a>
   </nav>
   <div class="notch-drawer-foot">
    <a class="nav-in notch-drawer-cta" href="#collections" data-drawer-close><span class="para-in">${navStk('nb-nav-rocket.webp','nav-cta-stk')}<span>Open Folders · ${totalControls} Controls</span> ${ico('arrowUR',13)}</span></a>
   </div>
  </div>
 </div>

 <main>
  <div class="hero-canvas">
   <div class="pin-layer" aria-label="Interactive draggable ShikaUI vinyl stickers">
    <button class="trazo-pin" type="button" style="--x:2.2%;--y-pos:7%;--sz:clamp(60px,min(6.8vw,9.8svh),94px);--rot:-11deg;--nrot:-4deg;--s-idx:0" title="Peel and drag sticker">${nbImg('nb-dragon-ball.webp','4-Star Dragon Ball vinyl sticker')}<span class="pin-note"><span class="para-in">Drag me!</span></span></button>
    <button class="trazo-pin" type="button" style="--x:1.0%;--y-pos:30%;--sz:clamp(58px,min(6.6vw,9.4svh),90px);--rot:8deg;--nrot:3deg;--s-idx:1" title="Peel and drag sticker">${nbImg('nb-scouter.webp','Saiyan Scouter vinyl sticker')}<span class="pin-note"><span class="para-in">Over 9000!</span></span></button>
    <button class="trazo-pin" type="button" style="--x:4.4%;--y-pos:53%;--sz:clamp(56px,min(6.3vw,9svh),86px);--rot:-7deg;--nrot:-2deg;--s-idx:2" title="Peel and drag sticker">${nbImg('nb-nimbus.webp','Flying Nimbus vinyl sticker')}<span class="pin-note"><span class="para-in">Zero deps</span></span></button>
    <button class="trazo-pin" type="button" style="--x:1.8%;--y-pos:76%;--sz:clamp(54px,min(6vw,8.6svh),82px);--rot:9deg;--nrot:4deg;--s-idx:3" title="Peel and drag sticker">${nbImg('nb-senzu.webp','Senzu Pouch vinyl sticker')}<span class="pin-note"><span class="para-in">Instant boost</span></span></button>
    <button class="trazo-pin pin-r" type="button" style="--rx:2.2%;--y-pos:7%;--sz:clamp(60px,min(6.8vw,9.8svh),94px);--rot:10deg;--nrot:3deg;--s-idx:4" title="Peel and drag sticker">${nbImg('nb-ki-orb.webp','Kamehameha Ki vinyl sticker')}<span class="pin-note"><span class="para-in">Kamehameha!</span></span></button>
    <button class="trazo-pin pin-r" type="button" style="--rx:1.0%;--y-pos:30%;--sz:clamp(58px,min(6.5vw,9.4svh),90px);--rot:-8deg;--nrot:-3deg;--s-idx:5" title="Peel and drag sticker">${nbImg('nb-ssj-crown.webp','Super Saiyan Crest vinyl sticker')}<span class="pin-note"><span class="para-in">SSJ Crest</span></span></button>
    <button class="trazo-pin pin-r" type="button" style="--rx:4.4%;--y-pos:53%;--sz:clamp(56px,min(6.3vw,9svh),86px);--rot:7deg;--nrot:2deg;--s-idx:6" title="Peel and drag sticker">${nbImg('nb-sword-trunks.webp','Future Z-Blade vinyl sticker')}<span class="pin-note"><span class="para-in">Shadow DOM</span></span></button>
    <button class="trazo-pin pin-r" type="button" style="--rx:1.8%;--y-pos:76%;--sz:clamp(54px,min(6.1vw,8.6svh),84px);--rot:-9deg;--nrot:-4deg;--s-idx:7" title="Peel and drag sticker">${nbImg('nb-potara-scroll.webp','Potara & Scroll vinyl sticker')}<span class="pin-note"><span class="para-in">${totalControls} controls</span></span></button>
   </div>
   <button class="pin-reset-btn" type="button" data-reset-pins><span class="para-in">Reset Stickers ↺</span></button>

   <section class="wrap hero">
    <div class="shelf" aria-label="ShikaUI Orbit Sponsors and core collections">
     ${orbitLeftHtml}
     <a class="stk stk-yours" href="#collections" data-orbit-id="core-${totalControls}" data-orbit-label="ShikaUI · ${totalControls} Controls" data-orbit-note="Z-Capsule (${specs.length}) + Z-Sakuga (${sakugaCount}) + Z-Crayon (${crayonCount}) + Z-Impact (${impactCount})" style="--r:0deg;--y-off:-4px" aria-label="Browse all ${totalControls} ShikaUI controls">
      <span class="stk-note">${String(collections.length).padStart(2,'0')} Vols ↳</span>
      <span class="stk-face">${bustThumb('assets/aura.webp',3,false)}</span>
      <span class="stk-badge"><span class="para-in">${totalControls}</span></span>
     </a>
     ${orbitRightHtml}
     <div class="orbit-tip" id="orbit-tip" role="tooltip" aria-hidden="true">
      <span class="orbit-tip-lbl"></span>
      <span class="orbit-tip-note"></span>
      <span class="orbit-tip-arr" aria-hidden="true"></span>
     </div>
    </div>

    <h1>
     <span class="h-line">Ship tactile <button type="button" class="swap" data-words='["components","controls","widgets","micro-UIs"]' title="Click to swap word"><span class="ig cut" style="--rot:-8deg" aria-hidden="true">${nbImg('nb-capsule.webp')}</span><span class="mk-hl">${brushSvg}<span class="swap-word">components</span></span></button></span>
     <span class="h-line muted">with <button type="button" class="swap" data-words='["real soul","DBZ power","live SFX","Nano art"]' title="Click to swap word"><span class="ig cut" style="--rot:-5deg" aria-hidden="true">${nbImg('nb-ki-orb.webp')}</span><span class="mk-hl">${brushSvg}<span class="swap-word">real soul</span></span></button>,</span>
     <span class="h-line muted">packed in one <span style="white-space:nowrap"><button type="button" class="swap" data-words='["single tag","plain file","zero-dep script","Shadow DOM"]' title="Click to swap word"><span class="ig cut" style="--rot:6deg" aria-hidden="true">${nbImg('nb-scouter.webp')}</span><span class="mk-hl">${brushSvg}<span class="swap-word">single tag</span></span></button>.</span></span>
    </h1>
    <p class="swap-note">${sketchArrowSvg}<span>Click any highlighted word — or peel &amp; drag a sticker</span></p>

    <p class="hero-sub">Four portable folders by <a class="inline-link" href="${repo}">codewithevilxd</a>: <b>Z-Capsule</b> (${specs.length} UI), <b>Z-Sakuga</b> (${sakugaCount} VFX), <b>Z-Crayon</b> (${crayonCount} wax) &amp; <b>Z-Impact</b> (${impactCount} manga SFX) inside zero-dep single-file tags.</p>

    <div class="hero-acts">
     <a class="btn" href="#collections"><span class="para-in">Open Folders · ${totalControls} Controls ${ico('arrowUR',15)}</span></a>
     <button class="btn-summon" type="button" data-random-summon><span class="para-in">${nbImg('nb-ki-orb.webp')}<span>Surprise Control</span></span></button>
     <div class="cli-pill">
      <div class="para-in">
       <code>${html(installCmd)}</code>
       <button class="cli-copy" type="button" data-copy-home="${html(installCmd)}"><span class="para-in">Copy</span></button>
      </div>
     </div>
    </div>

    <div class="mob-pins" aria-label="Interactive Dragon Ball vinyl stickers">
     <button class="mob-pin" type="button" style="--rot:-7deg" title="Tap for 16-bit chirp">${nbImg('nb-dragon-ball.webp','Dragon Ball sticker')}</button>
     <button class="mob-pin" type="button" style="--rot:5deg" title="Tap for 16-bit chirp">${nbImg('nb-scouter.webp','Scouter sticker')}</button>
     <button class="mob-pin" type="button" style="--rot:-4deg" title="Tap for 16-bit chirp">${nbImg('nb-nimbus.webp','Flying Nimbus sticker')}</button>
     <button class="mob-pin" type="button" style="--rot:8deg" title="Tap for 16-bit chirp">${nbImg('nb-sword-trunks.webp','Z-Sword sticker')}</button>
    </div>
   </section>
  </div>

  <div class="wrap spec-strip" aria-label="Library architecture specifications">
   <div class="hero-specs">
    <div class="hero-spec"><b>${totalControls} Controls</b><span>Capsule ${specs.length} + Sakuga ${sakugaCount} + Crayon ${crayonCount} + Impact ${impactCount}</span></div>
    <div class="hero-spec"><b>${String(collections.length).padStart(2,'0')} Folders</b><span>Modular Volume Vaults</span></div>
    <div class="hero-spec"><b>0 Dependencies</b><span>Pure ES &amp; Shadow DOM</span></div>
    <div class="hero-spec"><b>38 Katakana SFX</b><span>Web Audio &amp; Canvas VFX</span></div>
   </div>
  </div>

  <div class="wrap marquee-sec" aria-label="Sample controls across Z-Capsule and Z-Sakuga">
   <div class="mq-row">${renderMq(mqItems1)}</div>
   <div class="mq-row rev">${renderMq(mqItems2)}</div>
  </div>

  <section id="showcase" class="wrap sec" aria-labelledby="bento-heading">
   <div class="sec-head center why-head">
    <div class="sec-eyebrow">Built Different &middot; Zero Bloat</div>
    <h2 id="bento-heading">Small file. <span class="muted">Zero leaks. Real feel.</span></h2>
    <p class="sec-sub">Why builders drop one <b>~14 KB</b> file instead of a 480 KB component kit.</p>
   </div>

   <div class="why-grid">
    <article class="why-card">
     <div class="why-stage why-iso-stage" id="iso-stage" data-iso="clean">
      <span class="why-note">0 leaks!</span>
      <div class="why-iso-pair">
       <div class="why-iso-slot">
        <span class="why-slot-k">Host DOM</span>
        <button class="why-native-btn" type="button">Submit</button>
       </div>
       <div class="why-iso-slot is-safe">
        <span class="why-slot-k">#shadow-root</span>
        <div id="iso-shadow-host"></div>
       </div>
      </div>
      <div class="why-toggle" role="group" aria-label="Simulate host stylesheet">
       <button class="iso-btn why-tbtn" type="button" aria-pressed="true" data-iso-mode="clean"><span class="para-in">Clean CSS</span></button>
       <button class="iso-btn why-tbtn" type="button" aria-pressed="false" data-iso-mode="brutal"><span class="para-in">Break Page CSS</span></button>
      </div>
     </div>
     <div class="why-copy">
      <div class="why-title-row">
       <h3>Immune to host CSS</h3>
       <span class="why-tag"><span class="para-in">Shadow DOM</span></span>
      </div>
      <p>Host resets wreck plain DOM buttons while every ShikaUI tag stays pixel-exact inside <code>#shadow-root</code> isolation.</p>
     </div>
    </article>

    <article class="why-card">
     <div class="why-stage why-wt-stage" id="wt-stage" data-wt="1">
      <span class="why-note" id="wt-note">34&times; lighter!</span>
      <div class="why-bars">
       <div class="why-bar-row">
        <div class="why-bar-meta"><span>ShikaUI</span><b id="wt-shika-kb">~14 KB</b></div>
        <div class="why-track"><i class="why-fill-shika" id="wt-shika-bar" style="width:6%"></i></div>
       </div>
       <div class="why-bar-row">
        <div class="why-bar-meta"><span>Typical Kit</span><b id="wt-kit-kb">480 KB+</b></div>
        <div class="why-track"><i class="why-fill-kit" id="wt-kit-bar" style="width:94%"></i></div>
       </div>
      </div>
      <div class="why-toggle" role="group" aria-label="Compare bundle count">
       <button class="why-tbtn" type="button" aria-pressed="true" data-wt-mode="1"><span class="para-in">1 Control</span></button>
       <button class="why-tbtn" type="button" aria-pressed="false" data-wt-mode="10"><span class="para-in">10 Controls</span></button>
      </div>
     </div>
     <div class="why-copy">
      <div class="why-title-row">
       <h3>One portable file</h3>
       <span class="why-tag warm"><span class="para-in">0 npm deps</span></span>
      </div>
      <p>Class logic, scoped CSS, Trazo SVGs, and synthesized Web Audio cues ship together — zero bundler config.</p>
     </div>
    </article>

    <article class="why-card">
     <div class="why-stage why-feel-stage" id="feel-stage" data-feel="0">
      <span class="why-note" id="feel-note">Tap to race!</span>
      <div class="why-lanes">
       <div class="why-lane">
        <span class="why-lane-k">Flat CSS</span>
        <div class="why-rail"><span class="why-puck is-flat" aria-hidden="true"></span></div>
        <b class="why-ms">340ms</b>
       </div>
       <div class="why-lane">
        <span class="why-lane-k is-hi">ShikaUI</span>
        <div class="why-rail is-hi"><span class="why-puck is-spring" aria-hidden="true"></span></div>
        <b class="why-ms is-hi">Spring</b>
       </div>
      </div>
      <button class="why-race-btn" type="button" data-feel-trigger><span class="para-in">Test Snap Feel &#9656;</span></button>
     </div>
     <div class="why-copy">
      <div class="why-title-row">
       <h3>Feels alive, not flat</h3>
       <span class="why-tag live"><span class="para-in">60fps + SFX</span></span>
      </div>
      <p>Tactile spring overshoot, 38 Katakana audio cues, and keyboard-ready states respond the instant you touch.</p>
     </div>
    </article>
   </div>
  </section>

  <section id="collections" class="wrap sec" aria-labelledby="col-heading">
   <div class="sec-head">
    <div class="sec-eyebrow">Collection Folders · Vol. 01–04</div>
    <h2 id="col-heading">Four active collections. <span class="muted">${totalControls} controls inside.</span></h2>
    <p class="sec-sub">Open <b>Z-Capsule (${specs.length})</b> for UI workflows, <b>Z-Sakuga (${sakugaCount})</b> for Canvas VFX, <b>Z-Crayon (${crayonCount})</b> for wax &amp; paper controls, or <b>Z-Impact (${impactCount})</b> for manga SFX &amp; elastic physics.</p>
   </div>

   ${collectionCardsHtml}
  </section>

  <section id="playground" class="wrap sec" aria-labelledby="play-heading">
   <div class="sec-head center">
    <div class="sec-eyebrow">Interactive Preview Bench · All ${collections.length} Folders</div>
    <h2 id="play-heading">Try 6 live controls <span class="muted">right here</span>.</h2>
    <p class="sec-sub">Switch tabs across <b>Z-Capsule</b>, <b>Z-Sakuga</b>, <b>Z-Crayon</b> &amp; <b>Z-Impact</b> elements to run live Shadow DOM &amp; Canvas VFX controls and watch <code>change</code> telemetry below.</p>
   </div>

   <div class="dock-wrap">
    <div class="dock" role="tablist" aria-label="Featured live ShikaUI controls across Z-Capsule and Z-Sakuga">
     <i class="dock-pill no-anim" aria-hidden="true"></i>
     ${dockDefs.map((d,i)=>`<button class="dock-tab" type="button" role="tab" aria-selected="${i===0?'true':'false'}" data-dock-id="${d.id}" data-dock-tag="${html(d.tag)}" data-dock-src="${html(d.src)}" data-dock-href="${html(d.href)}" data-dock-cli-src="${html(d.cliSrc)}" data-dock-title="${html(d.name)}" data-dock-num="${html(d.num)}" data-dock-desc="${html(d.hint)}" data-dock-tint="${d.tint}"><span class="dock-ico">${nbImg(d.icon)}</span><span>${html(d.name)}</span></button>`).join('')}
    </div>
   </div>

   <div class="stage-box" data-tint="${dockDefs[0].tint}">
    <div class="stage-badge-top">
     <span class="stage-loc"><span class="para-in">SHADOW ROOT · OPEN</span></span>
     <div class="stage-swatches" role="group" aria-label="Stage studio surface colors">
      <button class="sw-dot" type="button" data-swatch="sky" style="--sw:#93C5FD" aria-pressed="true" aria-label="Sky paper" title="Sky Paper"></button>
      <button class="sw-dot" type="button" data-swatch="mint" style="--sw:#6EE7B7" aria-pressed="false" aria-label="Mint paper" title="Mint Paper"></button>
      <button class="sw-dot" type="button" data-swatch="warm" style="--sw:#FFC629" aria-pressed="false" aria-label="Kame gold" title="Kame Gold"></button>
      <button class="sw-dot" type="button" data-swatch="rose" style="--sw:#FDA4AF" aria-pressed="false" aria-label="Beast rose" title="Beast Rose"></button>
      <button class="sw-dot" type="button" data-swatch="ink" style="--sw:#17150F" aria-pressed="false" aria-label="Obsidian ink" title="Obsidian Ink"></button>
     </div>
     <div class="stage-actions-top">
      <button class="stage-shuffle-btn" type="button" data-stage-shuffle title="Load random live control"><span class="para-in">Shuffle ↻</span></button>
      <a class="stage-solo-link" href="${dockDefs[0].href}"><span class="para-in">Open #${dockDefs[0].num} ↗</span></a>
     </div>
    </div>
    <div class="stage-mount" role="tabpanel" aria-live="polite">
     <div class="stage-loading">Loading &lt;${html(dockDefs[0].tag)}&gt;…</div>
    </div>
    <div class="stage-telemetry" aria-live="polite">
     <div class="tele-l">
      <span class="tele-dot" aria-hidden="true"></span>
      <span class="tele-evt">change</span>
      <span class="tele-val" id="tele-val">initial = waiting…</span>
     </div>
     <div class="tele-r">
      <div class="tele-meter" title="Scouter Power Level rises as events fire"><span class="para-in"><span>PWR</span><div class="tele-bar"><i id="tele-pwr-fill"></i></div><b id="tele-pwr">1,000</b></span></div>
      <span class="tele-cnt" id="tele-cnt"><span class="para-in">0 events</span></span>
      <button class="copy-mini" id="tele-copy" type="button" data-copy-home='<script src="${dockDefs[0].cliSrc}"></script><${html(dockDefs[0].tag)}></${html(dockDefs[0].tag)}>'><span class="para-in">Copy Tag</span></button>
     </div>
    </div>
   </div>

   <div class="caption">
    <div class="caption-main">
     <div class="caption-row">
      <h3 id="cap-name">${html(dockDefs[0].name)}</h3>
      <span class="chip" id="cap-num"><span class="para-in">#${dockDefs[0].num}</span></span>
      <span class="chip live"><span class="para-in">Zero Deps · Web Audio</span></span>
     </div>
     <p id="cap-desc">${html(dockDefs[0].hint)}</p>
    </div>
    <a class="caption-lesson" id="cap-link" href="${dockDefs[0].href}">
     <span class="caption-lesson-k">PORTABLE ELEMENT</span>
     <span class="caption-lesson-v"><b id="cap-tag">&lt;${html(dockDefs[0].tag)}&gt;</b><span>Open standalone →</span></span>
    </a>
   </div>
  </section>

  <section id="craft" class="wrap sec" aria-labelledby="craft-heading">
   <div class="sec-head">
    <div class="sec-eyebrow">Zero-Dependency Craft</div>
    <h2 id="craft-heading">One clean file. <span class="muted">Real sound &amp; native events.</span></h2>
    <p class="sec-sub">Inspect the raw embed in plain HTML or React, and test the procedural Web Audio synth cues bundled right inside every control.</p>
   </div>

   <div class="craft-grid">
    <div class="code-win">
     <div class="cw-bar">
      <span class="cw-dots" aria-hidden="true"><i></i><i></i><i></i></span>
      <div class="cw-tabs" role="tablist" aria-label="Integration snippet format">
       <button class="cw-tab" type="button" role="tab" aria-selected="true" data-cw="html"><span class="para-in">HTML</span></button>
       <button class="cw-tab" type="button" role="tab" aria-selected="false" data-cw="react"><span class="para-in">React / Next</span></button>
       <button class="cw-tab" type="button" role="tab" aria-selected="false" data-cw="events"><span class="para-in">Events</span></button>
      </div>
      <span class="cw-file" id="cw-filename">kanban-embed.html</span>
      <button class="copy-mini" id="cw-copy" type="button" data-copy-home='<script src="/shikaui/kanban.js"></script>\n<shika-kanban></shika-kanban>'><span class="para-in">Copy</span></button>
     </div>
     <pre class="cw-body" data-cw-panel="html"><span class="tk-cm">&lt;!-- Drop once, zero npm packages --&gt;</span>
<span class="tk-tg">&lt;script</span> <span class="tk-kw">src</span>=<span class="tk-st">"/shikaui/kanban.js"</span><span class="tk-tg">&gt;&lt;/script&gt;</span>

<span class="tk-tg">&lt;shika-kanban&gt;&lt;/shika-kanban&gt;</span></pre>
     <pre class="cw-body" data-cw-panel="react" hidden><span class="tk-kw">import</span> { useEffect, useRef } <span class="tk-kw">from</span> <span class="tk-st">"react"</span>;
<span class="tk-kw">import</span> <span class="tk-st">"./public/shikaui/kanban.js"</span>;

<span class="tk-kw">export function</span> Board({ onMove }) {
  <span class="tk-kw">const</span> ref = useRef(<span class="tk-kw">null</span>);
  useEffect(() =&gt; {
    <span class="tk-kw">const</span> fn = (e) =&gt; onMove?.(e.detail.value);
    ref.current?.addEventListener(<span class="tk-st">"change"</span>, fn);
    <span class="tk-kw">return</span> () =&gt; ref.current?.removeEventListener(<span class="tk-st">"change"</span>, fn);
  }, [onMove]);
  <span class="tk-kw">return</span> <span class="tk-tg">&lt;shika-kanban</span> ref={ref} <span class="tk-tg">/&gt;</span>;
}</pre>
     <pre class="cw-body" data-cw-panel="events" hidden><span class="tk-kw">const</span> board = document.querySelector(<span class="tk-st">"shika-kanban"</span>);

board.addEventListener(<span class="tk-st">"change"</span>, (event) =&gt; {
  console.log(<span class="tk-st">"column state:"</span>, event.detail.value);
});

<span class="tk-cm">// Also readable anytime via board.value</span></pre>
     <div class="cw-foot">
      <span>ShadowRoot mode: &quot;open&quot; · fonts bundled</span>
      <span>MIT · 0 external imports</span>
     </div>
    </div>

    <div class="synth-card">
     <div class="synth-head">
      <div>
       <div class="sec-eyebrow" style="margin-bottom:4px">16-Bit Scouter Sound Engine</div>
       <h3>Procedural Web Audio</h3>
       <span class="synth-hand">Tap pads, hit Combo, or run 8-step loop!</span>
      </div>
      <div class="synth-head-r">
       <button class="synth-seq-btn" type="button" data-synth-seq><span class="para-in">Combo ▸</span></button>
       <button class="synth-loop-btn" type="button" data-synth-loop aria-pressed="false"><span class="para-in">Loop ▶</span></button>
       ${nbImg('nb-studio-mic.webp','Vintage 16-bit synth microphone sticker')}
      </div>
     </div>
     <div class="synth-pads" role="group" aria-label="Audition Web Audio sound effects">
      <button class="pad-btn" type="button" data-synth="scouter">
       <div class="pad-main"><span class="pad-ico">${nbImg('nb-scouter.webp')}</span><div class="pad-copy"><b>Scouter Ping</b><span>square · 880→1760Hz</span></div></div>
       <span class="pad-bars" aria-hidden="true"><i style="--h:0.36"></i><i style="--h:0.76"></i><i style="--h:0.54"></i></span>
      </button>
      <button class="pad-btn" type="button" data-synth="ssj">
       <div class="pad-main"><span class="pad-ico">${nbImg('nb-ssj-crown.webp')}</span><div class="pad-copy"><b>Super Saiyan</b><span>sawtooth · 220→660Hz</span></div></div>
       <span class="pad-bars" aria-hidden="true"><i style="--h:0.52"></i><i style="--h:0.92"></i><i style="--h:0.68"></i></span>
      </button>
      <button class="pad-btn" type="button" data-synth="crack">
       <div class="pad-main"><span class="pad-ico">${nbImg('nb-capsule.webp')}</span><div class="pad-copy"><b>Capsule Crack</b><span>square + sine snap</span></div></div>
       <span class="pad-bars" aria-hidden="true"><i style="--h:0.80"></i><i style="--h:0.42"></i><i style="--h:0.88"></i></span>
      </button>
      <button class="pad-btn" type="button" data-synth="chime">
       <div class="pad-main"><span class="pad-ico">${nbImg('nb-shenron.webp')}</span><div class="pad-copy"><b>UI Mastery</b><span>triad · C5→G5</span></div></div>
       <span class="pad-bars" aria-hidden="true"><i style="--h:0.48"></i><i style="--h:0.66"></i><i style="--h:0.90"></i></span>
      </button>
     </div>
     <div class="seq-strip" role="group" aria-label="8-step 16-bit beat sequencer">
      <span class="seq-lbl">8-STEP</span>
      <div class="seq-steps">
       ${[1,0,1,0,1,1,0,1].map((on,idx)=>`<button class="seq-step${on?' is-on':''}" type="button" aria-pressed="${on?'true':'false'}" data-seq-step="${idx}">${idx+1}</button>`).join('')}
      </div>
     </div>
     <div class="synth-scope" aria-hidden="true">
      <span class="scope-label">OSC <b id="scope-now">ready.osc</b></span>
      <canvas class="osc-canvas" id="osc-canvas" width="240" height="36"></canvas>
      <span class="scope-bars">${[0.34,0.58,0.42,0.74,0.50,0.82,0.40,0.68].map(h=>`<i style="--sh:${h}"></i>`).join('')}</span>
     </div>
     <div class="synth-note">Synthesized live in OscillatorNode + live HTML5 Canvas scope — zero .mp3 or .wav assets shipped.</div>
    </div>
   </div>
  </section>

  <section id="quickstart" class="wrap sec" aria-labelledby="arch-heading">
   <div class="letter" id="arch-heading">
    <p class="say">You shouldn’t need mega UI kits just to ship memorable software. <b>Pick a folder, drop <span class="mk-hl">${brushSvg}one portable file</span> into HTML or React,</b> and every sprite, local font, and Web Audio cue travels with it.</p>
    <p class="say">When a user hovers, drags, locks a permission, or finishes a sprint, <b>the interface responds with personality instead of generic spinners.</b></p>
    <p class="sign">${nbImg('nb-potara-scroll.webp','Potara & Technique Scroll stamp')}<span>— codewithevilxd · ShikaUI</span></p>
   </div>

   <div class="ticket">
    <div class="ticket-main">
     <div>
      <span class="ticket-eye">MIT OPEN SOURCE · VOL. 01 Z-CAPSULE · VOL. 02 Z-SAKUGA · VOL. 03 Z-CRAYON · VOL. 04 Z-IMPACT</span>
      <div class="ticket-price" style="margin-top:8px">
       <strong>\$0</strong>
       <s>\$149 bloat</s>
       <span class="ticket-save"><span class="para-in">100% FREE</span></span>
       <span class="ticket-hand">Zero npm bloat!</span>
      </div>
      <p style="margin:10px 0 0;font-size:14.5px;color:var(--ink-2)">Pick a starter element from any folder to copy its 1-line CLI install or classic HTML embed.</p>
     </div>

     <div class="ticket-tabs" role="group" aria-label="Starter snippet selector">
      ${starterTabs.map((t,i)=>`<button class="tk-tab" type="button" aria-pressed="${i===0?'true':'false'}" data-tk-id="${t.id}" data-tk-tag="${t.tag}" data-tk-src="${t.src}" data-tk-cli="${html(t.cli)}"><span class="para-in">${t.label}</span></button>`).join('')}
     </div>

     <div class="ticket-codes">
      <div class="code-pill"><code id="tk-cli">npx shadcn@latest add https://shikaui.vercel.app/r/kanban.json</code><button class="copy-mini" id="tk-cli-btn" type="button" data-copy-home="npx shadcn@latest add https://shikaui.vercel.app/r/kanban.json"><span class="para-in">Copy</span></button></div>
      <div class="code-pill"><code id="tk-html">&lt;script src="/shikaui/kanban.js"&gt;&lt;/script&gt;</code><button class="copy-mini" id="tk-html-btn" type="button" data-copy-home='<script src="/shikaui/kanban.js"></script><shika-kanban></shika-kanban>'><span class="para-in">Copy</span></button></div>
     </div>

     <a class="btn ticket-cta" href="#collections"><span class="para-in">Open ${String(collections.length).padStart(2,'0')} Folders · ${totalControls} Controls ${ico('arrowUR',15)}</span></a>
    </div>

    <div class="ticket-perf" aria-hidden="true"></div>

    <div class="ticket-list">
     <h3>Everything bundled across all ${collections.length} vaults</h3>
     <div class="tk-perks">
      <div class="lib-item"><div class="lib-badge" style="--r:-5deg;--badge-bg:#FEF3C7">${nbImg('nb-radar.webp')}</div><div><b>${totalControls} Portable Files</b><span>${specs.length} Z-Capsule + ${sakugaCount} Z-Sakuga + ${crayonCount} Z-Crayon + ${impactCount} Z-Impact elements.</span></div></div>
      <div class="lib-item"><div class="lib-badge" style="--r:4deg;--badge-bg:#FFEDD5">${nbImg('nb-studio-mic.webp')}</div><div><b>16-Bit Web Audio &amp; 38 SFX</b><span>Procedural chimes, blasts &amp; Katakana sound effects built in.</span></div></div>
      <div class="lib-item"><div class="lib-badge" style="--r:-3deg;--badge-bg:#FEF9C3">${nbImg('nb-shenron.webp')}</div><div><b>Dragon Ball Art &amp; Sakuga</b><span>Nano Banana die-cut WebPs, Yutapon craters &amp; Ki bursts.</span></div></div>
      <div class="lib-item"><div class="lib-badge" style="--r:5deg;--badge-bg:#EDE9FE">${nbImg('nb-sword-trunks.webp')}</div><div><b>Keyboard &amp; Touch</b><span>Pointer drag, Arrow keys &amp; Escape support built in.</span></div></div>
      <div class="lib-item"><div class="lib-badge" style="--r:-4deg;--badge-bg:#FCE7F3">${nbImg('nb-space-pod.webp')}</div><div><b>Shadow DOM Isolated</b><span>Zero style leaks or CSS conflicts with Tailwind.</span></div></div>
      <div class="lib-item"><div class="lib-badge" style="--r:3deg;--badge-bg:#FEE2E2">${nbImg('nb-capsule.webp')}</div><div><b>Modular Folder Vaults</b><span>Browse Z-Capsule, Z-Sakuga, Z-Crayon &amp; Z-Impact cleanly from <code>#collections</code>.</span></div></div>
     </div>
     <div class="ticket-stub-foot" aria-hidden="true">
      <span class="stub-barcode">${[2,1,3,1,2,2,1,3,2,1,1,2,3,1,2].map(w=>`<i style="--bw:${w}px"></i>`).join('')}</span>
      <span>SHIKA-VOL01-04-${totalControls} · ZERO-DEPS · MIT</span>
     </div>
    </div>
   </div>
  </section>
 </main>

 <footer class="foot-band">
  <div class="wrap foot-inner">
   <div class="foot-hero">
    <div>
     <h2>Explore ${totalControls} controls across ${collections.length} collections.</h2>
     <p>Modular folders of standalone Shadow DOM, Canvas VFX, wax-crayon &amp; manga SFX custom elements — Z-Capsule (${specs.length}) + Z-Sakuga (${sakugaCount}) + Z-Crayon (${crayonCount}) + Z-Impact (${impactCount}), portable everywhere.</p>
    </div>
    <div class="foot-hero-acts">
     <div class="foot-hero-top">
      <a class="foot-btn-main" href="#collections"><span class="para-in">Open Folders · ${totalControls} ${ico('arrowUR',15)}</span></a>
      <button class="foot-btn-ghost foot-btn-top" type="button" data-scroll-top><span class="para-in">↑ Top</span></button>
     </div>
     <div class="foot-hero-vaults">
      <a class="foot-btn-ghost" href="z-capsule/"><span class="para-in"><i class="foot-vdot" style="background:#FFC629" aria-hidden="true"></i>Z-Capsule · ${specs.length} ${ico('arrowUR',13)}</span></a>
      <a class="foot-btn-ghost" href="z-sakuga/"><span class="para-in"><i class="foot-vdot" style="background:#EF4444" aria-hidden="true"></i>Z-Sakuga · ${sakugaCount} VFX ${ico('arrowUR',13)}</span></a>
      <a class="foot-btn-ghost" href="z-crayon/"><span class="para-in"><i class="foot-vdot" style="background:#105EDC" aria-hidden="true"></i>Z-Crayon · ${crayonCount} Wax ${ico('arrowUR',13)}</span></a>
      <a class="foot-btn-ghost" href="z-impact/"><span class="para-in"><i class="foot-vdot" style="background:#FFD900" aria-hidden="true"></i>Z-Impact · ${impactCount} SFX ${ico('arrowUR',13)}</span></a>
     </div>
    </div>
   </div>

   <div class="foot-grid">
    <div class="foot-brand-col">
     <a class="foot-brand-row" href="./" aria-label="ShikaUI Home">
      <img class="foot-logo-img" src="gallery/nano/nb-shikaui-lockup.webp" alt="ShikaUI" width="600" height="354" decoding="async">
     </a>
     <p class="foot-brand-desc">Open-source Dragon Ball Z web components crafted with bundled fonts, Trazo vector SVGs, Canvas Sakuga VFX, and synthesized Web Audio.</p>
     <span class="foot-sig">— codewithevilxd</span>
    </div>

    <div class="foot-col">
     <h3>Explore</h3>
     <ul>
      <li><a href="z-capsule/">Z-Capsule <span class="foot-tag"><span class="para-in">${specs.length}</span></span></a></li>
      <li><a href="z-sakuga/">Z-Sakuga <span class="foot-tag"><span class="para-in">${sakugaCount}</span></span></a></li>
      <li><a href="z-crayon/">Z-Crayon <span class="foot-tag"><span class="para-in">${crayonCount}</span></span></a></li>
      <li><a href="z-impact/">Z-Impact <span class="foot-tag"><span class="para-in">${impactCount}</span></span></a></li>
      <li><a href="#collections">Collection Folders <span class="foot-tag"><span class="para-in">${String(collections.length).padStart(2,'0')}</span></span></a></li>
      <li><a href="#playground">Live Playground</a></li>
      <li><a href="#craft">Audio &amp; Code</a></li>
     </ul>
    </div>

    <div class="foot-col">
     <h3>Spotlight</h3>
     <ul>
      <li><a href="z-capsule/kanban/">#81 Kanban Sprint</a></li>
      <li><a href="z-capsule/cardvault/">#85 Capsule Card</a></li>
      <li><a href="z-sakuga/tags/">VFX #20 Ki Chip Tags</a></li>
      <li><a href="z-sakuga/drawer/">VFX #24 Slide Drawer</a></li>
      <li><a href="z-capsule/terminal/">#91 Command Shell</a></li>
     </ul>
    </div>

    <div class="foot-col">
     <h3>Project</h3>
     <ul>
      <li><a href="sponsor/">Orbit Sponsors <span class="foot-tag"><span class="para-in">$${orbitSeatPrice}</span></span></a></li>
      <li><a href="${npmUrl}" target="_blank" rel="noopener noreferrer">npm Package</a></li>
      <li><a href="${repo}" target="_blank" rel="noopener noreferrer">GitHub Profile</a></li>
      <li><a href="registry.json">Registry JSON</a></li>
      <li><a href="llms.txt">LLMs Index</a></li>
      <li><a href="license/">MIT License</a></li>
     </ul>
    </div>

    <div class="foot-col">
     <h3>Policies</h3>
     <ul>
      <li><a href="terms/">Terms &amp; Conditions</a></li>
      <li><a href="privacy-policy/">Privacy Policy</a></li>
      <li><a href="refund-policy/">Refund &amp; Cancellation</a></li>
      <li><a href="pricing-policy/">Pricing Details</a></li>
      <li><a href="business-policies/">Business Policies</a></li>
      <li><a href="mailto:${SUPPORT_EMAIL}">Contact Support</a></li>
     </ul>
    </div>
   </div>

   <div class="foot-base">
    <span>© ShikaUI · Built by codewithevilxd · MIT Open Source</span>
    <button class="foot-theme-btn" type="button" data-day-toggle-foot aria-pressed="false"><span class="para-in">Theme: Day Light</span></button>
   </div>

   <div class="foot-billboard">
    <div class="foot-wordmark" aria-label="ShikaUI interactive depth logo">
     ${[...'SHIKAUI'].map((ch,i)=>`<button class="fw-ch${i>=5?' is-ui':''}" type="button" style="--i:${i}" data-fw-i="${i}" aria-label="ShikaUI ${ch}"><span class="fw-glyph">${ch}</span></button>`).join('')}
    </div>
    <div class="foot-peak" aria-hidden="true">
     <img src="assets/mountain.webp" alt="" width="1012" height="362" decoding="async">
    </div>
    <div class="foot-peak-mist" aria-hidden="true"></div>
   </div>
  </div>
 </footer>
 <div class="shika-toast-wrap" aria-live="polite" aria-atomic="true">
  <div class="shika-toast" id="shika-toast"><span class="para-in"><i class="toast-dot" aria-hidden="true"></i><span id="shika-toast-msg">Copied</span></span></div>
 </div>
 <script defer src="gallery/holo-viewer.js?v=1"></script>
 <script defer src="gallery/home.js?v=hc1"></script>
 <svg aria-hidden="true" style="position:absolute;width:0;height:0;overflow:hidden"><defs>${tzSymbols.join('')}</defs></svg>
</body>
</html>
`)

// 2. Z-Capsule Collection Page (/z-capsule/ -> all 100 controls inside collection #1)
put('packages/z-capsule/index.html',head('Z-Capsule · Vol. 01 · ShikaUI')+`
<body><header><div class="h-links"><a class="h-pill" href="../">${ico('arrowL',14)} All Collections</a><strong>SHIKAKE FM</strong></div><div class="h-links"><a href="${npmUrl}" target="_blank" rel="noopener noreferrer">npm</a><a href="${repo}" target="_blank" rel="noopener noreferrer">GitHub</a></div></header>
<div class="mast"><h1 aria-label="Z-Capsule">${[...'Z-CAPSULE'].map(c=>'<span aria-hidden="true">'+c+'</span>').join('')}</h1>
<p>VOL. 01 · ${specs.length} WEB CONTROLS</p></div>
<div class="col-banner">
 <div><strong>Z-CAPSULE COLLECTION · ${specs.length} DRAGON BALL CONTROLS</strong><small>Zero dependencies · Trazo SVG vectors · Synthesized Web Audio · Bundled WOFF2 fonts</small></div>
 <a class="h-pill" href="../">${ico('grid',14)} Back to Folders</a>
</div>
<main>${cards.join('\n')}</main>
<footer><a href="../">${ico('arrowL',13)} Back to Homepage</a> <a href="../sponsor/">Orbit Sponsor ($${orbitSeatPrice})</a> <a href="../terms/">Terms</a> <a href="../privacy-policy/">Privacy</a> <a href="../refund-policy/">Refunds</a> <a href="../pricing-policy/">Pricing</a> <a href="../business-policies/">Policies</a> ${credit}</footer>
${scripts.join('\n')}\n${foot()}`)

// 3. Dedicated Sponsor Page (/sponsor/) & Post-Checkout Claim Page (/sponsor/claim/)
const allSponsorsList=getEnabledSponsors()
const extraSponsors=allSponsorsList.filter(sp=>!orbitSlots.some(sl=>sl.occupied&&sl.sponsor?.id===sp.id))
const ORBIT_RING_COORDS=[
 {ox:'-86px',oy:'-46px',or:'-10deg'},
 {ox:'0px',oy:'-94px',or:'4deg'},
 {ox:'86px',oy:'-46px',or:'10deg'},
 {ox:'86px',oy:'48px',or:'-8deg'},
 {ox:'0px',oy:'94px',or:'5deg'},
 {ox:'-86px',oy:'48px',or:'8deg'},
]
const firstOpenIdx=orbitSlots.findIndex(s=>!s.occupied)
const renderOrbitStageSats=()=>orbitSlots.map(slot=>{
 const c=ORBIT_RING_COORDS[slot.slotIndex]
 const num=String(slot.slotIndex+1).padStart(2,'0')
 const style=`--ox:${c.ox};--oy:${c.oy};--or:${c.or};--slot-bg:${ORBIT_SLOT_COLORS[slot.slotIndex]}`
 if(slot.occupied&&slot.sponsor){
  const sp=slot.sponsor
  const href=sp.url?withSponsorReferral(sp.url):`#orbit-card-${slot.slotIndex}`
  const ext=sp.url?' target="_blank" rel="noopener noreferrer"':''
  const expAttr=sp.expiresAt?` data-expires-at="${html(sp.expiresAt)}"`:''
  return `<a class="orbit-sat is-filled" href="${html(href)}"${ext} data-sat-idx="${slot.slotIndex}" data-slot-bg="${ORBIT_SLOT_COLORS[slot.slotIndex]}" data-orbit-price="${orbitSeatPrice}"${expAttr} style="${style}" title="${html(sp.name)} · Orbit #${num}" aria-label="${html(sp.name)}">${renderOrbitVisual(sp,'../')}</a>`
 }
 const isFirst=slot.slotIndex===firstOpenIdx
 return `<a class="orbit-sat" href="#orbit-seats" data-sat-idx="${slot.slotIndex}"${isFirst?' data-open-preview="true"':''} style="${style};background:${ORBIT_SLOT_COLORS[slot.slotIndex]}" title="Orbit Seat #${num} · $${orbitSeatPrice}" aria-label="Open Orbit Seat #${num}">+</a>`
}).join('\n       ')
const renderSponsorCardsHtml=()=>{
 const seatCards=orbitSlots.map(slot=>{
  const num=String(slot.slotIndex+1).padStart(2,'0')
  const bg=ORBIT_SLOT_COLORS[slot.slotIndex]||'#FFF1BD'
  if(slot.occupied&&slot.sponsor){
   const sp=slot.sponsor
   const dLeft=getDaysRemaining(sp)
   const href=sp.url?withSponsorReferral(sp.url):''
   const tag=href?'a':'div'
   const attrs=href?` href="${html(href)}" target="_blank" rel="noopener noreferrer"`:''
   const expAttr=sp.expiresAt?` data-expires-at="${html(sp.expiresAt)}"`:''
   return `<${tag} class="orbit-seat-card" id="orbit-card-${slot.slotIndex}" data-orbit-card="${slot.slotIndex}" data-slot-bg="${bg}" data-orbit-price="${orbitSeatPrice}" data-has-url="${href?'1':'0'}"${expAttr}${attrs}><span class="orbit-seat-ico">${renderOrbitVisual(sp,'../')}</span><span class="orbit-seat-meta"><span class="orbit-seat-idx">ORBIT #${num}${dLeft!==null?` · ${dLeft}d left`:''}</span><strong class="orbit-seat-title">${html(sp.name)}</strong><span class="orbit-seat-sub">${sp.url?'Visit supporter ↗':(dLeft!==null?`${dLeft} days left`:'30-day pass')}</span></span></${tag}>`
  }
  return `<a class="orbit-seat-card is-open" id="orbit-card-${slot.slotIndex}" data-orbit-card="${slot.slotIndex}" href="/api/sponsor-checkout?seat=${slot.slotIndex}" data-checkout-link><span class="orbit-seat-ico is-plus" style="--slot-bg:${bg}">+</span><span class="orbit-seat-meta"><span class="orbit-seat-idx">ORBIT #${num} · OPEN</span><strong class="orbit-seat-title">Available Spot</strong><span class="orbit-seat-sub">$${orbitSeatPrice} / 30 days · Book</span></span></a>`
 }).join('\n      ')
 const overflowCards=extraSponsors.map((sp,idx)=>{
  const num=String(orbitSlots.length+idx+1).padStart(2,'0')
  const dLeft=getDaysRemaining(sp)
  const href=sp.url?withSponsorReferral(sp.url):''
  const tag=href?'a':'div'
  const attrs=href?` href="${html(href)}" target="_blank" rel="noopener noreferrer"`:''
   const expAttr=sp.expiresAt?` data-expires-at="${html(sp.expiresAt)}"`:''
   return `<${tag} class="orbit-seat-card" data-overflow-card="1" data-has-url="${href?'1':'0'}"${expAttr}${attrs}><span class="orbit-seat-ico">${renderOrbitVisual(sp,'../')}</span><span class="orbit-seat-meta"><span class="orbit-seat-idx">SUPPORTER #${num}${dLeft!==null?` · ${dLeft}d left`:''}</span><strong class="orbit-seat-title">${html(sp.name)}</strong><span class="orbit-seat-sub">${sp.url?'Visit supporter ↗':(dLeft!==null?`${dLeft} days left`:'30-day pass')}</span></span></${tag}>`
 }).join('\n      ')
 return seatCards+(overflowCards?'\n      '+overflowCards:'')
}
const activeTier=sponsorTiers.find(t=>t.enabled!==false)||sponsorTiers[0]
const openSeatCount=orbitSlots.filter(s=>!s.occupied).length
const claimedSeatCount=orbitSlots.length-openSeatCount
const WHY_STICKERS=['nb-sp-heart-gem.webp','nb-sp-craft-kit.webp','nb-sp-rocket.webp']
const spHead=(title,desc,depth='../',extraMeta='')=>`<!doctype html>
<html lang="en">
<head>
 <meta charset="utf-8">
 <meta name="viewport" content="width=device-width,initial-scale=1">
 <title>${title}</title>
 <meta name="description" content="${html(desc)}">
 ${ogTags(title,desc,depth==='../'?'sponsor/':'sponsor/claim/')}
 ${extraMeta}<link rel="icon" type="image/webp" href="${depth}gallery/nano/nb-shikaui-logo.webp">
 <script>try{if(localStorage.getItem('shika_theme')==='night')document.documentElement.dataset.day='night'}catch(e){}</script>
 <link rel="stylesheet" href="${depth}gallery/sponsor.css?v=15">
</head>
<body>
 <nav class="sp-nav" aria-label="Sponsor navigation">
  <div class="sp-nav-in">
   <a class="sp-brand" href="${depth}" aria-label="ShikaUI Home"><img src="${depth}gallery/nano/nb-shikaui-lockup.webp" alt="ShikaUI" width="600" height="354"></a>
   <div class="sp-nav-r">
    <a class="sp-nav-link" href="${depth}"><span class="para-in">Home</span></a>
    <a class="sp-nav-link sp-nav-opt" href="${depth}z-capsule/"><span class="para-in">Z-Capsule</span></a>
    <a class="sp-nav-link sp-nav-opt" href="${depth}z-sakuga/"><span class="para-in">Z-Sakuga</span></a>
    <button class="sp-theme-btn" type="button" data-sp-theme aria-pressed="false"><span class="para-in">Night Ink</span></button>
   </div>
  </div>
 </nav>`

put('src/site/sponsor/index.html',`${spHead('Sponsor · ShikaUI Orbit Seats',sponsorPageConfig.description,'../')}
 <main class="sp-page">
  <section class="sp-hero-split" id="take-seat">
   <div class="sp-hero-copy">
    <div class="sp-status-row">
     <span class="sp-tag-dark"><span class="para-in">ORBIT SUPPORTERS &middot; $${orbitSeatPrice} / MONTH</span></span>
     <span class="sp-status"><span class="para-in"><i aria-hidden="true"></i>${openSeatCount} of ${orbitSlots.length} open</span></span>
    </div>
    <h1 class="sp-h1">Back <span class="sp-hl">indie craft.</span><br><span>Orbit for 30 days.</span></h1>
    <p class="sp-lead">All 200 Z-Capsule and Z-Sakuga Web Components ship free under MIT. $${orbitSeatPrice} books your brand around the hero 200 core for 1 full month (30 days) &mdash; zero auto-renewal, renew manually anytime.</p>
    <div class="sp-cta-row sp-cta-left">
     <a class="sp-btn-pri" href="/api/sponsor-checkout" data-checkout-link><span class="para-in">Book 30-Day Seat &middot; $${orbitSeatPrice} &#8599;</span></a>
     <a class="sp-btn-sec" href="claim/"><span class="para-in">Already paid? Claim seat &rarr;</span></a>
    </div>
    <div class="sp-trust-row">
     <span><i aria-hidden="true"></i>Dodo Checkout</span>
     <span><i aria-hidden="true"></i>Card &amp; UPI</span>
     <span><i aria-hidden="true"></i>30 Days &middot; No Auto-Renew</span>
    </div>
    <div class="sp-notice" id="sp-setup-notice" hidden>
     <b>Dodo checkout is not enabled in this preview.</b> Live $${orbitSeatPrice}/mo Orbit seats require deployed payment and webhook configuration. Meanwhile, direct support links below work immediately.
    </div>
   </div>

   <div class="orbit-stage" aria-label="Interactive Orbit Ring preview">
    <img class="sp-corner sp-c-l" src="../gallery/nano/nb-sp-orbit-globe.webp" alt="" width="62" height="62" aria-hidden="true">
    <img class="sp-corner sp-c-r" src="../gallery/nano/nb-sp-trophy.webp" alt="" width="62" height="62" aria-hidden="true">
    <span class="orbit-hand">Your logo orbits here!</span>
    <div class="orbit-ring-box">
     <div class="orbit-ring-track" aria-hidden="true"></div>
     <div class="orbit-live-tip" id="orbit-live-tip" hidden></div>
     <div class="orbit-core-badge">
      <img src="../gallery/nano/nb-shikaui-logo.webp" alt="ShikaUI Core" width="128" height="128">
      <span><span class="para-in">200</span></span>
     </div>
     ${renderOrbitStageSats()}
    </div>
    <input class="orbit-try-in" id="orbit-try-name" type="text" maxlength="28" placeholder="Preview your brand in Orbit..." aria-label="Preview your brand name on an Orbit seat">
    <span class="orbit-stage-cap" id="orbit-stage-cap">Type a name above to test Seat #1 live</span>
   </div>
  </section>

  <section class="sp-band" aria-labelledby="sp-places-h">
   <div class="sp-band-head">
    <div>
     <span class="sp-kicker">VISIBILITY &middot; 30-DAY FEATURED PASS</span>
     <h2 class="sp-h2" id="sp-places-h">Where your badge lives</h2>
    </div>
    <span class="sp-hand">Renew anytime!</span>
   </div>
   <div class="sp-places-grid">
    <article class="sp-place-card">
     <div class="sp-mini-ui is-hero" aria-hidden="true">
      <span class="mu-dot"></span><span class="mu-dot is-you">Y</span>
      <span class="mu-core"><img src="../gallery/nano/nb-shikaui-logo.webp" alt="" width="24" height="24"></span>
      <span class="mu-dot"></span><span class="mu-dot"></span>
     </div>
     <strong>01 &middot; Hero Orbit Ring</strong>
     <p>Flanks the main ShikaUI 200 core right above the fold with tooltip and direct link.</p>
    </article>
    <article class="sp-place-card">
     <div class="sp-mini-ui is-wall" aria-hidden="true">
      <span class="mu-tile is-you"><i>Y</i><span></span></span><span class="mu-tile"><span></span></span><span class="mu-tile"><span></span></span>
      <span class="mu-tile"><span></span></span><span class="mu-tile"><span></span></span><span class="mu-tile"><span></span></span>
     </div>
     <strong>02 &middot; /sponsor/ Wall</strong>
     <p>Featured collector tile inside the 6-seat showcase grid for 30 days with referral attribution.</p>
    </article>
    <article class="sp-place-card">
     <div class="sp-mini-ui is-docs" aria-hidden="true">
      <span class="mu-nav-mini"><b><span class="para-in">Z-Capsule</span></b><b><span class="para-in">Z-Sakuga</span></b></span>
      <span class="mu-docs-row"><span class="mu-chip is-you"><span class="para-in">YOU</span></span><span class="mu-line"></span></span>
      <span class="mu-docs-row"><span class="mu-line is-sm"></span><span class="mu-line"></span></span>
     </div>
     <strong>03 &middot; Vol. 01 &amp; 02 Vaults</strong>
     <p>Surfaced across all 100 Z-Capsule and 100 Z-Sakuga interactive demos and docs.</p>
    </article>
   </div>
  </section>

  <section class="sp-band" id="orbit-seats">
   <div class="sp-band-head">
    <div>
     <span class="sp-kicker">ORBIT RING</span>
     <h2 class="sp-h2">${orbitSlots.length} monthly seats</h2>
    </div>
    <span class="sp-count"><span class="para-in">${claimedSeatCount} claimed &middot; ${openSeatCount} open</span></span>
   </div>
   <div class="orbit-grid">
     ${renderSponsorCardsHtml()}
   </div>
   <div class="sp-support-row">
    ${getEnabledSupportLinks().map(l=>`<a class="sp-sup-link" href="${html(l.href)}" target="_blank" rel="noopener noreferrer"><span class="para-in"><img src="../gallery/nano/${l.id==='buy-me-a-coffee'?'nb-sp-coffee.webp':l.id==='npm-package'?'nb-sp-craft-kit.webp':'nb-nav-github.webp'}" alt="" width="24" height="24"><span>${html(l.label)}</span><span aria-hidden="true">&#8599;</span></span></a>`).join('\n    ')}
   </div>
  </section>

  <section class="sp-band sp-band-ticket">
   <div class="sp-ticket">
    <div class="sp-ticket-sheen" aria-hidden="true"></div>
    <div class="sp-ticket-main">
     <div class="sp-ticket-top">
      <div>
       <span class="sp-serial">SHIKA-ORBIT-30D &middot; MIT</span>
       <h2 class="sp-ticket-title">${html(activeTier.name)}</h2>
      </div>
      <img class="sp-ticket-seal" src="../gallery/nano/nb-sp-stamp-seal.webp" alt="Official Orbit Supporter Seal" width="62" height="62">
     </div>
     <p class="sp-ticket-desc">$${activeTier.price} pins your logo (or geometric monogram) beside the 200 core for 30 days, plus <code>/sponsor</code>, <code>/z-capsule</code>, and <code style="white-space:nowrap">/z-sakuga</code>.</p>
     <ul class="sp-perks">
      ${activeTier.perks.map(p=>`<li>${html(p)}</li>`).join('\n      ')}
     </ul>
     <div class="sp-ticket-bar" aria-hidden="true">
      <span class="sp-barcode">${[2,1,3,1,2,2,1,3,1,2,2,1,3,1,2].map(w=>`<i style="--bw:${w}px"></i>`).join('')}</span>
      <span>30 DAYS &middot; MANUAL RENEWAL &middot; DODO CHECKOUT</span>
     </div>
    </div>
    <div class="sp-ticket-perf" aria-hidden="true"></div>
    <div class="sp-ticket-stub">
     <span class="sp-stub-k">1-MONTH PASS</span>
     <div class="sp-tier-price">$${activeTier.price}<small>/mo</small></div>
     <span class="sp-tier-dur">30 Days &middot; Manual Renewal</span>
     <a class="sp-btn-pri sp-btn-sm" href="/api/sponsor-checkout" data-checkout-link><span class="para-in">Book Seat &#8599;</span></a>
     <span class="sp-stub-cap"><span class="para-in">${orbitSlots.length} seats max &middot; ${openSeatCount} left</span></span>
    </div>
   </div>
  </section>

  <section class="sp-band">
   <div class="sp-band-head is-center">
    <span class="sp-kicker">WHAT IT FUNDS</span>
    <h2 class="sp-h2">Built indie. Kept open.</h2>
   </div>
   <ol class="sp-pillars">
    ${sponsorPageConfig.why.map((item,i)=>`<li class="sp-pillar-card is-p${i+1}"><div class="sp-pillar-art"><img src="../gallery/nano/${WHY_STICKERS[i%WHY_STICKERS.length]}" alt="" width="68" height="68"></div><span class="sp-pillar-k">0${i+1} &middot; ${['OPEN SOURCE','CRAFT','ROADMAP'][i]||'IMPACT'}</span><strong>${html(item.label)}</strong><p>${html(item.description)}</p></li>`).join('\n    ')}
   </ol>
   <ol class="sp-flow">
    ${sponsorPageConfig.steps.map((item,i)=>`<li><span class="sp-flow-num"><span class="para-in">0${i+1}</span></span><div><strong>${html(item.label)}</strong><p>${html(item.description)}</p></div></li>`).join('\n    ')}
   </ol>
  </section>

  <section class="sp-band sp-band-faq" id="faq">
   <div class="sp-faq-layout">
    <div>
     <span class="sp-kicker">FAQ</span>
     <h2 class="sp-h2">Quick answers</h2>
     <p class="sp-faq-sub">Everything clear before you claim a seat.</p>
    </div>
    <div class="sp-faq-list">
     <details class="sp-faq" open>
      <summary>Does it auto-renew after 30 days?</summary>
      <p>No &mdash; $${orbitSeatPrice} covers exactly 30 days (1 month) via Dodo hosted checkout (Card or UPI). Zero auto-charge or subscription. When your month ends, the slot re-opens automatically until you manually renew.</p>
     </details>
     <details class="sp-faq">
      <summary>When do my 30 days start?</summary>
      <p>Your 30-day window starts the moment you submit <code>/sponsor/claim/</code> (not before). Your tile deploys automatically within 1&ndash;2 minutes.</p>
     </details>
     <details class="sp-faq">
      <summary>How do I renew after my month ends?</summary>
      <p>Return to <code>/sponsor/</code>, pick any open Orbit slot, and book another $${orbitSeatPrice} 30-day pass &mdash; then submit your fresh receipt on <code>/sponsor/claim/</code>.</p>
     </details>
     <details class="sp-faq">
      <summary>What if I don&rsquo;t have a logo ready?</summary>
      <p>ShikaUI generates a color-matched geometric monogram emblem automatically from your display name.</p>
     </details>
     <details class="sp-faq">
      <summary>Which links are allowed?</summary>
      <p>Personal sites, SaaS products, dev tools, GitHub repos, and X profiles. Unsafe or misleading URLs are blocked automatically.</p>
     </details>
    </div>
   </div>
  </section>

  <section class="sp-band sp-closer">
   <div class="sp-closer-box">
    <img class="sp-closer-stk is-l" src="../gallery/nano/nb-sp-trophy.webp" alt="" width="74" height="74" aria-hidden="true">
    <div class="sp-closer-mid">
     <span class="sp-hand">Ready to orbit?</span>
     <h2>Book one of ${openSeatCount} open 30-day seats.</h2>
     <p>Back indie web components and feature your brand across all 200 ShikaUI controls for 1 full month &mdash; zero auto-renewal.</p>
     <div class="sp-cta-row">
      <a class="sp-btn-pri" href="/api/sponsor-checkout" data-checkout-link><span class="para-in">Book 30-Day Seat &middot; $${orbitSeatPrice} &#8599;</span></a>
      <a class="sp-btn-sec" href="../"><span class="para-in">&larr; Back to ShikaUI</span></a>
     </div>
    </div>
    <img class="sp-closer-stk is-r" src="../gallery/nano/nb-sp-coffee.webp" alt="" width="74" height="74" aria-hidden="true">
   </div>
  </section>

  <footer class="sp-foot">
   <span>&copy; 2026 ShikaUI &middot; Built by codewithevilxd &middot; MIT Open Source</span>
   <nav class="sp-foot-links" aria-label="Policy links">
    ${renderPolicyFooterLinks('../')}
    <a href="claim/">Claim Seat &rarr;</a>
   </nav>
  </footer>
 </main>
 <script defer src="../gallery/sponsor.js?v=8"></script>
</body>
</html>
`)

put('src/site/sponsor/claim/index.html',`${spHead('Claim Orbit Seat · ShikaUI','Personalize your 30-day ShikaUI Orbit Sponsor pass with display name, link, and logo.','../../','<meta name="robots" content="noindex">\n ')}
 <main class="sp-wrap">
  <div class="sp-card">
   <section class="sp-sec">
    <a class="sp-pill" href="../" style="margin-bottom:20px"><span class="para-in">← Back to Sponsor</span></a>
    <div class="claim-layout">
     <div id="claim-form-wrap">
      <h1 class="sp-h1" style="font-size:clamp(28px,3.8vw,38px)">Claim your <span class="sp-hl">Orbit seat</span></h1>
      <p class="sp-desc" style="margin-bottom:22px">Add your display name, website link, and optional square logo so your badge goes live on the homepage Orbit Ring for 30 days.</p>

      <form id="sp-claim-form" novalidate>
       <div class="claim-field">
        <p class="claim-step-k"><span>01</span> Find your payment</p>
        <p class="claim-help" style="margin:0 0 14px">Enter the email you paid with, or expand to paste the receipt Payment ID.</p>
        <label class="claim-lbl" for="claim-email">Checkout email</label>
        <input class="claim-input" id="claim-email" name="email" type="email" inputmode="email" autocomplete="email" spellcheck="false" autocapitalize="none" placeholder="you@example.com" required>
        <p class="claim-help">Used solely for Dodo payment verification — never stored or shown publicly.</p>
        <details id="claim-pay-details" style="margin-top:12px">
         <summary style="cursor:pointer;font-size:12.5px;color:var(--muted)">Have a receipt Payment ID instead?</summary>
         <div style="padding-top:12px">
          <label class="claim-lbl" for="claim-payment-id">Payment ID <span style="font-weight:400;color:var(--muted)">(optional)</span></label>
          <input class="claim-input is-mono" id="claim-payment-id" name="paymentId" maxlength="100" autocomplete="off" spellcheck="false" autocapitalize="none" placeholder="pay_...">
         </div>
        </details>
       </div>

       <div class="claim-field" style="margin-top:26px">
        <p class="claim-step-k"><span>02</span> Personalize your seat</p>
        <p class="claim-help" style="margin:0 0 14px">All fields are optional. Empty fields keep checkout defaults or a geometric emblem.</p>

        <div class="claim-field">
         <label class="claim-lbl" for="claim-name">Display name</label>
         <input class="claim-input" id="claim-name" name="name" type="text" maxlength="60" placeholder="Your name or brand...">
        </div>

        <div class="claim-field">
         <label class="claim-lbl" for="claim-url">Your link</label>
         <div class="claim-url-wrap">
          <span class="claim-url-pre" aria-hidden="true">https://</span>
          <input class="claim-url-in" id="claim-url" name="url" type="text" inputmode="url" autocomplete="url" spellcheck="false" autocapitalize="none" maxlength="292" placeholder="your-site.dev">
         </div>
         <p class="claim-help">Website, GitHub repo, or X profile. https:// is prefixed automatically.</p>
        </div>

        <div class="claim-field" style="margin-bottom:0">
         <label class="claim-lbl" for="claim-logo">Square logo</label>
         <input id="claim-logo" name="logo" type="file" accept="image/png,image/jpeg,image/webp" hidden>
         <label class="claim-upload" for="claim-logo">
          <span class="claim-thumb" id="claim-thumb">+</span>
          <span style="min-width:0">
           <span id="claim-logo-name" style="display:block;font-size:13px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">Choose square logo</span>
           <span style="display:block;font-size:11.5px;color:var(--muted)">PNG, JPEG or WebP · Up to 512 KB</span>
          </span>
         </label>
         <button type="button" id="claim-logo-remove" hidden style="margin-top:8px;background:none;border:0;padding:0;font-size:12.5px;text-decoration:underline;cursor:pointer">Remove logo</button>
         <p class="claim-err" id="claim-logo-err" role="alert" hidden style="margin-top:8px"></p>
        </div>
       </div>

       <p class="claim-err" id="claim-form-err" role="alert" hidden></p>
       <div id="claim-not-reg" hidden style="margin-bottom:16px;padding:14px 16px;border-radius:14px;background:var(--sunken);border:1.5px solid var(--line)">
        <strong style="display:block;font:700 14px/1.3 var(--display)">Already paid, or still need a seat?</strong>
        <p class="claim-help" style="margin-top:4px">If you just paid, wait a minute for the webhook deploy and try again. Otherwise grab a $${orbitSeatPrice} seat below.</p>
        <a class="sp-btn-pri" href="/api/sponsor-checkout" data-checkout-link style="margin-top:10px;height:38px"><span class="para-in">Book a $${orbitSeatPrice} 30-day seat ↗</span></a>
       </div>

       <button class="sp-btn-pri" id="claim-submit" type="submit" style="width:calc(100% - 10px);margin-inline:5px"><span class="para-in">Claim My Orbit Seat →</span></button>
       <p class="claim-help" style="margin-top:10px">Verify details carefully — each paid 30-day pass can only be claimed once.</p>
      </form>
     </div>

     <aside class="claim-preview-card" aria-label="Live Sponsor Placement Previews">
      <div class="claim-pv-head">
       <span class="claim-preview-lbl">Live Preview</span>
       <img class="claim-pv-seal" src="../../gallery/nano/nb-sp-stamp-seal.webp" alt="" width="40" height="40" aria-hidden="true">
      </div>

      <div class="claim-pv-scene">
       <span class="claim-pv-tag">01 &middot; Homepage Hero Orbit</span>
       <div class="claim-pv-arc">
        <span class="claim-pv-ghost" aria-hidden="true">+</span>
        <div class="claim-pv-core" aria-hidden="true">
         <img src="../../gallery/nano/nb-shikaui-logo.webp" alt="" width="48" height="48">
         <b><span class="para-in">200</span></b>
        </div>
        <div class="claim-pv-you-wrap">
         <div class="claim-preview-tip">
          <strong id="pv-tip-name">Your Brand</strong>
          <span id="pv-tip-url">Orbit Seat &middot; 30 Days</span>
         </div>
         <div class="claim-preview-tile" id="pv-tile"></div>
        </div>
       </div>
      </div>

      <div class="claim-pv-scene is-wall">
       <span class="claim-pv-tag">02 &middot; /sponsor/ Wall Card</span>
       <div class="claim-pv-wallcard">
        <span class="claim-pv-wallico" id="pv-wall-ico"></span>
        <span class="claim-pv-wallmeta">
         <span class="claim-pv-wallidx">ORBIT SEAT &middot; 30 DAYS</span>
         <strong id="pv-wall-name">Your Brand</strong>
         <span id="pv-wall-url">Visit supporter &#8599;</span>
        </span>
       </div>
      </div>

      <span class="orbit-hand-tag">Updates live as you type!</span>
     </aside>
    </div>

    <section id="claim-success" hidden>
     <span class="sp-eyebrow"><span class="para-in">✓ Seat Claimed</span></span>
     <h2 class="sp-h2" style="margin-top:14px">You’re in Orbit.</h2>
     <p class="sp-desc">Your details and logo were committed to the repository and a rebuild is already on its way.</p>
     <dl class="claim-receipt">
      <div class="claim-row"><dt>Display name</dt><dd id="rc-name">—</dd></div>
      <div class="claim-row"><dt>Link</dt><dd id="rc-url">—</dd></div>
      <div class="claim-row"><dt>Logo</dt><dd id="rc-logo">—</dd></div>
      <div class="claim-row"><dt>Listing window</dt><dd id="rc-expiry">30 days (manual renewal)</dd></div>
     </dl>
     <ol class="claim-timeline">
      <li><span class="claim-dot is-done">✓</span><div><strong>Seat details committed</strong><p class="claim-help" style="margin:2px 0 0">Saved cleanly to <code>src/config/sponsors.generated.json</code>.</p></div></li>
      <li><span class="claim-dot is-active">•</span><div><strong>Deploy running</strong><p class="claim-help" style="margin:2px 0 0">Vercel is building the updated static bundle.</p></div></li>
      <li><span class="claim-dot">3</span><div><strong>Live in Orbit Ring</strong><p class="claim-help" style="margin:2px 0 0">Visible on the homepage hero around 200 within a minute or two, for 30 full days.</p></div></li>
     </ol>
     <div class="sp-cta-row">
      <a class="sp-btn-pri" href="../../"><span class="para-in">See the Orbit Ring →</span></a>
      <a class="sp-btn-sec" href="../"><span class="para-in">Back to /sponsor</span></a>
     </div>
    </section>
   </section>
  </div>
  <footer class="sp-foot">
   <span>&copy; 2026 ShikaUI &middot; Built by codewithevilxd &middot; MIT Open Source</span>
   <nav class="sp-foot-links" aria-label="Policy links">
    ${renderPolicyFooterLinks('../../')}
   </nav>
  </footer>
 </main>
 <script defer src="../../gallery/sponsor.js?v=8"></script>
</body>
</html>
`)

// 4. Keep /gallery/ forwarding seamlessly into /z-capsule/
put('src/site/gallery/index.html','<!doctype html><html lang="en"><meta charset="utf-8"><title>Z-Capsule · ShikaUI</title><meta http-equiv="refresh" content="0;url=../z-capsule/"><a href="../z-capsule/">Open Z-Capsule Collection (100 Controls)</a></html>\n')

generatePolicyPages(totalControls,specs.length,sakugaCount,orbitSlots.length)
put('src/docs/skills/shikaui/core.js',read('src/engine/core.js'))
console.log(specs.length+' demos, guides, policy pages, Weekend-Project homepage, and z-capsule collection verified')
