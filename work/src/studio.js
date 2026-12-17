let movingModel=false,backDrop,inspection,posterPair=null,portraitRig,inspectionId=0,tilt=0,lastPose='',studioReturn='title',currentPoster='',sunDisk,sceneStudio=false,photoPan=.5
const catalogKey=i=>studySites[i]?studySites[i][0]:i===0?'Aruna':i===-1?'Nara':i===-2?'Suri':S[i].name
function isStudio(){return ['edit','choose','title','photo'].includes(mode)}
function buildLights(){
 heroLight=new T.DirectionalLight(0xffedcb,2.36);heroLight.position.set(2.2,4,4.6);scene.add(heroLight)
 rimLight=new T.DirectionalLight(0xffc06f,3.8);rimLight.position.set(4,2.8,-4);scene.add(rimLight)
 studioLight=new T.DirectionalLight(0x92e9ff,1.35);studioLight.position.set(-3,2,-2);scene.add(studioLight)
 let texture=null
 backDrop=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({depthWrite:false,depthTest:true,uniforms:{bay:{value:texture},studio:{value:0},ratio:{value:1.7}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,.9999,1.);}',fragmentShader:`
 varying vec2 v;uniform sampler2D bay;uniform float studio,ratio;
 void main(){vec2 p=(v-.5)*vec2(min(1.,ratio/1.778),min(1.,1.778/ratio))+.5;
 vec2 loc=vec2(.454,.539)+(p-.5)*vec2(.342,.39);
 vec3 c=texture2D(bay,loc,1.15).rgb;
 float daylight=smoothstep(.05,1.,v.x);
 vec3 warm=vec3(1.,.58,.29)*.98*exp(-length((v-vec2(.91,.53))*vec2(1.25,1.))*4.);
 c=mix(vec3(.002,.009,.012),c*vec3(.86,.79,.69)+warm,.036+.964*daylight*daylight);
 c*=.56+.44*(1.-smoothstep(.4,.76,distance(v,vec2(.6,.61))));
 c*=.6+.4*smoothstep(.0,.22,v.y);
 vec2 u=v-vec2(.31,.53);u.x*=ratio;
 vec3 ground=mix(vec3(.006,.014,.018),vec3(.143,.18,.18),exp(-dot(u,u)*2.1));
 float y=abs(v.y-.086);
 ground+=.06*exp(-y*7.);
 c=mix(c,ground,studio);
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`}))
 backDrop.frustumCulled=false;backDrop.renderOrder=2000;scene.add(backDrop)
}
function showroom(id=inspectionId,reset=true){
 if(mode!=='photo'){studioReturn=mode;panel='';mode='photo';hudOff();clearKeys();inspectionId=-999}
 if(id!==inspectionId){
 movingModel=false;removeRigOverlay();clearObj(inspection);inspectionId=id;wireMode=false
 if(id>0)inspection=beast(id);else if(studySites[id])inspection=studioSite(id)
 else{inspection=person(catalogKey(id));if(id===0)dress(inspection.userData.body)}
 }
 if(reset){rotate=-.24;tilt=.04;zoom=1;photoPan=.5}
 let label=catalogKey(id),t=0,bcount=inspectSkin(inspection.userData.body)
 inspection.userData.body.traverse(n=>{if(n.isMesh&&!n.userData.wire){for(let p=n;p;p=p.parent)if(!p.visible&&p!==inspection&&p!==actorRoot)return;t+=(n.geometry.index?.count??n.geometry.attributes.position.count)/3}})
 $('layer').innerHTML='<div class="viewer"><div class="spread">'+btn('‹ Kembali','leaveHD')+'<span class="kicker">Galeri 3D</span></div><div class="stack control"><h2>'+label+'</h2><b>'+formatTri(t)+' segitiga model</b>'+(!bcount.total?'':'<small id="boneCount">'+bcount.total+' tulang • '+bcount.weighted+' berbobot</small>')+'<small>Seret untuk memutar • cubit atau gulir untuk detail</small>'+row(btn('‹','browse:-1'),'<select id="photoList">'+Array.from({length:126},(_,j)=>j===0?0:j===1?1:j===2?5:j===3?9:j===4?-1:j===5?-2:j<9?3-j:S.slice(1).filter(x=>!names[x.id])[j-9].id).map(k=>'<option value="'+k+'" '+(k===id?'selected':'')+'>'+catalogKey(k)+'</option>').join('')+'</select>',btn('›','browse:1'))+row(btn('Utuh','wideHD'),btn(studySites[id]?'Detail':'Wajah','closeHD'),btn('−','minus'),btn('+','plus'),btn('☼','light'),btn('Kisi','wireHD'),bcount.total?btn('Rig','rigHD'):'')+row(bcount.total?btn('Gerak','moveHD'):'','<small id="meshCount"></small>')+'</div></div>'
 $('photoList').onchange=e=>showroom(+e.target.value)
 snap=true;photoDirty=true
}
function leaveStudio(){
 movingModel=false;removeRigOverlay();clearObj(inspection);inspection=null;mode=studioReturn;inspectionId=-999;rotate=0;tilt=0;zoom=1;photoPan=.5;snap=true;forceHUD=true;photoDirty=true
 if(mode==='title')title();else if(mode==='edit')editor();else if(mode==='choose')choose();else{$('layer').innerHTML='';clearKeys()}
}
function stageLighting(){
 let show=isStudio(),poster=mode==='title',gaze=mode==='photo'
 if(sceneStudio!==show||lastPose!==mode){
 sceneStudio=show;lastPose=mode;photoDirty=true;resize()
 }
 backDrop.visible=show;world.visible=!show;sky.visible=!show
 if(!show){if(heroTitle){clearObj(heroTitle);heroTitle=null}sea.visible=(!cave(A.id)||A.id===27)&&player.y-sea.position.y<70}
 heroLight.intensity=show?1.2:.26;rimLight.intensity=poster?4.4:show?1.3:.34;studioLight.intensity=show?1.02:.12
 if(!show){rimLight.position.set(3,2.8,-4).applyQuaternion(cam.quaternion);rimLight.intensity=.68;heroLight.intensity=.38;rimLight.color.set(0xffc06f);studioLight.color.set(0x92e9ff);for(let e of effects)e.o.visible=true;return}
 portLight.intensity=fireLight.intensity=0
 rain.visible=sea.visible=false
 for(let e of effects)e.o.visible=false
 backDrop.material.uniforms.ratio.value=cam.aspect;backDrop.material.uniforms.studio.value=poster?0:1
 scene.fog.density=0;hemi.intensity=1.5;hemi.color.set(0xe1f6ff);hemi.groundColor.set(0x9d7378)
 sun.position.copy(at(player)).add(V(-3,5,4));sun.color.set([0xfffaf4,0x99cfff,0xffab66][settingsLight]);sun.intensity=1.56
 if(!poster&&settingsLight===0){rimLight.color.set(0xffffff);studioLight.color.set(0xffffff);hemi.color.set(0xffffff);hemi.groundColor.set(0xa29f9a)}else{rimLight.color.set(0xffc06f);studioLight.color.set(0x92e9ff)}
 heroLight.color.set([0xfff8ee,0xa7dcff,0xffcb94][settingsLight])
 let portrait=innerHeight>innerWidth,base=at(player),offset=0,dist=3,fov=35,elev=.05,cx=0,center=base.clone()
 for(let w of wild)w.o.visible=false
 npc.visible=false;avatar3.visible=poster||mode==='edit';boat3.visible=false;if(partner)partner.visible=false
 if(heroTitle)heroTitle.visible=poster
 hand.visible=false;if(poster){
 if(!heroTitle)heroTitle=beast(1)
 let s=portrait?.82:1,n=cam.aspect
 let X=portrait?.07:.189*n
 avatar3.position.copy(base).add(V(X,0,0));avatar3.rotation.y=-.38;avatar3.userData.body.rotation.set(0,0,0);pose(avatar3.userData.body,'head',.068,.049,-.058)

 let r=heroTitle;r.visible=true;r.position.copy(base).add(V(X-.043,1.091,.357));r.rotation.y=-1.19;r.rotation.z=.044;r.scale.setScalar(.338*s);r.userData.shadow.visible=false
 cradleContact(avatar3,r)
 for(let i of ['L','R']){pose(r.userData.body,'fin'+i,-.04,.073);pose(r.userData.body,'arm'+i,-.078,0,i==='R'?.14:-.14)}
 center.y+=portrait?1.04:1.368;dist=portrait?2.85:1.61;elev=.012
 }else{
 let subject=gaze?inspection:mode==='edit'?avatar3:preview,pet=gaze?inspectionId>0:mode==='choose'
 let id=gaze?inspectionId:chosen
 let scale=pet?(id===1?1.19:id===9?1.018:1.18):1
 if(subject){
 subject.visible=true;subject.position.copy(base);subject.rotation.y=rotate;subject.scale.setScalar(scale)
 subject.userData.shadow.visible=true
 if(gaze&&!pet&&!studySites[id])puppet(subject,player.x,player.z,player.y,PI-rotate,movingModel?2.52:0,movingModel?sim*7:0)
 if(gaze&&pet){
 let s=subject.userData.body,walk=movingModel?.76:0,t=movingModel?sim:0
 if(s.userData.motion)wildMotion(s,t,walk,0)
 else{
 rippleRig(s,t,walk,0)
 for(let i of [-1,1]){
 let k=i<0?'L':'R',v=i*sin(t*6)*walk
 pose(s,'leg'+k,.29*v);pose(s,'arm'+k,-.26*v);pose(s,'fin'+k,.086*v,0,.125*v)
 }
 pose(s,'tail',.09*walk,sin(t*5)*.3)
 }
 s.position.y=.026*walk*abs(sin(t*6));s.rotation.y=.123*sin(t*2.2)
 }
 if(!pet&&!studySites[id]){subject.userData.body.rotation.set(0,0,0)}
 }
 let focusY=pet?(id===9?.711:id===1?.382:id===5?.451:petFocus(subject,.5))*scale:1.05
 let closeY=pet?(id===9?1.003:id===1?.427:id===5?.49:petFocus(subject,1))*scale:studySites[id]?1:(subject?.userData.body.userData.human?DATA.models[subject.userData.body.name].height*subject.userData.body.scale.y-.127:1.52)
 center.y+=mix(focusY,closeY,clamp((1-zoom)*1.88))
 dist=(pet?3.61:3.85)*zoom;let fraction=gaze?.338:.295
 if(portrait){dist*=1.34;center.y-=(gaze?.52:.93)*zoom;fraction=.5}
 let halfX=Math.tan(fov*PI/360)*dist*cam.aspect
 center.x+=(1-2*fraction)*halfX;elev=gaze?tilt:.04
 }
 cam.fov=fov;cam.updateProjectionMatrix()
 cam.position.copy(center).add(V(0,dist*sin(elev),dist*cos(elev)));cam.lookAt(center)
}
const studySites={'-3':['Mercusuar','tower'],'-4':['Pusat kota','town'],'-5':['Gua utama','cavern']}
function studioSite(id){
 let root=new T.Group(),model=highLandmark(studySites[id][1],0,0,0,1)
 root.add(model);actorRoot.add(root);model.position.set(0,0,0)
 let box=new T.Box3().setFromObject(model),size=box.getSize(V()),v=box.getCenter(V())
 model.scale.setScalar(2.03/max(size.x,size.y,size.z))
 model.position.copy(v.multiplyScalar(-model.scale.x));model.position.y+=1
 root.userData.body=model;root.userData.shadow=shade(root);root.userData.shadow.position.y=1-.5*size.y*model.scale.x
 return root
}
let wireMode=false
const wireMat=new T.MeshBasicMaterial({color:0x062138,wireframe:true,transparent:true,opacity:.33,depthWrite:false})
function wireToggle(){
 if(!inspection)return
 wireMode=!wireMode
 let nodes=[]
 inspection.userData.body.traverse(n=>{if(n.isMesh&&!n.userData.wire)nodes.push(n)})
 for(let n of nodes){
 let layer=n.children.find(v=>v.userData.wire)
 if(!layer){
 layer=n.isSkinnedMesh?new T.SkinnedMesh(n.geometry,wireMat):new T.Mesh(n.geometry,wireMat);if(n.isSkinnedMesh){layer.bind(n.skeleton,n.bindMatrix);layer.boundingSphere=n.boundingSphere.clone()}
 layer.userData.wire=true;layer.frustumCulled=true;n.add(layer)
 }
 n.material.polygonOffset=wireMode;n.material.polygonOffsetFactor=1;n.material.polygonOffsetUnits=2
 layer.visible=wireMode
 }
 document.querySelector('[data-a="wireHD"]')?.classList.toggle('on',wireMode)
 photoDirty=true
}

function petFocus(subject,close){
 let d=subject?.userData.body?.userData.motion
 if(!d)return .6
 let head=d[1].chain[3].userData.start,body=d[0].chain[4].userData.start
 return close===1?head.y:max(.353,.6*head.y+.4*body.y)
}
