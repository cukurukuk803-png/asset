import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
// Displacement in metres on local grids, all rendered as indexed triangles.
function patchGrid(n,h,fn,flip=false){
 let N=(n+1)*(h+1),xyz=new Float32Array(N*3),idx=N<65536?new Uint16Array(n*h*6):new Uint32Array(n*h*6),v=new Uint8Array(N*3)
 for(let j=0,k=0,i=0;j<=h;j++)for(let a=0;a<=n;a++,k++){
 let q=fn(a/n,j/h,k),c=q[3]??1;xyz[3*k]=q[0];xyz[k*3+1]=q[1];xyz[k*3+2]=q[2]
 if(typeof c==='number')v[3*k]=v[3*k+1]=v[3*k+2]=round(255*clamp(c))
 else{v[k*3]=round(255*clamp(c[0]));v[k*3+1]=round(255*clamp(c[1]));v[k*3+2]=round(255*clamp(c[2]))}
 if(j==h||a==n)continue
 let r=k+n+1,x=flip?r:k+1,y=flip?k+1:r
 idx[i++]=k;idx[i++]=x;idx[i++]=y;idx[i++]=x;idx[i++]=r+1;idx[i++]=y
 }
 return indexedSurface(xyz,idx,v)
}
function lumber(){
 return patchGrid(161,36,(u,v)=>{
 let x=u-.5,z=.5-v,d=hypot((x-.25)*8,z-.16),e=hypot((x+.31)*8,z+.13)
 let m=z*117+1.8*sin(x*12+z*4)+sin(x*3.7)+3.9*cos(d*13)*Math.exp(-d*2)+3*cos(e*11)*Math.exp(-e*2)
 let grain=sin(m)*.46+cos(m*.45)*.26+sin(5*m-23*x)*.1
 let seam=clamp((abs(z)-.44)*16.6)**2+.8*clamp((abs(x)-.491)*110)**2
 return [x,.49+.009*grain-.096*seam-.013*sin(x*15+z*6),z,.825+.175*grain-.18*seam-.29*Math.exp(-e*11)]
 })
}
function shingle(){
 return patchGrid(336,111,(u,v)=>{
 let x=u-.5,j=v*10,r=j%1,b=Math.cos(2*PI*u*33),w=.51-.254*v
 let y=-.459+.973*v**1.27+.58*x*x*(1-v)**2+.033*r+.019*b+.002*cos(137*x-j)
 return [x*w*2,y,.526*(1-v),(.69+.179*b+.126*r)*(.49+.51*clamp(r*6))]})
}
function palmFan(){
 return patchGrid(92,12,(u,v)=>{
 let a=v-.5,d=abs(a),s=sin(PI*u)**.69,q=cos(2*PI*21*(u-.065*d))
 let edge=1-.51*(max(0,q)**6)*abs(a*2)
 return [u+.23*s*d,1.4*u-1.42*u*u-.45*d*d*s+.047*s*q*d,a*s*.49*edge,.69+.09*q+.13*sin(u*3)+.09*cos(a*7)]
 })
}
function rockFace(){
 let geom=new T.IcosahedronGeometry(.535,5),p=geom.attributes.position
 for(let j=0;j<p.count;j++){
 let x=p.getX(j),y=p.getY(j),z=p.getZ(j)
 let r=1+.12*sin(x*9+z*4)*cos(y*8)+.06*sin(z*17+x*2)*sin(y*15)+.025*cos(34*(x-y))
 p.setXYZ(j,x*r,y*r,z*r)
 }
 geom.computeVertexNormals()
 let normal=geom.attributes.normal
 for(let i=0;i<p.count;i++){let dir=V().fromBufferAttribute(normal,i).lerp(V().fromBufferAttribute(p,i).normalize(),.64).normalize();normal.setXYZ(i,dir.x,dir.y,dir.z)}
 return geom
}
function highSea(){
 const radius=t=>{let a=t*2-1;return a*(19+a*a*(39+642*a*a))}
 let mesh=patchGrid(730,730,(u,v)=>[radius(u),0,-radius(v)])
 mesh.deleteAttribute('color');mesh.deleteAttribute('normal');return mesh
}
function landscape(tx,tz,detail,base){
 const n=detail?264:61,step=48/61,hh=new Float32Array(62*62),rd=new Float32Array(hh.length)
 for(let j=0;j<=61;j++)for(let i=0;i<=61;i++){
 let x=tx*48+i*step,z=tz*48+j*step,u=x-A.x,v=z-A.z,k=j*62+i
 hh[k]=ground(x,z)
 if(A.id===4&&(abs(u)<4&&v<14&&v>-10||abs(v)<2&&abs(u)<16))hh[k]=2
 rd[k]=hypot(u,v)<38?min(abs(u-sin(v*.15)*2)-2.28,abs(v-12)-1.29):roadAt(A,x,z)-2.76
 }
 let tint=C(base),path=C(0x936641),sand=C(0xc1a672),sw=water()
 return patchGrid(n,n,(i,j)=>{
 let a=i*61,b=j*61,c=min(60,floor(a)),d=min(60,floor(b)),k=c+62*d,ax=a-c,bz=b-d
 let interp=f=>mix(mix(f[k],f[k+1],ax),mix(f[k+62],f[k+63],ax),bz)
 let x=(tx+i)*48,z=(tz+j)*48,y=interp(hh),l=interp(rd)
 let rip=sin(6.9*x+sin(z*4.7)+z*3.4)*.53+.36*cos(7*z-4.7*x)+.1*sin(x*25+z*19),r=.77+.08*sin(x*1.19+sin(z))+.09*cos(z*.75+x*.16)+rip*.058
 let p=clamp(.5-l*.97+rip*.14),s=clamp(1.19-(y-sw)*1.34+p*.04)
 let amp=clamp(min(i,j,1-i,1-j)*55)
 y+=amp*(rip*.039+.036*sin(x*1.9+z*.96))*(1-p*.7)
 return [x,y,-z,[r*mix(mix(tint.r,sand.r,s),path.r,p),r*mix(mix(tint.g,sand.g,s),path.g,p),r*mix(mix(tint.b,sand.b,s),path.b,p)]]
 })
}
function atelier(name){
 let k='studio '+name
 if(!mats.has(k)){
 let m=new T.MeshStandardMaterial({roughness:name==='shingle'?.44:.77,vertexColors:true,side:name==='frond'?T.DoubleSide:T.FrontSide})
 if(name==='frond')m.onBeforeCompile=litMat.onBeforeCompile
 if(name!=='frond')patina(m,name);mats.set(k,m)
 }
 return mats.get(k)
}
function railLamp(x,z){
 for(let j of [-1,1])for(let k of [-1,1])staticPart('tube',0x653829,x+j*.162,1.376,z+k*.162,.037,.616,.037)
 for(let j of [1.06,1.17,1.58,1.655])staticPart('tube',0x49343a,x,j,z,.534,.034,.534)
 for(let j=0;j<6;j++)staticPart('ring',0xc28857,x,.52+j*.045,z,.406,.406,.55,PI/2,0,j)
 staticPart('ball',0xebaa5a,x,2.016,z,.123,.181,.123)
}
function hutDetail(x,y,z,s,h,tall,r){
 const put=(t,c,a,b,d,w,m,f,rz=0)=>staticPart(t,c,x+s*a,y+s*b,z+s*d,w*s,m*s,f*s,0,0,rz)
 let up=h/s+.69
 for(let j of [-1,1]){
 staticPart('shingle',r,x,y+h+1.72*s,z,6.83*s,2*s,5.95*s,0,j>0?0:PI,0)
 for(let i of [-1,1]){
 put('tube',0x603933,2.47*i,up*.5+.53,j*1.94,.205,up-.15,.205)
 put('tube',0x74422e,2.71*i,1.08,j*2.32,.113,1.47,.113)
 put('ball',trim,2.71*i,1.799,j*2.32,.154,.192,.154)
 }
 put('box',0x773929,0,1.61,2.32*j,5.52,.103,.102)
 put('box',0x66312b,0,up+.065,2.96*j,6.49,.177,.23)
 for(let n=-10;n<=10;n++){
 put('tube',0xaa613c,.266*n,1.24,2.32*j,.048,.65,.048)
 put('box',trim,.296*n,up-.04,2.95*j,.11,.175,.118,PI/4)
 }
 for(let n=-13;n<=13;n++)put('box',0x8e5636,2.499*j,up*.5+.48,.15*n,.088,up-.18,.029)
 for(let i=0;i<tall;i++){
 let w=2.65*i
 put('box',0x603933,0,w+3.27,j*1.978,5.13,.18,.214)
 for(let q of [-1,0,1]){
 let xx=q*1.54
 put('box',0x613a30,xx,w+2.17,j*2.19,.942,.056,.101)
 put('box',0x82462a,xx,w+2.86,j*2.2,1.43,.153,.5)
 for(let k of [-1,1]){
 put('box',trim,xx+k*.58,w+2.07,j*2.139,.122,1.55,.123)
 put('box',wood,xx+k*.232,w+2.09,j*2.19,.048,1.39,.088)
 }
 }
 }
 put('tube',0x583b30,j*1.31,up+2.14,0,.166,.678,.166,-j*.33)
 put('ball',trim,j*1.413,up+2.44,0,.179,.249,.179)
 }
 put('box',0x62372a,0,up+1.986,0,3.31,.238,.315)
 put('box',trim,0,up+2.063,0,3.52,.127,.197)
}
function hull(){
 // Waterlines taper at bow and stern. Plank ridges and strakes crest above the keel.
 return patchGrid(672,760,(u,v)=>{
 let t=2*u-1,a=(v-.5)*3.55,b=Math.sin(a),c=Math.cos(a),r=1-.96*t*t
 let stripes=.5+.5*cos(a*46),grain=sin(t*8+sin(a*42)+a*257)
 let bevel=1+.011*stripes+.003*grain
 return [.49*b*r**.65*bevel,-.485*c*(.65+.35*r)*bevel+t*t*.221,t*.5,.76+.12*stripes+.11*grain]
 },true)
}
function skiff(parent,x,y,z,s,angle){
 let boat=new T.Group();parent.add(boat)
 boat.position.set(x,y,z);boat.rotation.y=angle;boat.scale.setScalar(s)
 let hullModel=piece(boat,'hull',0x91492d,0,.18,0,1.76,1.21,4.38)
 hullModel.material=atelier('hull');hullModel.material.color.set(0x844326)
 for(let i=0;i<=14;i++){
 let t=i/7-1,r=1-.94*t*t,d=.805*r**.65
 piece(boat,'box',i%2?0xbf8652:0xe0ab68,0,.308+.227*t*t,t*2.01,2*d,.114,.28,.2*t)
 for(let j of [-1,1]){
 piece(boat,'box',0x04717c,d*j,.332+.213*t*t,t*2.01,.107,.185,.38,.21*t,-j*t*.69)
 piece(boat,'tube',0xffba43,d*j,.429+.213*t*t,t*2.01,.073,.042,.073)
 }}
 for(let j of [-1,1])piece(boat,'tube',0x874327,0,.591,j*2.068,.141,.506,.171,j*.28)
 observeDraw(boat,'Perahu')
 return boat
}
