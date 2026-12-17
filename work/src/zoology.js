function inspectSkin(root){
 let actual=new Set(),used=new Set()
 root.traverse(n=>{
 if(n.isBone)actual.add(n)
 if(!n.visible||!n.isSkinnedMesh||n.userData.wire)return
 let ix=n.geometry.attributes.skinIndex.array,sw=n.geometry.attributes.skinWeight.array,group=n.skeleton.bones,marks=new Uint8Array(group.length)
 for(let j=0;j<ix.length;j++)if(sw[j]>0)marks[ix[j]]=1
 for(let j=0;j<marks.length;j++)if(marks[j])used.add(group[j])
 })
 return {total:actual.size,weighted:used.size}
}
let overlay
function removeRigOverlay(){if(overlay){overlay.children[0]?.material.dispose();overlay.removeFromParent();overlay.dispose();overlay=null}}
function toggleRigOverlay(){
 if(overlay)removeRigOverlay()
 else{
 let model=inspection.userData.body
 overlay=new T.SkeletonHelper(model);overlay.material.depthTest=false;overlay.material.depthWrite=false
 overlay.material.transparent=true;overlay.renderOrder=5000;overlay.frustumCulled=false
 if(overlay.setColors)overlay.setColors(C(0xffb552),C(0x81ffec))
 let dots=new T.Points(overlay.geometry,new T.PointsMaterial({color:0xffd46e,size:3.4,sizeAttenuation:false,depthTest:false,depthWrite:false,transparent:true}))
 dots.renderOrder=5001;dots.frustumCulled=false;overlay.add(dots);scene.add(overlay)
 }
 document.querySelector('[data-a="rigHD"]')?.classList.toggle('on',!!overlay)
 photoDirty=true
}
// Rest-space articulated chains. The inverse bind matrix is computed independently for each submesh.
const sections=new Map()
function skinSection(g,offset,count,axis,negative){
 let key=[g.id,offset,count,axis,negative].join(':')
 if(sections.has(key))return sections.get(key)
 let b=new T.BufferGeometry();b.index=g.index;b.attributes={...g.attributes};b.boundingSphere=g.boundingSphere
 let p=g.attributes.position.array,n=p.length/3,ix=new Uint16Array(4*n),wt=new Uint8Array(4*n)
 for(let j=0;j<n;j++){
 let u=clamp(.5+(negative?-1:1)*p[j*3+axis])*(count-1),a=floor(u),v=round((u-a)*255)
 ix[j*4]=offset+a;ix[j*4+1]=offset+min(a+1,count-1);wt[j*4]=255-v;wt[j*4+1]=v
 }
 b.setAttribute('skinIndex',new T.BufferAttribute(ix,4));b.setAttribute('skinWeight',new T.BufferAttribute(wt,4,true))
 sections.set(key,b);return b
}
function wildRig(o,s,main,head,fins){
 const feet=o.userData.feet=[]
 let all=o.children.slice(),bones=[],motion=[],nodes=[],byZone={}
 o.clear()
 let plan=all.map((part,j)=>{
 let eye=part.material.name==='eye',sz=part.scale,p=part.position,axis=sz.x>sz.y&&sz.x>sz.z?0:sz.y>sz.z?1:2
 let what=part.userData.section
 if(!what)throw Error('Bagian tanpa label '+s.name)
 if(what==='spine'||what==='skull')axis=2
 if(what==='leg'&&sz.y>.16)axis=1
 let negative=axis===1&&what==='leg'&&!part.userData.directed||axis===2&&what==='tail'||axis===0&&p.x<0
 let count=wildPlans[s.archetype][what]??(what==='spine'?9:what==='skull'?7:eye?1:what==='fin'?7:what==='leg'?5:what==='tail'?5:sz.length()<.09?1:3)
 return {part,j,what,axis,negative,count}
 })
 let sum=()=>plan.reduce((q,a)=>q+a.count,0)
 for(let i=0;sum()<116;i++){let a=plan[i%plan.length];if(a.count>1)a.count++}
 for(let i=plan.length-1;sum()>328&&i>=0;i--)if(plan[i].count>2&&i>1)plan[i].count=2
 if(sum()>400)throw Error('Rangka terlalu besar '+s.name)
 for(let {part,j,what,axis,negative,count} of plan){
 let start=bones.length,parent=what==='spine'?o:what==='skull'?byZone.spine[6]:what==='face'||what==='eye'?byZone.skull[3]:what==='tail'?byZone.spine[0]:byZone.spine[4]
 let chain=[],old=parent===o?V():parent.userData.start
 for(let h=0;h<count;h++){
 let pivot=V();pivot.setComponent(axis,count===1?0:(negative?-1:1)*(h/(count-1)-.5));pivot.multiply(part.scale).applyQuaternion(part.quaternion).add(part.position)
 let b=new T.Bone();b.position.copy(pivot).sub(old);b.userData.start=pivot;old=pivot
 b.name=what+'.'+j+'.'+h;parent.add(b);bones.push(b);chain.push(b);parent=b
 }
 if(part.userData.foot)feet.push(part.userData.lower?chain[chain.length-1]:chain[0])
 byZone[what]=chain
 let geom=skinSection(part.geometry,start,count,axis,negative),m=new T.SkinnedMesh(geom,part.material)
 m.boundingSphere=geom.boundingSphere.clone();m.boundingSphere.radius+=.7;m.position.copy(part.position);m.scale.copy(part.scale);m.quaternion.copy(part.quaternion);m.name=what+'.'+j
 o.add(m);nodes.push(m);motion.push({chain,what,sign:part.position.x<0?-1:1,j,phase:part.position.z<0?PI:0})
 }
 o.updateMatrixWorld(true)
 let sk=new T.Skeleton(bones)
 for(let m of nodes)m.bind(sk,m.matrixWorld)
 o.userData.skeleton=sk;o.userData.motion=motion;o.userData.fins=null
}
function wildMotion(o,t,speed,act){
 for(let {chain,what,sign,j,phase} of o.userData.motion){
 let s=sin((o.userData.pace||8)*t+phase)*sign
 if(what==='leg'&&o.userData.perched){
  chain[0].position.copy(chain[0].userData.start).sub(chain[0].parent.userData.start)
  if(sign===1)chain[0].position.y+=.12*(o.userData.fold||0)
 }
 for(let i=0;i<chain.length;i++){
 let b=chain[i],wave=t===0?0:sin(4.5*t+i*.67+j*.12),v=i/chain.length
 if(what==='fin'){
   b.rotation.z=sign*(t?(o.userData.perched?.012:.069)*sin(t*7-v*3)+.032*act:0)
   b.rotation.x=(o.userData.swimmer?.072:.015)*wave
  }
 else if(what==='leg')b.rotation.x=s*speed*(i===0?.35:i<=2?-.19:.052)
 else if(what==='tentacle')b.rotation.x=wave*.069
 else if(what==='arm')b.rotation.x=s*.045*(1+speed)
 else if(what==='tail')b.rotation.y=wave*(.046+speed*.054)
 else if(what==='spine')b.rotation.y=wave*(o.userData.swimmer?.045+.032*speed:.006+.011*speed)
 else if(what==='skull')b.rotation.x=.006*wave-.029*act+.029*(o.userData.fold||0)
 else if(what==='eye')b.rotation.y=.1*wave
 else b.rotation.z=wave*(what==='crest'?.047:.011)
 }
 }
}
const wildPlans={
 quad:{pairs:2,leg:5},eel:{pairs:0,spine:19,tail:9},
 avian:{pairs:1,fin:9,leg:4},fish:{pairs:0,fin:6,tail:7},
 biped:{pairs:1,leg:7,arm:5},tentacle:{pairs:0,tentacle:10},
 shell:{pairs:4,leg:3},hybrid:{pairs:0,arm:6,tail:11}
}
function anatomyWild(o,s){
 let type=s.archetype,plan=wildPlans[type],upright=type==='biped'

 let id=s.id,f=s.form,rng1=rng(587*id),rnd=rng1(),wings=/burung|merpati|flamingo|bangau/.test(f),bat=/kelelawar/.test(f),bug=/capung|kumbang|kupu|ngengat|belalang|ulat|kaki seribu/.test(f),flying=bat||wings||/ngengat|kupu|capung/.test(f)
 let ray=/pari/.test(f),worm=type==='eel',fish=type==='fish'
 let shell=/kura|siput|keong|kumbang|trenggiling/.test(f),snail=/keong|siput/.test(f),turtle=/kura/.test(f),crab=type==='shell'&&!snail&&!bug,spider=/laba/.test(f),frog=/katak|kodok/.test(f),horn=/rusa|kijang|kambing|kerbau/.test(f)
 let perched=wings&&/dermaga|pemancing|bangau|flamingo|sawah|pipit/.test(f)
 let reptile=/kadal|tokek|cicak|buaya|biawak|salamander|reptil|naga/.test(f),long=worm||reptile
 let c=id===13?0x719eab:id===120?0x485994:colors[s.types[0]],b=colors[s.types[1]]||[0xc39b61,0x708778,0x603924,0x715855][id%4],belly=0xc6b995,black=0x241e1b,iris=0xae7a3f
 let h=horn?.674:crab||long||snail||bug?.254:reptile?.22:fish?.433:wings?.564:.39
 let tall=crab?.254:long?.26:ray?.14:fish?.454:wings?.466:bug?.307:.493
 let width=ray?1.11:crab?.879:long?.334:horn?.399:fish?.369:bug?.353:.46+.079*rnd,bodyL=long?1.06:crab?.62:bug?.719:fish?1.016:.88
 let z=bodyL*.474,y=h+(wings?.26:horn?.399:snail?.159:reptile?.042:fish||crab||worm?0:.126)
 let headW=ray?.4:horn?.26:wings?.285:crab?.467:long?.271:frog?.452:bug?.256:fish?.33:.351
 let headH=wings?.264:fish?.307:crab?.184:long?.18:horn?.282:ray?.14:bug?.18:.31
 if(ray)headH=.148
 let headL=horn?.354:crab?.224:wings?.294:reptile?.359:.327
 // Individual proportions use a fixed seed, independent of the capture RNG.
 let size=.87+.27*rng1()
 width*=size;tall*=.91+.17*rng1();bodyL*=1.07+.24*rng1()
 headW*=.84+.21*rng1();headH*=.83+.18*rng1()
 if(perched){h+=.092;y+=.191;tall*=.81;headW*=.88;headL*=.82}
 if(id===120){width=.524;tall=.49;bodyL=1.22;h=.46;y=.84;headW=.41;headH=.327;headL=.53}
 if(ray){width*=1.19;headH=.12}
 if(crab){tall*=.81;width*=1.1}
 z=.435*bodyL
 if(upright){h=.48;tall=.61;bodyL=.36;y=.83;z=.12}
 if(worm){bodyL=1.52;headW=.23;headH=.21;z=.7}
 if(type==='hybrid'){h=.72;y=1.11;z=.05;width=.41;tall=.64;bodyL=.34;headW=.39;headH=.37}
 if(type==='tentacle'){h=.96;y=.62;z=.04;width=.44;tall=.74;bodyL=.4;headW=.48;headH=.34}
 let surface=wings?'plume':crab||bug||snail?'shell':long||fish||frog||turtle?'scale':'fur'
 let fins=[]
 function dot(color,x,y,z,a,b,d,form=surface,what='flank',ang=0,rx=0,ry=0){
 let part=piece(o,'ball',color,x,y,z,a,b,d,rx,ry,ang)
 part.userData.kind=form;part.userData.section=what;return part
 }
 function line(col,A,B,w,r=w,form='limb',what='flank'){
 let p=V(...A),dir=V(...B).sub(p),v=p.clone().addScaledVector(dir,.5)
 let m=dot(col,v.x,v.y,v.z,w,dir.length()+w*.43,r,form,what)
 m.userData.directed=true
 m.quaternion.setFromUnitVectors(V(0,1,0),dir.normalize());return m
 }
 if(id===108){h=.78;tall=.48;width=.89;bodyL=.84}
 let main=dot(c,0,h,0,width,tall,bodyL,surface,'spine')
 let head=dot(c,0,y,z,headW,headH,headL,surface,'skull')
 if(type==='tentacle'||type==='hybrid'){
  for(let side of [-1,1]){
   dot(iris,.18*side,y,.146,.104,.12,.071,'eye','eye')
   dot(black,.18*side,y,.17,.067,.084,.045,'eye','eye')
   if(type==='hybrid'){
    line(c,[side*.14,.91,0],[side*.43,.52,.21],.125,.1,'scale','arm')
    for(let j=0;j<5;j++)line(b,[side*.08,1.21,0],[side*(.21+.025*j),.86-.07*j,-.22],.09,.11,'plume','crest')
    dot(b,side*.236,.24,-.74,.54,.09,.28,'plume','tail',side*.24,0,side*.36)
   }else dot(b,side*(id===108?.43:.19),id===108?.81:1.11,0,id===108?.56:.24,id===108?.24:.42,.12,'plume','fin',side*.52)
  }
  if(type==='hybrid'){
   line(c,[0,.61,0],[0,.22,-.29],.35,.34,'scale','tail')
   line(c,[0,.23,-.25],[0,.21,-.74],.181,.17,'scale','tail')
  }else for(let j=0;j<8;j++){
   let a=j*PI/4,r=id===108?.88:j%2?.64:.4
   line(j%2?c:b,[.11*cos(a),.56,.11*sin(a)],[r*cos(a),.072,r*sin(a)],.109,.097,'limb','tentacle')
  }
  o.userData={swimmer:true,flying:true,pace:7}
  return sculptAnimal(o,s,main,head,fins)
 }
 if(perched||id===120){
  let bend=[0,y-(perched?.18:.22),z-.146]
  line(c,[0,h,.11],bend,headW*.86,headW*.95,surface)
  line(belly,bend,[0,y,z],headW*.66,headW*.72,surface,'face')
 }else line(c,[0,h,.086],[0,y,z-.018],headW*.79,headW*.83,surface)
 dot(belly,0,h-tall*.192,.024,width*.847,tall*.647,bodyL*.828,surface)
 if(shell){
 let R=snail?.494:.407,cy=snail?h+.167:h+.099
 dot(b,0,cy,-.081,R*1.62,R*(snail?1.51:1),R*1.94,'shell')
 for(let i=0;i<8;i++){
 let a=i*.7854
 dot(i%3?c:b,.221*cos(a),cy+R*.331,-.081+.251*sin(a),.211,.102,.277,'shell','flank',-.45*cos(a),.28*sin(a),-a)
 }}
 if(wings){
 let reach=/flamingo|bangau|pemancing|panjang/.test(f)?.318:.17; if(id===13)b=0xdf9539
 line(b,[0,y-.02,z+.067],[0,y-.076,z+reach+.116],.107,.081,'beak','face')
 line(black,[0,y-.041,z+.067],[0,y-.088,z+reach+.116],.083,.049,'beak','face')
 }else if(horn||(!fish&&!turtle&&!bug&&!long&&!frog&&!crab&&!snail)){
 let nose=horn?.242:.178
 dot(b,0,y-.059,z+nose*.66,headW*.674,.15,nose*1.11,'fur','face',0,.14)
 dot(black,0,y-.041,z+nose*1.204,.071,.041,.039,'eye','face')
 }else if(!crab){
 dot(belly,0,y-headH*.182,z+.032,headW*.894,headH*.511,headL*.913,surface,'face')
 }
 for(let i of [-1,1]){
 let eyex=headW*.307,eyey=y+headH*.083,eyez=z+headL*.342,eyeSize=bug?.085:wings?.033:.04+rnd*.013
 if(crab||snail){
 eyex=headW*.307;eyey=y+.183;eyez=z+.058
 line(c,[i*.083,y,z],[i*eyex,eyey,eyez],.042,.041,'shell','face')
 }
 if(wings||fish||horn){eyex=headW*.385;eyez=z+headL*.226}
 dot(c,i*eyex,eyey,eyez-.013,eyeSize*1.51,eyeSize*1.47,eyeSize*1.46,surface,'face')
 dot(iris,i*(eyex+.009),eyey,eyez+.009,eyeSize*1.16,eyeSize*1.12,eyeSize*1.13,'eye','eye')
 dot(0x161c19,i*(eyex+.017),eyey,eyez+.017,eyeSize,eyeSize,eyeSize,'eye','eye')
 if(!fish&&!worm&&!snail){
 if(upright)line(c,[i*.13,.66,0],[i*.312,.39,.18],.104,.108,surface,'arm')
 let n=bug&&type==='shell'?3:plan.pairs
 for(let j=0;j<n;j++){
 let v=n===1?0:.231-j*.432/(n-1),step=(crab||bug?.448:reptile||frog||turtle?.307:width*.451)
 let a=[width*.25*i,h,v],l=[step*i,h*(crab||bug?1.19:.556),v+(j?.084:-.065)],end=[(step+(bug||crab?.229:reptile?.124:.016))*i,.052,v-.037]
 let r=crab?.098:wings||bug?.048:horn?.142:.18
 line(c,a,l,r,r*1.13,surface,'leg')
 let lower=line(b,l,end,r*.61,r*.63,'limb','leg')
 lower.userData.foot=lower.userData.lower=true
 dot(horn?black:b,end[0],.044,end[2]+.037,r*.83,.082,r*.85+.056,surface,'leg').userData.foot=true
 if(!horn&&!crab&&!bug)for(let d=-1;d<=1;d++)line(belly,[end[0]+.019*d,.042,end[2]+.046],[end[0]+.043*d,.016,end[2]+.151],.021,.026,'beak','leg').userData.foot=true
 }}
 if(crab&&!spider){
 let a=[.316*i,h-.031,.184],d=[.554*i,h+.134,.237],e=[.531*i,h+.145,.517]
 line(c,a,d,.136,.138,'shell','leg');line(c,d,e,.192,.166,'shell','leg')
 for(let q of [-1,1])line(q<0?c:b,[e[0],e[1]+q*.034,e[2]-.044],[e[0]-i*.062,e[1]+q*.096,e[2]+.209],.108,.092,'beak','leg')
 for(let q=0;q<6;q++)line(belly,[e[0]-.02*i,e[1]-.064,e[2]+q*.027],[e[0]-.02*i,e[1]-.017,e[2]+q*.027],.013,.013,'beak','leg')
 }
 if(bug||crab){
 let a=[i*.058,y+.021,z+.021],d=[i*.15,y+.228,z+.106]
 line(b,a,d,.021,.021,'limb','face');line(c,d,[i*.257,y+.308,z+.146],.013,.014,'limb','face')
 }
 if(perched){
  for(let j=0;j<9;j++){
   let a=[i*width*.34,h+.086-j*.018,.127-j*.036]
   let d=[i*(width*.49+.016*sin(j)),h+.01-.019*j,-.39-.037*j]
   fins.push(line(j%4===0?0x314859:c,a,d,.087,.115,'plume','fin'))
  }
  for(let j=0;j<4;j++)line(j%2?0x273c43:c,[.047*i,h,-.29],[i*(.068+.027*j),h+.123-j*.03,-.81+j*.04],.083,.104,'plume','tail')
 }else if(flying||fish||id===120){
 let reach=id===120?1.07:ray?1.18:wings||bat?.82:bug?.671:id===3?.679:.42
 for(let n=0;n<(fish&&!ray?4:8);n++){
 let a=[i*width*.245,h+.079-.013*n,.133-.031*n]
 let d=[i*(reach-.022*n),h+.201-.026*n+.034*sin(n*.43),.102-.086*n]
 if(id===120){d[1]+=.53-.042*n;d[2]-=.27;a[1]+=.063}
 if(ray||bat||fish){d[2]-=.105*n;d[1]-=.105}
 let m=line(n%4?c:b,a,d,ray?.119:fish?.066:.098,ray?.42:fish?.215:.178,'plume','fin');fins.push(m)
 }}
 if(horn||/kucing|tikus|tupai|kelinci|musang|kelelawar|kera|monyet|beruang/.test(f)){
 let l=/kelinci/.test(f)?.427:.158
 line(c,[i*headW*.295,y+.069,z-.037],[i*(headW*.406+.068),y+l,z-.081],.091,.062,'plume','face')
 }
 if(id===120){
  for(let j=0;j<5;j++){
   let a=[.17*i,y+.08-j*.032,z-.079]
   line(0xbba05d,a,[i*(.28+.035*j),y+.26-.036*j,z-.34-.023*j],.075,.091,'plume','face')
  }
 }
 if(horn||/naga/.test(f)){
 let p=[i*.073,y+.107,z-.057]
 for(let j=0;j<4;j++){
 let q=[p[0]+i*(id===120?.091:.037),p[1]+(id===120?.128:.074),p[2]-.051+.037*j]
 line(b,p,q,.047-.007*j,.044-.007*j,'limb','face')
 if(j>0)line(belly,p,[q[0]+i*.045,q[1],q[2]-.073],.024,.022,'beak','face')
 p=q
 }}
 }
 if(!crab&&!snail&&!perched){
 let v=[0,h,-bodyL*.321],n=worm?10:fish?4:6
 for(let j=0;j<n;j++){
 let u=j/n,r=worm?.253*(1-u*.84):fish?.276*(1-u*.89):reptile?.179*(1-.88*u):/tupai|musang/.test(f)?.152:.084
 let q=[sin(u*4)*(.031+.084*rnd),h+(fish?.057:wings?.121:.236)*u,-bodyL*.374-(j+1)*(.046+.042*rnd)]
 line(j%4===1?b:c,v,q,r,r*1.03,surface,'tail');v=q
 }
 if(id===6||id===96||id===3||id===120)for(let i of [-1,1]){
  line(id===3?0x7dd5df:b,v,[v[0]+.147*i,v[1]+.117,-1.33],.094,.146,'plume','tail')
 }
 if(fish)for(let i of [-1,1])line(b,v,[v[0],v[1]+i*.167,v[2]-.24],.124,.061,'plume','tail')
 }
 if(!snail&&!crab&&!shell)for(let j=0;j<3+id%4;j++){
 let z=.111-j*.054
 line(j%3===2?b:c,[0,h+tall*.35,z],[0,h+tall*(.48+rnd*.257)+.033*cos(j),z-.129],.049,.09,'plume','crest')
 }
 o.userData={fins,flying:flying&&!perched||fish,perched,swimmer:fish||worm,pace:bug?13:crab?11:horn?6.6:8+2*rng1()}
 sculptAnimal(o,s,main,head,fins)
}
