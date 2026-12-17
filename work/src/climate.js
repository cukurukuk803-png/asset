const coast={value:new T.Vector2()},shallows={value:null},tideMark={value:0}
function shoreMap(){
 const n=192
 if(!shallows.value){
  let map=new T.DataTexture(new Uint8Array(n*n),n,n,T.RedFormat)
  map.magFilter=map.minFilter=T.LinearFilter
  shallows.value=map
 }
 let data=shallows.value.image.data
 coast.value.set(A.x,-A.z)
 for(let j=0,k=0;j<n;j++)for(let i=0;i<n;i++){
  let x=(i+.5-n/2)*.45,z=(n/2-j-.5)*.45
  let deck=A.id===4&&(abs(x)<4&&z<14&&z>-10||abs(z)<2&&abs(x)<16)
  data[k++]=round(255*clamp((water()-ground(A.x+x,A.z+z,A)+.31)/3.2+(deck?.46:0)))
 }
 shallows.value.needsUpdate=true
}
const seaSurface=`
 varying vec3 v;
 uniform vec3 edge,sun,zen;
 uniform vec2 wind,coast;
 uniform sampler2D pores,depthField;
 uniform float time,light,wet;
 void main(){
  vec2 local=v.xz-coast;
  vec2 uv=local-wind*.031;
  vec2 flow=vec2(.021,-.016)*time;
  vec2 p=uv*vec2(.095,.26);
  float a=texture2D(pores,p+flow).r;
  float b=texture2D(pores,p.yx*.47-flow+a*.066).r;
  float h=a*.62+b*.38;
  vec3 n=normalize(vec3((a-.488)*.73,1.,(b-.485)*.98));
  vec3 d=normalize(cameraPosition-v),r=reflect(-d,n);
  vec3 bend=refract(-d,n,.7519);
  vec2 uvDepth=local/86.4+.5+.014*bend.xz/max(.35,-bend.y)+.012*(h-.485);
  float depth=mix(texture2D(depthField,uvDepth).r,1.,smoothstep(36.,43.,max(abs(local.x),abs(local.y))));
  float shine=pow(max(0.,dot(sun,r)),285.);
  vec3 col=mix(vec3(.105,.37,.315),vec3(.006,.088,.116),smoothstep(.11,.89,depth+h*.16));
  col*=.42+h*1.24;
  vec3 skyColor=mix(edge,zen,smoothstep(.02,.91,r.y));
  float fresnel=.044+.90*pow(1.-max(.0,dot(d,n)),3.8);
  col=mix(col,skyColor,fresnel*(1.-.37*wet));
  col+=vec3(1.,.81,.48)*(shine*2.+.13*pow(max(0.,dot(sun,r)),28.));
  float foam=1.-smoothstep(.185,.23,depth+.072*sin(time*1.9+8.*a)+.18*(b-.5));
  col=mix(col,vec3(.74,.85,.8),foam*smoothstep(.31,.64,a));
  col+=wet*.14*smoothstep(.955,1.,sin(51.*length(fract(uv+floor(uv)*.23)-.5)-time*11.));
  col*=.16+light*.84;
  gl_FragColor=vec4(mix(col,edge,smoothstep(44.,270.,distance(v,cameraPosition))),1.);
  #include <colorspace_fragment>
 }`
