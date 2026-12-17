// Evaluated Blender meshes. All surfaces have normalized weights, including the eyelids.
const textile={}
async function preloadTextures(){
 const loader=new T.TextureLoader()
 await Promise.all(Object.entries(DATA.maps).map(async ([name,b64])=>{
 let tex=await loader.loadAsync('data:image/webp;base64,'+b64);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;tex.wrapS=tex.wrapT=T.RepeatWrapping;textile[name]=tex;delete DATA.maps[name]
 }))
}
function humanLoad(key){
 let def=DATA.models[key],raw=gunzipSync(bytes(def.raw)),p=0,total=0
 function planes(Type,n,stride){
 let out=new Type(n*stride),dest=new Uint8Array(out.buffer),width=stride*Type.BYTES_PER_ELEMENT
 for(let j=0;j<width;j++)for(let k=j;k<dest.length;k+=width)dest[k]=raw[p++]
 return out
 }
 let entries=def.chunks.map(({n,t,tag,tex,mi,span})=>{
 let a=planes(Uint16Array,n,3),xyz=new Float32Array(a.length)
 for(let i=0;i<a.length;i++)xyz[i]=mi[i%3]+span[i%3]*(a[i]/65535)
 let geom=new T.BufferGeometry()
 geom.setAttribute('position',new T.BufferAttribute(xyz,3))
 for(let [k,Type,size,norm] of [['normal',Int8Array,3,true],['uv',Uint16Array,2,true],['skinIndex',Uint8Array,4,false],['skinWeight',Uint8Array,4,true]])geom.setAttribute(k,new T.BufferAttribute(planes(Type,n,size),size,norm))
 let ix=planes(Uint32Array,t*3,1)
 for(let j=1;j<ix.length;j++)ix[j]+=ix[j-1]
 geom.setIndex(new T.BufferAttribute(n>65535?ix:new Uint16Array(ix),1));geom.computeBoundingSphere()
 geom.name=key+' '+tag;total+=t;return {geom,col:tag,tex}
 })
 if(p!==raw.length||total!==def.triangles)throw Error('Geometri tidak lengkap '+key)
 geomBook.set(key,entries);return entries
}
function fabric(key,tag,tex){
 let alpha=['hair','brow','lash'].includes(tag)
 let mat=new T.MeshStandardMaterial({alphaToCoverage:alpha,map:textile[tex],color:tag=='hair'?key=='Suri'?0xb0a599:0x422f29:tag=='skin'?0xf7d8bb:tag=='coat'?key=='Suri'?0xe0be85:0xaab8c1:0xffffff,roughness:tag=='eyes'?.09:tag==='skin'?.57:tag==='hair'?.48:.8,alphaTest:alpha?tag==='hair'?.16:.08:0,side:alpha||tag=='coat'?T.DoubleSide:T.FrontSide})
 if(key==='Aruna'&&tag==='eyes'){
  mat=new T.MeshPhysicalMaterial({map:mat.map,color:mat.color})
  mat.clearcoat=1;mat.clearcoatRoughness=.057;mat.ior=1.376
  mat.onBeforeCompile=sh=>{
   sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 gaze=normalize(vViewPosition);
    float rim=pow(1.-max(0.,dot(normal,gaze)),3.);
    outgoingLight+=vec3(.43,.64,.77)*(.14*rim+.36*pow(max(0.,dot(normal,normalize(vec3(-.32,.36,.88)))),84.));
    #include <opaque_fragment>`)
  }
 }
 mat.name=tag
 if(tag==='skin'||tag==='coat'||tag==='hair'){
 let cap=mat.userData.cap={value:0}
 let param=mat.userData.shape={value:new T.Vector4(0,0,0,0)}
 let pal=mat.userData.tint={value:C(0xffffff)},pants=mat.userData.pants={value:C(0xb9aca3)}
 mat.customProgramCacheKey=()=>key+tag
 mat.onBeforeCompile=sh=>{
 sh.uniforms.capFit=cap;sh.uniforms.bend=param;sh.uniforms.tint=pal;sh.uniforms.pants=pants
 sh.vertexShader='uniform float capFit; uniform vec4 bend; varying vec3 rest;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 rest=position;
 ${tag==='skin'?`
 vec3 q=position-vec3(0.,1.63,.14);
 float mask=1.-smoothstep(.02,.13,length(q));
 transformed.x+=q.x*mask*(bend.x*(1.-smoothstep(-.09,-.016,q.y))+bend.y*exp(-pow(abs(q.y+.026)*38.,2.)));
 transformed.z+=bend.z*.032*exp(-dot(q.xy+vec2(0.,.035),q.xy+vec2(0.,.035))*3740.)*mask;
 transformed.x+=bend.w*q.x*exp(-pow(abs(q.y+.067)*74.,2.))*mask;
 `:tag==='hair'?`
 float tail=(1.-smoothstep(-.13,.002,position.z))*(1.-smoothstep(1.53,1.71,position.y));
 transformed.y+=(1.66-position.y)*bend.x*tail;
 transformed.z+=tail*bend.y;
 transformed.x+=bend.z*tail;
 transformed.xz*=1.+bend.w*smoothstep(1.54,1.69,position.y);
 vec3 local=(transformed-vec3(0.,1.686,.043))/vec3(.109,.105,.124);
 float pressure=capFit*smoothstep(1.625,1.682,transformed.y);
 transformed=mix(transformed,vec3(0.,1.686,.043)+local/max(1.,length(local))*vec3(.109,.105,.124),pressure);
 `:tag==='coat'?`
 // Width at hem, sleeve volume, wrap depth and hem drop, in bind space.
 float waist=1.-smoothstep(.085,.18,abs(position.y-.975));
 float sleeve=smoothstep(.17,.31,abs(position.x))*smoothstep(1.01,1.27,position.y);
 float skirt=waist*(1.-smoothstep(.15,.24,abs(position.x)));
 transformed.x+=bend.x*skirt*position.x+bend.y*sleeve*sign(position.x);
 transformed.z+=bend.z*skirt*smoothstep(.015,.11,position.z);
 transformed.y-=bend.w*skirt;
 `:''}
 `)
 if(tag==='coat'){sh.uniforms.damp=dampness;sh.uniforms.threads={value:grainMap()};sh.fragmentShader='varying vec3 rest;uniform float damp;uniform sampler2D threads;uniform vec3 tint,pants;\n'+sh.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
 float top=smoothstep(.872,.942,rest.y);
 float lum=dot(diffuseColor.rgb,vec3(.22,.53,.25));
 vec3 pigment=mix(pants,tint,top);
 float seam=smoothstep(.904,.91,rest.y)*(1.-smoothstep(.928,.932,rest.y));
 float fibre=texture2D(threads,rest.xy*4.+rest.z*1.27).r;
 float wear=smoothstep(.26,.49,abs(rest.x))*smoothstep(.88,1.18,rest.y);
 diffuseColor.rgb=lum*mix(pigment*3.45,vec3(.45,.29,.19),seam)*(.76+.5*fibre+.34*wear)*(1.-.25*damp);
 `).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor-=.32*damp;')}
 if(tag==='hair')sh.fragmentShader='varying vec3 rest;\n'+sh.fragmentShader.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
 float locks=rest.x*1700.+300.*rest.y+sin(rest.y*8.)*61.+(rest.z-.12)*1260.;
 float strands=.25*sin(locks)+.196*sin(1.48*locks)+.08*sin(locks*3.14);
 diffuseColor.rgb*=.85+strands;
 roughnessFactor+=.13*strands;
 `)
 if(tag==='skin'&&key==='Aruna')sh.fragmentShader=sh.fragmentShader.replace('#include <lights_fragment_end>',`
  #include <lights_fragment_end>
  #if NUM_DIR_LIGHTS > 0
   float ndl=dot(normal,directionalLights[0].direction);
   float wrapSkin=max(0.,(ndl+.34)/1.34)-max(0.,ndl);
   reflectedLight.directDiffuse+=diffuseColor.rgb*directionalLights[0].color*vec3(.21,.089,.055)*wrapSkin;
  #endif`)
 if(tag==='skin')sh.fragmentShader='varying vec3 rest;\n'+sh.fragmentShader.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
 float skinGrain=fract(sin(dot(floor(rest*3100.),vec3(41.32,71.1,92.9)))*4577.2);
 roughnessFactor+=.08*(skinGrain-.5)-.07*smoothstep(.12,.18,rest.z);
 `)
 }
 }
 return mat
}
function bindModel(key){
 let def=DATA.models[key],root=new T.Group(),bones={},mats={},human=!!def.human
 for(let name in def.bones){let b=bones[name]=new T.Bone();b.name=name}
 for(let [name,[pos,parent]] of Object.entries(def.bones)){
 let b=bones[name];b.position.fromArray(pos)
 if(parent)b.position.sub(V().fromArray(def.bones[parent][0]))
 ;(bones[parent]||root).add(b);b.userData={q:b.quaternion.clone(),pos:b.position.clone()}
 }
 root.updateMatrixWorld(true)
 let skeleton=new T.Skeleton(Object.values(bones))
 for(let {col,geom,tex,color} of [...denseLoad(key),...(surfaces.get(key)||[])]){
 let mat=mats[col]||(mats[col]=color?membrane(key,color):human?fabric(key,col.startsWith('hair')?'hair':col,tex):silk('#'+def.palette[col],col))
 if(!human&&!color)mat.roughness=col=='jet'?.09:key=='Riaksa'?.34:col=='rock'?.62:.55
 let mesh=new T.SkinnedMesh(geom,mat);mesh.boundingSphere=geom.boundingSphere.clone();mesh.boundingSphere.radius+=.62;mesh.name=geom.name;mesh.userData.tag=col;if(col==='hairPony'||col==='hairShort')mesh.visible=false;mesh.userData.private=true;mesh.bind(skeleton);root.add(mesh)
 }
 root.name=key;root.userData={bones,mats,human,skeleton}
 if(human){
  const city=A.id===7||A.id===17
  const role=key==='Aruna'?'explorer':key==='Suri'||!city?'villager':'vendor'
  cutGarment(root,role,role==='villager'?key==='Suri':A.id===17)
  outdoorKit(root);mats.eyes.roughness=.14;if(mats.lash)mats.lash.color.set(0x644c3f)}
 return observeDraw(root,key)
}
function outdoorKit(root){
 let {bones,mats}=root.userData,scale=DATA.models[root.name].height/1.75
 function part(group,geo,col,x,y,z,label){
 let mat=mats[label]||(mats[label]=new T.MeshStandardMaterial({color:col,roughness:label==='brass'?.29:.8,metalness:label==='brass'?.62:0}))
 let ob=new T.Mesh(geo,mat);ob.userData={own:true,private:true};ob.position.set(x,y,z);group.add(ob);return ob
 }
 let bag=new T.Group(),hat=new T.Group(),neck=new T.Group()
 root.userData.bag=bag;root.userData.hat=hat
 bones.spine01.add(bag);bones.head.add(hat);bones.neck01.add(neck)
 for(let k of [bag,hat,neck])k.scale.setScalar(scale)
 let scarf=root.name==='Nara'?0x624834:root.name==='Aruna'?0x92422b:0x38514f
 fieldKit(root,bag,neck,part,path,scarf)
 let top=part(hat,new T.SphereGeometry(.119,64,36,0,2*PI,0,PI*.5),0x736045,0,.089,-.006,'cap')
 top.scale.set(1,.88,1.17)
 let brim=part(hat,new T.CylinderGeometry(.181,.184,.009,84),0x736045,0,.09,-.004,'cap');brim.scale.z=1.09
 part(hat,new T.CylinderGeometry(.119,.121,.021,76),0x382016,0,.102,-.005,'leather').scale.z=1.17
 travellerHat(hat,part,mats.cap);hat.rotation.z=-.055;hat.rotation.x=-.035;hat.visible=false
 function path(ctrl,r,col,label){
 let curve=new T.CatmullRomCurve3(ctrl.map(a=>V(...a)))
 return part(bag,new T.TubeGeometry(curve,36,r,12,false),col,0,0,0,label)
 }
 bag.visible=root.name==='Aruna'
 for(let i of [-1,1]){
 let vec=[[.086*i,-.215,-.18],[.119*i,.08,-.131],[.116*i,.141,-.026],[.128*i,.118,.063],[.13*i,.014,.133],[.138*i,-.117,.123],[.154*i,-.202,.023],[.119*i,-.207,-.162]]
 path(vec,.019,0x614832,'bag')
 path(vec.map(([x,y,z])=>[x+i*.012,y+.007,z+.011]),.0024,0xbf9960,'thread')
 part(bag,new T.TorusGeometry(.021,.0035,10,36),0xb38e53,.13*i,-.016,.153,'brass').scale.set(1,.74,1)
 }
 let pin=part(neck,new T.CylinderGeometry(.013,.012,.01,36),0xd4ac6a,0,-.089,.108,'brass');pin.rotation.x=1.45
}
function tailor(o,a){
 let {mats:m,hat,bag}=o.userData
 cutGarment(o,'explorer',!a.pack)
 o.scale.set(a.body,a.height,1)
 m.skin.color.set(a.skin).lerp(C(0xffffff),.2)
 m.skin.userData.shape.value.set(.8*(a.jaw-1),.6*(a.cheek-1),a.nose-1,a.lip-1)
 for(let mesh of o.children)if(mesh.userData.tag?.startsWith('hair')){
 mesh.visible=mesh.userData.tag===['hair','hairShort','hairPony'][a.style];if(mesh.visible)o.userData.hair=mesh.material
 }
 for(let i of [0,1])m['strand'+i].color.set(a.hair).lerp(C(0xad8259),i?.135:.028)
 let hair=o.userData.hair||m.hair
 hair.color.set(a.hair).lerp(C(0x8f7657),.064)
 hair.userData.shape.value.set(1-a.length,0,0,.16*(a.texture-1))
 hair.roughness=.68+.5*(a.texture-1)
 m.coat.userData.tint.value.set(a.coat).lerp(C(a.shirt),.089)
 m.coat.userData.pants.value.set(a.pants)
 m.eyes.color.set(a.iris).lerp(C(0xffffff),.55)
 m.scarf.color.set(a.scarf);m.bag.color.set(a.bag);m.boot.color.set(a.boot).lerp(C(0xffffff),.18)
 hair.userData.cap.value=a.hat?1:0
 o.userData.locks.scale.y=a.hat?.6:1
 hat.visible=!!a.hat;bag.visible=!!a.pack
 size(o,'head',1+.42*(a.head-1))
 for(let h of ['.L','.R']){
 size(o,'eye'+h,1+(a.eye-1)*.41)
 let b=o.userData.bones['oculi01'+h];b.position.y=b.userData.pos.y+a.brow*.014
 b=o.userData.bones['risorius02'+h];b.position.y=b.userData.pos.y+a.smile*.013
 }
}
function humanMotion(root,x,z,y,dir,speed,t,duck,br,action){
 let o=root.userData.body,move=min(speed/3.4,1),bob=sin(t),w=atan2(wind.x,wind.z)-dir,b=o.userData.bones
 let air=root===avatar3&&player.lift>0,rest=isStudio(),blink=rest&&!movingModel?0:max(0,1-abs(sim%4.36-.18)*11)
 o.rotation.set(0,0,0);o.position.y=.022+(.013+.021*abs(bob))*move-(duck?.175:0)-.055*br
 pose(o,'spine04',.12*move+(duck?.38:0)-.17*br*cos(w),-.069*bob*move,-br*sin(w)*.18)
 pose(o,'spine02',.009*sin(sim*2.55),.04*move*cos(t),0)
 pose(o,'head',.16*br-.06*move-.11*(duck?1:0),.08*sin(sim*.78),.016*cos(sim*.85))
 pose(o,'jaw',root===npc?.32*lip:0)
 let hair=(o.userData.hair||o.userData.mats.hair).userData.shape.value;hair.z=rest?0:clamp(wind.x*.0014+.014*bob*move,-.06,.06)
 for(let i of [-1,1]){
 let h=i>0?'.L':'.R',s=bob*i*move
 let stride=air?(i>0?-.52:.25):s*.54,flex=air?(i>0?.9:.3):max(0,-s)*.88
 pose(o,'upperleg01'+h,stride-(duck?.74:0)-br*.25,0,-i*(.076-br*.23))
 pose(o,'lowerleg01'+h,flex+(duck?1.28:0)+br*.54)
 pose(o,'foot'+h,-.44*stride-.57*flex-(duck?.49:0)-br*.17,0,.054*i)
 let swing=action==='swim'?-1.46+sin(t+i)*1.38:action=='aim'&&i>0?-1.39:action=='throw'&&i>0?-2.12:-.47*s-.47*br
 pose(o,'upperarm01'+h,swing+.08,0,-i*(.565-.1*move-.23*br))
 pose(o,'lowerarm01'+h,.42-abs(s)*.5-br*(i>0?1.62:.33),0,i>0?-br*.66:0)
 pose(o,'wrist'+h,-.14,-.015*i,-.038*i)
 for(let f=1;f<=5;f++)for(let n=1;n<=3;n++)pose(o,'finger'+f+'-'+n+h,-.08-.033*f,-.039*i,-.041*i)
 pose(o,'orbicularis03'+h,blink*.62);pose(o,'orbicularis04'+h,-.33*blink)
 pose(o,'eye'+h,.026*cos(sim),.055*sin(sim*1.2))
 }
 if(mode==='title'&&root===avatar3)cradle(o)
 let drag=rest?0:clamp(.011*wind.speed*sin(w)+.04*move*sin(t-.7),-.32,.32)
 springKit(o,drag,rest)
 o.userData.sash.rotation.x=rest?0:-.018*wind.speed
 o.userData.locks.rotation.z=-.45*drag
 if(action==='swim'){o.rotation.x=1.23;o.position.y=.02}
 if(action==='sleep'){o.rotation.x=-PI/2;o.position.y=.28}
 if(root===avatar3&&hand?.visible)for(let child of hand.children){if(child.material.name==='skin')child.material.color.set(g.avatar.skin);if(child.material.name==='coat')child.material.color.set(g.avatar.coat)}
 root.userData.shadow.position.y=.027+floorAt(x,z)-y
}
function rippleRig(o,t,move,act){
 let bs=o.userData.bones
 if(!bs)return
 let idx=0
 for(let k in bs){
 let b=bs[k],wave=t===0?0:sin(t*4+idx++*.44)
 if(k.startsWith('gill.'))b.rotation.z=.044*wave
 else if(k.startsWith('plate.'))b.rotation.x=(.079+.14*act)*wave
 else if(k.startsWith('tail.'))b.rotation.y=.049*wave
 else if(k.startsWith('antenna.'))b.rotation.z=.016*wave
 else if(k.startsWith('wing.')||k.startsWith('tip.'))b.rotation.x=.065*wave+act*.25
 else if(k.includes('digit'))b.rotation.x=(.035+.19*move)*wave
 else if(k.includes('bend')||k.includes('paw'))b.rotation.x=.39*move*wave
 else if(k.startsWith('mid'))b.rotation.x=.18*move*wave
 }
 if(o.name==='Ranggas'){
  let fire=o.userData.mats.hot
  if(!isStudio()&&act>0||isStudio()){
   fire.emissive.set(0xff5819);fire.emissiveIntensity=.23+act*2.1
  }
 }
 if(o.name==='Sembilu'){
  for(let i of [-1,1]){
   let h=i>0?'R':'L',stride=sin(t*8)*i*move
   pose(o,'arm'+h,-.19*stride-.35*act);pose(o,'mid'+h,.24*stride);pose(o,'leg'+h,-.21*stride)
  }
 }
 pose(o,'chest',.019*sin(3*t)+.09*act);pose(o,'head',-.095*act,.07*sin(1.7*t));pose(o,'mouth',.08*act+max(0,.027*sin(2.6*t)))
}
