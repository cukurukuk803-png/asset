const fs=require('fs'),es=require('esbuild'),z=require('zlib'),read=x=>fs.readFileSync(x,'utf8'),enc=x=>fs.readFileSync(x).toString('base64')
let files=['atlas','state','audio','relief','climate','habitats','world','dense','surfaces','wardrobe','anatomy','zoology','actors','studio','telegraph','duel','quest','menus','input','loop'],code=files.map(f=>read('src/'+f+'.js')).join('\n')
if(process.env.SILHOUETTE)code=code.replace(/init\(\)\s*$/, '')+'\n'+read('test/siluet.js')
else if(process.env.POSE)code=code.replace(/init\(\)\s*$/, '')+'\n'+read('test/pose.js')
else if(process.env.SUITE)code+='\n'+read('test/suite.js')+'\n'+read('test/anatomy_checks.js');let js=es.buildSync({stdin:{contents:code,resolveDir:process.cwd()},bundle:true,format:'iife',minify:true,legalComments:'none',write:false,target:'es2020'}).outputFiles[0].text
const plans=read('src/spesies.tsv').trim().split(/\r?\n/).slice(1)
const species=read('src/species').trim().split(/\r?\n/)
if(plans.length!==species.length)throw Error('Jumlah spesies tidak cocok')
let data={species:species.map((row,i)=>{
 const [id,name,type]=plans[i].split('\t')
 if(+id!==i+1||name!==row.split('|')[0]||!['quad','eel','avian','fish','biped','tentacle','shell','hybrid'].includes(type))throw Error(plans[i])
 return row+'|'+type
}).join('\n'),lines:JSON.parse(read('src/lines.json')),licenses:['three','fflate','@fontsource/cinzel','@fontsource/nunito-sans'].map(f=>read('node_modules/'+f+'/LICENSE')).join('\n\n'),models:{},voice:[]}
for(let n of fs.readdirSync('art/hd').filter(n=>n.endsWith('.json'))){
 const obj=JSON.parse(read('art/hd/'+n));obj.raw=enc('art/hd/'+obj.name+'.mesh.gz');if(obj.activeTri&&!obj.human)obj.glb=z.gzipSync(fs.readFileSync('art/hd/'+obj.name+'.glb')).toString('base64');data.models[obj.name]=obj
}
data.maps={};for(let f of fs.readdirSync('art/anatomy/tex').filter(x=>x==='bay.webp'||Object.values(data.models).some(m=>m.human&&m.chunks.some(c=>c.tex+'.webp'===x))))data.maps[f.split('.')[0]]=enc('art/anatomy/tex/'+f)
for(let i=0;i<data.lines.length;i++)data.voice.push(enc('voice/'+i+'.mp3'))
if(process.env.SILHOUETTE){data.models={};data.maps={};data.voice=[]}
let html=read('src/ui.html').replace('</style>',read('src/theme.css')+'</style>').replaceAll(/@font\(([^)]+)\)/g,(_,name)=>'data:font/woff2;base64,'+enc('node_modules/@fontsource/'+name+'/files/'+name+'-latin-700-normal.woff2')).replace('<!--script-->',()=>'<script>const DATA='+JSON.stringify(data).replace(/</g,'\\u003c')+';\n'+js.replace(/<\/script/gi,'<\\/script')+'</script>')
fs.writeFileSync((process.env.POSE||process.env.SUITE||process.env.SILHOUETTE)?'test/suite.html':'../output/JejakMuson.html',html);console.log(Buffer.byteLength(html))
