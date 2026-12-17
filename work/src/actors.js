const names={1:'Riaksa',5:'Ranggas',9:'Sembilu'}
let avatar3,npc,partner,boat3,preview,hand,actorRoot,software=false
function pose(o,k,x=0,y=0,z=0){let b=o?.userData.bones?.[k];if(b)b.quaternion.copy(b.userData.q).multiply(new T.Quaternion().setFromEuler(new T.Euler(x,y,z)))}
function size(o,k,x,y=x,z=x){o?.userData.bones?.[k]?.scale.set(max(.001,x),max(.001,y),max(.001,z))}
function dress(o,a=g.avatar){
 tailor(o,a)
}
function shade(parent){
 let m=new T.Mesh(new T.PlaneGeometry(1.82,1.61).rotateX(-PI/2),new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;void main(){gl_FragColor=vec4(.014,.028,.049,.58*(1.-smoothstep(0.,.49,length(v-.5))));}'}));m.userData={own:true,private:true};parent.add(m);return m
}
function person(name){
 let root=new T.Group(),o=rig(name.replace(/[123]$/,''));root.add(o);root.userData.body=o;root.userData.shadow=shade(root);actorRoot.add(root);return root
}
function puppet(root,x,z,y,dir,speed,t,duck=false,br=0,action=''){
 root.position.set(x,y,-z);root.rotation.y=PI-dir
 const body=root.userData.body
 const air=root===avatar3&&player.lift>0
 humanMotion(root,x,z,y,dir,speed,t,duck,br,action)
 blendPose(body,isStudio()?mode:air?'air':action||(duck?'duck':speed>4?'run':speed>.1?'walk':'idle'))
 const active=!isStudio()&&!air&&!boat&&action!=='swim'&&action!=='sleep'
 for(const h of ['.L','.R'])ankleContact(body.userData.bones['foot'+h],y,active)
}
function beast(id){
 let root=new T.Group(),o,s=S[id]
 if(names[id])o=rig(names[id])
 else{
 o=new T.Group();anatomyWild(o,s)
 }
 root.add(o);root.userData={body:o,shadow:shade(root),id};actorRoot.add(root);return root
}
function placePet(o,p,t=sim,speed=0,act=0){
 if(!o)return;let s=o.userData.body
 o.position.copy(at(p));o.rotation.y=PI-p.dir;o.scale.setScalar((p.pet?.form?1.2:1)*(p.pet?.mark?1+(p.pet.mark%9-4)*.012:1))
 s.position.y=(s.userData.flying?.42+.12*sin(4*t):.012)+abs(sin(t*7))*.042*speed
 s.rotation.x=.026*sin(4*t)-act*(o.userData.id===5?.12:.31);s.rotation.z=sin(5*t)*.036
 s.userData.fins?.forEach((f,i)=>f.rotation.z=(i?1:-1)*(.3+sin(t*8)*.67))
 for(let i of [-1,1]){let h=i<0?'L':'R';pose(s,'leg'+h,i*sin(t*9)*speed*.32);pose(s,'arm'+h,-i*sin(t*9)*speed*.29-act);pose(s,'fin'+h,0,sin(t*5)*.19,i*.12*sin(t*3));size(s,'eye'+h,1,t%3.1<.13?.055:1,1)}
 if(o.userData.id===5){
  let heat=s.userData.mats.hot;heat.emissive.set(0xff5516);heat.emissiveIntensity=act*2.5+(p.burn>sim?.9:0)
 }
 s.userData.fold=p.watch&&p.phase>.7&&p.phase<5.75?1:0
 if(s.userData.motion)wildMotion(s,t,speed,act);else rippleRig(s,t,speed,act)
 if(s.userData.feet){
  let grounded=!isStudio()&&!s.userData.flying&&!(p.jump>sim||p.dodge>sim)
  for(const foot of s.userData.feet)ankleContact(foot,o.position.y,grounded)
 }
 pose(s,'tail',.1,sin(t*4)*.35)
 if(p.pet?.form&&!o.userData.crown){o.userData.crown=piece(s,'ring',0xffd277,0,1.23,0,.62,.62,.62,1.34,0,0,false)}
 if(p.dodge>sim){s.rotation.z+=sin((p.dodge-sim)*13)*.58;s.position.y+=.21}
 if(p.jump>sim)s.position.y+=sin((p.jump-sim)*8.72)*1.23
 if(p.pet?.id===13&&p.watch&&p.phase>.7&&p.phase<5.75){s.rotation.z+=.06;s.position.y-=.009}
 o.userData.shadow.position.y=.027
}
function rareHour(id){return night&&(cave(id)||weather!==0||hour>=21||hour<2)}
function spawn(){
 wild=[];let indexes=[0,1,2,3]
 for(let i of indexes){
 let id=(A.id-1)*4+1+i,s=S[id];if(!s)continue
 let x=[0,-6,6,-6][i],z=[6,0,0,12][i]
 if([1,5,11,12,13,14,15,16].includes(A.id)&&s.types.includes('Air')){x=9+3*sin(z*.17);if(A.b==='danau'){x=12;z=-7+i*2}}
 if(A.id===1&&i===0){x=8;z=1}
 if(i===3&&[7,17,18,28].includes(A.id)){x=-3;z=6}
 if(i===3&&A.id===4){x=-2;z=12}
 if(A.id==4&&i===2){x=9;z=0}
 if(A.id===4&&i===0){x=.83;z=4.25}
 if(i===3&&!rareHour(A.id))continue
 if(i==2&&night&&A.id!==4)continue
 if(blocked(A.x+x,A.z+z)){x=-3;z=-6}
 let pet=makePet(id,1+i),o=beast(id)
 wild.push({x:A.x+x,z:A.z+z,dir:PI,pet,o,x0:A.x+x,z0:A.z+z,alert:0,ready:false,steps:0,watch:false,soothe:0,phase:0,flee:0})
 }
}
function refreshActors(){
 clearObj(actorRoot);actorRoot=new T.Group();scene.add(actorRoot)
 avatar3=person('Aruna');dress(avatar3.userData.body)
 npc=person((A.id===4&&g.stage===0&&mode!=="scene"?'Suri':'Nara')+'2')
 if(A.id!==4&&A.id!==30)npc.userData.body.userData.mats.coat.color.setHSL(hash(A.id),.64,.4)
 partner=healthy()?beast(healthy().id):null
 boat3=skiff(actorRoot,0,0,0,1,0)
 spawn()
}
function arrive(id,travel=true,x=Z[id].x,z=Z[id].z){
 for(let e of effects)clearObj(e.o);effects=[];embers=[];nextHaz=sim+6;
 follow=false;tracking=0;campPos=null;A=Z[id];g.id=id;if(!g.visited.includes(id))g.visited.push(id)
 player={x,z,y:floorAt(x,z),dir:0,vy:0,lift:0};boat=ocean();aim=low=running=false;focus=null;yaw=0;pitch=.24;snap=true;wind.speed=0
 climateUpdate(1);location();refreshActors();if(mark==id)mark=0;forceHUD=true
 if(travel){tell(A.name+'  ·  '+A.y+' m');save();if(burning()&&!g.flags['alert'+id]){g.flags['alert'+id]=true;sceneLine(13,()=>{},A.hint)}}
}
function updateActors(){
 if(cut&&npc.userData.who!==cut.line){clearObj(npc);npc=person((DATA.lines[cut.line][0]==='Ibu Suri'?'Suri':'Nara')+'2');npc.userData.who=cut.line}

 let p=player,editor=mode==='edit',show=editor||mode==='choose',duel=battle&&!aim,camYaw=yaw,distCam=aim?2.6:4.8,height=1.21,center=at(p,height),side=.42*g.opts.side
 let fpp=g.fpp&&mode==='roam'&&!aim&&!dream
 avatar3.visible=!fpp&&!aim&&mode!=='choose';hand.visible=fpp||aim
 let px=p.x+(battle?-2.3:0),pz=p.z+(battle?-.65:0)
 puppet(avatar3,px,pz,(battle?floorAt(px,pz):p.y)+(boat?.42:0),editor?PI+rotate:battle?angle(p,battle.enemy):mode==='title'?-.16:p.dir,p.speed||0,g.steps,low||!!battle,editor?0:brace,pending?'throw':aim?'aim':p.swim?'swim':mode==='sleep'?'sleep':'')
 let nx=A.x-2.53,nz=A.z+3.12
 if(!cut&&!battle&&A.id!==4){nx+=sin(sim*.32)*.84;nz+=night?-.91:.39}
 npc.visible=!show&&!dream&&(!!trainers[A.id]||mode==='scene'||mode==='opening')
 puppet(npc,nx,nz,floorAt(nx,nz),PI-.58,0,0,false,brace)
 if(partner&&healthy()&&partner.userData.id!==healthy().id){clearObj(partner);partner=beast(healthy().id)}
 if(partner){partner.visible=!battle&&!show&&!!healthy();let pos={x:p.x-1.1*cos(p.dir)-.84*sin(p.dir),z:p.z+1.1*sin(p.dir)-.84*cos(p.dir),dir:p.dir,pet:healthy()};placePet(partner,pos,sim,p.speed?.55:0)}
 boat3.visible=boat;boat3.position.copy(at(player));boat3.rotation.y=-p.dir;boat3.rotation.z=.044*sin(sim*2)
 for(let w of wild){w.o.visible=!show&&!dream&&!battle;placePet(w.o,w,sim+w.pet.id,w.flee>0?1:.1);if(names[w.pet.id]){
 let body=w.o.userData.body
 if(w.pet.id===1){let glow=w.phase<2?1.4:.05;body.userData.mats.cyan.emissive.set(0x5cffdf);body.userData.mats.cyan.emissiveIntensity=glow}
 if(w.pet.id===5){body.userData.mats.hot.emissive.set(0xff4d00);body.userData.mats.hot.emissiveIntensity=!w.steps||w.phase<1.29?1.35:0}
 if(w.pet.id===9)for(let l of ['L','R'])pose(body,'fin'+l,w.phase<1.29?-.26:.43,0,l==='L'?.24:-.24)
 }}
 if(battle){
 let {me,enemy}=battle
 for(let a of [me,enemy])a.o.visible=true;for(let a of [me,enemy])placePet(a.o,a,sim,a.speed||0,a.cast?sin(clamp((sim-a.cast.start)/a.cast.m.prep)*PI)*.82:0)
 if(duel){let id=me.pet.id;center=at(me,id===9||id===120?1.03:.82);distCam=id===120||/pari/.test(S[id].form)?5.1:4.3;side=.07;if(battle.lock){camYaw=angle(me,enemy);yaw=camYaw}}
 }
 let want,look=V(sin(camYaw),0,-cos(camYaw)),right=V(cos(camYaw),0,sin(camYaw)),pov=aim?.095:pitch
 if(show){
 center=at(p,1.04).add(V(innerWidth<innerHeight?0:.91*zoom,innerWidth<innerHeight?-.95:0,0));distCam=(innerWidth<innerHeight?4.9:3.18)*zoom;side=0;pov=.076;look=V(0,0,-1)
 if(preview){preview.position.copy(at(p));preview.rotation.y=rotate;preview.scale.setScalar(1.28);preview.userData.body.position.y=.05+.03*sin(sim*4)}
 }else if(mode==='title'||mode==='opening'){
 let intro=mode==='opening',f=intro?clamp((sim-stageStart)/5):0
 want=home(1.62-2.5*f,-6.4+.54*sin(clock*.24),2.16+.24*cos(clock*.32));want.y=A.y+2.04+f
 center=home(-5.9+f*9,7,3.23-f*2);center.y=A.y+3.73-1.86*f;if(intro){want=home(2.45,-6.1,2.6);center=home(3.8+f*2.3,4-5*f,3.6-f*3.13)}
 }else if(cut){
 let pos=at(p,1.17);if(cut.line===10||cut.line===14||cut.line===15){want=pos.clone().add(V(-3,.11,-3.1));center=pos.add(V(-.47,-.15,.2))}
 else{center=V(nx,floorAt(nx,nz)+1.42,-nz);want=center.clone().add(V(1.15,.12,2.26))}
 }
 if(!want){
 if(fpp){want=at(p,low?1.17:1.64);center=want.clone().addScaledVector(look,4);center.y-=4*Math.tan(pitch)}
 else{
 if(aim&&focus){let dest=battle?.enemy||focus,a=at(dest,.55);pov=Math.atan2(center.y-a.y,max(1,dist(p,dest)));side=0}
 want=center.clone().addScaledVector(look,-distCam*cos(pov)).addScaledVector(right,side);want.y+=distCam*sin(pov);center.addScaledVector(right,side)
 for(let i=1;i<=12;i++){let pt=center.clone().lerp(want,i/12);if(blocked(pt.x,-pt.z,.14)||ground(pt.x,-pt.z)>pt.y-.18){want.lerpVectors(center,want,(i-.7)/12);break}}
 }}
 if(mode==='roam'&&p.speed>1&&!aim)want.y+=g.opts.shake*.048*sin(g.steps*2)
 cam.position.lerp(want,snap||fpp||show?1:.35);cam.lookAt(center);snap=false
 let fov=show?44:mode==='title'?51:aim?39:g.opts.fov;if(cam.fov!==fov){cam.fov=fov;cam.updateProjectionMatrix()}
}

// Blend the last evaluated pose into the moving procedural target over 200 ms.
function blendPose(o,key){
 const data=o.userData
 const state=data.fade??={key,at:-1,parts:[o,...Object.values(data.bones)].map(node=>({
  node,prev:node.quaternion.clone(),from:node.quaternion.clone(),lastY:node.position.y,y:node.position.y
 }))}
 if(key!==state.key){
  state.key=key;state.at=clock
  for(const p of state.parts){p.from.copy(p.prev);p.y=p.lastY}
 }
 let a=clamp((clock-state.at)/.2)
 a=a*a*(3-2*a)
 for(const p of state.parts){
  if(a<1){
   p.node.quaternion.slerp(p.from,1-a)
   if(p.node===o)o.position.y=mix(p.y,o.position.y,a)
  }
  p.prev.copy(p.node.quaternion);p.lastY=p.node.position.y
 }
}
// A vertical ray has one exact intersection with the game's single-valued height field.
function ankleContact(bone,center,active,terrain=floorAt){
 const state=bone.userData
 state.rest??=bone.position.clone()
 bone.position.copy(state.rest)
 let target=0
 if(active){
  const point=bone.getWorldPosition(V())
  const ray=new T.Ray(point.clone().add(V(0,.8,0)),V(0,-1,0))
  const height=terrain(point.x,-point.z),distance=ray.origin.y-height
  if(distance>=0&&distance<=1.6)target=clamp(ray.at(distance,V()).y-center,-.26,.26)
 }
 const dt=clamp(clock-(state.lastIK??clock),0,.1)
 state.lastIK=clock
 if(bone.name.startsWith('foot.')){
  const tilt=state.tilt??=new T.Quaternion(),q=new T.Quaternion()
  if(active){
   const {x,z}=bone.getWorldPosition(V()),h=.07
   const normal=V(terrain(x-h,-z)-terrain(x+h,-z),2*h,terrain(x,-z+h)-terrain(x,-z-h)).normalize()
   target+=clamp(.082*(1/max(.65,normal.y)-1),0,.044)
   const parent=bone.parent.getWorldQuaternion(new T.Quaternion()).invert()
   q.setFromUnitVectors(V(0,1,0).applyQuaternion(parent),normal.applyQuaternion(parent))
  }
  tilt.slerp(q,1-Math.exp(-18*dt))
  bone.quaternion.premultiply(tilt)
 }
 state.offset=mix(state.offset??0,target,1-Math.exp(-22*dt))
 if(abs(state.offset)<.0001)return
 const point=bone.getWorldPosition(V())
 point.y+=state.offset
 bone.position.copy(bone.parent.worldToLocal(point))
}
