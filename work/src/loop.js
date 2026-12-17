let framePanel="",lastFrame=0,acc=0,frames=[],fpsText='',lastCell='',lastSave=0,nextHaz=0,lastWeather=0
function applyQuality(){
 level=g.opts.quality?g.opts.quality-1:autoLevel;scale=[.62,.83,1,1.23][level]
 if(!g.opts.quality)scale=min(scale,autoScale,software?max(.66,1280/innerWidth):2)
 if(R&&sun){let sh=level>=2&&!software;R.shadowMap.enabled=sh;R.shadowMap.type=T.PCFShadowMap;sun.castShadow=sh;sun.shadow.mapSize.set(level>2?1536:1024,level>2?1536:1024);Object.assign(sun.shadow.camera,{left:-25,right:25,top:25,bottom:-25,near:1,far:106});sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.028;sun.shadow.bias=-.0007}
 resize()
}
let autoScale=1
function resize(){if(!R)return;photoDirty=true;framePanel='';cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();let ratio=isStudio()?min(1.65,devicePixelRatio||1,2000/max(innerWidth,innerHeight)):scale;R.setSize(max(260,round(innerWidth*ratio)),max(180,round(innerHeight*ratio)),false);snap=true}
addEventListener('resize',()=>{clearKeys();resize()})
function roamTick(){
 let p=player,d=movement(),mag=hypot(d.x,d.z),sprint=(held.run||running)&&g.sp>1&&!low
 if(follow){let pnt=objective();if(!pnt||dist(pnt,p)<=1.65||mag>.1||aim)follow=false
 else{let dir=angle(p,pnt);d={x:sin(dir),z:cos(dir)};mag=1}}
 let sp=boat?19:p.swim?3:low?1.66:sprint?8.7:4.55
 if(aim)sp*=.4
 if((wind.speed>=13-1e-5||brace>.98)&&wind.x*d.x+wind.z*d.z<0)sp*=.8
 let dx=d.x*dt*sp,dz=d.z*dt*sp,dy=floorAt(p.x+dx,p.z+dz)-floorAt(p.x,p.z)
 if(dy>.65&&p.lift<.3){dx*=.14;dz*=.14}
 let ox=p.x,oz=p.z
 shift(p,dx,dz);p.speed=hypot(p.x-ox,p.z-oz)/dt
 if(p.speed>.06){p.dir=aim?yaw:atan2(d.x,d.z);g.steps+=p.speed*dt*2.9;g.sp=clamp(g.sp+(sprint?-7:4)*dt,0,100)
 if(g.steps>nextStep){nextStep=g.steps+PI;footfall(p)}
 }else g.sp=min(100,g.sp+dt*12)
 if(aim)p.dir=yaw
 p.vy-=dt*17;p.lift=max(0,p.lift+p.vy*dt);if(!p.lift)p.vy=0
 let a=near(p.x,p.z)
 if(a!==A){campPos=null;A=a;g.id=a.id;if(!g.visited.includes(a.id))g.visited.push(a.id);location();refreshActors();focus=null;tell('Memasuki '+a.name);aim=false;forceHUD=true}
 p.swim=ground(p.x,p.z)<seaLevel(p.x,p.z)-.41;if(!p.swim)boat=false
 p.y=floorAt(p.x,p.z)+p.lift-(p.swim&&!boat?1.04:0)
 let cell=floor(p.x/48)+' '+floor(p.z/48);if(cell!==lastCell){lastCell=cell;stream()}
 biomeTick();ecology();danger();taskFX()
 if(sim-lastSave>35&&g.hp>0&&!p.lift&&!hazard){save();lastSave=sim}
}
function danger(){
 let type=burning()?{2:'Percikan lereng',5:'Bara gambut',6:'Batu kawah'}[A.id]:A.id===24?'Batu kawah':A.id===17?'Gempa':wet>.6&&A.id===11?'Longsor':wet>.6&&A.id===12?'Banjir':weather===11?'Gelombang tinggi':''
 if(type&&sim>nextHaz&&!shielded&&!hazard){hazard={x:player.x,z:player.z,end:sim+3.3,type};nextHaz=sim+12;fx(player.x,player.z,0xff3c18,5,3.3);snd(100,1.5,.12,'sawtooth',41);tell(type+' • keluar dari lingkaran merah',3)}
 if(hazard&&sim>=hazard.end){
 let h=hazard;hazard=null;fx(h.x,h.z,0xf97743,2,.61,'rock');snd(84,.57,.23,'triangle',32)
 if(dist(player,h)<2.5&&!shielded){g.hp-=15;if(g.hp<=0)rescue()}
 }
}
function tick(){
 sim+=dt
 if(mode==='opening'){if(sim-stageStart>=6.2)advance();return}
 if(mode==='sleep'){if(sim-stageStart>.72)beginDream();return}
 if(mode==='roam'||mode==='duel'){
 g.offset+=dt*1000*(g.opts.speed-1)
 if(pending)throwTick()
 else if(battle)battleTick()
 else roamTick()
 }
}
function frame(now){
 let elapsed=now-lastFrame,delta=clamp(elapsed/1000,.001,.25);lastFrame=now;clock+=delta
 if(!panel&&!cut&&mode!=='dream'){
 acc+=delta;while(acc>=dt){tick();acc-=dt}
 climateUpdate(delta)
 }
 if(toastTime>0&&(toastTime-=delta)<=0)$('toast').textContent=''
 for(let e of effects)if(e.vel){e.o.position.x+=e.vel[0]*delta/.21;e.o.position.z-=e.vel[1]*delta/.21}
 effectTick();audioUpdate()
 if(isStudio()&&!movingModel&&!photoDirty&&lastPose===mode){requestAnimationFrame(frame);return}
 updateActors();atmosphere();stageLighting()
 if(!panel||framePanel!==panel||mode==='edit'){renderMain();photoDirty=false}
 framePanel=panel;hud()
 if(captureRun)measureRun(elapsed)
 if(isStudio()){requestAnimationFrame(frame);return}
 frames.push(elapsed)
 if(frames.length>=32){let avg=frames.reduce((a,b)=>a+b)/frames.length,fps=1000/avg;fpsText=round(fps)+' FPS · p95 '+round(frames.sort((a,b)=>a-b)[30])+' ms · '+R.info.render.triangles+' segitiga';frames=[]
 if(!captureRun&&!g.opts.quality&&!panel){let target=touch?30:60
 if(fps<target*.72&&autoScale>.49){autoScale=max(.48,autoScale-.13);autoLevel=0;applyQuality()}
 else if(fps>target*.92&&!software&&autoScale>=.96&&autoLevel<2&&!touch){autoLevel=2;applyQuality()}
 else if(fps>target*.91&&autoScale<1){autoScale=min(1,autoScale+.05);applyQuality()}}}
 requestAnimationFrame(frame)
}
async function init(){
 try{
 initWorld();$('progress').value=1;applyQuality()
 $('status').textContent='Memuat geometri Blender…';await new Promise(resolve=>requestAnimationFrame(resolve))
 await Promise.all([preloadTextures(),loadSurfaces()]);backDrop.material.uniforms.bay.value=textile.bay;let progress=1
 for(let n of ['Aruna','Riaksa','Suri','tower']){denseLoad(n);$('progress').value=++progress;$('status').textContent='Memuat '+(n==='tower'?'mercusuar':n)+'…';await new Promise(resolve=>requestAnimationFrame(resolve))}
 hand=hands3();cam.add(hand);hand.visible=false
 $('view').addEventListener('webglcontextlost',e=>{e.preventDefault();clearKeys();if(['roam','duel'].includes(mode)&&!panel&&!pending)pause()})
 $('view').addEventListener('webglcontextrestored',()=>{applyQuality();photoDirty=true;forceHUD=true})
 let gpu=R.getContext(),ext=gpu.getExtension('WEBGL_debug_renderer_info');software=ext&&/swiftshader|llvmpipe/i.test(gpu.getParameter(ext.UNMASKED_RENDERER_WEBGL))
 if(software){autoScale=1;autoLevel=1;applyQuality()}
 world=new T.Group();actorRoot=new T.Group();scene.add(world,actorRoot);avatar3=person("Aruna");npc=person("Suri");boat3=new T.Group();dress(avatar3.userData.body);climateUpdate(1);title();lastFrame=performance.now();frame(lastFrame);$('progress').value=6;$('cover').style.display='none'
 window.jejak={get state(){return {g,A,mode,panel,player,battle,wild,focus,sim,wind,brace,pending,cut,dream,aim,weather,level,scale,hour,canStore,ac,models:Object.keys(DATA.models),submitted:shown,triangles:meshFrame,stats:{...R.info.render},memory:{...R.info.memory},fpsText}}}
 }catch(e){$('cover').style.display='grid';$('status').textContent='Gagal memulai grafik. Pastikan WebGL 2 aktif. '+e.message;console.error(e)}
}

