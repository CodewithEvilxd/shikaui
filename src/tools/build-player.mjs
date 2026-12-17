import {soundtrack} from './sample.mjs'
import {mkdirSync,readFileSync,writeFileSync,copyFileSync,readdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
process.chdir(fileURLToPath(new URL('../..',import.meta.url)))
const out=resolve(process.argv[2] || 'dist')
mkdirSync(out,{recursive:true})
const source=name=>readFileSync('src/engine/'+name,'utf8')
const put=(file,body)=>writeFileSync(out+'/'+file,body)
const copy=file=>copyFileSync(file,out+'/'+file.split('/').pop())
const embed=(file,type)=>'data:'+type+';base64,'+readFileSync(file).toString('base64')
const samples=soundtrack()
const cues=source('cues.js').replace('/* KIT */',()=>JSON.stringify(samples))
const more=source('more.js').replace('/* UNDO */',()=>source('undo.js'))
 .replace('/* AUDIO_ENGINE */',()=>source('platter.js')+'\n'+source('sound.js'))
// Side A also works as a standalone script. Inline its images, cues and type.
let elements=source('elements.js').replace('/* CUES */',()=>cues)
 .replace('/* MORE_CONTROLS */',()=>more)
 .replace('ASSET_FONT',embed('src/site/fonts/anton.woff2','font/woff2'))
for(const [token,filename] of Object.entries({
 ASSET_GAZE:'dj',ASSET_CREW:'crew',ASSET_POSES:'poses',
 MASKED_DJ:'mask-dj',MASKED_CREW:'mask-crew',MASKED_LOUD:'mask-loud'
}))elements=elements.replace(token,embed('src/site/assets/'+filename+'.webp','image/webp'))
put('elements.js',elements)
put('common.js',cues+'\n'+source('common.js'))
for(const name of ['index.html','style.css','lettering.js','trazo.js','motion.js','masks.js','actions.js','fox.js','studio.js','extra.js','mega.js','omni.js','zine.js','ultra.js','cosmos.js','nova.js','titan.js'])copy('src/engine/'+name)
for(const name of ['voices','objects','masks','fox-mask','cast-plus','props-plus','buu','villains','masters','fusion','aura','warriors-z','legends','machines','forms-plus','legends-z2','heroes-z2','universe-top','daima-gt','super-gods'])copy('src/site/assets/'+name+'.webp')
for(const file of readdirSync('src/site/fonts'))copy('src/site/fonts/'+file)
copy('src/site/sounds/beat.wav')
copy('LICENSE')
console.log('Built ShikaUI in '+out)
