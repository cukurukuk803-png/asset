let R,scene,cam,sun,hemi,sea,sky,stars,rain,world,flags=[],fires=[],blocks=[],roofs=[],tiles=new Map(),pool=new Map(),parts=[],points=[],hazard,particles=[],lighting=0,storyProps=[],flight=[],hudTarget,weatherDebug=null
const weathers=['Cerah','Mendung','Kabut','Gerimis','Hujan lebat','Petir','Hujan es','Salju','Badai salju','Gelombang panas','Angin kencang','Badai laut']
const cave=id=>[26,27,28,29].includes(id),burning=()=>[2,5,6].includes(A.id)&&!g.flags[A.id],ocean=()=>[9,10].includes(A.id)
const near=(x,z)=>{let n=Infinity,a;for(let i=1;i<Z.length;i++){let p=Z[i],d=(p.x-x)**2+(p.z-z)**2;if(d<n){n=d;a=p}}return a}
function ground(x,z,a=near(x,z)){
 let u=x-a.x,v=z-a.z,d=hypot(u,v),h=a.y,f=clamp((d-26)/95),k=d/75
 if(d>40){
 let total=0,value=0
 for(let i=1;i<=30;i++){let p=Z[i],w=1/(1+((p.x-x)**2+(p.z-z)**2)/8000)**2;total+=w;value+=w*p.y}
 h=mix(h,value/total,clamp((d-40)/250))
 h+=f*(14*sin(x*.024)*cos(z*.018)+4*cos(z*.069+x*.023)+26*sin(z*.009)+8*sin(x*.008+z*.016))
 if(d>360)h=mix(h,-22,clamp((max(abs(x)-5100,abs(z)-5000))/700))
 }
 let base=h
 if(a.id===4&&d<130){let shore=7+2.5*sin(u*.33)+cos(u*.15)*3
 h=5-clamp((shore-v)/3)*3+max(0,v-12)*.18+max(0,d-32)*.34*(.54+sin(u*.099)*.38)
 if(abs(u)<3.9&&v>=-9&&v<=14||abs(v)<2&&abs(u)<16)h=5}
 else if(oceanId(a.id))h=-4-abs(a.y)*.5+min(10,d*.19)*sin(u*.18)*cos(v*.21)
 else if(d<85){
 let channel=waterway(a,u,v)
 if(channel<3&&!(abs(v-1)<1.21&&u>3&&u<17&&(g.flags[a.id]||![11,13].includes(a.id))))h-=min(3,3-channel)
 if([2,11,22,23,24,25,30].includes(a.id))h+=max(0,v-3)*.115+max(0,abs(u)-12)*.24
 if(!oceanId(a.id)&&a.id!=4&&d>24)h+=max(0,d-24)*.18*(1+sin(u*.18+v*.034))
 }
 if(a.id===4)h=mix(h,base,clamp((d-55)/75))
 if(oceanId(a.id))h=mix(h,base,clamp((d-190)/420))
 if(d>26&&d<85&&a.id!==4&&!oceanId(a.id))h=mix(h,base,clamp((d-45)/39))
 if(d>30&&z<-3550&&!cave(a.id))h=mix(h,-18+4*sin(x*.009),clamp((-z-3550)/670)*clamp((d-50)/260))
 return h
}
function waterway(a,u,v){
 if(a.b=='danau')return 3+(hypot(u-18,v+8)-13)
 if(['sungai','rawa','muara'].includes(a.b))return abs(u-9-3*sin(v*.17))-.7
 if([6,8,21,27].includes(a.id))return v+11+sin(u*.24)
 return 9
}
function oceanId(id){return id===9||id===10}
function water(a=A){return oceanId(a.id)?0:a.id===4?4.32:['sungai','rawa','muara','danau'].includes(a.b)||[6,8,21,27].includes(a.id)?a.y-.67:cave(a.id)?a.y-6:0}
function seaLevel(x,z){return cave(A.id)?water():mix(water(),0,clamp((hypot(x-A.x,z-A.z)-70)/200))}
function floorAt(x,z){return max(seaLevel(x,z),ground(x,z))}
function at(o,up=0){return V(o.x,(o.y??floorAt(o.x,o.z))+up,-o.z)}
function home(x=0,z=0,y=0){return V(A.x+x,floorAt(A.x+x,A.z+z)+y,-A.z-z)}
function shape(type){
 if(pool.has(type))return pool.get(type)
 let mesh={hull:hull,box:()=>new RoundedBoxGeometry(1,1,1,1,.075),board:lumber,frond:palmFan,shingle:shingle,ball:()=>new T.SphereGeometry(.5,28,16),rock:rockFace,bud:()=>new T.IcosahedronGeometry(.52,2),tube:()=>new T.CylinderGeometry(.5,.5,1,28),pole:()=>new T.CylinderGeometry(.32,.48,1,19),cone:()=>new T.ConeGeometry(.55,1,26),roof:()=>new T.CylinderGeometry(.28,.75,1,4,1,false,.7854),ring:()=>new T.TorusGeometry(.5,.048,9,36),flat:()=>new T.PlaneGeometry()}[type]()
 pool.set(type,mesh);return mesh
}
let mats=new Map()
function material(color,lit=true){let key=color+'-'+lit;if(!mats.has(key))mats.set(key,lit?new T.MeshStandardMaterial({color,roughness:.8}):new T.MeshBasicMaterial({color}));return mats.get(key)}
function piece(parent,type,c,x,y,z,w,h,d,rx=0,ry=0,rz=0,lit=true){
 let o=new T.Mesh(shape(type),material(c,lit));o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(rx,ry,rz);parent.add(o);return o
}
function staticPart(t,c,x,y,z,w,h,d,rx=0,ry=0,rz=0,lit=true){
 let ob=new T.Object3D();ob.position.set(A.x+x,A.y+y,-A.z-z);ob.rotation.set(rx,ry,rz);ob.scale.set(w,h,d);ob.updateMatrix()
 parts.push([t,c,ob.matrix,lit])
}
let landMat,litMat,lampsMat,gustUniform={value:V()},portLight,fireLight
function batch(parent){
 for(let key of new Set(parts.map(p=>p[0]+p[3]))){
 let a=parts.filter(p=>p[0]+p[3]==key),o=new T.InstancedMesh(shape(a[0][0]),['board','frond','shingle'].includes(a[0][0])?atelier(a[0][0]):a[0][3]?litMat:lampsMat,a.length)
 a.forEach((v,i)=>{o.setMatrixAt(i,v[2]);o.setColorAt(i,C(v[1]))});o.castShadow=!['board','shingle'].includes(a[0][0]);o.receiveShadow=true;parent.add(o)
 if(a[0][0]==='board')observeDraw(o,'Lantai dermaga',false)
 if(a[0][0]==='shingle')observeDraw(o,'Genteng',false)
 }parts=[]
}
function clearObj(group){if(!group)return;group.traverse(n=>{if(n.isInstancedMesh)n.dispose();if(n.isSkinnedMesh)n.skeleton?.dispose();if(n.userData.own)n.geometry?.dispose();if(n.userData.private)n.material?.dispose()});group.removeFromParent()}
function initWorld(){
 R=new T.WebGLRenderer({canvas:$('view'),antialias:true,powerPreference:'high-performance',alpha:false})
 R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.08;scene=new T.Scene();cam=new T.PerspectiveCamera(54,1,.045,1650);scene.add(cam)
 hemi=new T.HemisphereLight(0xfffbf1,0x95c3cc,1.65);sun=new T.DirectionalLight(0xffe4ba,2.6);scene.add(hemi,sun,sun.target)
 landMat=new T.MeshLambertMaterial({vertexColors:true,flatShading:false,side:T.DoubleSide});litMat=new T.MeshLambertMaterial({flatShading:false});lampsMat=new T.MeshBasicMaterial()
 portLight=new T.PointLight(0xffad4a,1,12,1.7);fireLight=new T.PointLight(0xff691b,1,14,1.5);scene.add(portLight,fireLight)
 litMat.onBeforeCompile=shader=>{shader.uniforms.breeze=gustUniform;shader.vertexShader="uniform vec3 breeze;\n"+shader.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
 #ifdef USE_INSTANCING_COLOR
 float leaf=step(instanceColor.r*1.27,instanceColor.g)*step(instanceColor.b,instanceColor.g);
 float sway=.009*(sin(breeze.y*2.5+instanceMatrix[3].x)+1.6)*leaf;
 transformed.xz+=sway*breeze.xz*max(0.,position.y+.56);
 #endif`)}
 scene.fog=new T.FogExp2(0xa7dedc,.007)
 let uniforms={time:{value:0},wind:{value:new T.Vector2()},zen:{value:C('#1674b7')},edge:{value:C('#ffdaa4')},light:{value:1},sun:{value:V()},wet:{value:0}}
 sky=new T.Mesh(new T.SphereGeometry(1050,32,18),new T.ShaderMaterial({uniforms,side:T.BackSide,depthWrite:false,
 vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 v;uniform vec3 edge,zen,sun;uniform vec2 wind;uniform float light,time;
 float h(vec2 p){return fract(sin(dot(p,vec2(27.31,51.39)))*4365.1);}
 float noise(vec2 p){vec2 f=fract(p),i=floor(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
 void main(){vec3 d=normalize(v);float t=max(0.,d.y);vec3 col=mix(edge,zen,pow(smoothstep(0.,.62,t),.55));
 float ss=distance(d,sun);col+=vec3(1.,.68,.31)*(.36*exp(-ss*8.)+smoothstep(.048,.042,ss));
 vec2 p=d.xz/max(.045,t)*1.8+wind*.002;float n=noise(p)*.6+noise(p*2.6)*.27+noise(p*6.)*.13;
 col=mix(col,mix(edge,vec3(1.,.966,.88)*(.18+.82*light),.7),smoothstep(.51,.68,n)*smoothstep(0.,.14,t)*.86);
 col+=step(.9975,h(floor(d.xz*430./max(.03,t))))*(1.-light)*smoothstep(.02,.26,t);
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 }`}))
 sky.renderOrder=4;scene.add(sky)
 sea=new T.Mesh(highSea(),new T.ShaderMaterial({uniforms,side:T.DoubleSide,
 vertexShader:`uniform float time;uniform vec2 wind;varying vec3 v;void main(){v=(modelMatrix*vec4(position,1.)).xyz;vec2 p=v.xz-wind*.05;v.y+=.068*sin(p.x*.9+time)*cos(p.y+time)+.023*sin(dot(p,vec2(3.,2.))+time*1.17)+.009*cos(p.y*9.+sin(p.x*8.)+time);gl_Position=projectionMatrix*viewMatrix*vec4(v,1.);}`,
 fragmentShader:`varying vec3 v;uniform float time,light,wet;uniform vec3 edge,sun;uniform vec2 wind;
 void main(){vec2 uv=v.xz-wind*.084;float a=sin(uv.x*1.6+sin(uv.y*3.)+time)+cos(uv.y*4.-time*.7+sin(uv.x*2.3));vec3 d=normalize(cameraPosition-v);
 float q=sin(uv.y*18.+sin(uv.x*7.+time)+time*1.7)*.15;vec3 n=normalize(vec3(.04*a+.03*sin(uv.y*12.+time),1.,.058*a+q*.39));float spec=pow(max(0.,dot(reflect(-d,n),sun)),110.);
 vec3 col=mix(vec3(.015,.235,.29),vec3(.045,.62,.61),.38+.135*a+d.y*.5)*(.15+light*.85);
 col=mix(col,edge,.55*pow(1.-max(0.,d.y),5.));col+=vec3(1.,.88,.51)*spec+smoothstep(1.85,2.04,a+q)*.39*light;
 col+=wet*.19*smoothstep(.95,1.,sin(46.*length(fract(uv)-.5)-time*10.));col=mix(col,edge,smoothstep(55.,330.,distance(v,cameraPosition)));gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 }`}))
 scene.add(sea);observeDraw(sea,'Permukaan air',false)
 let geom=new T.BufferGeometry();geom.setAttribute('position',new T.BufferAttribute(new Float32Array(800*6),3));rain=new T.LineSegments(geom,new T.LineBasicMaterial({color:0xe7faff,transparent:true,opacity:.52}));rain.frustumCulled=false;scene.add(rain);buildLights()
}
const green=[0x329669,0x69aa49,0x79c055,0x206b57,0x258260],pine=[0x2c6960,0x245650,0x447665]
function tile(tx,tz,detail){
 let root=new T.Group(),random=rng((tx*19+tz*239+g.seed)>>>0),n=0
 let base=cave(A.id)?0x5e5366:[22,23,30].includes(A.id)?0xc3e0ed:burning()?0x704a39:[20,21,24,25].includes(A.id)?0xdba95f:[5,15,16].includes(A.id)?0x668755:0x5b9861
 let geom=landscape(tx,tz,detail,base);let m=new T.Mesh(geom,landMat);m.userData.own=true;m.receiveShadow=true;root.add(m);m.onBeforeRender=(r,s,c)=>{if(c===cam)counters.Medan=(counters.Medan||0)+geom.index.count/3}
 for(let i=0;i<(detail?(level?86:36):5);i++){
 let u=tx*48+random()*48-A.x,v=tz*48+random()*48-A.z,y=ground(A.x+u,A.z+v)-A.y,s=.55+random()*.89,r=random()
 if(abs(u)<4||abs(v-12)<2||hypot(u,v)<16||y<water()-A.y+.1||cave(A.id))continue
 if(roadAt(A,A.x+u,A.z+v)<3)continue
 if(i<(detail?(level?16:10):4)){
 if(r<.25||[23,24,25,30,21].includes(A.id)){staticPart('rock',A.id==23?0x77bfdd:0x766758,u,y,v,3*s,s*3,4*s,.2,r,.18);continue}
 tree(u,y,v,s,random)
 }else staticPart('bud',r>.96?0xffc356:green[i%5],u,y+.18,v,.42*s,.78*s,.52*s,0,0,r-.5)
 }
 let x=tx*48+24,z=tz*48+24,yy=ground(x,z)
 if(dist(A,{x,z})>65&&yy>water()+.3&&roadAt(A,x,z)<17){
 staticPart('pole',wood,x-A.x,yy+1.26-A.y,z-A.z,.27,3,.27)
 staticPart('box',trim,x-A.x,yy+2.42-A.y,z-A.z,2.14,.55,.23,0,0,.09)
 staticPart('tube',0xffcd60,x-A.x,yy+3.07-A.y,z-A.z,.36,.52,.36,0,0,0,false)
 }
 batch(root);world.add(root);return root
}
function tree(x,y,z,s,r){
 let palm=[1,4,6,8,15,21].includes(A.id),bamboo=A.id==19,needle=[2,11,13,22].includes(A.id),h=(bamboo?8:5)*s
 staticPart('pole',burning()?0x412933:0x754833,x,y+h*.48,z,.46*s,h,.49*s,0,0,palm?.12:.02)
 if(burning())return
 if(needle){for(let i=0;i<3;i++)staticPart('cone',A.id===22?0xe2faff:pine[i],x,y+h*(.61+i*.22),z,(4-i)*s,h*.8,(4-i)*s);return}
 if(palm){
 for(let i=0;i<11;i++){let a=i*2.4;staticPart('frond',[0x4b994e,0x88bd44,0x287950,0x319253][i%4],x-.296*s,y+h*.97,z,3*s,2.7*s,2.48*s,0,a,((i%4)-2)*.255)}
 for(let i=0;i<4;i++)staticPart('ball',0xba7534,x-.32*s+cos(i*1.5)*.27*s,y+h*.937,z+sin(i*1.5)*.22*s,.38*s,.49*s,.36*s)
 return}
 for(let i=0;i<4;i++)staticPart('rock',green[floor(r()*5)],x+sin(i*2)*s,y+h-1+r()*1.7,z+cos(i*2)*s,(bamboo?1.2:4.3)*s,3.4*s,3.7*s,.2,r(),.1)
}
function stream(full=false){
 let tx=floor(player.x/48),tz=floor(player.z/48),keep=new Set(),lim=level>1?4:level?3:2
 for(let r=0;r<=lim;r++)for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++)if(max(abs(i),abs(j))===r){
 let key=[tx+i,tz+j].join(),hi=r<=1;keep.add(key)
 let old=tiles.get(key);if(old?.hi!==hi){if(old)clearObj(old.m);tiles.set(key,{m:tile(tx+i,tz+j,hi),hi})}}
 for(let [k,v] of tiles)if(!keep.has(k)){clearObj(v.m);tiles.delete(k)}
}
const wood=0x995334,trim=0xffd18c,red=0xc84028,cream=0xffe4b4
function flag(x,y,z,s=1){
 staticPart('tube',wood,x,y+2*s,z,.104*s,4*s,.104*s)
 let group=new T.Group();group.position.set(A.x+x,A.y+y+3.8*s,-A.z-z);group.scale.setScalar(s);world.add(group)
 let banner=patchGrid(180,27,(u,v)=>[1.88*u,(v-.5)*(.62-u*.31),0,1])
 let m=new T.ShaderMaterial({uniforms:{air:gustUniform},side:T.DoubleSide,vertexShader:`uniform vec3 air;varying vec2 uvFlag;void main(){vec3 q=position;float a=q.x/1.88;uvFlag=q.xy;float k=min(1.,length(air.xz)/11.);
 q.y+=a*(.09*sin(air.y*6.-a*8.)-.88+.84*k);q.z+=a*(.15*sin(air.y*6.-a*6.)+.046*cos(air.y*4.+q.y*6.-a*12.));gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);}`,
 fragmentShader:`varying vec2 uvFlag;void main(){float t=uvFlag.x;float v=abs(uvFlag.y);float c=step(.13,abs(fract(t*1.61)-.5));vec3 col=mix(vec3(1.,.76,.26),vec3(.85,.056,.014),c);col*=.74+.12*sin(21.*v-7.*t)+.07*cos(v*145.);
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 }`})
 let cloth=new T.Mesh(banner,m);cloth.userData={private:true,own:true};group.add(cloth)
 flags.push(group)
}
function house(x,z,s=1,tall=1,roof=red){
 let y=ground(A.x+x,A.z+z)-A.y,h=2.65*tall*s,w=5*s
 for(let i of [-1,1])for(let j of [-1,1])staticPart('tube',wood,x+i*2*s,y,z+j*1.5*s,.33*s,3*s,.33*s)
 staticPart('box',wood,x,y+.7*s,z,w*1.2,.26,w)
 staticPart('box',cream,x,y+.8*s+h/2,z,w,h,w*.78)
 for(let i=0;i<tall;i++)for(let j of [-1,0,1]){
 staticPart('box',0x164658,x+1.54*j*s,y+(2.03+2.65*i)*s,z-2*s,1.14*s,1.52*s,.17)
 staticPart('box',0xffc469,x+1.54*j*s,y+(2.03+2.65*i)*s,z-2.12*s,.8*s,1.19*s,.12,0,0,0,false)
 staticPart('box',wood,x+1.54*j*s,y+(2.03+2.65*i)*s,z-2.2*s,.095*s,1.29*s,.14)}
 staticPart('roof',roof,x,y+1.54*s+h,z,w*1.22,1.7*s,w*.94);hutDetail(x,y,z,s,h,tall,roof)
 
 blocks.push([x,z,w*.52,w*.41]);roofs.push([x,z,w*.67,w*.69])
}
function landmark(id,x,z,y,s=1){return highLandmark(id,x,z,y,s)}
function tower(x,z,h){
 let y=ground(A.x+x,A.z+z)-.51;staticPart('rock',0x5b534d,x,y-A.y-.75,z,h*.57,2.74,h*.61);landmark('tower',x,z,y,h/10.5);flag(x,y-A.y+1.38*h,z,.87);blocks.push([x,z,h*.16,h*.16])
}
function vessel(x,z,s,angle=0){
 let y=water()-A.y
 let q=skiff(world,A.x+x,water(),-A.z-z,s*1.4,angle);q.userData.areaSphere=new T.Sphere(q.position.clone(),3.42*s)
 staticPart('tube',wood,x,y+2.6*s,z,.14,5.3*s,.14)
 for(let i=0;i<11;i++)staticPart('box',i%5===0?red:cream,x+(.98-i*.088)*s,y+(1.3+.35*i)*s,z,(2.1-i*.18)*s,.37*s,.14,0,angle)
}
function dock(){
 for(let i=-18;i<=29;i++){
 let x=i*.5
 staticPart('board',[0xce885a,0xca7b4d,0xd7935b,0xd99966][(i+20)%4],0,-.145,x,7.9,.3,.495)
 staticPart('box',0x67342b,0,-.201,x,7.875,.281,.488)
 for(let j of [-3.22,-1.22,1.22,3.22])staticPart('ball',0x5a3c2c,j,.003,x+.063,.068,.019,.068)
 }
 for(let i of [-1,1])for(let j=0;j<24;j++){
 staticPart('box',0x67342b,i*(4.16+j*.5),-.188,0,.481,.28,4.22)
 staticPart('board',j%2?0xdb9860:0xbf8653,i*(4.16+j*.5),-.136,0,4.24,.28,.487,0,PI/2)
 }
 for(let i of [-1,1])for(let j=-2;j<=3;j++){let x=i*3.79,z=j*3.75
 staticPart('tube',0x623832,x,-.97,z,.39,4.11,.39);staticPart('tube',trim,x,.81,z,.43,.173,.43)
 if(j%2){railLamp(x,z);staticPart('tube',0xffb447,x,1.37,z,.46,.57,.46,0,0,0,false);staticPart('cone',0x163e48,x,1.79,z,.66,.4,.66)}
 }
 flag(3.4,0,2.8,1.43);flag(-3.6,0,8.6,.86)
 for(let j=0;j<4;j++)house(-8-j*5.4,10+j%2*3,.91,1,j%2?red:0x227782)
 house(10,8,1.06);house(18,12,.86,1,0x268875);house(25,8,.9);tower(1.87,28,9.54)
 vessel(13,-8,1.3,-.5);vessel(-17,-5,1.58,.18)
 for(let i=0;i<5;i++){
 let o=beast(3);o.scale.setScalar(.49);o.userData.shadow.visible=false;world.add(o);o.rotation.y=PI;flight.push(o)
 }
}
function location(){
 clearObj(world);world=new T.Group();scene.add(world);tiles.clear();flags=[];blocks=[];roofs=[];fires=[];parts=[];points=[];flight=[];hazard=null
 let r=rng(g.seed+A.id);sea.position.set(A.x,water(),-A.z);sea.visible=!cave(A.id)||A.id===27
 if(A.id===4)dock()
 else{
 flag(-3,0,1)
 if(A.id===8||A.id===30)tower(7,16,A.id===8?19:24)
 if([7,17,18,28].includes(A.id))for(let i=-3;i<=3;i++)if(i)house(i*7,11+(i*i%4)*3,1,A.id==18?1:1+floor(r()*4),A.id==17?0x356777:red)
 if([7,17,28].includes(A.id)){landmark('town',0,18,ground(A.x,A.z+18));blocks.push([0,18,3,3])}
 if(cave(A.id)){
 landmark('cavern',0,0,A.y,1.56)
 staticPart('box',0x262234,0,10,0,140,2,140)
 for(let j=0;j<36;j++){let x=(j%2?1:-1)*(11+5*r()),z=r()*57-25
 staticPart('rock',0x524251,x,3,z,6,14,7,.1,.2,.12)
 staticPart('cone',A.id==29?0x6ddd92:0x46d8fa,x*.74,1,z,.9,1+3*r(),1,0,0,.3,false)
 staticPart('cone',0x423347,x*.5,8,z,2,4*r(),2,PI)}
 for(let j=-2;j<=2;j++){staticPart('box',wood,0,-.1,j*4,6,.24,3.95);staticPart('box',trim,0,6.5,j*9,16,.5,.51)}}
 if([1,5,11,12,13,14,15,16].includes(A.id)){
 let ok=g.flags[A.id]||![11,13].includes(A.id)
 if(ok)for(let j=0;j<24;j++)staticPart('box',wood,j*.6+3,.1,1,.585,.25,2.5)
 for(let j of [-1,1]){staticPart('box',wood,j*1.55,.98,9,.45,3,.48);staticPart('box',trim,j*1.55,2.35,9,.6,.19,.64)}
 staticPart('box',0x805236,0,g.flags[A.id]?2.5:1,9,3.5,2.25,.39)}
 if([14,18].includes(A.id)){house(7,10,.93);for(let i=0;i<4;i++)staticPart('box',trim,7,4,7,7,.42,.18,0,0,i*PI/4)}
 if(A.id==19||A.id==3)for(let i=0;i<12;i++)staticPart('box',wood,6,3+i*.15,i,1.7,.21,1.02)
 if([6,8,21].includes(A.id))vessel(-7,-15,1)
 if(ocean()){for(let i=0;i<24;i++)staticPart('rock',i%2?0xf06c51:0xbd7654,13*cos(i),-A.y-2,14*sin(i),3,r()*6,3);vessel(-8,-6,1.3)}
 if(burning())for(let j=0;j<12;j++)fire((j%2?1:-1)*(4+r()*10),r()*19-4,r)
 if(g.flags[A.id]){
 let choice=String(g.flags[A.id])
 if(choice.startsWith('Penjaga')){house(-9,10,.79);flag(-5,0,9)}
 if(choice.startsWith('Koridor'))for(let i=0;i<6;i++)tree(i%2?5:-6,0,4+i*2,.73,r)
 if(choice.startsWith('Pembibitan'))for(let i=0;i<5;i++)staticPart('box',0x5db654,-6,.32,i*1.5,3,.68,1)
 if(choice.startsWith('Rawa'))staticPart('box',0x46aacf,-7,.17,8,6,.25,12)
 if(choice.startsWith('Warga'))vessel(6,-15,1.33)
 if(choice.startsWith('Koloni'))landmark('cavern',-8,13,A.y,.41)
 }
 if(g.flags[A.id])for(let j=0;j<9;j++)staticPart('bud',0xb3e759,-2+r()*4,.42,8+r()*3,.4,1,.5)
 if(A.id===2||A.id===6||A.id===5){staticPart('rock',0x584957,-5,1,5,4,4,3);blocks.push([-5,5,1.7,1.2]);roofs.push([-5,3,3,2]);for(let i=0;i<6;i++)staticPart('rock',0x559b95,-1+sin(i),.04,i*1.6,1.5,.27,1.6)}
 }
 for(let j=0;j<(cave(A.id)?15:24);j++){let a=j*.74,d=164+r()*144,h=(cave(A.id)?100:28)+r()*92
 staticPart('rock',cave(A.id)?0x272538:A.y>1200?0xd2e2f2:0x377877,d*cos(a),h*.14-9,d*sin(a),40+r()*60,h,75,.12,a,.18)}
 batch(world);stream(true)
}
function fire(x,z,r){let o=new T.Group();world.add(o);o.position.copy(home(x,z));for(let j=0;j<6;j++)piece(o,j<3?'cone':j===3?'rock':'bud',[0xfd4415,0xffa023,0xffed82,0x574550,0xff9938,0xffcc43][j],0,0,0,1,1,1,0,0,0,j===3);o.scale.setScalar(.85+r());fires.push(o)}
function blocked(x,z,r=.25){return blocks.some(([u,v,w,d])=>abs(x-A.x-u)<w+r&&abs(z-A.z-v)<d+r)}
function wall(a,b){for(let i=1;i<16;i++)if(blocked(mix(a.x,b.x,i/16),mix(a.z,b.z,i/16),0))return true;return false}
function windAt(x,z,t,cover=false,override=null){
 let theta=sin(t/48+x*.0008)*1.89+z*.001+.4*sin(t/10),v=override??([3,6,2,5,8,14,11,6,23,4,15,24][weather]+1.1*sin(t*1.1)+.7*sin(t*2)+max(0,A.y)*.00093)
 if(mode==='opening')theta+=PI*(1-clamp((sim-stageStart-1)*1.1))
 if(cover)v*=.12
 return {x:sin(theta)*v,z:cos(theta)*v,speed:v}
}
function climateUpdate(delta){
 let time=Date.now()+g.offset,date=new Date(time);hour=date.getHours()+date.getMinutes()/60+date.getSeconds()/3600
 night=hour<6||hour>=18;dry=date.getMonth()>3&&date.getMonth()<10;tide=hour%6<3
 let h=(hour-6)*PI/12,day=sin(h),n=hash(A.id,floor(time/900000)),list=A.y>1500?[0,1,7,8,2,7,10]:ocean()?[0,3,4,10,11,0]:dry?[0,0,9,1,2,3,10,5]:[0,1,2,3,4,5,6,10]
 weather=weatherDebug??(cave(A.id)?0:list[floor(n*list.length)])
 let damp=[3,4,5,6,7,8,11].includes(weather)
 shielded=cave(A.id)||roofs.some(([x,z,w,d])=>abs(player.x-A.x-x)<w&&abs(player.z-A.z-z)<d)
 let f=clamp(delta*2.4);wet=mix(wet,+damp,f);temp=round(24+day*5-.0065*A.y-wet*5+(weather==9?9:0));light=clamp(.23+.75*clamp(day*2+.51)-wet*.19,.14,1)
 windUpdate(windAt(player.x,player.z,sim,shielded),delta)
}
let extremeWind=false
function windUpdate(w,delta){
 extremeWind=w.speed>=22
 let f=clamp(delta*4.2);wind.x=mix(wind.x,w.x,f);wind.z=mix(wind.z,w.z,f);wind.speed=hypot(wind.x,wind.z)
 if(w.speed>=10)calm=0;else calm+=delta
 brace=clamp(brace+(w.speed>=13?delta*2.5:calm>=1?-delta*2:0))

}
function atmosphere(){
 hemi.groundColor.set(0x90a7a1);let t=sim+clock*.18,u=sky.material.uniforms,angle=(hour-6)*PI/12,k=sin(angle),gold=clamp(1-abs(k)*3.1),day=clamp(k*2+.49)
 let edge=C(0x405681).lerp(C(0xffb778),gold).lerp(C(0xbce9eb),clamp(k*2.8)).lerp(C(0x91a5b5),wet*.53)
 let top=C(0x081434).lerp(C(0x157dbe),day).lerp(C(0x58697b),wet*.6)
 if(cave(A.id)){edge.set(0x302c45);top.set(0x141125)}
 gustUniform.value.set(wind.x,t,-wind.z)
 portLight.position.copy(home(A.id==4?3.54:-2, A.id==4?3.65:1,2.24));portLight.intensity=night||cave(A.id)?18:1
 fireLight.position.copy(burning()?home(3,4,1.73):home(-3.8,-3.75,1.6));fireLight.intensity=burning()?27+4*sin(sim*14):A.id===4&&night?19:0
 landMat.color.setScalar(.88-wet*.26);lampsMat.color.setScalar(1-light*.4)
 if(weather===5&&floor(t/8)!==lastWeather){lastWeather=floor(t/8);snd(80,1.94,.16,'triangle',29,.68)}
 u.edge.value.copy(edge);u.zen.value.copy(top);u.light.value=light;u.time.value=t;u.wet.value=wet;u.wind.value.x+=wind.x*.017;u.wind.value.y-=wind.z*.017
 u.sun.value.set(cos(angle)*.75,max(.12,abs(k)),-.6).normalize()
 sun.position.copy(at(player)).addScaledVector(u.sun.value,55);if(mode==="edit"||mode==="choose")sun.position.set(player.x+4,player.y+6,-player.z+5);sun.target.position.copy(at(player))
 sun.color.copy(C(night?0xaccdff:0xfff2d8)).lerp(C(0xffa456),gold);sun.intensity=.65+light*1.99+(weather===5&&t%8<.18?3*g.opts.flash:0)
 hemi.intensity=.81+light*1.12;hemi.color.set(night?0x90baff:0xfff5ed)
 if(mode==='edit'||mode==='choose'){hemi.intensity=2;sun.color.set([0xffe0c4,0xc4edff,0xff9959][settingsLight]);sun.intensity=2.32}
 scene.fog.color.copy(edge);scene.fog.density=cave(A.id)?.035:extremeWind?.038:weather===2?.017:.005+wet*.003+gold*.001
 sky.position.copy(cam.position);sea.position.x=player.x;sea.position.z=-player.z
 if(!cave(A.id))sea.position.y=mix(water(),0,clamp((dist(A,player)-70)/200))
 for(let o of flags){o.rotation.y=atan2(wind.z,wind.x);}
 fires.forEach((o,i)=>{o.children.forEach((v,j)=>{let a=t*4+i+j,f=j<3?(.87-.25*j)*(.8+sin(a)*.22):j==3?.98:.077
 let y=j<3?f*1.2:j==3?2.34+sin(a*.39)*.25:1+(t+j*.59+i)%2
 v.scale.set(f,f*(j<3?2.88:1.2),f);v.position.set(wind.x*y*.043+.13*sin(a),y,-wind.z*y*.043);v.rotation.z=-wind.x*.038})})
 flight.forEach((o,i)=>{let r=mode==="opening"?clamp((sim-stageStart-1.2)*.64-i*.12,0,3.7):(t*.3+i*.33)%3;o.position.set(A.x+4.56+i*.56,water()+1.08*max(0,sin(PI*r))-.69,-A.z+6-r*4);o.visible=sin(r*PI)>.18;o.rotation.x=.7*cos(r*PI)})
 rain.visible=wet>.05&&!shielded
 if(rain.visible){let a=rain.geometry.attributes.position,slow=[7,8].includes(weather),n=floor((level+1)*117*wet);rain.geometry.setDrawRange(0,n*2)
 for(let i=0;i<n;i++){let h=15-((t*(slow?2:13)+i*2.321)%15),x=player.x+hash(i)*32-16-h*wind.x*.06,z=-player.z+hash(3,i)*32-16+h*wind.z*.06,y=player.y+h-2,len=slow?.09:.64;a.setXYZ(i*2,x,y,z);a.setXYZ(i*2+1,x-len*wind.x*.06,y+len,z+len*wind.z*.06)}a.needsUpdate=true}
}
function roadAt(a,x,z){
 let u=x-a.x,v=z-a.z,best=1e6
 for(let id of a.links){
 let b=Z[id],dx=b.x-a.x,dz=b.z-a.z,r=clamp((u*dx+v*dz)/(dx*dx+dz*dz))
 best=min(best,hypot(u-dx*r,v-dz*r))
 }
 return best
}
let campPos=null,county='',fieldTrack=[],wakeTimer=0,markTimer=0
function biomeTick(){
 let p=player,out=dist(p,A)>56,step=76,cx=round(p.x/step)*step,cz=round(p.z/step)*step
 if(out&&!campPos||out&&dist(p,campPos)>63||!out&&campPos){
 campPos=out?{x:cx,z:cz}:null
 for(let w of wild)clearObj(w.o)
 focus=null;aim=false;spawn()
 if(campPos){
 for(let w of wild){
 let r=rng(g.seed+w.pet.id+cx*483+cz)
 for(let j=0;j<24;j++){
 let x=clamp(cx+r()*34-17,-5998,5998),z=clamp(cz+r()*34-17,-5998,5998),y=ground(x,z)
 if(abs(ground(x+1,z)-y)>.83||blocked(x,z)||(!ocean()&&water()-y>.6)||wild.some(a=>a!==w&&dist(a,{x,z})<3))continue
 Object.assign(w,{x,z,x0:x,z0:z});break
 }
 }
 let id=String(cx)+'_'+cz
 if(!g.flags[id]&&hash(cx,cz)>.49){g.flags[id]=true;g.coins+=6;g.basic++;tell('Bekal penjelajah • +1 anyaman, +6 keping')}
 }
 }
 if(sim>wakeTimer&&p.speed>1&&(p.swim||wet>.25||A.y>1700||boat)){
 wakeTimer=sim+.27;let a=fx(p.x,p.z,boat||p.swim?0xbaf9ee:0x50433b,boat?2.1:p.swim?.85:.26,.97);a.o.position.y=floorAt(p.x,p.z)+.07
 }
 if(sim>markTimer&&focus&&!aim&&dist(p,focus)>3){
 markTimer=sim+1.83;let q=angle(p,focus),s=S[focus.pet.id]
 for(let i=1;i<5;i++){
 let a=i*.73,x=focus.x-sin(q)*a+.12*cos(i*PI),z=focus.z-cos(q)*a
 let t=fx(x,z,s.id===9?0x9bfa61:0xffeeac,.17,1.47,s.id===1?'ring':'bud');t.o.position.y=floorAt(x,z)+.13
 }
 }
}
