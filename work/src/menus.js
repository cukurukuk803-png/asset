const btn=(text,act,cl='',disabled=false)=>'<button data-a="'+act+'" class="'+cl+'" '+(disabled?'disabled':'')+'>'+text+'</button>',row=(...a)=>'<div class="row">'+a.join('')+'</div>',grid=a=>'<div class="grid">'+a.join('')+'</div>',label=(s,c)=>'<label class="line">'+s+c+'</label>',range=(k,v,l,h,step=.01)=>'<input data-k="'+k+'" type="range" min="'+l+'" max="'+h+'" step="'+step+'" value="'+v+'">',pick=(k,v,items)=>'<select data-k="'+k+'">'+items.map((s,i)=>'<option value="'+i+'" '+(i==v?'selected':'')+'>'+s+'</option>').join('')+'</select>'
const seal=`<svg viewBox="0 0 300 110" fill="none" stroke="#ffdb84" stroke-width="2"><path d="M0 75Q27 63 62 75T126 75M174 75Q209 63 238 75T300 75M44 87Q83 96 114 86M186 86Q217 96 256 87"/><circle cx="150" cy="58" r="42"/><circle cx="150" cy="58" r="35" stroke-dasharray="1 5" stroke-width="4"/><path fill="#ffdb84" stroke="none" d="M150 1l8 47 31 10-31 7-8 44-8-44-31-7 31-10Z"/><path fill="#103240" stroke="none" d="M150 20v38l-6-7zm0 75V58l6 7z"/><path d="m93 51 6 6-6 6-6-6zm114 0 6 6-6 6-6-6z"/></svg>`
function hudOff(){$('hud').innerHTML='';forceHUD=true}
const icons={
 new:'M3 17q9 5 18 0M4 14h16l-3 3H7zM11 3v9H4zM14 6l5 6h-5z',
 load:'M8 4l12 8-12 8z',backup:'M4 19h16v-5M12 3v12m-5-5 5 5 5-5',
 photo:'M12 2 3 7v10l9 5 9-5V7zM3 7l9 5 9-5m-9 5v10',
 settings:'M4 7h3m4 0h9M4 17h9m4 0h3M7 7a2 2 0 1 0 4 0 2 2 0 1 0-4 0M13 17a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
 credits:'M12 3l2.5 6 6.5.5-5 4.4 1.8 6.1-5.8-3.5L6.2 20 8 14 3 9.5 9.5 9Z',
 help:'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14',
 map:'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zm6-3v15m6 3V6',
 bag:'M5 20V8q0-3 3-3h8q3 0 3 3v12zM9 5V3h6v2M8 20v-8h8v8m-8-5h8',
 pause:'M9 5v14M15 5v14',journal:'M6 3h13v18H6zm-2 5h4m-4 5h4m-4 4h4m4-10h4'
}
function glyph(key){
 return '<svg class="glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.65" aria-hidden="true"><path d="'+icons[key]+'"/></svg>'
}
function title(){
 mode='title';panel='';hudOff();snap=true;let old=read()
 const option=(k,name,primary=false)=>btn(glyph(k)+'<span>'+name+'</span><i>›</i>',k,primary?'primary':'')
 $('layer').innerHTML=`<div class="title"><div class="brand">${seal}<h1>JEJAK<span>MUSON</span></h1>
 <div class="divider"><i></i></div>
 <div class="stack actions">${old?option('load','Lanjutkan',true):''}${option('new',old?'Perjalanan baru':'Mulai perjalanan',!old)}${old?'':option('backup','Muat perjalanan')}${option('photo','Galeri 3D')}</div>
 </div><div class="titleNav">${btn(glyph('settings')+'Pengaturan','settings','link')}${btn(glyph('help')+'Panduan','help','link')}${btn(glyph('credits')+'Kredit','credits','link')}</div>
 <div class="edgeOrnament"></div></div>`
}
function open(id,name,content,wide=false){
 if(!panel){returnMode=mode;clearKeys()}panel=id;hudOff()
 $('layer').innerHTML='<div class="veil"><div class="panel stack '+(wide?'wide':'')+'"><div class="spread"><h2>'+name+'</h2>'+btn('Tutup ×','close')+'</div>'+content+'</div></div>'
}
function close(){
 photoDirty=true;if(panel){mode=returnMode;panel='';if(mode==='title'){title();return}}
 $('layer').innerHTML='';forceHUD=true;clearKeys()
}
let editorPage=0,chosen=1
const labels={height:'Tinggi',body:'Proporsi',skin:'Kulit',head:'Kepala',jaw:'Rahang',cheek:'Pipi',eye:'Mata',iris:'Iris',brow:'Alis',nose:'Hidung',lip:'Bibir',smile:'Ekspresi',hair:'Warna rambut',style:'Gaya rambut',length:'Panjang',texture:'Tekstur',hat:'Topi',shirt:'Atasan',coat:'Jaket',pants:'Bawahan',boot:'Sepatu',bag:'Tas',scarf:'Selendang',pack:'Kenakan tas'}
function editor(){
 mode='edit';panel='';hudOff();snap=true
 let a=g.avatar,items=[['height','body','skin','head'],['jaw','cheek','eye','iris','brow','nose','lip','smile'],['hair','style','length','texture','hat'],['coat','shirt','pants','boot','bag','scarf','pack']][editorPage]
 let html=items.map(k=>label(labels[k],typeof a[k]==='string'?'<input type="color" data-k="'+k+'" value="'+a[k]+'">':k=='style'?pick(k,a[k],['Kepang','Pendek','Kuncir']):['hat','pack'].includes(k)?pick(k,a[k],['Tidak','Ya']):range(k,a[k],['brow','smile'].includes(k)?-.4:k==='height'?.86:.69,['brow','smile'].includes(k)?.4:k==='height'?1.12:1.31))).join('')
 dress(avatar3.userData.body)
 $('layer').innerHTML=turnButtons()+'<div class="editor panel stack"><div class="spread"><h2>Penjelajah</h2>'+btn('×','title')+'</div>'+label('Nama','<input maxlength="18" data-k="name" value="'+escape(a.name)+'">')+'<div class="tabs">'+['Tubuh','Wajah','Rambut','Busana'].map((x,i)=>btn(x,'edit:'+i,i==editorPage?'on':'')).join('')+'</div>'+html+row(btn('Preset','preset'),btn('Acak','random'),btn('Reset','reset'))+btn('Pilih rekan  ›','choose','primary')+''+'</div>'
}
function turnButtons(){return '<div id="turn" class="row">'+btn('↶','left')+btn('−','minus')+btn('+','plus')+btn('↷','right')+btn('☼','light')+'</div>'}
function choose(){
 mode='choose';rotate=0;zoom=1;clearObj(preview);preview=beast(chosen);let s=S[chosen]
 $('layer').innerHTML=turnButtons()+'<div class="editor stack panel"><span class="kicker">Rekan pertama</span><h2>'+s.name+'</h2><p>'+s.form+' · <b>'+s.types.join(' / ')+'</b></p><div class="box"><h3>'+s.special+'</h3>'+s.desc+'</div><div class="tabs">'+[1,5,9].map(i=>btn(S[i].name,'choose:'+i,i===chosen?'on':'')).join('')+'</div>'+btn('Ke dermaga bersama '+s.name,'start','primary')+btn('Kembali','edit:0','link')+''+'</div>'
}
function begin(){
 clearObj(preview);preview=null;own(makePet(chosen));arrive(4,false);mode='opening';stageStart=sim;hudOff();bell(1);$('layer').innerHTML='<div class="foot"><h2>Muara yang Sunyi</h2>'+btn('Lewati','next')+'</div>'
}
function pause(){
 open('pause',battle?'Duel dijeda':'Jeda',grid([...(battle?[]:[btn('Atlas','map'),btn('Tim & penyimpanan','team'),btn('Katalog','dex'),btn('Jurnal','journal'),btn('Tas & pasar','bag'),btn('Beristirahat','rest'),btn('Simpan','save'),btn('Cadangan JSON','backup')]),btn('Pengaturan','settings'),btn('Cara bermain','help'),btn('Kredit','credits'),...(!battle?[btn("Galeri 3D","photo")]:[]),btn('Kembali bermain','close','primary')])+(!canStore?'<em>Penyimpanan lokal ditolak. Ekspor progres JSON sebelum menutup.</em>':''))
}
function backup(){open('backup','Progres',(!canStore?'<em>Hanya tersimpan dalam sesi ini. Ekspor sebelum keluar.</em>':'')+btn('Muat simpanan','load','',!read())+btn('Pulihkan cadangan terakhir','old','',!read(true))+(g.team.length?btn('Ekspor JSON','export'):'')+btn('Impor JSON','import'))}
function settings(){
 let o=g.opts
 open('settings','Pengaturan',frameMeter()+(['roam','duel'].includes(mode)?btn('Uji 300 frame','benchmark'):'')+(runReports.length?btn('Ekspor hasil uji JSON','reports'):'')+'<small>Resolusi, partikel dan bayangan mengikuti perangkat. Geometri karakter tetap penuh pada setiap preset.</small>'+label('Kualitas',pick('quality',o.quality,['Otomatis','Hemat','Seimbang','Tinggi','Ultra']))+label('Laju waktu',pick('speed',[1,12,60,240].indexOf(o.speed),['1×','12×','60×','240×']))+label('Kamera bahu',pick('side',o.side===1?1:0,['Kiri','Kanan']))+label('Kontrol sentuh',pick('touch',o.touch,['Mati','Aktif']))+[['Sensitivitas','sens',.2,2.5],['Bidang pandang','fov',40,87],['Goyangan','shake'],['Kilatan','flash'],['Getaran','vibrate'],['Musik','music'],['Efek','fx'],['Suasana','amb'],['Suara tokoh','speech']].map(([s,k,l=0,h=1])=>label(s,range(k,o[k],l,h))).join('')+btn('Atur tombol','remap')+'<small>'+fpsText+'</small>')
}
let waitingKey=''
function remap(){
 let a=['Maju','Mundur','Kiri','Kanan','Lari','Jongkok','Lompat / elak','Kamera','Interaksi','Jurus 1','Jurus 2','Jurus 3','Jurus 4','Ganti','Peta','Jurnal','Tas','Tidur','Bidik','Lempar','Duel','Kunci','Aksi','Jeda','Ramuan','Perahu']
 open('keys','Tombol',grid(Object.keys(keys).map((k,i)=>btn(a[i]+' · '+(waitingKey===k?'…':g.opts.keys[k]),'key:'+k)))+btn('Reset tombol','keyreset'),true)
}
let mapSelected=4
function mapMenu(i=A.id){
 mapSelected=i;let a=Z[i],reachable=g.visited.includes(i)||A.links.includes(i),road=shortest(A.id,i)
 let tab=Z.slice(1).map(z=>btn(pad(z.id)+' '+z.name+(taskIds().includes(z.id)?' ✦':''),'map:'+z.id,g.visited.includes(z.id)?'on':'')).join('')
 open('map','Atlas Muson','<div class="grid" style="grid-template-columns:1.1fr 1fr"><canvas id="map" width="520" height="510"></canvas><div class="stack"><b>'+A.name+'  →</b><h3>'+pad(i)+' '+a.name+'</h3><small>'+a.x+' T · '+a.z+' U · '+a.y+' m</small><p>'+a.hint+'</p>'+row(btn(i===A.id?'Kembali ke pos':g.visited.includes(i)?'Perjalanan cepat':transport(i),'travel:'+i,'primary',!reachable),btn('Tandai','mark:'+i))+(road.length>1&&!reachable?btn('Rute via '+Z[road[0]].name,'travel:'+road[0]):'')+'<small>Tujuan langsung dari sini</small>'+row(...A.links.map(n=>btn(Z[n].name,'map:'+n)))+'</div></div><b>'+goal()+'</b>'+row(...taskIds().map(x=>btn('✦ '+Z[x].name,'map:'+x,'primary')))+'<div class="grid">'+tab+'</div>',true)
 let c=$('map'),ctx=c.getContext('2d'),point=p=>[260+p.x*.044,255-p.z*.043]
 ctx.strokeStyle='#87c8bc22';for(let i=0;i<520;i+=43){ctx.beginPath();ctx.moveTo(i,0);ctx.lineTo(i,510);ctx.moveTo(0,i);ctx.lineTo(520,i);ctx.stroke()}
 for(let a of Z.slice(1)){
 let [x,y]=point(a)
 ctx.fillStyle=cave(a.id)?'#726177':a.y>1000?'#83aab1':oceanId(a.id)?'#0f5c73':'#277164';ctx.beginPath()
 for(let j=0;j<24;j++){let r=24+hash(a.id,j)*26;ctx.lineTo(x+cos(j*PI/12)*r,y+sin(j*PI/12)*r)}ctx.fill()
 }
 for(let a of Z.slice(1))for(let k of a.links){ctx.strokeStyle=a==A?'#ffdb84':'#9bbfc188';ctx.beginPath();ctx.moveTo(...point(a));ctx.lineTo(...point(Z[k]));ctx.stroke()}
 for(let a of Z.slice(1).sort((a,b)=>+(a.id==i)-+(b.id==i))){
 let [x,y]=point(a);if(a.id===1){x-=10;y-=10}if(a.id===4){x+=8;y+=8}
 ctx.fillStyle=a.id===i?'#ffca61':taskIds().includes(a.id)?'#ff9067':g.visited.includes(a.id)?'#70ddc0':'#153447';ctx.beginPath();ctx.arc(x,y,14,0,PI*2);ctx.fill();ctx.strokeStyle='#e8faed';ctx.stroke();ctx.textAlign='center';ctx.fillStyle=g.visited.includes(a.id)||a.id===i?'#102631':'#fff';ctx.font='bold 14px Teks';ctx.fillText(pad(a.id),x,y+5)}
 c.onclick=e=>{let r=c.getBoundingClientRect();mapMenu(near(((e.clientX-r.x)/r.width*520-260)/.044,(255-(e.clientY-r.y)/r.height*510)/.043).id)}
}
function shortest(id,to){let q=[[id,[]]],seen=new Set();while(q.length){let [n,path]=q.shift();if(n===to)return path;if(seen.has(n))continue;seen.add(n);for(let k of Z[n].links)q.push([k,[...path,k]])}return []}
function transport(i){return Z[i].y<5||A.y<5||[6,8,21].includes(i)?'Naik kapal':cave(i)||Z[i].y>600?'Naik lift':'Kereta pos'}
function journal(){open('journal',chapter(),'<h3 class="gold">'+goal()+'</h3>'+row(...taskIds().map(i=>btn('Atlas · '+Z[i].name,'map:'+i)))+'<div class="box"><b>'+A.name+'</b><small> · '+(dry?'Kemarau':'Musim hujan')+' · kelembapan '+round(clamp(59+wet*29+(dry?-14:9)-A.y*.006,22,99))+'% · '+(tide?'Surut':'Pasang')+'</small><p>'+A.hint+'</p></div>'+btn(A.act,'task','primary')+(g.stage===9&&A.id===30?btn('Tantangan puncak • gelombang '+(1+(g.flags.champion||0)),'trainer','primary'):trainers[A.id]?btn('Duel • '+trainers[A.id][0]+' · '+trainers[A.id][1],'trainer'):'')+'<p>Penelitian • temukan 12 jenis untuk mendapat 8 anyaman halus.</p>'+btn('Ambil hadiah','reward','',Object.keys(g.seen).length<12||g.flags.reward)+'<p>Jejak perjalanan</p>'+g.log.map(x=>'<small>◆ '+escape(x)+'</small>').join(''))}
function restMenu(){open('rest','Kemah','<p>Pulihkan semua rekan dan pilih jam bangun. Surut terjadi pada tiga jam pertama setiap enam jam.</p>'+grid(Array.from({length:24},(_,i)=>btn(pad(i)+'.00  '+(i%6<3?'· surut':'· pasang'),'sleep:'+i))))}
function bag(){
 let shop=[4,7,17,18].includes(A.id)
 open('bag','Tas perjalanan','<b>'+g.coins+' keping  ·  '+g.box.length+'/180 wadah terisi</b>'+row(btn('Anyaman · '+g.basic,'basic',!g.elite?'on':''),btn('Halus · '+g.good,'good',g.elite?'on':''))+btn('Ramuan · '+g.potion+'  (+45 HP)','item')+(shop?'<h3>Pasar & balai</h3>'+btn('Pulihkan tim • gratis','heal')+btn('5 anyaman • 10 keping','buy:0')+btn('3 halus • 20 keping','buy:1')+btn('2 ramuan • 12 keping','buy:2'):'<small>Pasar di Desa Pelampung, Kota Talang, Kota Sela dan Desa Kincir.</small>')+btn('Rajut 3 anyaman dari serat sekitar','craft','',g.basic>2))
}
let filter='',pickSwap=''
function teamMenu(){
 let card=p=>btn('<b>'+escape(p.name)+' · T'+p.l+'</b>'+Math.ceil(p.hp)+' / '+p.max+' HP<small>'+S[p.id].name+' · #'+p.mark+'</small>','pet:'+p.uid)
 open('team','Tim · '+g.team.length+' / 6','<small>'+(pickSwap?'Pilih individu untuk ditukar.':'Pilih individu untuk mengelola tim.')+'</small>'+grid(team().map(card))+row('<h3>Cadangan</h3>','<input placeholder="Cari nama" data-k="filter" value="'+escape(filter)+'">',btn('Cari','team'))+grid(g.box.filter(p=>!g.team.includes(p.uid)&&(p.name+S[p.id].name).toLowerCase().includes(filter.toLowerCase())).map(card)),true)
}
function info(uid){
 let p=g.box.find(x=>x.uid==uid),active=g.team.includes(uid)
 if(pickSwap){let a=pickSwap;pickSwap='';if(a!==uid){g.team=g.team.map(k=>k===a?uid:k===uid?a:k);save()}teamMenu();return}
 open('info',escape(p.name),'<p>'+S[p.id].name+' • Tingkat '+p.l+' · Ikatan '+p.bond+' · XP '+p.xp+' / '+S[p.id].growth+'</p>'+row(btn('Nama panggilan','name:'+uid),btn('Tukar','exchange:'+uid),btn(active?'Cadangkan':'Ke tim','switch:'+uid,'',active?g.team.length===1:g.team.length===6),btn('Lepaskan','release:'+uid,'',active))+row(btn(p.form?'Telah berevolusi':'Evolusi • T3 & ikatan 5','evolve:'+uid,'',!!p.form||p.l<3||p.bond<5),btn('Ganti jurus ketiga','extra:'+uid,'',p.l<2))+moves(p).slice(0,4).map(m=>'<div><b>'+m.name+'</b> · '+m.type+' · '+m.cd+' dtk · '+m.desc+'</div>').join('')+btn('Tim','team'))
}
// Field names combine a visible trait with a habitat or material.
const fieldNames={33:'Naga Lamun',34:'Sirip Tinta',35:'Duyung Lumut',36:'Cumi Pita',108:'Cumi Bintang'}
function dex(i=0){
 if(i){let s=S[i],status=g.seen[i]||0
 open('species','#'+String(i).padStart(3,'0')+' '+s.name,(fieldNames[i]?'<small>Nama lapangan · '+fieldNames[i]+'</small>':'')+'<b>'+s.form+' · '+s.types.join(' / ')+'</b><p>'+s.trait+' • indra '+s.sense+' • makan '+s.food+'</p><p>Pasif • '+s.passive+'<br>Lemah terhadap '+(s.weak.join(', ')||'—')+'</p><div class="box">'+s.rule+'</div><p>'+s.special+' • '+s.desc+'</p><small>'+s.hour+' · '+s.weather+'</small>'+btn(Z[s.zone].name,'map:'+s.zone)+btn('Kembali','dex'));return}
 open('dex','Katalog','<b>'+Object.keys(g.seen).length+' ditemukan · '+new Set(g.box.map(p=>p.id)).size+' dimiliki</b>'+grid(S.slice(1).map(s=>{let status=g.box.some(p=>p.id==s.id)?3:min(2,g.seen[s.id]||0);return btn('#'+String(s.id).padStart(3,'0')+' '+(status?s.name:'???')+'<small>'+['Belum dikenal','Ditemukan','Diteliti','Dimiliki'][status]+' · '+Z[s.zone].name+'</small>',status?'dex:'+s.id:'map:'+s.zone,status===3?'on':'')})),true)
}
function help(){open('bantuan','Cara bermain',[
 ['Jelajah','Gunakan WASD atau stik kiri. Seret layar untuk melihat sekitar. Shift untuk berlari, Ctrl untuk mengendap, Spasi untuk melompat. V mengganti kamera.'],
 ['Perburuan','Dekati tanda berlian. Amati dengan E. Ikuti petunjuk saat membidik dan berhentilah sebelum melempar. Klik kanan atau F untuk membidik, klik kiri atau T untuk melempar. Jika gagal, beri umpan atau kurangi HP lewat duel liar (G).'],
 ['Duel','Gerakkan rekan, gunakan 1–4 dan klik kiri untuk Ketuk. Tekan L untuk melepas kunci dan membidik sendiri. Spasi mengelak, Q mengganti rekan, H memakai ramuan. Kalah total memulihkan tim di desa.'],
 ['Pelayaran','Masuk ke air lalu pilih Perahu atau tekan P. Di peta (M), pilih pos yang terhubung atau yang pernah dikunjungi. Tombol Ikuti membawa penjelajah ke sasaran setempat. Bergerak untuk membatalkannya.'],
 ['Kemah dan tim','R membuka kemah, J membuka jurnal dan B membuka tas. Buka menu jeda untuk tim dan katalog. Di pasar desa tersedia perawatan dan anyaman. Saat stok menipis, rajut sendiri di tas.'],
 ['Penyimpanan','Simpan di menu jeda. Ekspor cadangan JSON sebelum mengganti browser atau memindahkan HTML. Mode layar penuh lanskap disarankan pada ponsel.']
 ].map(([a,b])=>'<div><b>'+a+'</b><p>'+b+'</p></div>').join(''))}
function credits(){open('credits','Kredit','<h3>Jejak Muson</h3><p>Basis anatomi, rig dan tekstur manusia dari MakeHuman, lisensi CC0. Data Collection AB, Joel Palmius, Jonas Hauquier dan Manuel Bastioni. Panorama pembuka Lake Pier karya Alexander Scholten dari Poly Haven, lisensi CC0. Adaptasi tokoh, satwa dan dunia Jejak Muson dengan Blender dan Three.js. Musik dan efek disintesis lokal. Suara Indonesia dirender dengan eSpeak NG. Gerak rahang mengikuti amplitudo.</p><small>Referensi perilaku dan jangkauan • halaman gameplay resmi Pokémon Legends Arceus serta Z-A dan Making the Most of Your Adventure. Kendali langsung, mimpi dan aturan tangkap merupakan rancangan Jejak Muson.</small><pre style="white-space:pre-wrap;font-size:12px">'+escape(DATA.licenses)+'</pre>')}
