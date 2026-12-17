import * as T from 'three'
import {gunzipSync} from 'fflate'
const $=id=>document.getElementById(id),V=(...a)=>new T.Vector3(...a),C=c=>new T.Color(c),{sin,cos,abs,sqrt,hypot,PI,atan2,round,floor,max,min}=Math,clamp=(a,l=0,h=1)=>min(h,max(l,a)),mix=(a,b,f)=>a+(b-a)*f,dist=(a,b)=>hypot(a.x-b.x,a.z-b.z),angle=(a,b)=>atan2(b.x-a.x,b.z-a.z),wrap=a=>atan2(sin(a),cos(a)),hash=(a,b=0)=>{let k=sin(a*117.19+b*31.147+375.1)*43758.5453;return k-floor(k)},rng=n=>()=>((n=Math.imul(1664525,n)+1013904223>>>0)/4294967296),pad=n=>String(n).padStart(2,'0'),escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'),bytes=s=>{let a=atob(s),v=new Uint8Array(a.length);for(let i=0;i<a.length;i++)v[i]=a.charCodeAt(i);return v},touch=navigator.maxTouchPoints>0
const chart={Air:'Api Tanah Batu',Api:'Daun Es Logam Serangga',Daun:'Air Tanah Batu',Petir:'Air Angin',Es:'Daun Naga Angin',Tanah:'Api Logam Petir',Batu:'Angin Api Es',Angin:'Daun Serangga',Bayang:'Jiwa Gema',Cahaya:'Bayang Racun',Jiwa:'Silat Racun',Serangga:'Daun Jiwa',Gema:'Logam Bayang',Logam:'Es Batu',Silat:'Netral Batu Logam',Naga:'Naga Cahaya',Racun:'Daun Serangga',Netral:''}
const colors={Air:0x49dafe,Api:0xff6436,Daun:0x8bdc55,Petir:0xffcd3b,Es:0xbaf4ff,Tanah:0xd58944,Batu:0xa09ca9,Angin:0x79eccd,Bayang:0x8e68b3,Cahaya:0xffefa2,Jiwa:0xe17ffc,Serangga:0xb1c369,Gema:0x68b5db,Logam:0xa8d1d9,Silat:0xe27442,Naga:0x496dba,Racun:0xa36ace,Netral:0xf5c790}
const effect=(type,s)=>s.types.reduce((m,t)=>m*(chart[type].split(' ').includes(t)?1.45:chart[t].split(' ').includes(type)?.72:1),1)
const S=[null,...DATA.species.split('\n').map((r,i)=>{
 let [name,form,t,rule,skill,archetype]=r.split('|'),types=t.split('/'),[special,p,desc]=skill.split('/'),id=i+1,zone=1+floor(i/4),rank=i%4
 let s={id,name,form,archetype,types,rule,zone,rank,special,pattern:+p,desc,hp:90+(id*7%20)+rank*3,atk:10+id%5,speed:4.2+hash(id)*1.8,trait:['Waspada','Penasaran','Pemalu','Penjaga sarang'][id%4],sense:['hidung','mata','telinga'][id%3],food:['umbi','buah','biji','mineral','kerang'][id%5],passive:['Pulih saat hujan','Langkah ringan','Kulit tebal','Napas panjang'][id%4],pitch:180+id*5,hour:rank===3?'18–06':rank===2?'06–18':'sepanjang hari',weather:rank===3?'malam saat cuaca berubah atau pukul 21–02':'semua cuaca',rig:form.split(' ')[0],growth:12+id%6}
 s.weak=Object.keys(chart).filter(x=>effect(x,s)>1);return s
})]
const avatar={name:'Aruna',height:1,body:1,skin:'#efc9a3',head:1,jaw:1,cheek:1,eye:1,iris:'#246062',brow:0,nose:1,lip:1,smile:0,hair:'#301e16',style:0,length:1,texture:1,hat:1,shirt:'#fff1c8',coat:'#227363',pants:'#536069',boot:'#542e2c',bag:'#725034',scarf:'#bc4824',pack:1}
const keys={w:'KeyW',s:'KeyS',a:'KeyA',d:'KeyD',run:'ShiftLeft',low:'ControlLeft',jump:'Space',view:'KeyV',use:'KeyE',m0:'Digit1',m1:'Digit2',m2:'Digit3',m3:'Digit4',swap:'KeyQ',map:'KeyM',journal:'KeyJ',bag:'KeyB',rest:'KeyR',aim:'KeyF',throw:'KeyT',duel:'KeyG',lock:'KeyL',act:'KeyX',pause:'Escape',item:'KeyH',boat:'KeyP'}
const defaults={quality:0,fov:54,side:1,sens:1,shake:.15,flash:.25,vibrate:1,speed:1,music:.45,fx:.7,amb:.6,speech:.86,touch:+touch,keys}
function fresh(){return {v:3,seed:92161,avatar:{...avatar},opts:structuredClone(defaults),id:4,x:-1140,z:-3450,yaw:0,fpp:false,hp:100,sp:100,coins:75,basic:18,good:3,potion:6,elite:false,offset:0,visited:[4],flags:{},seen:{},dreams:[],wins:{},team:[],box:[],seq:0,stage:0,steps:0,log:[],time:0}}
let g=fresh(),A=Z[4],mode='title',panel='',returnMode='',sim=0,clock=0,dt=1/60,player={x:g.x,z:g.z,y:5,dir:0,lift:0,vy:0},yaw=0,pitch=.22,low=false,running=false,boat=false,aim=false,mark=0,toastTime=0,canStore=true,slot='muson.v3',weather=0,wind={x:0,z:0,speed:0},night=false,hour=12,dry=false,light=1,temp=26,tide=false,wet=0,climate=null,wild=[],focus=null,battle=null,cut=null,dream=null,pending=null,brace=0,calm=0,shielded=false,settingsLight=0,rotate=0,zoom=1,snap=true,forceHUD=true,level=1,scale=1,autoLevel=1,stageStart=0
let roll=rng(g.seed+Date.now())
function tell(s,t=3){$('toast').textContent=s;toastTime=t}
function record(s){if(!g.log.includes(s))g.log.unshift(s)}
function makePet(id,l=1){let s=S[id],maxhp=s.hp+5*(l-1);return {id,uid:'j'+(++g.seq),name:s.name,l,xp:0,bond:1,max:maxhp,hp:maxhp,en:100,mark:round(roll()*99999),form:0,extra:0,cd:[0,0,0,0,0]}}
const team=()=>g.team.map(u=>g.box.find(p=>p.uid===u)),human=()=>player,healthy=()=>team().find(p=>p.hp>0)
function own(p){if(g.box.length>=180||g.box.some(x=>x.uid===p.uid))return false;g.box.push(p);if(g.team.length<6)g.team.push(p.uid);g.seen[p.id]=3;return true}
function heal(){for(let p of g.box){p.hp=p.max;p.en=100;p.cd.fill(0)}g.hp=g.sp=100}
try{localStorage.setItem('jm.check','ya');canStore=localStorage.getItem('jm.check')==='ya';localStorage.removeItem('jm.check')}catch{canStore=false}
function validate(s){
 let ok=(x)=>{if(!x)throw Error('Progres rusak atau tidak cocok')}
 ok(s&&s.v===3&&Z[s.id]&&s.visited.includes(s.id)&&s.visited.every(x=>Number.isInteger(x)&&Z[x])&&s.box.length<=180&&s.team.length&&s.team.length<=6)
 for(let k of Object.keys(fresh()))ok(Object.hasOwn(s,k)&&typeof s[k]===typeof fresh()[k]&&s[k]!==null)
 ok(abs(s.x)<=6000&&abs(s.z)<=6000&&Number.isInteger(s.stage)&&s.stage>=0&&s.stage<=9&&s.hp>0&&s.hp<=100&&s.seq>=1)
 for(let a of ['wins','seen','flags','avatar','opts'])ok(!Array.isArray(s[a]))
 for(let a of ['team','box','log','dreams','visited'])ok(Array.isArray(s[a]))
 for(let k in avatar)ok(typeof s.avatar[k]===typeof avatar[k]&&(k=='name'||(typeof avatar[k]=='string'?/^#[0-9a-f]{6}$/i.test(s.avatar[k]):abs(s.avatar[k])<=4)))
 for(let k in defaults)ok(typeof s.opts[k]===typeof defaults[k])
 for(let k in keys)ok(/^[a-zA-Z0-9]+$/.test(s.opts.keys[k]))
 let ids=new Set();for(let p of s.box){ok(Number.isInteger(p.id)&&S[p.id]&&/^j\d+$/.test(p.uid)&&+p.uid.slice(1)<=s.seq&&!ids.has(p.uid)&&typeof p.name==='string'&&p.hp>=0&&p.hp<=p.max&&p.max>0&&p.l>=1&&p.cd.length===5&&p.cd.every(Number.isFinite));ids.add(p.uid)}
 ok(Number.isInteger(s.seq)&&s.opts.speed>0&&s.opts.speed<=240&&s.opts.fov>=40&&s.opts.fov<=87&&s.opts.quality>=0&&s.opts.quality<=4)
 for(let k of ['coins','basic','good','potion','time','offset','yaw','sp','steps'])ok(Number.isFinite(s[k])&&abs(s[k])<1e14)
 for(let k of ['coins','basic','good','potion'])ok(Number.isInteger(s[k])&&s[k]>=0)
 for(let p of s.box){for(let key of ['max','en','l','xp','bond','form','mark','extra','hp'])ok(Number.isFinite(p[key]));ok(p.name.length<=18)}
 ok(s.avatar.name.length<=18&&s.log.every(q=>typeof q==='string')&&s.dreams.every(q=>[0,1,2].includes(q)))
 ok(typeof s.flags.champion==='undefined'||Number.isInteger(s.flags.champion));ok(Object.values(s.flags).every(q=>typeof q==='boolean'||typeof q==='number'||typeof q==='string'&&!/[<>]/.test(q)))
 ok(s.team.length>0&&s.team.length<=6&&s.team.every(x=>typeof x==='string'));ok(new Set(s.team).size===s.team.length&&s.team.every(x=>ids.has(x)));return s
}
function read(back=false){try{return validate(JSON.parse(localStorage.getItem(slot+(back?'.old':''))))}catch{return null}}
function save(manual=false){
 if(!g.box.length||battle||pending||dream||g.hp<=0)return
 Object.assign(g,{id:A.id,x:player.x,z:player.z,yaw,time:sim})
 try{if(!canStore)throw 0;let old=localStorage.getItem(slot);if(old&&read())localStorage.setItem(slot+'.old',old);localStorage.setItem(slot,JSON.stringify(g));if(manual)tell('Progres tersimpan')}catch{canStore=false;tell('Penyimpanan ditolak. Ekspor JSON dari menu jeda.',7)}
}
function resume(s){g=s;sim=s.time;mark=0;close();$('layer').innerHTML='';mode='roam';arrive(s.id,false,s.x,s.z);yaw=s.yaw;snap=true;applyQuality();tell('Selamat datang kembali, '+s.avatar.name)}
function exportJSON(){save();let a=document.createElement('a');a.download='JejakMuson-progres.json';a.href=URL.createObjectURL(new Blob([JSON.stringify(g)],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
$('import').onchange=async e=>{let f=e.target.files[0];e.target.value='';if(!f)return;try{if(f.size>1500000)throw 0;let data=validate(JSON.parse(await f.text()));if(confirm('Muat perjalanan '+data.avatar.name+'? Progres aktif akan diganti.')){resume(data);save()}}catch{tell('Berkas progres tidak valid. Permainan tetap aman.')}}