function patina(mat,kind){
 const old=mat.onBeforeCompile
 mat.customProgramCacheKey=()=>'weathered-'+kind
 mat.onBeforeCompile=sh=>{
  old.call(mat,sh)
  Object.assign(sh.uniforms,{pores:{value:grainMap()},damp:dampness,tideMark,coast})
  sh.vertexShader='varying vec3 patchPos,sitePos;\n'+sh.vertexShader.replace('#include <project_vertex>',`
  patchPos=position;
  vec4 placed=vec4(transformed,1.);
  #ifdef USE_INSTANCING
   placed=instanceMatrix*placed;
  #endif
  sitePos=(modelMatrix*placed).xyz;
  #include <project_vertex>`)
  sh.fragmentShader='uniform sampler2D pores;uniform vec2 coast;uniform float damp,tideMark;varying vec3 patchPos,sitePos;\n'+sh.fragmentShader.replace('#include <color_fragment>',`
  #include <color_fragment>
  vec2 local=sitePos.xz-coast;
  vec2 uv=local+vec2(.46,.71)*sitePos.y;
  float rough=texture2D(pores,uv*.235).r;
  float wash=texture2D(pores,uv*.029).r;
  float fleck=texture2D(pores,uv*1.75).r;
  float waterline=1.-smoothstep(.05,.35,sitePos.y-tideMark+.19*rough);
  float soak=max(damp,waterline);
  ${kind==='board'?`
   vec2 tree=vec2(patchPos.x*.72,patchPos.z*2.22)+wash*.074+rough*.017;
   float wood=texture2D(pores,tree+floor(local.y*2.)*.13).r;
   float stain=.20+.71*wood+.42*wash+.2*rough;
   float cut=1.-smoothstep(.19,.33,wood+.08*fleck);
   vec2 post=vec2(abs(local.x)-3.79,mod(local.y+1.875,3.75)-1.875);
   float shadow=1.-.79*exp(-dot(post,post)*3.2);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.24,.206,.16),.14+.29*wash);
   diffuseColor.rgb*=shadow*clamp(stain*stain-cut-.14,.15,1.32);
  `:kind==='land'?`
   float grit=smoothstep(.29,.41,rough*.61+fleck*.39);
   diffuseColor.rgb*=clamp((rough+.54*wash+.5*fleck)*grit+.19,.21,1.39);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.085,.063,.041),.43*smoothstep(.48,.73,wash));
  `:`
   float split=texture2D(pores,uv*vec2(1.71,.27)).r;
   diffuseColor.rgb*=clamp((split*.87+rough*.78+wash*.78)-.38,.25,1.23);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.039,.056,.049),waterline*.44);
  `}
  diffuseColor.rgb*=1.-soak*(.55-.36*rough);
  `)
  if(mat.isMeshStandardMaterial)sh.fragmentShader=sh.fragmentShader.replace('#include <roughnessmap_fragment>',`
   #include <roughnessmap_fragment>
   roughnessFactor=clamp(roughnessFactor+.41*(rough-.48)-soak*.43,.18,.9);`)
 }
 return mat
}
// Layered flame sheets share a noise field, with a separate soft plume and ascending sparks.
function fire(x,z,r){
 let root=new T.Group();world.add(root);root.position.copy(home(x,z));root.scale.setScalar(.69+.7*r())
 fires.push(root)
 const mat=new T.ShaderMaterial({
  side:T.DoubleSide,depthWrite:false,transparent:true,forceSinglePass:true,
  uniforms:{air:gustUniform,seed:{value:r()*37},pores:{value:grainMap()}},
  vertexShader:`uniform vec3 air;uniform float seed;varying vec2 p;varying float age;
   void main(){
    age=air.y+seed;p=uv;
    vec3 q=position;
    float y=uv.y;
    q.y=y*5.8;
    q.x*=.19+.66*y;
    q.x+=.18*y*sin(age*3.+8.*y);
    vec4 pos=modelMatrix*vec4(q,1.);
    pos.xz+=air.xz*y*(.09+.38*y);
    gl_Position=projectionMatrix*viewMatrix*pos;
   }`,
  fragmentShader:`uniform sampler2D pores;varying vec2 p;varying float age;
   void main(){
    float y=p.y, t=age*.42;
    float a=texture2D(pores,vec2(p.x*.53,y-t*.55)).r;
    float b=texture2D(pores,vec2(p.x*.17+1.3*a*.11,y*.57-t*.72)).r;
    float x=abs(2.*p.x-1.+(a-.48)*.92);
    float feather=1.-smoothstep(.61,1.,abs(p.x*2.-1.));
    float heat=1.17-1.9*y-x*1.12+(a+b-1.)*1.65;
    vec3 flame=mix(vec3(1.,.068,.001),vec3(1.,.69,.056),smoothstep(.11,.72,heat));
    flame+=vec3(1.,.84,.55)*smoothstep(.69,1.24,heat);
    float smoke=(1.-smoothstep(.18,.92,x))*smoothstep(.15,.45,y)*(1.-smoothstep(.63,1.,y))*smoothstep(.29,.66,b)*.59;
    float f=smoothstep(-.1,.19,heat)*(1.-smoothstep(.38,.69,y));
    vec3 ash=mix(vec3(.038,.029,.028),vec3(.23,.186,.166),b*y);
    gl_FragColor=vec4(mix(ash,flame,f),feather*max(f,smoke));
    #include <colorspace_fragment>
   }`
 })
 for(let i=0;i<3;i++){
  let sheet=new T.Mesh(new T.PlaneGeometry(6,1,1,30),mat)
  sheet.rotation.y=i*PI/3+r()*.21;sheet.userData={own:true,private:i===0}
  sheet.frustumCulled=false;root.add(sheet)
 }
 let g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(new Float32Array(3*32),3))
 let points=new T.Points(g,new T.PointsMaterial({color:0xffab39,size:.042,transparent:true,depthWrite:false}))
 points.userData={own:true,private:true};points.frustumCulled=false;root.add(points)
}
function blowFires(t){
 let nearest=null,best=Infinity
 for(let [i,o] of fires.entries()){
  let a=o.children[3].geometry.attributes.position
  for(let j=0;j<a.count;j++){
   let u=(t*(.28+.31*hash(j))+hash(i,j))%1
   let y=.18+u*(2+hash(j,i)*2.54)
   a.setXYZ(j,wind.x*y*.052+.46*sin(i+j*4+u*4),y,-wind.z*y*.052+.38*cos(j*3+u*4))
  }
  a.needsUpdate=true
  let d=o.position.distanceToSquared(cam.position)
  if(d<best){nearest=o;best=d}
 }
 if(nearest)fireLight.position.copy(nearest.position).y+=1.3
}
