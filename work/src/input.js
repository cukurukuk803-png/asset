let held={},joy={x:0,z:0},stickId=null,swipe=null,lastHUD='',lastHint='',lastMark='',drag=0,nextStep=0
let pinch=null
function clearKeys(){pinch=null;held={};joy={x:0,z:0};stickId=null;swipe=null;if($('knob'))$('knob').style.transform=''}
function movement(){let x=(+!!held.d-!!held.a)+joy.x,z=(+!!held.w-!!held.s)+joy.z,k=max(1,hypot(x,z));return {x:(sin(yaw)*z+cos(yaw)*x)/k,z:(cos(yaw)*z-sin(yaw)*x)/k}}
function action(act){
 photoDirty=true
 let [k,v]=act.split(':'),i=+v,p=g.box.find(x=>x.uid===v)
 soundStart()
 if(k=='new'){if(read()&&!confirm('Ganti simpanan utama dengan perjalanan baru?'))return;let opts=g.opts;g=fresh();g.opts=opts;editor();return}
 if(k=='title'){clearObj(preview);preview=null;title();return}
 if(k==='photo'){if(panel)close();showroom(0);return}
 if(k==='leaveHD')return leaveStudio()
 if(k==='browse'){let list=$('photoList');showroom(+list.options[(list.selectedIndex+list.length+i)%list.length].value);return}
 if(k==='moveHD'){
 movingModel=!movingModel;let b=document.querySelector('[data-a="moveHD"]')
 b.classList.toggle('on',movingModel);b.innerText=movingModel?'Diam':'Gerak';return
 }
 if(k==='rigHD')return toggleRigOverlay()
 if(k==='wireHD')return wireToggle()
 if(k==='wideHD'){zoom=1;tilt=.04;return}
 if(k==='closeHD'){zoom=inspectionId<=0&&inspectionId>=-2?.213:.39;tilt=.03;return}
 if(k==='close'){waitingKey='';close();return}
 if(k==='next'){advance();return}
 if(k==='benchmark')return beginRun()
 if(k==='reports')return exportRuns()
 if(k==='settings')return settings()
 if(k==='credits')return credits()
 if(k==='help')return help()
 if(k==='remap')return remap()
 if(k==='key'){waitingKey=v;remap();return}
 if(k==='keyreset'){g.opts.keys={...keys};remap();return}
 if(k==='backup')return backup()
 if(k==='export')return exportJSON()
 if(k==='import')return $('import').click()
 if(k==='load'||k==='old'){let data=read(k==='old');if(data)resume(data);return}
 if(k==='edit'){clearObj(preview);preview=null;editorPage=i;editor();return}
 if(k==='choose'){if(i)chosen=i;choose();return}
 if(k==='start')return begin()
 if(k==='left'||k==='right'){rotate+=k=='left'?-.6:.6;return}
 if(k==='plus'||k==='minus'){zoom=clamp(zoom+(k=='plus'?-.13:.13),.125,2);return}
 if(k==='light'){settingsLight=(settingsLight+1)%3;return}
 if(k==='reset'||k==='preset'||k==='random'){
 if(k==='reset')g.avatar={...avatar}
 else{let a=g.avatar;a.coat=['#158777','#ad3433','#3f4d98'][a.style=(a.style+1)%3];a.hat=1-a.hat;a.scarf=['#f85524','#fcc44b','#38ceb1'][a.style];a.skin=['#754126','#c47d53','#eeb487'][a.style];if(k==='random'){for(let j of ['height','body','jaw','cheek','eye','nose','length'])a[j]=.87+roll()*.25;for(let j of ['coat','scarf','pants'])a[j]='#'+floor(roll()*16777216).toString(16).padStart(6,'0')}}
 editor();return}
 if(k==='chime')return chime(i)
 if(k==='wake')return wake()
 if(!['roam','duel'].includes(mode)||pending)return
 if(k==='pause')return panel?close():pause()
 if(k==='item'){potion();if(panel)bag();return}
 if(k==='jump'){
 if(battle){let a=battle.me;if(a.slide>sim||a.pet.en<12)return;let d=movement();a.dv=hypot(d.x,d.z)>.1?d:{x:cos(yaw),z:-sin(yaw)};a.dodge=sim+.24;a.inv=sim+.39;a.slide=sim+.87;a.pet.en-=12;snd(120,.24,.065,'noise')}
 else if(player.lift===0&&!boat){player.vy=6.8;snd(183,.15,.048,'triangle',490)}
 return}
 if(k==='aim'){follow=false;return setAim()}
 if(k==='throw'||k==='act'&&aim)return tryThrow()
 if(battle){
 if(aim)return
 if(k==='lock')battle.lock=!battle.lock
 if(k==='flee'&&battle.w)endDuel('flee')
 if(k==='swap'){let a=team().filter(p=>p.hp>0);if(a.length<2)tell('Tidak ada pengganti sehat');else changePet(a[(a.indexOf(battle.me.pet)+1)%a.length])}
 if(k==='act')cast(battle.me,4)
 if(/^m[0-3]$/.test(k))cast(battle.me,+k[1])
 return}
 switch(k){
 case 'run':running=!running;low=false;break
 case 'low':low=!low;running=false;break
 case 'view':g.fpp=!g.fpp;snap=true;break
 case 'use':case 'act':if(objective()&&!aim)task();else if(focus&&(!focus.watch||aim))prepare(focus);else if(g.stage==1&&A.id==4)trainer();else if(taskIds().includes(A.id)&&g.stage!==4)g.stage===7?trainer():task();else journal();break
 case 'observe':observe(focus);break
 case 'prep':prepare(focus);break
 case 'duel':if(focus){if(!focus.watch)observe(focus);if(!cut)startDuel(focus)}break
 case 'trainer':trainer();break
 case 'task':task();break
 case 'solve':solve(currentChoices[i]);break
 case 'note':note(i);break
 case 'map':mapMenu(i||A.id);break
 case 'travel':if(g.visited.includes(i)||A.links.includes(i)){close();arrive(i)}break
 case 'mark':mark=i;close();break
 case 'rest':restMenu();break
 case 'sleep':rest(i);break
 case 'journal':journal();break
 case 'bag':bag();break
 case 'basic':case 'good':g.elite=k==='good';bag();break
 case 'craft':if(g.basic<3)g.basic+=3;bag();break
 case 'heal':heal();save();tell('Seluruh tim pulih');break
 case 'buy':{let cost=[10,20,12][i];if(g.coins>=cost){g.coins-=cost;g[['basic','good','potion'][i]]+=[5,3,2][i];bag()}else tell('Keping tidak cukup');break}
 case 'reward':if(!g.flags.reward&&Object.keys(g.seen).length>=12){g.good+=8;g.flags.reward=1;journal()}break
 case 'save':save(true);break
 case 'dex':dex(i);break
 case 'team':pickSwap='';teamMenu();break
 case 'pet':info(v);break
 case 'exchange':pickSwap=v;teamMenu();break
 case 'extra':p.extra=1-p.extra;info(v);break
 case 'name':{let name=prompt('Nama panggilan',p.name);if(name?.trim())p.name=name.trim().slice(0,18);info(v);break}
 case 'switch':if(g.team.includes(v)&&g.team.length>1)g.team=g.team.filter(u=>u!==v);else if(!g.team.includes(v)&&g.team.length<6)g.team.push(v);save();teamMenu();break
 case 'release':if(!g.team.includes(v)&&confirm('Lepaskan '+p.name+'? Aksi ini permanen.')){g.box=g.box.filter(q=>q!==p);save();teamMenu()}break
 case 'evolve':p.form=1;p.max+=18;p.hp+=18;close();sceneLine(14,()=>save());break
 case 'boat':if(player.swim||boat||ocean())boat=!boat;else tell('Masuk ke air untuk membuka perahu.');break
 }
}
addEventListener('click',e=>{let b=e.target.closest('[data-a]');if(b){snd(618,.07,.05);action(b.dataset.a)}})
addEventListener('input',e=>{
 let k=e.target.dataset.k;if(!k)return;let v=e.target.value
 if(k==='filter'){filter=v;return}
 if(panel==='settings'){g.opts[k]=k==='speed'?[1,12,60,240][+v]:k==='side'?+v*2-1:+v;applyQuality();volume();return}
 if(mode==='edit'){photoDirty=true;g.avatar[k]=typeof avatar[k]==='number'?+v:v;dress(avatar3.userData.body)}
})
addEventListener('keydown',e=>{
 if(waitingKey){let old=g.opts.keys[waitingKey];for(let k in keys)if(g.opts.keys[k]==e.code)g.opts.keys[k]=old;g.opts.keys[waitingKey]=e.code;waitingKey='';remap();return}
 if(e.target.tagName==='INPUT'||e.target.tagName==='SELECT')return
 if(mode==='photo'&&e.code==='Escape')return leaveStudio();if(e.repeat)return
 let k=Object.keys(keys).find(x=>g.opts.keys[x]===e.code)
 if(panel){if(e.code==='Escape'||k==='pause'||k===panel)close();return}
 if(mode==='scene'||mode==='opening'){if(['Enter','Space','Escape'].includes(e.code))advance();return}
 if(!k||!['roam','duel'].includes(mode))return;e.preventDefault()
 held[k]=1;if(!['w','a','s','d','low','run'].includes(k))action(k);if(k=='low')low=true
})
addEventListener('keyup',e=>{for(let k in keys)if(g.opts.keys[k]==e.code){held[k]=0;if(k==='low')low=false}})
addEventListener('contextmenu',e=>e.preventDefault())
addEventListener('pointerdown',e=>{
 if(e.target.closest('#stick')){stickId=e.pointerId;e.target.setPointerCapture(e.pointerId);stick(e);return}
 if(e.target!==$('view')||panel)return
 if(swipe&&mode==='photo'&&swipe.id!==e.pointerId){pinch={id:e.pointerId,x:e.clientX,y:e.clientY,len:hypot(e.clientX-swipe.x,e.clientY-swipe.y),zoom};e.target.setPointerCapture(e.pointerId);return}
 if(e.button===2){action('aim');return}
 swipe={id:e.pointerId,x:e.clientX,y:e.clientY};drag=0;e.target.setPointerCapture(e.pointerId)
})
function stick(e){let c=$('stick');if(!c)return;let r=c.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,z=r.top+r.height/2-e.clientY,k=max(38,hypot(x,z));joy={x:x/k,z:z/k};$('knob').style.transform='translate('+joy.x*37+'px,'+(-joy.z*37)+'px)'}
addEventListener('pointermove',e=>{
 if(stickId===e.pointerId)return stick(e)
 if(mode==='photo'&&pinch&&swipe){let q=e.pointerId===swipe.id?swipe:pinch;q.x=e.clientX;q.y=e.clientY;zoom=clamp(pinch.zoom*pinch.len/max(2,hypot(pinch.x-swipe.x,pinch.y-swipe.y)),.125,2);photoDirty=true;return}
 if(swipe?.id!==e.pointerId)return
 let x=e.clientX-swipe.x,y=e.clientY-swipe.y;drag+=abs(x)+abs(y);swipe.x=e.clientX;swipe.y=e.clientY
 if(mode==='edit'||mode==='choose'||mode==='photo'){rotate+=x*.013;tilt=clamp(tilt+y*.007,-.68,.72);photoDirty=true}
 else if(mode==='roam'||mode==='duel'){yaw+=x*g.opts.sens*(aim?.002:.005);pitch=clamp(pitch+y*.004*g.opts.sens,-.43,1.14)}
})
function release(e){if(pinch&&(pinch.id==e.pointerId||swipe?.id==e.pointerId))pinch=null;if(e.pointerId===stickId){joy={x:0,z:0};stickId=null;if($('knob'))$('knob').style.transform=''}
 if(swipe?.id===e.pointerId){if(e.type=='pointerup'&&drag<6&&e.pointerType==='mouse'&&!panel&&['roam','duel'].includes(mode))action('act');swipe=null}}
