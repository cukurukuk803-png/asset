import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
// The extra GLBs share the rest axes and names of the main armature.
// Blender writes the joints in traversal order, not in vertex group order.
const surfaces=new Map(),dampness={value:0}
async function loadSurfaces(){
 const loader=new GLTFLoader()
 await Promise.all(Object.values(DATA.models).filter(d=>d.glb).map(async def=>{
  let doc=await loader.parseAsync(gunzipSync(bytes(def.glb)).buffer,'')
  delete def.glb
  const joints=Object.keys(def.bones),entries=[]
  doc.scene.updateMatrixWorld(true)
  doc.scene.traverse(m=>{
   if(!m.isSkinnedMesh)return
   const geom=m.geometry,ix=geom.attributes.skinIndex,wt=geom.attributes.skinWeight
   const lookup=m.skeleton.bones.map(b=>joints.indexOf(b.userData.name||b.name))
   const indices=new Uint8Array(ix.count*4),weights=new Uint8Array(ix.count*4)
   for(let i=0;i<ix.count;i++){
    let sum=0,best=0
    for(let j=0;j<4;j++){
     let v=lookup[ix.getComponent(i,j)],p=wt.getComponent(i,j)
     if(v<0||!Number.isFinite(p))throw Error('Sendi '+def.name)
     if(p>wt.getComponent(i,best))best=j
     indices[4*i+j]=v;sum+=weights[4*i+j]=round(p*255)
    }
    weights[4*i+best]+=255-sum
   }
   geom.setAttribute('skinIndex',new T.BufferAttribute(indices,4))
   geom.setAttribute('skinWeight',new T.BufferAttribute(weights,4,true))
   geom.applyMatrix4(m.matrixWorld);geom.computeBoundingSphere()
   entries.push({geom,col:'membrane',color:m.material.color.clone()})
  })
  if(entries.reduce((s,e)=>s+e.geom.index.count/3,def.triangles)!==def.activeTri)throw Error('Permukaan '+def.name)
  surfaces.set(def.name,entries)
 }))
}
function membrane(key,color){
 let skin=new T.MeshStandardMaterial({color,side:T.DoubleSide,roughness:key==='Riaksa'?.24:.53})
 skin.customProgramCacheKey=()=>key+'-fan'
 skin.onBeforeCompile=sh=>{
  sh.vertexShader='varying vec2 fan;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfan=uv;')
  sh.fragmentShader='varying vec2 fan;\n'+sh.fragmentShader.replace('#include <color_fragment>',`
  float x=abs(fan.x-.5), y=fan.y;
  float ribs=pow(.5+.5*cos((y-.45*x+.022*sin(27.*x))*115.),18.);
  float rim=smoothstep(.84,1.,y);
  ${key==='Riaksa'?`diffuseColor.rgb=mix(diffuseColor.rgb*vec3(.16,.48,.52),vec3(.15,.91,.67),y*y);
  diffuseColor.rgb+=vec3(.46,.25,.082)*(rim+.33*ribs); `:key==='Sembilu'?`
  diffuseColor.rgb*=.58+.28*ribs+.37*y;
  diffuseColor.rgb+=vec3(.19,.16,.014)*(smoothstep(.46,.5,x)+exp(-x*66.));`:`
  diffuseColor.rgb*=.44+.32*ribs+.42*y;
  diffuseColor.rgb+=vec3(.27,.063,.003)*rim;`}
  `)
 }
 return skin
}
// Small, tileable multiscale pigment/height field, generated once for all materials.
let noiseMap
function grainMap(){
 if(noiseMap)return noiseMap
 const size=512,pixels=new Uint8Array(size*size),r=rng(92161)
 for(let n=4;n<=size;n*=2){
  let field=Float32Array.from({length:n*n},r)
  for(let j=0,k=0;j<size;j++)for(let i=0;i<size;i++,k++){
   let x=i*n/size,y=j*n/size,a=floor(x),b=floor(y)
   let sample=d=>mix(field[(d%n)*n+a],field[(d%n)*n+(a+1)%n],x-a)
   pixels[k]+=round(31*mix(sample(b),sample(b+1),y-b))
  }
 }
 noiseMap=new T.DataTexture(pixels,size,size,T.RedFormat)
 noiseMap.wrapS=noiseMap.wrapT=T.RepeatWrapping
 noiseMap.magFilter=T.LinearFilter;noiseMap.minFilter=T.LinearMipmapLinearFilter;noiseMap.generateMipmaps=true;noiseMap.needsUpdate=true
 return noiseMap
}
function animalFinish(mat,tag){
 const type=/jet|eye|iris/.test(tag)?'eye':/blue|petrol|deep|teal/.test(tag)?'blue':tag
 mat.customProgramCacheKey=()=>'skin-'+type
 mat.onBeforeCompile=sh=>{
  surfaceShader(sh);sh.uniforms.pores={value:grainMap()};sh.uniforms.damp=dampness
  sh.vertexShader='varying vec3 localSkin;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlocalSkin=position;')
  sh.fragmentShader='varying vec3 localSkin;uniform sampler2D pores;uniform float damp;\n'+sh.fragmentShader.replace('#include <roughnessmap_fragment>',`
  #include <roughnessmap_fragment>
  vec3 p=localSkin;
  vec2 u=vec2(p.z+.51*p.x,p.y+.4*p.x);
  float layer=texture2D(pores,u*.79).r;
  float grain=texture2D(pores,u*2.7).r;
  ${type==='eye'?`roughnessFactor=.105;`:`
  roughnessFactor=clamp(roughnessFactor+.37*(grain-.49)-.18*damp,.18,.88);
  diffuseColor.rgb*=clamp(.37+layer*1.22+.34*(grain-.46),.46,1.36)*(1.-.13*damp);
  ${type==='blue'?`
  float speckle=smoothstep(.59,.70,grain+.38*(layer-.5));
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.135,.73,.49),speckle*smoothstep(.17,.42,p.y));
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.68,.54,.25),.78*(1.-smoothstep(.13,.247,p.y+.04*layer))); `:type==='fur'||type==='plume'||type==='scale'?`
  float streak=texture2D(pores,u*vec2(.72,4.)).r;
  diffuseColor.rgb*=.39+1.26*streak;
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.31,.17),.49*(1.-smoothstep(-.34,-.03,p.y+.16*(layer-.5))));
  `:''}`}
  `)
  if(type==='eye')sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 skyRay=reflect(-normalize(vViewPosition),normal);
   outgoingLight+=vec3(.14,.24,.28)*smoothstep(.28,.78,skyRay.y)+vec3(.94,.88,.74)*pow(max(0.,dot(skyRay,normalize(vec3(-.5,.7,.47)))),60.);
   #include <opaque_fragment>`)
 }
}
