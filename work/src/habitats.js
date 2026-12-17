// Local coordinates in the atlas: +z north. All small props are batched by geometry.
function spar(c,a,b,r=.035,kind='tube'){
 const p=V(...a),q=V(...b),d=q.clone().sub(p);d.z*=-1
 const rot=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),d.clone().normalize()))
 p.lerp(q,.5)
 staticPart(kind,c,p.x,p.y,p.z,r,d.length(),r,rot.x,rot.y,rot.z)
}
function lineRope(a,b,sag,r=.026){
 let p=a
 for(let j=1;j<=12;j++){
  let t=j/12,q=a.map((x,k)=>mix(x,b[k],t)-(k===1?sag*4*t*(1-t):0))
  spar(0x997544,p,q,r);p=q
 }
}
function fishingPort(){
 const rand=rng(g.seed),rope=0xae8651
 for(let i of [-1,1]){
  for(let j=-2;j<=3;j++){
   let x=i*3.79,z=j*3.75
   if(j!==-1&&j!==0&&j!==3)lineRope([x,.67,z],[x,.67,z+3.75],.23,.047)
   for(let n=0;n<7;n++)staticPart('ring',n%3?rope:0x987041,x,.42+n*.037,z,.414,.414,.452,PI/2,.01,n)
   for(let n=0;n<24;n++){
    let a=rand()*6.28
    staticPart('bud',n%3?0x988564:0xcbbe96,x+.194*sin(a),-.64+rand()*.22,z+.194*cos(a),.059,.066,.067,a)
   }
  }
  for(let j of [-1,1]){
   let x=3.19*i,z=2.74*j
   for(let k=0;k<9;k++)staticPart('ring',rope,x,.038+k*.034,z,.65+.04*sin(k),.63,.42,PI/2,.07*k)
   for(let k=0;k<10;k++)staticPart('ring',k%3?0x966235:0xb5804b,x,.045+k*.056,z+j*.91,.48+k*.023,.48+k*.023,.46,PI/2)
   for(let k=0;k<16;k++){
    let a=k*PI/8
    spar(0x7a452b,[x+.23*sin(a),0,z+j*.91+.23*cos(a)],[x+.34*sin(a),.57,z+j*.91+.34*cos(a)],.019)
   }
  }
  let x=i*5.7
  for(let j of [-1,1])staticPart('pole',wood,x,.95,j*1.66,.084,2.22,.084)
  lineRope([x,1.96,-1.66],[x,1.96,1.66],.12)
  for(let j=0;j<19;j++){
   let z=-1.52+j*.17,y=1.84+.12*(z/1.66)**2
   spar(rope,[x,y,z],[x,y-.71,z+.35],.012)
   spar(rope,[x,y,z],[x,y-.71,z-.35],.012)
   staticPart('ball',0x54473c,x,y-.73,z,.077,.094,.065)
   if(j%2)staticPart('ball',0xad9970,x,y-.24,z,.098,.455,.114,.15,.4)
  }
  for(let j=0;j<3;j++){
   let x=i*(5+j*3),z=4+j*2
   let y=ground(A.x+x,A.z+z)-A.y
   if(y>-.8)fern(x,y,z,1.1)
  }
 }
 lineRope([3.79,.61,-7.5],[13,.37,-8],.89)
 lineRope([-3.79,.61,-3.75],[-17,.58,-5],1)
}
function fern(x,y,z,s){
 for(let i=0;i<8;i++)staticPart('frond',i%3?0x386441:0x719047,x,y,z,s,s*1.86,s*.61,0,i*2.4,.14+.49*hash(i,x))
}
function habitat(){
 let id=A.id,rand=rng(139+g.seed+id),done=!!g.flags[id],snow=[22,23,30].includes(id),lava=[6,24,25].includes(id)
 const levelAt=(x,z)=>ground(A.x+x,A.z+z)-A.y
 if(id===4)fishingPort()
 if(id===5)for(let i of [-1,1]){
  let open=i<0?g.flags.kanal:done
  staticPart('box',wood,9,open?1.5:-.16,6*i,5.8,1.6,.27)
  for(let j of [-1,1])staticPart('pole',0x453a2e,9+2.85*j,.5,6*i,.27,4,.28)
 }
 if(id===28)for(let i of [-1,1]){
  staticPart('box',0x675952,1.06*i,.067,0,.13,.16,33)
  for(let j=-4;j<5;j++)lineRope([5*i,5.9,j*4],[5*i,5.9,j*4+4],.7,.075)
  for(let j=0;j<7;j++)staticPart('box',done?0x64eaca:0xad5426,5*i,1.8,8+j*.46,.21,.72,.28,0,0,0,false)
 }
 if(id===30)for(let i=0;i<3;i++){
  let a=2*PI*i/3+.63,x=8*sin(a),z=8*cos(a),y=levelAt(x,z)
  staticPart('box',0x493732,x,y,z,5,.27,3,0,-a)
  flag(x,y,z,1.28)
  for(let n=-2;n<=2;n++)staticPart('pole',wood,x+n*cos(a),y+.52,z-n*sin(a),.13,1.11,.13)
 }
 if(id===2)tower(7,21,12)
 if(id===11)for(let i=-1;i<=1;i++){
  let x=8+i*2
  staticPart('rock',0x565355,x,2,21,3,7,4)
  for(let j=0;j<6;j++)staticPart('tube',j%2?0x85a7ae:0xb3dcda,x+.18*j,2.2,18,.28,6.4,.31,-.14)
 }
 for(let j=0;j<54;j++){
  let a=rand()*6.28,d=6+rand()*17,x=d*sin(a),z=d*cos(a),y=levelAt(x,z),s=.55+rand()
  if(abs(x)<3.5||abs(z)<2.3||id===4||blocked(A.x+x,A.z+z))continue
  if(ocean()){
   if(j%3===0)for(let i=0;i<6;i++)staticPart('frond',0x285544,x,-A.y-.36,z,s,s,s*.23,0,i,.4)
   continue
  }
  if(cave(id)){
   if(id===29){
    let p=[x,0,z]
    for(let i=1;i<=9;i++){
     let q=[x+.88*sin(i*.84+a),i,z+1.46*cos(i*.56+a)]
     spar(0x593c2b,p,q,.81-i*.06,'pole');p=q
    }
   }else{
    staticPart('pole',0x675951,x,8,z,s,2+3*s,s,PI)
    staticPart('rock',0x554f49,x,y,z,s,s*.79,s)
   }
  }else if(snow||lava||burning()){
   let c=snow?0x738f9e:0x3e3535
   staticPart('rock',c,x,y,z,s*1.5,s*1.8,s,0,a,.29)
   if(snow)staticPart('rock',id===23?0x92d3e2:0xd9e8ed,x,y+s*.65,z,s*1.64,s*.94,s*1.16,0,a,.29)
   else{
    for(let i=0;i<6;i++)staticPart('rock',i%2?0x322b2b:0x463738,x+rand(),y,z+rand(),.4,.22,.54)
    if(id===2||id===5)tree(x,y,z,s,rand)
   }
  }else if(y>water()-A.y-.3){
   if(id===15||id===16||id===1){
    for(let i=0;i<5;i++)spar(0x64412e,[x+1.9*sin(i*1.3),y-1,z+cos(i*1.3)],[x,y+1.55,z],.25,'pole')
    tree(x,y,z,s,rand)
   }
   if(id===20||id===21)for(let i=0;i<8;i++)staticPart('pole',0xab933d,x+rand(),y+.27,z+rand(),.054,s,.054,0,a,.38)
   else fern(x,y,z,s)
  }
 }
}
