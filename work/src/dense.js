// Rebuild the same ring topology as Blender and attach normalized weights to the animated surfaces.
const geomBook=new Map(),wildForms=new Map(),materialBook=new Map()
let counters={},shown={},inspectView=false,studio=null,heroTitle=null,photoAngle=0,photoScale=1,photoModel=0,photoDirty=true,meshFrame=0,heroLight,rimLight,studioLight
function indexedSurface(xyz,index,colors,uv=null){
 let m=new T.BufferGeometry()
 m.setAttribute('position',new T.BufferAttribute(xyz,3));m.setIndex(new T.BufferAttribute(index,1))
 if(colors)m.setAttribute('color',new T.BufferAttribute(colors,3,true))
 if(uv)m.setAttribute('uv',new T.BufferAttribute(uv,2,true))
 m.computeVertexNormals()
 const n=m.attributes.normal;let packed=new Int16Array(n.array.length)
 for(let i=0;i<n.array.length;i++)packed[i]=round(n.array[i]*32767)
 m.setAttribute('normal',new T.BufferAttribute(packed,3,true));m.computeBoundingSphere();return m
}
function rings(n,base,out,i){
 let m=n*2,end=base+(n-1)*m+1
 for(let j=0;j<m;j++){
 let t=(j+1)%m
 out[i++]=base;out[i++]=base+t+1;out[i++]=base+j+1
 out[i++]=end-m+j;out[i++]=end-m+t;out[i++]=end
 }
 for(let r=0;r<n-2;r++)for(let j=0;j<m;j++){
 let q=base+1+r*m+j,a=j===m-1?q+1-m:q+1
 out[i++]=q;out[i++]=a;out[i++]=a+m
 out[i++]=q;out[i++]=a+m;out[i++]=q+m
 }
 return i
}
function denseLoad(key){
 if(geomBook.has(key))return geomBook.get(key)
 if(DATA.models[key].human)return humanLoad(key)
 let def=DATA.models[key],{count:N,bones,chunks}=def,src=gunzipSync(bytes(def.raw)),groups=new Map(),offset=0
 for(let [bn,col,n,mi,span,h] of chunks){
 let count=h?(n+1)*(h+1):2*n*(n-1)+2,tri=h?n*h*2:4*n*(n-1)
 let id=col
 if(!groups.has(id))groups.set(id,{bn,col,v:0,tri:0,chunks:[]})
 let item=groups.get(id)
 item.v+=count;item.tri+=tri;item.chunks.push({bn,n,h,mi,span,count,offset});offset+=count
 }
 if(offset!==N||src.length!==N*(bones?7:6))throw Error('Data geometri '+key+' rusak')
 let entries=[],tri=0
 for(let {bn,col,v,tri:t,chunks:patches} of groups.values()){
 let xyz=new Float32Array(v*3),idx=v>65535?new Uint32Array(3*t):new Uint16Array(3*t),tint=bones?new Uint8Array(v*3):null
 let uv=bones?new Uint16Array(v*2):null,base=0,i=0,center=[0,0,0],joints=bones?Object.keys(bones):null,si=bones?new Uint8Array(v*4):null,sw=bones?new Uint8Array(v*4):null
 for(let {bn,n,h,mi,span,count,offset} of patches){
 for(let c=0;c<3;c++){
 let prev=0;for(let j=0;j<count;j++){
 let k=offset+j+c*N;prev=(prev+src[k]+256*src[k+3*N])&65535
 xyz[(j+base)*3+c]=(mi[c]-center[c])+span[c]*(prev/65535)
 }}
 if(h){
 for(let row=0;row<h;row++)for(let x=0;x<n;x++){
 let a=base+row*(n+1)+x,e=a+n+1
 idx[i++]=a;idx[i++]=a+1;idx[i++]=e+1;idx[i++]=a;idx[i++]=e+1;idx[i++]=e
 }
 }else{
 let bi=joints.indexOf(bn),pi=joints.indexOf(bones[bn][1])
 for(let j=0;j<count;j++){
 let ix=(j+base)*4;si[ix]=bi;sw[ix]=255
 if(pi>=0&&/gill|tail|antenna|digit|wing|bend|paw|tip/.test(bn)){
 let blend=round(86*max(0,1-2*j/count));si[ix+1]=pi;sw[ix]=255-blend;sw[ix+1]=blend
 }
 let o=(j+base)*3,val=src[N*6+j+offset];tint[o]=tint[o+1]=tint[o+2]=val
 uv[(j+base)*2]=round(((max(0,j-1)%(n*2))/(2*n))*65535)
 uv[(j+base)*2+1]=j==0?0:round((floor((j-1)/(n*2))+1)/n*65535)
 }
 i=rings(n,base,idx,i)
 }
 base+=count
 }
 if(i!==t*3)throw Error('Jumlah indeks salah')
 let geom=indexedSurface(xyz,idx,tint,uv)
 if(bones){geom.setAttribute('skinIndex',new T.BufferAttribute(si,4));geom.setAttribute('skinWeight',new T.BufferAttribute(sw,4,true))}
 geom.name=key+' '+bn+' '+col
 entries.push({bn,col,geom});tri+=t
 }
 if(tri!==def.triangles||tri<1e6)throw Error('Model belum lengkap '+key)
 geomBook.set(key,entries)
 return entries
}
function surfaceShader(shader){
 shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
 float fr = pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.2);
 vec3 edgeHue=mix(vec3(.12,.51,.76),vec3(1.,.64,.22),smoothstep(-.85,.75,normal.x));
 outgoingLight += edgeHue * fr * (.035 + .115*max(0.,normal.y));
 #include <opaque_fragment>`)
}
function silk(color,tag,vertices=true){
 let metal=/gold|bronze|amber/.test(tag),glass=/eye|jet|iris|shine|cyan/.test(tag)
 let mat=new T.MeshStandardMaterial({color,vertexColors:vertices,roughness:glass?.16:metal?.28:tag==='skin'?.56:.71,metalness:metal?.39:.012})
 mat.name=tag;animalFinish(mat,tag)
 if(tag==='white'||tag==='shine')mat.emissive.set(0xffedbd).multiplyScalar(.27)
 return mat
}
function observeDraw(group,label,actor=true){
 group.userData.hd=label
 group.traverse(n=>{if(n.isMesh){
 n.frustumCulled=!actor
 n.onBeforeRender=function(renderer,world,camera,geometry,mat,drawGroup){
 if(camera!==cam)return
 let c=(drawGroup?.count??geometry.index?.count??geometry.attributes.position.count)/3*(this.isInstancedMesh?this.count:1)
 let id=label+' · '+group.id
 counters[id]=(counters[id]||0)+c
 }
 }})
 return group
}
function rig(key){return bindModel(key)}
function freeDense(){
 let keep=new Set()
 scene.traverse(n=>{if(n.userData.hd)keep.add(n.userData.hd)})
 for(let [key,entries] of geomBook)if(!keep.has(key)){
 for(let {geom} of entries)geom.dispose()
 geomBook.delete(key)
 }
}
function highLandmark(id,x,z,y,s){
 let root=new T.Group()
 for(let {col,geom} of denseLoad(id)){
 let m=new T.MeshStandardMaterial({color:'#'+col,side:T.DoubleSide,roughness:.65})
 if(col==='ffbc51'){m.emissive.set(0xff9d28);m.emissiveIntensity=2.3}
 let obj=new T.Mesh(geom,m);obj.userData.private=true;root.add(obj)
 }
 root.position.set(A.x+x,y,-A.z-z);root.scale.setScalar(s);world.add(root);root.userData.areaSphere=new T.Box3().setFromObject(root).getBoundingSphere(new T.Sphere());return observeDraw(root,id)
}
function relief(type,n){
 let key=type+n
 if(wildForms.has(key))return wildForms.get(key)
 let m=n*2,count=m*(n-1)+2,xyz=new Float32Array(count*3),index=count>65535?new Uint32Array(12*n*(n-1)):new Uint16Array(12*n*(n-1)),tint=new Uint8Array(count*3)
 for(let i=0;i<count;i++){
 let u=i===0?0:(i-1)%m/m,v=i===0?0:i===count-1?1:(1+floor((i-1)/m))/n
 let a=u*PI*2,h=sin((v-.5)*PI),r=sin(v*PI),xx=sin(a)*r,zz=cos(a)*r
 let d=0,l=1,pattern=0
 if(type==='plume'){d=.015*cos(30*a+9*h)*r+.009*sin(76*h+abs(zz)*13)*r;l=1-.36*h;xx+=r*.18*h;pattern=.081*cos(52*h+abs(zz)*11)+.081*h}
 if(type==='fur'){d=r*(.003*sin(a*88+h*21)+.005*cos(28*a+sin(h*7)*4)+.002*cos(54*a+h*33));pattern=.043*cos(40*a+h*19)*r+.12*h}
 if(type==='scale'){let f=cos(33*a+2.6*cos(31*h))*r;d=.0024*f+.002*sin(h*63)*r;pattern=.093*f+.15*h}
 if(type==='shell'){d=.009*cos(12*a)*r+.007*cos(18*h)*r;pattern=.11*cos(12*a)*r+.065*sin(34*h)}
 if(type==='limb'){l=1-.16*h;d=.01*sin(17*h)*r;pattern=.075*cos(34*h)}
 if(type==='beak'){l=1-.78*h;d=.009*cos(7*a)*r;zz+=.12*r*r}
 if(type!=='eye'){
 pattern-=.102+.075*sin(17*xx+sin(16*h)*2.6)*cos(22*zz+3*cos(11*h))+.071*sin(a*77+3*cos(43*h))*cos(57*d+61*h)
 if(n>300){d+=.004*sin(a*83+sin(h*22)*4)*cos(h*99);zz*=1+.14*h*h;xx*=1-.19*max(0,zz)**2;h+=.07*zz**2}
 }
 let q=(1+d)*.5,j=i*3
 xyz[j]=xx*l*q;xyz[j+1]=h*q;xyz[j+2]=zz*l*q
 tint[j]=tint[j+1]=tint[j+2]=round(clamp(.88+pattern,.35,1)*255)
 }
 rings(n,0,index,0)
 let g=indexedSurface(xyz,index,tint);wildForms.set(key,g);return g
}
function sculptAnimal(o,s,main,head,fins){
 let group=o.children
 for(let j=0;j<group.length;j++){
 let part=group[j],c=part.material.color.getHex(),form=part.userData.kind,eye=form==='eye'
 // Body and face alone have over a million shaped triangles, independent of limb count.
 let detail=part===main?(group.length<30?380:group.length>80?373:376):part===head?343:eye?31:fins.includes(part)?65:34
 part.geometry=relief(form,detail)
 let k=form+' '+c
 if(!materialBook.has(k)){
 let mat=silk(c,eye?'eye':form)
 if(!eye){
 let hsl={};mat.color.getHSL(hsl);mat.color.setHSL(hsl.h,.49*hsl.s,.012+min(.46,hsl.l*.71))
 mat.color.lerp(C(form==='shell'?0x66422e:form==='scale'?0x31453c:0x704d31),.18)
 }
 materialBook.set(k,mat)
 }
 part.material=materialBook.get(k)
 }
 wildRig(o,s,main,head,fins)
 observeDraw(o,s.name)
}
function formatTri(n){return Math.round(n).toLocaleString('id-ID')}
function frameMeter(){
 let lines=Object.entries(shown).map(([name,n])=>'<div class="spread"><span>'+escape(name.split(' · ')[0])+'</span><b>'+formatTri(n)+'</b></div>').join('')
 return '<div class="box stack"><div class="spread"><em>Segitiga dalam frame</em><strong>'+formatTri(meshFrame)+'</strong></div>'+lines+'<small>Objek 3D yang dikirim ke WebGL pada tampilan terakhir. Sisi belakang dan bagian yang tertutup ikut terhitung. Bayangan tidak dihitung dua kali.</small></div>'
}
function renderMain(){
 if(!isStudio())testView();if(geomBook.size>5)freeDense();counters={};meshFrame=renderField();shown=counters
 if($('meshCount'))$('meshCount').textContent=formatTri(meshFrame)+' segitiga dalam frame'
}
const visibleField=new T.Frustum(),vpMat=new T.Matrix4(),probe=new T.Sphere()
function testView(){
 cam.updateMatrixWorld()
 visibleField.setFromProjectionMatrix(vpMat.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
 for(let root of actorRoot.children){
 if(!root.userData.body||!root.visible)continue
 let body=root.userData.body
 let person=body.userData.human
 probe.center.copy(root.position);probe.center.y+=(person?1.02:.74)*root.scale.y
 probe.radius=root.scale.x*(person?1.31:1.32)
 root.visible=visibleField.intersectsSphere(probe)
 }
 for(let ob of flight)if(ob.visible){probe.center.copy(ob.position);probe.radius=.69;ob.visible=visibleField.intersectsSphere(probe)}
 for(let ob of world.children)if(ob.userData.areaSphere)ob.visible=visibleField.intersectsSphere(ob.userData.areaSphere)
}
function hands3(){
 let group=new T.Group()
 for(let i of [-1,1]){
 let skin=piece(group,'ball',0xb56c42,.244*i,-.218,-.391,.103,.124,.354,-.53,.17*i)
 skin.geometry=relief('limb',305);skin.material=silk(0xb56c42,'skin')
 }
 for(let i of [-1,1]){
 let fore=piece(group,'ball',0x185969,.275*i,-.264,-.315,.149,.156,.295,-.56,.16*i)
 fore.geometry=relief('fur',187);fore.material=silk(0x15645d,'coat')
 for(let n=0;n<4;n++)piece(group,'ball',0xe3b15d,.251*i,-.231-n*.0085,-.369+n*.014,.14,.142,.018,.92,.21*i)
 for(let n=0;n<4;n++){let part=piece(group,'ball',0xb56c42,i*(.169+n*.022),-.157,-.511,.032,.039,.128,-.08,.116*i)
 part.geometry=relief('limb',54);part.material=group.children[0].material}
 }
 let ball=piece(group,'ball',0x35c6c4,.208,-.135,-.513,.142,.139,.137)
 ball.geometry=relief('shell',114);ball.material=silk(0x12a6ab,'cyan')
 for(let j=0;j<5;j++)piece(group,'ring',0xf5c453,.208,-.135,-.513,.139,.139,.112,PI/2,j*.63)
 observeDraw(group,'Tangan dan anyaman');return group
}

// Optional Ultra pass. Keep the default and adaptive paths on the original framebuffer.
let musonPass
function renderField(){
 if(isStudio()||g.opts.quality!==4){R.render(scene,cam);return R.info.render.triangles}
 if(!musonPass){
  const target=new T.WebGLRenderTarget(1,1,{depthTexture:new T.DepthTexture(1,1)})
  const uniforms={image:{value:target.texture},depth:{value:target.depthTexture},pixel:{value:new T.Vector2()},clip:{value:new T.Vector2()},grade:{value:V()}}
  const material=new T.ShaderMaterial({uniforms,depthTest:false,depthWrite:false,
   vertexShader:`varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,
   fragmentShader:`varying vec2 st;
   uniform sampler2D image,depth;
   uniform vec2 pixel,clip;
   uniform vec3 grade;
   float distanceAt(vec2 p){
    float d=texture2D(depth,p).x;
    return clip.x*clip.y/(clip.y-d*(clip.y-clip.x));
   }
   void main(){
    float z=distanceAt(st),ao=0.;
    float radius=clamp(42./z,1.5,9.);
    for(int i=0;i<4;i++){
     float a=float(i)*.785398;
     vec2 delta=vec2(cos(a),sin(a))*pixel*radius;
     float leftZ=distanceAt(st-delta),rightZ=distanceAt(st+delta);
     float gap=z-.5*(leftZ+rightZ);
     float edge=max(abs(z-leftZ),abs(z-rightZ));
     ao+=smoothstep(.003,.065,gap)*(1.-smoothstep(.11,.45,edge));
    }
    vec3 rgb=texture2D(image,st).rgb;
    gl_FragColor=vec4(rgb*grade*(1.-.062*ao),1.);
    #include <colorspace_fragment>
   }`})
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),material)
  quad.frustumCulled=false
  musonPass={quad,target,uniforms,camera:new T.OrthographicCamera()}
 }
 const {target,quad,uniforms,camera}=musonPass
 const {width,height}=R.domElement
 target.setSize(width,height)
 uniforms.pixel.value.set(1/width,1/height)
 uniforms.clip.value.set(cam.near,cam.far)
 const cool=weather>=3&&weather!==9
 uniforms.grade.value.set(cool?.93:1.035,A.b==='hutan'?1.04:1,cool||ocean()?1.06:.966)
 R.setRenderTarget(target)
 try{R.render(scene,cam)}finally{R.setRenderTarget(null)}
 const count=R.info.render.triangles
 R.render(quad,camera)
 return count
}
