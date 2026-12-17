const slotFull=()=>g.box.length>=180
function chance(w,precise,fit=g.elite){let p=w.pet;return clamp([.45,.30,.18,.10][S[p.id].rank]+.25*(1-p.hp/p.max)+.12*(w.soothe>sim||w.alert<.2)+.10*precise+.08*fit-.15*(w.alert>.7&&w.soothe<=sim),.05,.95)}
function removeWild(w){if(!w)return;clearObj(w.o);wild=wild.filter(a=>a!==w);focus=null}
const notesDream=['Nada gua • tengah, kiri, kanan','Tiga hutan • batu, air, laut','Balkon • kemarau, gerimis, badai']
function statusWild(w){
 let id=w.pet.id,s=S[id],d=dist(player,w)
 if(!w.watch)return 'Amati jejak'
 if([44,52,72,88,105,115].includes(id)&&!g.flags[A.id]||id===120&&g.stage!==9)return 'Selesaikan tugas wilayah'
 if([32,76,103,104,108,120].includes(id)&&!w.tune)return 'Balas nada'
 if([33,39].includes(id)&&!boat)return 'Gunakan perahu'
 if([19,57,101].includes(id)&&!low&&!battle)return 'Jongkok'
 if([23,80].includes(id)&&w.pet.hp>w.pet.max*.69)return 'Kurangi HP lewat duel'
 if(id===1&&!tide)return 'Tunggu surut • tidur pukul 06'
 if(([4,8,20,24,35,44,52,72].includes(id)&&!g.flags[A.id]))return 'Selesaikan tugas wilayah'
 if(id===9&&wind.x*(w.x-player.x)+wind.z*(w.z-player.z)>0)return 'Pindah ke hilir angin'
 if(id==13&&!low&&!battle)return 'Jongkok dan diam'
 if(w.steps<w.plan.length)return w.plan[w.steps]
 if(w.back&&d<w.back)return 'Mundur tiga langkah'
 if(w.alert>.75&&w.soothe<=sim)return 'Tenangkan dengan umpan'
 if(!battle&&player.speed>.1)return 'Berhenti bergerak'
 if(w.phase<(id==1?2:id==13?.7:1.29)||w.phase>5.75)return ['Tunggu sirip redup','Tunggu pelat menutup','Tunggu antena turun'][[1,5,9].indexOf(id)]||'Tunggu gerakannya reda'
 return ''
}
const plans={1:[],2:['Taruh kerang'],3:['Ikuti bayangan'],4:['Dentang rendah','Dentang rendah'],5:['Dinginkan liang'],6:['Bentangkan naungan'],7:['Ketuk','Ketuk','Ketuk'],8:['Tolong anak pertama','Tolong anak kedua'],9:[],10:['Basahi pakis'],11:['Biji pertama','Biji kedua'],12:['Padamkan lentera','Sejajarkan bercak'],13:[],14:['Buka tirai'],15:['Dorong pelampung'],16:['Atur bendera','Bunyikan bel']}
function observe(w){
 if(!w)return tell('Dekati jejak berkilau di sekitar pos.')
 let s=S[w.pet.id];w.watch=true;w.plan=plans[s.id]||s.rule.split(/, | lalu | dan /i).filter(x=>!/^(tunggu|biarkan|diam|berhenti|jangan|lempar|dekati saat)/i.test(x)).map(x=>x.split(/ hingga | sampai | ketika | saat /i)[0].replace(/\.$/,'')).slice(0,3)
 g.seen[s.id]=max(g.seen[s.id]||0,2);record(s.name+' • '+s.rule);w.soothe=sim+11;w.alert=0
 if(g.stage===0){g.stage=1;record("Jongkok lalu pilih Bidik. Hentikan langkah dan lempar ketika peluang muncul. Umpan menurunkan kewaspadaan.")}
 snd(s.pitch,.57,.12,'triangle',s.pitch*1.72)
 tell(s.name+' • '+s.rule,4)
 if(s.rank===3&&!g.flags['rare'+s.id]){g.flags['rare'+s.id]=1;sceneLine(15,()=>{},s.rule)}
}
function prepare(w){if(!w)return;if(!w.watch)return observe(w)
 let reason=statusWild(w)
 if(reason==='Balas nada'){puzzle=[];return puzzleMenu()}
 if(reason===w.plan[w.steps]){w.steps++;w.start=sim;w.soothe=sim+12;w.alert=0;if(w.pet.id==2)w.back=dist(player,w)+1.32;bell(w.steps%3);fx(w.x,w.z,0x8ae8ff,2,.78);tell(reason+' • berhasil')}
 else{w.soothe=sim+13;w.alert=0;w.flee=0;snd(760);tell('Umpan '+S[w.pet.id].food+' • '+(reason||'Siap dibidik'))}}
