window.check=function(seed){
 let passed=[],fail=[]
 function check(v,s){(v?passed:fail).push(s)}
 g=fresh();roll=rng(seed);g.seed=seed;own(makePet(1));mode='roam';g.stage=9
 let total=0;for(let a of Z.slice(1)){for(let i of a.links){total++;check(Z[i].links.includes(a.id),'link '+a.id+' '+i)}for(let i=1;i<=30;i++)check(shortest(i,a.id).length||i==a.id,'route')}
 let w={pet:makePet(2),soothe:4,alert:0};w.pet.hp=w.pet.max*.4;sim=0;check(abs(chance(w,1,false)-.67)<.00001,'67%')
 let encounter=[],captured=[],used=[]
 for(let a of Z.slice(1)){
 for(let hr of [6,21]){
 g.offset=0;let d=new Date();d.setHours(hr,3);g.offset=d-Date.now()
 arrive(a.id,false);g.flags[a.id]=true;g.stage=9;sim=2
 for(let x of [...wild]){
 let id=x.pet.id;if(encounter.includes(id))continue;encounter.push(id)
 focus=x;observe(x);if(cut)advance()
 low=true;x.alert=0;x.phase=3;aim=true
 let r=0
 while(x.steps<x.plan.length&&r++<8){if(statusWild(x)==='Balas nada'){x.tune=true}
 if(statusWild(x)==='Kurangi HP lewat duel')x.pet.hp=x.pet.max*.4
 if(statusWild(x)==='Pindah ke hilir angin'){let l=max(.1,wind.speed);player.x=x.x+wind.x*4/l;player.z=x.z+wind.z*4/l}
 prepare(x);x.phase=3}
 if(id==9){let l=max(.1,wind.speed);player.x=x.x+wind.x*4/l;player.z=x.z+wind.z*4/l}
 if(x.back){let a=angle(x,player);player.x+=sin(a)*3;player.z+=cos(a)*3}
 if(id===32||id===76||id===103||id===104||id===108||id===120)x.tune=true
 let j=0;while(wall(player,x)&&j++<12){player.x=x.x+sin(j)*4;player.z=x.z+cos(j)*4}
 yaw=angle(player,x);if(statusWild(x)){fail.push([id,statusWild(x)]);continue}
 let n=0;while(!g.box.includes(x.pet)&&n++<100){x.phase=3;x.soothe=sim+8;x.alert=0;aim=true;focus=x;g.basic=100;tryThrow();if(!pending){fail.push([id,'no throw',document.getElementById('toast').innerText]);break}sim=pending.end+.01;throwTick();if(cut)advance()}
 if(g.box.includes(x.pet)){captured.push(id);let m=moves(x.pet);if(m.length===5&&m[0].name===S[id].special&&m.every(a=>Number.isFinite(a.cd)&&chart[a.type]!=null))used.push(id)}
 }
 }
 }
 check(encounter.length==120,'all spawns');check(captured.length==120,'all caught')
 check(used.length==120,'all movesets')
 let duel=[]
 for(let fps of [30,60]){
 arrive(4,false);heal();sim=0;embers=[];g.team=[g.box.find(p=>p.id===5).uid,g.box[0].uid];startDuel()
 let b=battle,ra=b.me,ri=b.enemy;ri.pet=makePet(1);Object.assign(ra,{x:A.x,z:A.z-4,dir:0});Object.assign(ri,{x:A.x,z:A.z-4,dir:0})
 b.lock=false;b.next=999;cast(ra,0);let logs=[]
 for(let frame=1;frame<=fps*9;frame++){
 for(let i=0;i<60/fps;i++){
 sim+=dt
 for(let a of [ra,ri])if(a.cast&&sim+1e-7>=a.cast.hit){impact(a,{...ri,x:A.x+14,z:A.z+8},a.cast.m,0);a.cast=null}
 if(abs(sim-1)<.001){b.me=ri;b.enemy=ra;cast(ri,0)}
 effectTick()
 }
 if([.8,1.35,3.8,7,9].some(u=>abs(sim-u)<.01668))logs.push([+sim.toFixed(4),embers.length])
 }
 check(logs.find(a=>a[0]==.8)[1]==8&&logs.some(a=>a[1]===2)&&logs.find(a=>a[0]==3.8)?.[1]===0,'timing'+fps)
 check(abs(ra.pet.cd[0]-9)<.00001&&abs(ri.pet.cd[0]-7)<.00001,'cooldowns'+fps)
 duel.push([fps,logs,ra.pet.cd[0],ri.pet.cd[0]]);endDuel('flee')
 }
 let windTest=[2,7,13,22].map(v=>windAt(0,0,0,false,v));check(abs(windAt(0,0,0,true,22).speed-2.64)<.01,'shelter')
 arrive(4,false);sim=25;w=focus=wild[0];observe(w);low=true;aim=true;yaw=angle(player,w);w.phase=3
 let count=g.basic;while(g.box.length<180)own(makePet(5));tryThrow()
 check(!pending&&g.basic==count,'capacity')
 g.box.pop();tryThrow();tryThrow();check(pending&&g.basic===count-1,'duplicate');if(pending){sim=pending.end+.01;throwTick()}
 if(cut)advance()
 g.time=sim;let snapshot=JSON.stringify(g);check(validate(JSON.parse(snapshot)).team.length,'save');let corrupt=JSON.parse(snapshot);corrupt.team.push(corrupt.team[0])
 try{validate(corrupt);fail.push('corrupt accepted')}catch{passed.push('invalid save')}
 g.team=[g.box[0].uid,g.box[1].uid];heal();arrive(4,false);g.fpp=true;startDuel(wild[0]);battle.me.pet.hp=0;battleTick();check(battle.me.pet===g.box[1],'faint')
 endDuel('flee');check(g.fpp&&mode==='roam','restore');startDuel(wild[0]);battle.me.pet.hp=0;battleTick();check(cut?.line==9&&g.hp===100&&healthy(),'rescue');if(cut)advance()
 return {seed,passed:passed.length,fail,total,spawns:encounter.length,captures:captured.length,movesets:used.length,duel,windTest}
}
window.environmentChecks=async function(){
 g=fresh();own(makePet(1));mode='roam';document.getElementById('layer').innerHTML='';let out={}
 arrive(4,false);let winds=[]
 for(let v of [2,7,13,22,7]){
  let w=windAt(0,0,0,false,v)
  for(let n=0;n<(v===7?120:24);n++)windUpdate(w,dt)
  atmosphere();winds.push([v,brace,scene.fog.density,wind.speed])
 }
 out.winds=winds
 let a=[],b=windAt(0,0,0,false,13);for(let i=0;i<120;i++)windUpdate(b,dt)
 for(let i=0;i<100;i++){windUpdate({...b,z:-13},dt);if([0,9,19,39,99].includes(i))a.push(wind.z)}
 out.reverse=a
 let results=[]
 for(let v of [2,13]){
 wind={x:0,z:-v,speed:v};brace=0;player.x=A.x;player.z=A.z;player.lift=0;low=running=false;held={w:true};yaw=0
 for(let j=0;j<30;j++)roamTick()
 results.push(player.z-A.z)
 }
 held={};out.distance=results
 arrive(4,false);player.x=A.x-8;player.z=A.z+10;climateUpdate(1);out.roof=shielded
 arrive(26,false);climateUpdate(1);out.cave=shielded
 arrive(2,false);let rows=[];for(let i of [5,12,17,23]){let date=new Date();date.setHours(i,30);g.offset=date-Date.now();climateUpdate(1);atmosphere();rows.push([hour,light,temp,night])}out.day=rows
 let across=[]
 for(let i=0;i<5;i++){player.z=A.z+i*48;player.y=floorAt(player.x,player.z);stream();across.push([player.z,player.y,tiles.size])}
 out.border=across
 arrive(1,false);out.scents=[]
 for(let v of [7,-7]){
 wind={x:v,z:0,speed:7};player.x=A.x;player.z=A.z;player.speed=0
 let w=wild[0];w.watch=true;w.x=A.x+5.5;w.z=A.z;w.alert=0;w.soothe=0;w.pet.id=3
 for(let j=0;j<42;j++)ecology();out.scents.push(w.alert)
 }
 out.training=[]
 for(let id in trainers){arrive(+id,false);g.stage=9;heal();startDuel();out.training.push([id,battle.party.map(p=>p.id)]);endDuel('flee')}
 out.cast=[]
 for(let id=1;id<=120;id++){
 let a=fighter(makePet(id),A.x,A.z,0),b=fighter(makePet(5),A.x,A.z+1,PI);battle={me:a,enemy:b,lock:true,next:sim+30}
 for(let m of moves(a.pet).slice(0,4)){b.pet.hp=100;impact(a,b,m,0);if(Number.isFinite(b.pet.hp))out.cast.push(1)}
 clearObj(a.o);clearObj(b.o);battle=null
 }
 out.cast=out.cast.length
 arrive(4,false);g.opts.quality=3;applyQuality()
 return out
}

