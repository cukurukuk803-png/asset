window.poseAudit=async()=>{
 await Promise.all([preloadTextures(),loadSurfaces()])
 scene=new T.Scene();const camera=new T.PerspectiveCamera(32,16/9,.01,10)
 const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
 renderer.setSize(1920,1080)
 R=renderer;cam=camera
 scene.background=C(0x384747)
 actorRoot=new T.Group()
 const light=new T.DirectionalLight(0xfff2de,2.4)
 light.position.set(2,3,2)
 scene.add(actorRoot,light,new T.HemisphereLight(0xfffaff,0xbcb3ac,1.55))
 avatar3=person('Aruna')
 const body=avatar3.userData.body,pet=beast(1)
 dress(body)
 const ramp=new T.Mesh(new T.BoxGeometry(4,.04,4).translate(0,-.02,0),new T.MeshStandardMaterial({color:0x738177}))
 scene.add(ramp)
 window.starterFrame=id=>{
  mode='photo';avatar3.visible=false;pet.visible=false;ramp.visible=false
  const animal=beast(id)
  placePet(animal,{x:0,y:0,z:0,dir:PI},.92,1,1)
  animal.userData.shadow.visible=false
  const bounds=new T.Box3().setFromObject(animal),center=bounds.getCenter(V())
  const distance=bounds.getSize(V()).length()*1.12
  camera.position.copy(center).addScaledVector(V(.75,.2,.65).normalize(),distance)
  camera.lookAt(center)
  renderer.render(scene,camera)
  clearObj(animal)
  return renderer.domElement.toDataURL()
 }
 window.poseFrame=poseName=>{
  clock+=1
  delete body.userData.fade
  ramp.visible=poseName.startsWith('lereng')
  if(ramp.visible){
   const [,degrees,enabled]=poseName.split('-')
   ramp.rotation.z=+degrees*PI/180
   mode='photo';pet.visible=false
   puppet(avatar3,0,0,0,PI,0,0)
   avatar3.userData.shadow.visible=false
   const terrain=x=>Math.tan(ramp.rotation.z)*x
   const feet=['.L','.R'].map(h=>body.userData.bones['foot'+h])
   const rest=feet.map(f=>f.quaternion.clone())
   for(const foot of feet){foot.userData.offset=0;delete foot.userData.tilt}
   for(let i=0;i<60;i++){
    clock+=1/60
    feet.forEach((foot,j)=>{foot.quaternion.copy(rest[j]);ankleContact(foot,0,!!+enabled,terrain)})
   }
   camera.position.set(.13,.34,1.34);camera.lookAt(0,.21,.04)
   renderer.render(scene,camera)
   return renderer.domElement.toDataURL()
  }
  const hold=poseName==='gendong'
  mode=hold?'title':'photo'
  puppet(avatar3,0,0,0,PI,0,0,poseName==='bungkuk')
  pet.visible=hold
  if(hold){
   avatar3.rotation.y=-.38
   pet.position.set(-.043,1.091,.357)
   pet.rotation.set(0,-1.19,.044)
   pet.scale.setScalar(.338)
   cradleContact(avatar3,pet)
  }else pose(body,'head',poseName==='bungkuk'?.37:0,poseName==='putar'?1.25:0,0)
  let y=hold?1.36:poseName==='bungkuk'?1.29:1.56
  camera.position.set(.35,y+.09,hold?1.91:1.17)
  camera.lookAt(0,y,.08)
  renderer.render(scene,camera)
  if(hold){
   const old=mode;mode="roam";g.opts.quality=4;renderField();mode=old
   renderer.render(scene,camera)
  }
  return renderer.domElement.toDataURL()
 }
}

// Synthetic timings validate the recorder only. Never export these as a device run.
window.checkRecorder=()=>{
 const prev=mode
 mode='roam'
 captureRun={mode,zone:A.id,ms:[],effects:0,warmup:30}
 for(let i=0;i<330;i++)measureRun(i<30?601:i-29)
 const result=runReports.pop()
 mode=prev
 if(!result||result.ms.length!==300||result.p95ms!==285||result.p95FPS!==62.5||result.medianFPS!==(1000/150+1000/151)/2)throw Error('Perhitungan persentil gagal')
}