addEventListener('pointerup',release);addEventListener('pointercancel',release)
addEventListener('blur',clearKeys);document.addEventListener('visibilitychange',()=>{clearKeys();if(document.hidden&&!panel&&['roam','duel'].includes(mode)&&!pending)pause();lastFrame=performance.now()})
addEventListener('wheel',e=>{if(mode==='edit'||mode==='choose'||mode==='photo'){zoom=clamp(zoom+e.deltaY*.001,.125,2);photoDirty=true}})
function timeText(){return pad(floor(hour))+'.'+pad(floor(hour*60)%60)}
function bar(n,c){return '<div class="bar"><i style="width:'+clamp(n)*100+'%;background:'+c+'"></i></div>'}
function put(id,s){let o=$(id);if(o&&o._html!==s){o.innerHTML=s;o._html=s}}
function hud(){
 if(panel||!['roam','duel'].includes(mode))return
 let mob=g.opts.touch,b=battle,w=b?b.w:focus,hot='hot',p=player
 if(forceHUD){$('hud').innerHTML=['tl','tr','goal','bl','br','context','enemy','combat','mark','reticle'].map(i=>'<div id="'+i+'" class="row"></div>').join('')+(mob?'<div id="stick"><div id="knob"></div></div>':'');forceHUD=false}
 $('reticle').hidden=!aim
 let degree=(round(atan2(wind.x,wind.z)*180/PI)+360)%360
 put('tl','<div class="plate"><strong>'+A.name+'</strong> · '+timeText()+'<br>'+weathers[weather]+' '+temp+'°  <em style="display:inline-block;transform:rotate('+degree+'deg)">↑</em> '+round(wind.speed)+' m/s · '+['U','TL','T','TG','S','BD','B','BL'][((round(yaw*4/PI)%8)+8)%8]+'</div>')
 put('tr',(b?btn(b.lock?'◎ Kunci':'Bidik bebas','lock')+(b.w?btn('Mundur','flee'):''):btn(glyph('map')+'<span>Peta</span>','map')+btn(glyph('bag')+'<span>Tas</span>','bag')+btn(glyph('journal')+'<span>Jurnal</span>','journal'))+btn(glyph('pause')+'<span>Jeda</span>','pause'))
 put('goal',b?'':'<div class="plate"><em>'+(extremeWind?'⚠ Angin ekstrem • cari atap atau gua':chapter())+'</em><br>'+goal()+'</div>')
 let target=!aim&&!b&&objective()||(!b&&mark?Z[mark]:w&&!b?w:null)
 if(target){let v=at(target,1.72).project(cam),el=$('mark');el.style.left=clamp((v.x+1)/2,.12,.87)*100+'%';el.style.top=clamp((1-v.y)/2,.17,.86)*100+'%';put('mark',v.z>1?'':(target.name||target.watch&&S[target.pet.id].name||'Jejak')+' · '+round(dist(target,p))+' m<i>◇</i>')}else put('mark','')
 if(!b){
 put('bl','<div class="plate" style="min-width:125px"><b>'+escape(g.avatar.name)+'</b>  ♥ '+Math.ceil(g.hp)+bar(g.hp/100,'#ff9676')+bar(g.sp/100,'#75d6d6')+'</div>'+(!mob?btn('Tim','team')+btn('Kemah','rest'):''))
 $('bl').style.bottom=mob?'calc(6vh + 118px)':'var(--pad)'
 put('br',(mob?btn(g.fpp?'TPP':'FPP','view')+btn('Lari','run',running?hot:'')+btn('Lompat','jump')+btn('Aksi','use'):'')+btn(low?'Berdiri':'Jongkok','low',low?hot:'')+btn(aim?'Batal':'Bidik','aim')+((boat||p.swim)?btn(boat?'Renang':'Perahu','boat'):''))
 let primary=g.stage===1&&A.id===4||g.stage===7&&A.id===30?btn('Duel Nara','trainer',hot):g.stage===4?btn('Kemah','rest',hot):taskIds().includes(A.id)&&g.stage>1?taskButton():''
 let hint=''
 if(w){
 if(!w.watch)hint=btn('Amati jejak','observe',hot)
 else if(aim)hint=captureUI(w)
 else hint=btn('Umpan','prep')+btn('Duel liar','duel')+btn('Tangkap','aim')
 }
 put('context',pending?'':hint+(!aim?primary:''))
 }else{
 let me=b.me.pet,enemy=b.enemy.pet
 let stats=(a)=>'<div class="plate" style="min-width:150px"><b>'+escape(a.pet.name)+'</b> · '+Math.ceil(a.pet.hp)+' HP '+(a.burn>sim?'♨':a.root>sim?'❖':'')+bar(a.pet.hp/a.pet.max,'#7ce7ba')+bar(a.pet.en/100,'#71c4ff')+'</div>'
 put('enemy',stats(b.enemy)+'<span class="plate">'+dist(b.me,b.enemy).toFixed(1)+' m</span>')
 put('bl',stats(b.me));$('bl').style.bottom=mob?'calc(6vh + 118px)':'var(--pad)'
 put('br',btn('Ganti','swap')+btn('Ramuan','item')+(w?btn(aim?'Batal':'Tangkap','aim'):'')+btn('Elak','jump')+btn('Aksi','act'))
 $('br').style.bottom='calc(var(--pad) + 70px)'
 put('context',aim&&w?captureUI(w):'')
 let ms=moves(me).slice(0,4)
 put('combat',ms.map((m,i)=>btn((i+1)+' · '+m.name+'<small></small>','m'+i)).join(''))
 ms.forEach((m,i)=>{let node=$('combat').children[i];node.querySelector('small').textContent=me.cd[i]>sim?(me.cd[i]-sim).toFixed(1)+' dtk':m.range+' m';node.classList.toggle('on',me.cd[i]<=sim)})
 }
}
function captureUI(w){let reason=statusWild(w),q=battle?.enemy||w
 if(slotFull())reason='Penyimpanan penuh'
 if(wall(player,q))reason='Terhalang'
 if(dist(player,q)>16)reason='Terlalu jauh'
 let err=abs(wrap(yaw-angle(player,q)))*dist(player,q)
 return '<span class="plate">'+escape(reason||(err>.99?'Atur arah':round(chance(w,err<.45)*100)+'% • siap'))+'</span>'+btn(w.plan?.[w.steps]===reason||reason==='Balas nada'?reason:'Umpan','prep')+btn('Lempar','throw','hot')}
