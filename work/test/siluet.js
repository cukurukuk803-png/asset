// Render the actual skinned meshes in bind pose, one native frame per view.
window.silhouetteFrame=(()=>{
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-2.4,2.4,1.35,-1.35,.01,10)
 const renderer=new T.WebGLRenderer({antialias:false,preserveDrawingBuffer:true})
 renderer.setSize(1920,1080)
 scene.background=new T.Color(0xffffff)
 scene.overrideMaterial=new T.MeshBasicMaterial({color:0,side:T.DoubleSide})
 let current,body
 return (id,angle)=>{
  if(current!==id){
   scene.clear()
   body=new T.Group()
   anatomyWild(body,S[id])
   scene.add(body)
   current=id
  }
  const a=angle*PI/180
  camera.position.set(4*sin(a),.85,4*cos(a))
  camera.lookAt(0,.7,0)
  renderer.render(scene,camera)
  return [S[id].name,renderer.domElement.toDataURL()]
 }
})()
window.checkPlans=()=>{
 const rows=[]
 for(const s of S.slice(1)){
  if(names[s.id])continue
  const o=new T.Group()
  anatomyWild(o,s)
  wildMotion(o,.5,1,.2)
  o.updateMatrixWorld(true)
  const bones=o.userData.skeleton.bones
  if(!bones.every(b=>b.matrixWorld.elements.every(Number.isFinite)))throw Error(s.name)
  rows.push([s.name,s.archetype,bones.length,o.children.reduce((v,m)=>v+(m.geometry?.index.count||0)/3,0)])
  o.userData.skeleton.dispose()
  sections.clear()
 }
 return rows
}
