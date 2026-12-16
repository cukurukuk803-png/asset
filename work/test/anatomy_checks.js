// This file is included only when SUITE=1
window.auditMotion=function(){
 let data=[],oldTime=sim,oldMode=mode
 mode='photo';movingModel=true
 for(let id=-2;id<=120;id++){
 let root=id>0?beast(id):person(catalogKey(id)),model=root.userData.body,skeleton=model.userData.skeleton
 if(!id)dress(model)
 let joints=new Set(),verts=0,errors=0,rows=[],ln=skeleton.bones.length
 let target=V()
 model.traverse(m=>{
 if(!m.isSkinnedMesh||!m.visible)return
 let s=m.geometry.attributes,idx=s.skinIndex.array,w=s.skinWeight.array
 verts+=idx.length/4
 let sample=new Map(),last=new Uint32Array(ln),mid=new Int32Array(ln).fill(-1)
 for(let j=0;j<idx.length;j+=4){
 if(w[j]+w[j+1]+w[j+2]+w[j+3]!==255)errors++
 for(let a=j;a<j+4;a++)if(w[a]){
 const k=idx[a];if(k>=ln)errors++
 last[k]=j/4;if(j%512===0&&w[a]>=24)mid[k]=j/4
 if(!sample.has(k)){sample.set(k,j/4);joints.add(k)}
 }
 }
 for(let [bone,first] of sample)for(let i of [first,mid[bone],last[bone]])if(i>=0)rows.push({m,bone,i})
 })
 function poseTest(t){
 sim=t
 if(id>0){
 if(model.userData.motion)wildMotion(model,t,.73,.4)
 else{
 rippleRig(model,t,.73,.4)
 for(let i of [-1,1]){
 let k=i<0?'L':'R',v=i*sin(t*6)*.76
 pose(model,'leg'+k,.29*v);pose(model,'arm'+k,-.26*v);pose(model,'fin'+k,.086*v,0,.125*v)
 }
 pose(model,'tail',.1,.35*sin(t*5))
 }
 }else puppet(root,player.x,player.z,player.y,PI,3,7*t,false,.2)
 root.updateMatrixWorld(true);skeleton.update()
 return rows.map(({m,i})=>m.getVertexPosition(i,V()))
 }
 let a=poseTest(.18),b=poseTest(.66),moved=new Set()
 for(let j=0;j<a.length;j++){
 let d=a[j].distanceTo(b[j])
 if(!Number.isFinite(d))errors++
 if(d>.00001)moved.add(rows[j].bone)
 }
 let activated=new Set(),rot=new T.Quaternion().setFromAxisAngle(V(.35,.86,.67).normalize(),.138)
 for(let j=0;j<rows.length;j++){
 let {bone,m,i}=rows[j];if(activated.has(bone))continue
 let bn=skeleton.bones[bone],old=bn.quaternion.clone()
 bn.quaternion.multiply(rot);bn.updateMatrixWorld(true)
 let d=m.getVertexPosition(i,V()).distanceTo(b[j])
 if(!Number.isFinite(d))errors++
 if(d>1e-7)activated.add(bone)
 bn.quaternion.copy(old);bn.updateMatrixWorld(true)
 }
 data.push({id,activated:activated.size,stuck:[...joints].filter(j=>!activated.has(j)).map(j=>skeleton.bones[j].name),name:catalogKey(id),rig:ln,weighted:joints.size,moved:moved.size,vertices:verts,errors})
 clearObj(root);freeDense()
 }
 sim=oldTime;mode=oldMode;movingModel=false
 return data
}
