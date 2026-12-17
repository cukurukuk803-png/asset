// Metres in the explorer's bind space. The same kit is used in the studio and in the field.
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
function fieldKit(root,bag,neck,part,path,scarf){
 const {mats,bones}=root.userData
 let wrap=patchGrid(144,36,(u,v)=>{
  let a=2*PI*u,c=cos(a),s=sin(a),fold=.003*sin(17*v+4*s)+.0015*cos(42*v-3*c)
  let r=.083+.039*v+fold+.005*sin(5*a+v*5)
  return [s*r*1.12,.008-.087*v-.052*v*max(0,c)**5+.018*s*v,.033+r*c+.049*v*c,.81+.15*sin(24*v+2*s)]
 })
 let collar=part(neck,wrap,scarf,0,0,0,'scarf')
 if(root.name==='Aruna')fitScarf(root,collar)
 collar.material.side=T.DoubleSide;collar.material.vertexColors=true
 let cloth=patchGrid(24,64,(u,v)=>{
  let x=u-.5
  return [.059+.078*x-.092*v+.014*sin(v*4),-.059-.247*v+.028*x,.198+.022*sin(v*PI)+.008*sin(u*17+v*6),v>.79&&v<.84||v>.89&&v<.91?1:.64+.15*sin(u*17+v*6)]
 })
 let end=root.userData.sash=part(neck,cloth,scarf,0,0,0,'scarf')
 collar.material.onBeforeCompile=sh=>{
  sh.vertexShader='varying vec3 thread;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nthread=position;')
  sh.fragmentShader='varying vec3 thread;\n'+sh.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   float row=thread.y+.20*thread.x;
   float trim=abs(row+.268);
   float weave=abs(fract(thread.x*55.)-.5)+abs(fract(row*55.)-.5);
   float motif=1.-smoothstep(.06,.12,abs(weave-.5));
   diffuseColor.rgb*=.94+.09*cos(1682.*thread.x)*sin(1492.*thread.y);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.84,.47,.16),max(1.-smoothstep(.001,.002,abs(trim-.022)),motif*(1.-smoothstep(.016,.02,trim))));
  `)
 }
 // Canvas pack, folded top, webbing, map roll and side gussets.
 const box=(x,y,z,w,h,d,key='bag',color=0x765039,r=.009)=>part(bag,new RoundedBoxGeometry(w,h,d,3,r),color,x,y,z,key)
 box(0,-.058,-.169,.339,.427,.186,'bag',0x705031,.045)
 box(0,-.132,-.266,.276,.182,.08,'bag',0, .024)
 box(0,.055,-.252,.347,.17,.073,'flap',0x64513b,.031).rotation.x=-.16
 box(0,-.25,-.184,.344,.05,.18,'hide',0x39251c)
 box(0,-.082,-.308,.287,.037,.012,'hide')
 box(0,.042,-.296,.056,.056,.008,'brass',0xc89546).rotation.z=PI/4
 box(0,.042,-.301,.031,.031,.009,'hide').rotation.z=PI/4
 part(bag,new T.CylinderGeometry(.048,.049,.413,36),0xa69462,0,.138,-.167,'roll').rotation.z=PI/2
 for(let i of [-1,1]){
  box(.178*i,-.148,-.168,.079,.174,.118,'flap',0,.018)
  box(.18*i,-.07,-.168,.086,.046,.125,'hide')
  box(.102*i,.031,-.298,.029,.213,.015,'hide')
  for(let y of [-.028,.008])box(.102*i,y,-.31,.044,.007,.01,'brass')
  for(let k of [-1,1])box(.102*i+.02*k,-.01,-.31,.005,.04,.01,'brass')
  part(bag,new T.CylinderGeometry(.051,.051,.032,28),0x332219,.106*i,.138,-.167,'hide').rotation.z=PI/2
  for(let d=0;d<3;d++)part(bag,new T.TorusGeometry(.014+d*.012,.003,6,32),0xc6ae73,.207*i,.138,-.167,'binding').rotation.y=PI/2
  for(let q of [-1,1])path([[.145*i,-.23,-.28],[.139*i,-.213,-.302],[.139*i,-.091,-.301],[.114*i,-.066,-.301]].map(([x,y,z])=>[x+q*.002,y,z]),.0014,0xdab578,'thread')
 }
 for(let mat of [mats.bag,mats.flap,mats.roll]){
  mat.bumpMap=grainMap();mat.bumpScale=.0008
 }
 if(root.name==='Aruna'){
  const roll=root.userData.roll=new T.Group()
  roll.position.set(0,.138,-.167);bag.add(roll)
  for(const m of bag.children.slice())if([mats.roll,mats.binding,mats.hide].includes(m.material)&&m.position.y===.138){
   m.position.sub(roll.position);roll.add(m)
  }
  for(const geo of [wrap,cloth]){
   const pos=geo.attributes.position,uv=[]
   for(let i=0;i<pos.count;i++)uv.push(pos.getX(i)+.36*pos.getZ(i),pos.getY(i))
   geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  }
  mats.coat.normalMap=weaveNormal('cotton')
  mats.bag.normalMap=weaveNormal('canvas')
  mats.scarf.normalMap=weaveNormal('wool')
 }
 // Flyaway hairs and staggered temple locks, batched by colour.
 let random=rng(4477),hair=root.userData.locks=new T.Group()
 bones.head.add(hair)
 for(let j=0;j<2;j++){
  let strands=[]
  for(let i of [-1,1])for(let k=0;k<41;k++){
   let n=random(),d=random(),x=.066+.009*n,z=.026+.037*d
   let curve=new T.CatmullRomCurve3([[.034*i,.117,z-.034],[.073*i,.107+.005*n,z-.008],[x*i,.052,z],[(x+.004*n)*i,-.005,z-.013*d],[(.066+.03*d)*i,-.015-.037*n,z-.047+.009*sin(7*n)]].map(p=>V(...p)))
   strands.push(new T.TubeGeometry(curve,17,j?.00034:.00082,4))
  }
  let lock=part(hair,mergeGeometries(strands),root.name==='Suri'?0xb5ab97:0x291710,0,0,0,'strand'+j)
  lock.material.roughness=.47
 }
 if(root.name==='Nara'){
  mats.coat.userData.tint.value.set(0x385883)
  part(neck,new T.CylinderGeometry(.036,.036,.018,36),0xd6ac62,0,-.18,.172,'brass').rotation.x=1.5
 }else if(root.name==='Suri'){
  mats.coat.userData.tint.value.set(0xaa7635)
  for(let i of [-1,1])part(bones.head,new T.TorusGeometry(.012,.0022,8,28),0xc68a41,i*.082,-.019,-.022,'brass')
 }
}
// Analytic elbow pole and a palm basis aligned with the two support points.
function cradle(o){
 let b=o.userData.bones
 for(let i of [-1,1]){
  const side=i>0?'.L':'.R',joint=n=>b[n+side],rest=n=>V(...DATA.models.Aruna.bones[n+side][0])
  let a=rest('upperarm01'),l=rest('lowerarm01'),w=rest('wrist')
  let target=V(i*.172,1.117,.335+i*.032)
  let axis=target.clone().sub(a),d=axis.length(),along=(d*d+a.distanceToSquared(l)-l.distanceToSquared(w))/(2*d)
  axis.normalize()
  let pole=V(.62*i,-1,0);pole.addScaledVector(axis,-pole.dot(axis)).normalize()
  let elbow=a.clone().addScaledVector(axis,along).addScaledVector(pole,sqrt(max(0,a.distanceToSquared(l)-along**2)))
  let q=joint('upperarm01').quaternion.setFromUnitVectors(l.clone().sub(a).normalize(),elbow.clone().sub(a).normalize())
  let fore=new T.Quaternion().setFromUnitVectors(w.clone().sub(l).normalize(),target.clone().sub(elbow).normalize())
  joint('lowerarm01').quaternion.copy(q).invert().multiply(fore)
  let palm=rest('finger3-1').sub(w).normalize()
  let forward=V(-.92*i,.035,.38).normalize()
  let grip=new T.Quaternion().setFromUnitVectors(palm,forward)
  let across=rest('finger2-1').sub(rest('finger5-1')).applyQuaternion(grip).normalize()
  let twist=atan2(across.y,across.z)*i
  grip.premultiply(new T.Quaternion().setFromAxisAngle(forward,-twist))
  joint('wrist').quaternion.copy(fore).invert().multiply(grip)
 }
}
function travellerHat(hat,part,mat){
 mat.bumpMap=grainMap();mat.bumpScale=.0018
 let trim=part(hat,new T.TorusGeometry(.181,.003,8,90),0x3c291f,0,.091,-.004,'leather')
 trim.rotation.x=PI/2;trim.scale.y=1.09
 for(let j of [0,1,2]){
  let seam=part(hat,new T.TorusGeometry(.176-j*.005,.0013,6,90),0xa68a5d,0,.094,-.004,'stitch')
  seam.rotation.x=PI/2;seam.scale.y=1.09
 }
 const stitches=[]
 for(let j=0;j<72;j++){
  const a=2*PI*j/72
  const stitch=new T.BoxGeometry(.007,.0016,.0015)
  stitch.rotateY(-a-PI/2)
  stitch.translate(.17*cos(a),.095+.0008*cos(8*a),.185*sin(a)-.004)
  stitches.push(stitch)
 }
 part(hat,mergeGeometries(stitches),0xaa8057,0,0,0,'stitch')
 let crest=part(hat,new T.CylinderGeometry(.015,.015,.005,10),0xc99749,.068,.114,.115,'brass')
 crest.rotation.set(1.58,0,-.56)
}

// Conservative shoulder envelope in neck space, fitted once to the coat vertices.
function fitScarf(root,mesh){
 const p=root.children.find(m=>m.userData.tag==='coat').geometry.attributes.position
 const origin=V(...DATA.models[root.name].bones.neck01[0]),q=V()
 const top=new Float32Array(64*64).fill(-1)
 function cell(x,z){return clamp(floor(32+100*x),0,63)+64*clamp(floor(32+100*z),0,63)}
 for(let i=0;i<p.count;i++){
  q.fromBufferAttribute(p,i).sub(origin)
  if(abs(q.x)>.25||abs(q.z)>.26||q.y<-.22)continue
  let k=cell(q.x,q.z)
  top[k]=max(top[k],q.y)
 }
 // Dilate over holes in the sampled mesh, then soften the shoulder ridge.
 for(let pass=0;pass<8;pass++){
  const prev=top.slice()
  for(let x=1;x<63;x++)for(let z=1;z<63;z++){
   let k=x+64*z,a=prev[k],b=prev[k+1],c=prev[k-1],d=prev[k+64],e=prev[k-64]
   top[k]=pass<3?max(a,b,c,d,e):(4*a+b+c+d+e)/8
  }
 }
 const pos=mesh.geometry.attributes.position
 for(let i=0;i<pos.count;i++){
  q.fromBufferAttribute(pos,i)
  let k=cell(q.x,q.z),u=100*q.x-floor(100*q.x),v=100*q.z-floor(100*q.z)
  let surface=mix(mix(top[k],top[k+1],u),mix(top[k+64],top[k+65],u),v)
  // Smooth maximum keeps the original folds above the contact zone.
  let d=surface+.012-q.y
  pos.setY(i,q.y+.4*(d+hypot(d,.012)))
 }
 mesh.geometry.deleteAttribute('normal')
 mesh.geometry.computeVertexNormals()
}
// Project distal joints away from Riaksa's torso in its local frame.
function cradleContact(person,pet){
 const bones=person.userData.body.userData.bones
 pet.updateWorldMatrix(true,false)
 const center=V(0,.42,0),radii=V(.35,.36,.47)
 for(const side of ['.L','.R'])for(let i=1;i<=5;i++){
  let tip=bones['finger'+i+'-3'+side],pivot=tip.parent
  const point=pet.worldToLocal(tip.getWorldPosition(V())).sub(center).divide(radii)
  if(point.lengthSq()>=1)continue
  const target=pet.localToWorld(point.normalize().multiply(radii).add(center))
  const direction=pivot.worldToLocal(target).normalize()
  const correction=new T.Quaternion().setFromUnitVectors(tip.position.clone().normalize(),direction)
  pivot.quaternion.multiply(new T.Quaternion().slerp(correction,min(1,.55/max(.001,correction.angleTo(new T.Quaternion())))))
 }
}

const textiles=new Map()
function weaveNormal(kind){
 if(textiles.has(kind))return textiles.get(kind)
 const [nx,ny,strength]=({cotton:[16,16,18],canvas:[8,12,30],wool:[6,10,39]})[kind]
 const n=128,data=new Uint8Array(n*n*4)
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const a=2*PI*nx*i/n,b=2*PI*ny*j/n,k=(i+j*n)*4
  data[k]=128+strength*sin(a+(kind==='wool'?sin(b):0))*cos(b*.5)
  data[k+1]=128+strength*sin(b)*cos(a*.5)
  data[k+2]=251;data[k+3]=255
 }
 const tex=new T.DataTexture(data,n,n)
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(12,12)
 tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter
 tex.needsUpdate=true;textiles.set(kind,tex)
 return tex
}
function springKit(o,drag,rest){
 const state=o.userData
 const spring=state.spring??={angle:0,v:0,time:clock}
 const step=clamp(clock-spring.time,0,.033)
 spring.time=clock
 if(rest)spring.angle=spring.v=0
 spring.v+=step*(105*(drag-spring.angle)-16*spring.v)
 spring.angle+=step*spring.v
 state.sash.rotation.z=spring.angle
 state.bag.rotation.z=.12*spring.angle
 if(state.roll)state.roll.rotation.z=.24*spring.angle
}

// Two cuts per role. The original UVs and skin weights remain intact.
function cutGarment(o,role,alternate){
 const cuts={
  explorer:[[0,0,0,0],[.12,.008,.016,.043]],
  villager:[[.18,.016,.014,.065],[.31,.025,.01,.099]],
  vendor:[[.095,.021,.033,.081],[.24,.012,.041,.119]]
 }
 o.userData.mats.coat.userData.shape.value.fromArray(cuts[role][+alternate])
}