function setAim(){
 if(aim){aim=false;return}
 if(battle&&!battle.w)return tell('Rekan pelatih tidak dapat ditangkap.')
 let w=battle?.w||focus;if(!w)return tell('Tidak ada sasaran di dekatmu.')
 if(!w.watch)observe(w)
 if(cut)return
 focus=w;aim=true;yaw=angle(player,battle?.enemy||w);snap=true
}
function tryThrow(){
 if(pending)return
 if(!aim){setAim();return}
 let w=focus;if(!w||battle&&!battle.w||w.pet.hp<=0)return
 if(slotFull())return tell('Penyimpanan penuh. Tidak ada wadah terpakai.')
 let kind=g.elite?'good':'basic'
 if(!g[kind])return tell('Wadah habis. Ganti anyaman di tas atau kunjungi pasar.')
 let target=battle?.enemy||w,reason=statusWild(w),d=dist(target,player),err=abs(wrap(yaw-angle(player,target)))*d
 if(reason)return tell(reason)
 if(wall(player,target)||d>16)return tell('Lintasan terhalang atau terlalu jauh')
 if(err>.99)return tell('Bidikan meleset • arahkan lingkaran ke tubuhnya.')
 g[kind]--
 let o=new T.Group();scene.add(o);piece(o,'rock',0x39cbb2,0,0,0,.29,.35,.29);piece(o,'ring',0xffd752,0,0,0,.34,.34,.34)
 pending={w,o,start:sim,hit:sim+max(.31,d/15),end:sim+max(.31,d/15)+.44,precise:err<.45,target,fit:g.elite,from:at(player,1.27)}
 snd(290,.3,.1,'triangle',890)
}
function throwTick(){
 let e=pending,w=e.w,f=clamp((sim-e.start)/(e.hit-e.start))
 e.o.position.lerpVectors(e.from,at(e.target,.56),f);e.o.position.y+=sin(f*PI)*1.06;e.o.rotation.y=sim*9
 if(sim>=e.hit&&e.ok===undefined){
 e.ok=w.pet.hp>0&&roll()<chance(w,e.precise,e.fit)
 fx(e.target.x,e.target.z,e.ok?0xffdc6d:0xff8457,2.4,.44);bell(e.ok?2:0)
 }
 if(sim<e.end)return
 clearObj(e.o);pending=null;aim=false;snap=true
 if(e.ok&&own(w.pet)){
 if(battle)endDuel('catch')
 removeWild(w);tell(w.pet.name+' bergabung • '+g.box.length+' / 180')
 if(!g.flags.bond){g.flags.bond=true;sceneLine(10,()=>{},w.pet.name+' kini mengenali langkahmu.')}
 save()
 }else{w.alert=.94;w.soothe=0;w.retry=sim+30;w.flee=1.2;tell('Anyaman terbuka. Tenangkan lagi atau kurangi HP.',4)}
}
function ecology(){
 let best=17,pick=null
 for(let w of wild){
 let d=dist(w,player),s=S[w.pet.id],scent=(wind.x*(w.x-player.x)+wind.z*(w.z-player.z))/max(1,d*wind.speed)
 if(d<best){best=d;pick=w}
 if(d<13&&!g.seen[s.id])g.seen[s.id]=1
 w.phase=(sim-(w.start||0))%6
 if(w.pet.id%4===0&&!w.watch&&d<2.2&&w.alert>.82&&!battle&&!pending&&mode==='roam'&&!follow&&!objective()&&healthy()){w.watch=true;w.plan=plans[s.id]||[s.rule];focus=w;startDuel(w);return}
 let detected=(d<5&&cos(angle(w,player)-w.dir)>.25||scent>.18&&d<(s.sense=='hidung'?10:6)||player.speed>4&&d<9)&&!wall(w,player)
 w.alert=clamp(w.alert+dt*(w.soothe>sim?-.9:detected?(low?.055:.39):-.22))
 if(w.flee>0||w.alert>.94&&!w.watch){w.flee-=dt;w.dir=angle(player,w);if(dist(w,{x:w.x0,z:w.z0})<5)shift(w,dt*1.66*sin(w.dir),dt*1.66*cos(w.dir))}
 else if(!w.watch&&w.pet.id%4===1&&d>2.5&&d<7&&!low&&dist(w,{x:w.x0,z:w.z0})<2){w.dir=angle(w,player);shift(w,dt*.5*sin(w.dir),dt*.5*cos(w.dir))}
 else if(!w.watch){w.dir=PI+sin(sim*.75+s.id);w.x=mix(w.x,w.x0+sin(sim*.53+s.id)*1.09,.018);w.z=mix(w.z,w.z0+.56*cos(sim+s.id),.015)}
 if((sim*2+s.id)%4<dt*2)fx(w.x,w.z,w.watch?0xffca50:0x6cffe6,1.36,1.6)
 }
 if((!aim||!focus)&&!(focus?.watch&&dist(player,focus)<13&&(focus.retry>sim||best>dist(player,focus)-1.5)))focus=pick
}
function sceneLine(line,after=()=>{},extra=''){
 close();mode='scene';cut={line,after,extra};clearKeys();snap=true;volume();speak(line)
 let [who,text]=DATA.lines[line];$('layer').innerHTML='<div class="dialog panel stack"><div class="spread"><h3 class="gold">'+who+'</h3>'+btn('Lewati','next','link')+'</div><p>'+text+'</p>'+(extra?'<small>'+extra+'</small>':'')+'<div class="row">'+btn('Lanjut  ›','next','primary grow')+'</div></div>';hudOff()
}
function advance(){
 if(mode==='opening'){stageStart=sim;sceneLine(0,()=>sceneLine(1,()=>{refreshActors();clearObj(npc);npc=person("Nara2");save();tell(!canStore?'Penyimpanan ditolak • gunakan Jeda → Cadangan JSON.':g.opts.touch?'Sentuh Amati jejak, lalu Jongkok dan Bidik.':'E amati • Ctrl mengendap • klik kanan bidik',6)}));return}
 if(!cut)return
 let done=cut.after;cut=null;hush();$('layer').innerHTML='';mode='roam';snap=true;forceHUD=true;volume();done();if(mode==="roam"&&A.id===4&&g.stage>0&&npc.userData.who!==undefined){clearObj(npc);npc=person("Nara2")}
}
function rescue(){heal();arrive(4,false);sceneLine(9,()=>save())}
function taskIds(){return [[4],[4],[1],[2,5,6].filter(i=>!g.flags[i]),[26],[26],[30],[30],[30],[],[]][g.stage]||[]}
function goal(){return ['Amati jejak Pelipi di dermaga','Coba anyaman, lalu tantang Nara','Pulihkan pintu air di Muara Dua Arus','Selamatkan hutan • '+(3-taskIds().length)+'/3','Beristirahat dan dengarkan mimpi','Balas gema di Gua Tiga Nada','Baca stasiun Mata Muson','Menangkan duel terakhir melawan Nara','Setel tiga balkon cuaca','Jelajah bebas • pelatih '+Object.keys(g.wins).length+'/10'][g.stage]}
function chapter(){return g.stage<=2?'I · Muara yang Sunyi':g.stage==3?'II · Tiga Hutan Membara':g.stage<9?'III · Mata Muson':'Sesudah Muson'}
function trainer(){
 if(A.id===30&&g.stage<7)return tell('Aktifkan stasiun lebih dulu.')
 if(A.id===4&&g.stage===0)return tell('Amati jejak satwa lebih dulu.')
 close();if(A.id===4&&g.stage==1)sceneLine(2,()=>startDuel());else if(A.id===30)sceneLine(7,()=>startDuel());else startDuel()
}
function solve(value){
 let id=A.id,done=()=>{close();g.flags[id]=value;g.coins+=25;g.basic+=4;record(A.name+' • '+value);location();tell('Wilayah pulih • +25 keping dan 4 anyaman')
 if(id===1&&g.stage===2){g.stage=3;sceneLine(4)}
 if(g.stage===3&&!taskIds().length){g.stage=4;sceneLine(5)}
 if(id===26&&g.stage===5)g.stage=6
 if(id===30&&g.stage===6){g.stage=7;record('Catatan stasiun • kemarau, gerimis, badai.');tell('Catatan hujan • kemarau, gerimis, badai. Nara menunggu.') }
 else if(id===30&&g.stage===8){g.stage=9;arrive(4,false);sceneLine(8,()=>{save();tell('Epilog • jelajahi kepulauan dan kalahkan semua pelatih.',6)},[2,5,6].map(i=>Z[i].name+' — '+g.flags[i]).join(' · '))}
 save()}
 done()
}
let puzzle=[]
function task(){
 if(approach())return
 let id=A.id
 if(g.flags[id]&&!(id==30&&g.stage==8))return tell('Sudah dipulihkan • '+g.flags[id])
 if([1,2,5,6,26,30].includes(id)&&!taskIds().includes(id)||id==26&&g.stage===4||id==30&&g.stage===7)return tell(goal())
 if(dist(A,player)>17)return tell('Kembali ke penanda pos untuk berinteraksi.')
 if(id===26||id===30&&g.stage===8||id===8||id===28){puzzle=[];return puzzleMenu()}
 if(id===5&&!g.flags.kanal){close();g.flags.kanal=true;location();save();return tell('Pintu barat terbuka. Lanjutkan ke pintu timur.')}
 if([2,5,6].includes(id)){
 let choices={2:['Penjaga selamat di punggung batu','Koridor rusa kembali hijau'],5:['Pembibitan mendapat air','Rawa satwa kembali basah'],6:['Warga tiba dengan perahu','Koloni lolos lewat gua']}[id]
 open('pilih',A.name,'<p>'+A.hint+'</p>'+choices.map((x,i)=>btn(x,'solve:'+i,'',id===6&&i===1&&!tide)).join('')+'<small>Jalur yang dipilih akan tercatat hingga epilog.</small>')
 currentChoices=choices;return
 }
 solve(A.act)
}
let currentChoices=[]
function puzzleMenu(){
 let names=A.id==30?['Kemarau','Gerimis','Badai']:['Kiri','Tengah','Kanan']
 open('nada',A.act,'<p>'+(A.id==30?'Catatan hujan • dari kering ke badai':'Gema • tengah, kiri, kanan')+'</p><b>'+(puzzle.map(x=>names[x]).join(' · ')||'Pilih nada pertama')+'</b><div class="row">'+names.map((x,i)=>btn(x,'note:'+i)).join('')+'</div>')
}
function note(i){bell(i);if(i===(A.id===30?[0,1,2]:[1,0,2])[puzzle.length])puzzle.push(i);else{puzzle=[];tell('Gema terputus • ulangi dari awal')}if(puzzle.length===3){if(aim&&focus&&panel==="nada"&&statusWild(focus)==="Balas nada"){focus.tune=true;close();tell("Nada diterima")}else solve(A.act)}else puzzleMenu()}
function rest(hour){
 close();heal();let date=new Date(Date.now()+g.offset);date.setHours(hour,0,0,0);if(+date<=Date.now()+g.offset)date.setDate(date.getDate()+1);g.offset=+date-Date.now()
 mode='sleep';stageStart=sim;clearKeys();hudOff()
}
function beginDream(){
 let i=g.stage===4?0:!g.dreams.includes(0)?0:!g.dreams.includes(1)?1:!g.dreams.includes(2)?2:(g.visited.length+g.log.length+(healthy()?.bond||1))%3
 dream={i,seq:[ [1,0,2],[0,2,1],[2,1,0] ][i],step:0,items:[]};mode='dream';snap=true;let d=dream
 for(let j=0;j<3;j++){let o=new T.Group();scene.add(o);let x=player.x+(j-1)*3,z=player.z+3;o.position.set(x,floorAt(x,z)+1,-z);piece(o,'cone',0xffc961,0,0,0,.81,1,.81,0,0,0,false);piece(o,'ball',0xfff9bc,0,-.46,0,.24,.24,.24,0,0,0,false);d.items.push({x,z,o})}
 speak([6,11,12][i]);dreamUI()
}
function dreamUI(){let d=dream;hudOff();$('layer').innerHTML='<div class="dialog panel stack"><div class="spread"><b>Mimpi '+(d.i+1)+'  ·  '+d.step+' / 3</b>'+btn('Lewati','wake')+'</div><p>Gema • '+DATA.lines[[6,11,12][d.i]][1]+'</p><div class="row">'+['Kiri','Tengah','Kanan'].map((s,j)=>btn(s,'chime:'+j,d.seq[d.step]===j?'primary grow':'grow')).join('')+'</div></div>'}
function chime(j){bell(j);let d=dream;if(d.seq[d.step]==j){d.items[j].o.visible=false;d.step++}else tell('Dengarkan lonceng berwarna emas');if(d.step==3)wake();else dreamUI()}
function wake(){
 if(!dream)return
 let i=dream.i;for(let j of dream.items)clearObj(j.o)
 if(!g.dreams.includes(i))g.dreams.push(i);record(notesDream[i]);dream=null;hush();if(g.stage==4)g.stage=5
 $('layer').innerHTML='';mode='roam';climateUpdate(1);refreshActors();forceHUD=true;save();tell('Bangun segar • '+notesDream[i],5)
}
let follow=false,tracking=0
function objective(){
 if(!taskIds().includes(A.id)||[0,1,4,7].includes(g.stage))return
 let id=A.id,guides={
 1:[0,8,'Tali pintu air'],
 2:g.flags.shelter?[-2.2,11,'Menara penjaga']:[-3.42,2.87,'Teduh di balik batu'],
 5:g.flags.kanal?[1,8,'Pintu timur']:[-1.6,3.8,'Pintu barat'],
 6:g.flags.lava?[-1.6,11,'Titik evakuasi']:[-3.32,2.76,'Dinding lava'],
 26:[0,9,tide?'Mulut gua':'Celah kering'],
 30:g.stage===6?[0,7,'Penakar hujan']:[3,11,'Balkon arus']
 }
 if(!guides[id])return
 let [x,z,name]=guides[id];return {x:A.x+x,z:A.z+z,name,mission:true}
}
function approach(){
 let point=objective()
 if(!point)return false
 if(dist(point,player)>2.2){
 close();aim=false;follow=true;yaw=angle(player,point);pitch=.25;low=false
 tell('Menuju '+point.name+' • gerakkan karakter untuk berhenti');return true
 }
 follow=false
 if(A.id===2&&!g.flags.shelter){g.flags.shelter=true;record('Di balik batu, percikan naik mengikuti asap.');tell('Aman di balik batu. Susuri punggung menuju menara.');save();return true}
 if(A.id===6&&!g.flags.lava){g.flags.lava=true;record('Dinding lava melindungi jalur ke utara.');tell('Tunggu batu jatuh, lalu ikuti jalur utara.');save();return true}
 return false
}
function taskButton(){
 let p=objective()
 return p?btn((dist(player,p)>2.2?'Ikuti • ':'')+p.name,'task','hot'):btn(A.act,'task','hot')
}
function taskFX(){
 let p=objective()
 if(!p||battle||aim||mode!=='roam')return
 if(sim>tracking){tracking=sim+.81;fx(p.x,p.z,0xffcb50,2.72,1.09);fx(p.x,p.z,0xffe492,.46,.98,'bud').o.position.y+=1.46}
}