window.geometryChecks=function(){
 const p={x:A.x,z:A.z},atRadius=(r,q)=>({x:p.x+r*sin(q),z:p.z+r*cos(q)})
 let results=[]
 function verify(ok,name){if(!ok)throw Error(name);results.push(name)}
 let fan=moves(makePet(1))[0],circle=moves(makePet(9))[0],crack=moves(makePet(5))[0]
 verify(inShape(p,p,fan,0),'pusat')
 verify(inShape(p,atRadius(6,.89),fan,0)&&inShape(p,atRadius(6,-.89),fan,0),'tepi kipas')
 verify(!inShape(p,atRadius(6.001,0),fan,0)&&!inShape(p,atRadius(1,.891),fan,0)&&!inShape(p,atRadius(.1,PI),fan,0),'luar kipas')
 verify(inShape(p,atRadius(2.5,PI),circle,0)&&!inShape(p,atRadius(2.501,0),circle,0),'batas lingkaran')
 verify(inShape(p,atRadius(8,0),crack,0)&&!inShape(p,atRadius(8.01,0),crack,0),'garis retak')
 const me=fighter(makePet(9),A.x,A.z,0),enemy=fighter(makePet(5),A.x,A.z+1,PI)
 battle={me,enemy,old:[yaw,pitch,g.fpp],swap:0}
 let hp=enemy.pet.hp
 enemy.inv=sim+1;impact(me,enemy,circle,0);verify(enemy.pet.hp===hp&&!enemy.root,'elak')
 enemy.inv=0;blocks.push([0,.5,.3,.13]);impact(me,enemy,circle,0);blocks.pop()
 verify(enemy.pet.hp===hp&&!enemy.root,'dinding')
 impact(me,enemy,circle,0);verify(enemy.pet.hp<hp&&enemy.root===sim+2,'simpul dua detik')
 let cd=me.pet.cd;cast(me,0)
 let first=me.pet;changePet(makePet(1));battle.swap=0;changePet(first)
 verify(battle.me.pet.cd===cd&&cd[0]===sim+8,'jeda setelah berganti')
 endDuel('flee')
 return results
}