// Count only consecutive rendered frames from the same scene and resolution.
let captureRun=null
const runReports=[]
function beginRun(){
 close()
 captureRun={mode,zone:A.id,ms:[],effects:0,warmup:30}
 tell('Uji dimulai • tetap di adegan ini selama 300 frame')
}
function measureRun(elapsed){
 const r=captureRun
 if(!r)return
 if(document.hidden||panel||mode!==r.mode||A.id!==r.zone||cut){
  captureRun=null;tell('Uji dibatalkan karena adegan berubah');return
 }
 const canvas=R.domElement
 if(r.warmup>0){r.warmup--;return}
 const size=canvas.width+'×'+canvas.height
 if(r.size&&r.size!==size){captureRun=null;tell('Resolusi berubah • ulangi uji');return}
 r.size=size
 if(effects.length)r.effects++
 r.ms.push(elapsed)
 if(r.ms.length!==300)return
 const sorted=r.ms.slice().sort((a,b)=>a-b),gl=R.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info')
 r.gpu=ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'Tidak tersedia'
 r.platform=navigator.userAgent
 r.software=software;r.preset=g.opts.quality
 r.medianFPS=(1000/sorted[149]+1000/sorted[150])/2
 r.p95FPS=1000/sorted[15];r.p95ms=sorted[284];r.slowFPS=1000/r.p95ms
 runReports.push(r);captureRun=null
 tell('300 frame • median '+r.medianFPS.toFixed(1)+' FPS • p95 '+r.p95ms.toFixed(1)+' ms')
}
function exportRuns(){
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([JSON.stringify(runReports)],{type:'application/json'}))
 link.download='Muson-300.json';link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),1000)
}
init()
