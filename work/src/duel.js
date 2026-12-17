function moves(p){
 const s=S[p.id],type=s.types[0],pattern=s.pattern,spec=({1:[.35,6,6],5:[.8,8,9],9:[.5,2.5,8]})[s.id]||[.38+.075*(s.id%5),[0,6,8,3,5,4,13,5,7,3,6,10,6][pattern],6+s.rank]
 return [[s.special,pattern,...spec,29,19,type,s.desc],['Luncur',4,.18,5,3,16,9,'Netral','maju'],[p.extra?'Denyut':'Sentak',p.extra?7:6,.25,p.extra?5:14,1.45,p.extra?19:14,6,s.types[1]||type,p.extra?'keliling':'tembak'],['Pusar',3,.47,3.4,5,16,13,'Angin','lambat'],['Ketuk',1,.13,2.6,.59,9,0,'Netral','dekat']].map(([name,shape,prep,range,cd,power,cost,type,desc],i)=>({name,shape,prep,range,cd,power,cost,type,desc,i,active:.12,recovery:.18}))
}
let effects=[],embers=[],lastResult=''
function fx(x,z,color,radius,duration,type='ring',dir=0,length=1){
 let mat=new T.MeshBasicMaterial({color,transparent:true,opacity:.74,side:T.DoubleSide,depthWrite:false})
 let o=new T.Mesh(shape(type),mat);o.position.set(x,floorAt(x,z)+.14,-z);o.scale.set(radius,radius,radius)
 if(type=='ring')o.rotation.x=PI/2
 if(type=='box'){o.scale.set(radius,.06,length);o.rotation.y=-dir}
 scene.add(o);o.userData.private=true;let e={o,start:sim,end:sim+duration};effects.push(e);return e
}
function effectTick(){
 for(let e of effects){let f=clamp((e.end-sim)/(e.end-e.start));if(!f)clearObj(e.o);else if(e.progress)e.progress.value=1-f;else e.o.material.opacity=.78*min(1,f*3)}
 effects=effects.filter(e=>e.end>sim);embers=embers.filter(e=>e.end>sim+1e-7)
}
function fighter(p,x,z,dir){let a={pet:p,x,z,dir,o:beast(p.id),inv:0,lock:0,block:0,burn:0,root:0,mark:0,cast:null,dodge:0,slide:0,speed:0};return a}
function startDuel(w=null){
 if(battle||pending||!healthy()){tell('Pulihkan rekan di kemah dahulu.');return}
 let coach=trainers[A.id];if(!w&&!coach)return
 let party=w?[w.pet]:coach.slice(2).map(id=>makePet(id,A.id==4?1:A.id==30?4:3))
 if(!w&&g.stage===9&&A.id===30)party=[117,118,119,120].map(id=>makePet(id,5+min(12,g.flags.champion||0)))
 if(!w&&A.id==4)party[0].hp=party[0].max=72
 let me=fighter(healthy(),player.x,player.z+1,0),enemy=fighter(party[0],w?.x??player.x,w?.z??player.z+6,PI)
 battle={w,me,enemy,party,lock:true,next:sim+1.85,last:sim+6,turn:0,old:[yaw,pitch,g.fpp],title:w?'Liar':coach[0],swap:0}
 aim=false;mode='duel';snap=true;pitch=.34;forceHUD=true;clearKeys();tell('Kendalikan '+me.pet.name+' • Hindari tanda merah')
}
function endDuel(reason){
 let b=battle;if(!b)return
 for(let a of [b.me,b.enemy])clearObj(a.o)
 for(let e of effects)e.end=sim;embers=[]
 battle=null;aim=false;[yaw,pitch,g.fpp]=b.old;mode='roam';snap=true;forceHUD=true;lastResult=reason
 if(reason==='lose'){rescue();return}
 if(reason==='win'){
 if(g.stage===9&&!b.w&&A.id===30){g.flags.champion=(g.flags.champion||0)+1;record('Tantangan puncak • gelombang '+g.flags.champion);g.good+=5}
 let p=b.me.pet;p.bond+=2;p.xp+=14;g.coins+=32
 if(p.xp>=S[p.id].growth){p.xp-=S[p.id].growth;p.l++;p.max+=5;p.hp=min(p.hp+14,p.max)}
 if(b.w)removeWild(b.w)
 else{g.wins[A.id]=(g.wins[A.id]||0)+1;if(A.id==4&&g.stage<=1){g.stage=2;sceneLine(3,()=>{})}else if(A.id===30&&g.stage===7){g.stage=8;record('Nara menitipkan catatan hujan. Setel balkon dari yang paling kering.')}}
 tell('Menang • '+p.name+' tingkat '+p.l+'  +32 keping')
 }else if(reason=='flee')tell('Kembali menjelajah')
 if(partner)clearObj(partner);partner=healthy()?beast(healthy().id):null;save()
}
function changePet(p,enemy=false){
 let b=battle,a=b[enemy?'enemy':'me'];if(!p||p===a.pet||p.hp<=0||!enemy&&sim<b.swap)return
 if(a.cast?.marker)a.cast.marker.end=sim;clearObj(a.o);let n=fighter(p,a.x,a.z,a.dir);n.inv=sim+.65;b[enemy?'enemy':'me']=n
 if(!enemy)b.swap=sim+1.25
 tell((enemy?'Lawan mengirim ':'Maju, ')+p.name);forceHUD=true;bell(1)
}
function cast(a,i){
 if(!a||a.cast||a.lock>sim||a.pet.cd[i]>sim+1e-7||a.pet.hp<=0)return
 let m=moves(a.pet)[i];if(a.pet.en<m.cost){if(a===battle.me)tell('Energi rendah • gunakan aksi dasar');return}
 let enemy=a===battle.enemy,b=enemy?battle.me:battle.enemy
 if(enemy||battle.lock)a.dir=angle(a,b)
 let dir=a.dir;a.pet.cd[i]=sim+m.cd;a.pet.en-=m.cost
 let delay=enemy?max(.63,m.prep):m.prep
 a.cast={m,dir,start:sim,hit:sim+delay};a.lock=sim+delay+m.recovery
 if(m.shape===10)a.jump=sim+.36
 a.cast.origin={x:a.x,z:a.z}
 a.cast.marker=areaArt(a.cast.origin,m,dir,enemy,delay)
 snd(240,delay,.052,'triangle',700)
}
function impact(a,b,m,dir,origin=a){
 let p=a.pet,t=b.pet,col=colors[m.type],sh=m.shape,close=inShape(origin,b,m,dir),dx=sin(dir),dz=cos(dir)
 snd(400+p.id*4,.21,.13,'triangle',83)
 if(m.type==='Air')for(let e of embers)if(inShape(origin,e,m,dir)&&!wall(origin,e)){e.end=e.fx.end=sim;fx(e.x,e.z,0xffffff,1,.42,'ball')}
 if(m.name=='Pijar Tanah')for(let i=1;i<=8;i++){
 let x=origin.x+i*dx,z=origin.z+i*dz
 if(wall(origin,{x,z}))break
 embers.push({x,z,end:sim+3,source:a,fx:fx(x,z,0xff8424,.91,3,'rock')});embers.at(-1).fx.o.scale.set(.43,.15,1.18);embers.at(-1).fx.o.rotation.y=-dir+.25*sin(i*9)}
 if(sh===12){let x=a.x+dx*2,z=a.z+dz*2;fx(x,z,col,.34,2.3,'box',dir+PI/2,4.5).o.scale.y=1.5;a.block=sim+1.74}
 if(sh===5){a.block=sim+3;fx(a.x,a.z,col,2,1,'ball');return}
 if(sh===9){p.hp=min(p.max,p.hp+24);p.en=min(100,p.en+12);a.burn=0;fx(a.x,a.z,col,3,1);return}
 if(sh===6){let e=fx(a.x,a.z,col,.45,.21,'ball');e.o.position.y+=.5;e.vel=[dx*m.range,dz*m.range]}
 else if(sh===1||m.name==='Pijar Tanah'||m.name==='Simpul Daun')areaArt(origin,m,dir,a===battle.enemy,sh===1?.48:.71,true)
 else fx(a.x,a.z,col,m.range*1.7,.43)
 if(sh===4||sh===10){let d=min(dist(a,b)-.93,m.range);shift(a,dx*d,dz*d);a.inv=sim+.21}
 if(!close||b.inv>sim||wall(origin,b))return
 let mult=effect(m.type,S[t.id]),dmg=round(m.power*(a===battle.enemy?(A.id==4?.42:.68):1)*(1+.045*(p.l-1))*mult*(b.block>sim?.29:1)*(b.mark>sim?1.25:1)*(wet>.5&&m.type==='Air'?1.17:1)*(t.id%4==2?.91:1))
 t.hp=max(0,t.hp-dmg);fx(b.x,b.z,col,1.83,.27,'ball');snd(95,.16,.14,'sawtooth',36)
 if(a===battle.me&&mult>1)tell('Unggul tipe  −'+dmg,.68)
 if(sh==8||sh==1)shift(b,dx*(sh==8?-1.6:1.35),dz*(sh==8?-1.6:1.35))
 if(sh===3||sh===12)b.root=sim+(m.name=='Simpul Daun'?2:1.37)
 if(sh==11)b.mark=sim+5
 if(m.type=='Api')b.burn=sim+(wet>.3?1:3)
 if(m.type==='Air'){a.burn=0;b.wet=sim+3}
 if(m.type==='Angin')for(let e of embers){if(inShape(a,e,m,dir)){e.x+=.87*dx;e.z+=.87*dz;e.fx.o.position.set(e.x,floorAt(e.x,e.z)+.13,-e.z)}}
 if(m.type==='Petir'&&(b.wet>sim||wet>.65))t.hp=max(0,t.hp-6)
 if(m.i===0){
 let r=m.desc
 if(/retak|pecah|kikis/.test(r))b.block=0
 if(m.name!=='Simpul Daun'&&/lambat|licin|lilit|hambat|beku|dingin/.test(r))b.root=sim+1.68
 if(/putus|patahkan|samar|kabut|akurasi/.test(r)){if(b===battle.me)battle.lock=false;else battle.next+=.65}
 if(/pelindung|pertahan|tahan|batas/.test(r))a.block=sim+1.44
 if(/dorong|geser|angkat/.test(r)&&m.name!=='Arus Balik')shift(b,dx,dz)
 if(/akar|pulih|buang/.test(r))a.root=0
 if(/tanda|terang|singkap|buka/.test(r))b.mark=sim+4.5
 if(/ketuk|gema|persiapan|hentikan/.test(r)){if(b.cast?.marker)b.cast.marker.end=sim;b.cast=null}
 }

 if(m.type=='Gema'&&b.cast&&b.cast.m.prep>.49){if(b.cast.marker)b.cast.marker.end=sim;b.cast=null}
 if(b===battle.me&&g.opts.vibrate)navigator.vibrate?.(26)
}
function shift(a,x,z){
 if(!blocked(a.x+x,a.z)&&abs(a.x+x)<6000)a.x+=x
 if(!blocked(a.x,a.z+z)&&abs(a.z+z)<6000)a.z+=z
}
function battleTick(){
 let b=battle,{me:a,enemy:e}=b
 if(!aim){let v=movement(),magnitude=abs(v.x)+abs(v.z),d=angle(a,e);if(b.lock)yaw=d
 a.dir=b.lock?d:yaw
 let speed=(a.root>sim?.34:1)*S[a.pet.id].speed*(a.pet.id%4==1?1.11:1)
 if(a.dodge>sim){speed=14;v=a.dv}
 shift(a,v.x*speed*dt,v.z*speed*dt);a.speed=magnitude}
 if(dist(a,player)>16){let u=angle(a,player);shift(a,.21*sin(u),.21*cos(u))}
 let d=dist(a,e),q=angle(e,a),strategy=A.id%4,tar=2+strategy,strafe=sin(sim*1.86+strategy)*.72
 e.dir=q
 if(!e.cast&&e.lock<=sim){let speed=dt*(e.root>sim?.74:2.56),c=clamp(d-tar,-1,1)
 shift(e,speed*(c*sin(q)+strafe*cos(q)),speed*(c*cos(q)-strafe*sin(q)));e.speed=1}
 if(sim>b.next&&!e.cast){
 let i=d>6?2:d<2&&b.turn%2?4:[0,2,1,3][(b.turn+strategy)%4]
 if(A.id===1&&d>=4||wet>.4&&S[e.pet.id].types[0]==='Air')i=2
 if([8,3,11,17].includes(A.id)&&d<moves(e.pet)[0].range)i=0
 if(A.id===5&&d>3)i=1
 if(e.pet.cd[i]>sim)i=e.pet.cd[2]<=sim?2:4
 cast(e,i);b.turn++;b.next=sim+(A.id===4?2.6:1.67)+roll()*.55
 }
 if(e.pet.hp<e.pet.max*.33&&sim>b.last&&b.party.some(p=>p!==e.pet&&p.hp>p.max*.45)&&!e.cast){changePet(b.party.find(p=>p!==e.pet&&p.hp>p.max*.45),true);b.last=sim+9;return}
 for(let who of [a,e]){
 let p=who.pet;if(p.hp>0&&p.id%4==0&&wet>.55)p.hp=min(p.max,p.hp+dt*1.73)
 p.en=min(100,p.en+dt*(p.id%4===3?14:10))
 if(who.cast&&sim+1e-7>=who.cast.hit){let {m,dir,origin}=who.cast;who.cast=null;impact(who,who==a?e:a,m,dir,origin)}
 if(embers.some(v=>v.source!==who&&v.end>sim&&dist(v,who)<.72))who.burn=max(who.burn,sim+.6)
 if(who.burn>sim&&who.inv<=sim)p.hp=max(0,p.hp-dt*2.2)
 }
 if(a.pet.hp<=0){b.swap=0;if(healthy())changePet(healthy());else endDuel('lose');return}
 if(e.pet.hp<=0){let next=b.party.find(p=>p.hp>0);if(next)changePet(next,true);else endDuel('win')}
}
function potion(){let a=battle?.me.pet||healthy();if(a&&g.potion&&a.hp<a.max){a.hp=min(a.hp+45,a.max);g.potion--;tell('Pulih 45 HP')}else tell('Tidak perlu atau ramuan habis')}
