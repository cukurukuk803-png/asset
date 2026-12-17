// Polar boundary in atlas coordinates, shared by the telegraph and impact.
function footprint(m){
 let ring=[3,5,7,9].includes(m.shape)
 return {arc:ring?PI:m.shape===1?.89:PI/2,reach:m.range,width:ring||m.shape===1?Infinity:m.shape===6?.94:1.13}
}
function reachAt(shape,theta){
 if(abs(theta)>shape.arc+1e-7)return 0
 return min(shape.reach,shape.width/max(.00001,abs(sin(theta))))
}
function inShape(a,b,m,dir){
 let d=dist(a,b)
 return d<1e-7||d<=reachAt(footprint(m),wrap(angle(a,b)-dir))+1e-7
}
function areaArt(origin,m,dir,enemy,duration,released=false){
 const form=footprint(m),n=96,h=16
 let edge=[]
 for(let i=0;i<=n;i++){
  let q=(2*i/n-1)*form.arc,dx=sin(dir+q),dz=cos(dir+q),r=reachAt(form,q)
  for(let j=1;j<=48;j++)if(blocked(origin.x+dx*r*j/48,origin.z+dz*r*j/48,0)){r*=(j-1)/48;break}
  edge.push([dx*r,dz*r])
 }
 let geo=patchGrid(n,h,(u,v)=>{
  let [dx,dz]=edge[round(u*n)],x=origin.x+v*dx,z=origin.z+v*dz
  return [dx*v,floorAt(x,z)+.085,-dz*v,1]
 })
 let a=new Float32Array((h+1)*(n+1)*2)
 for(let j=0,k=0;j<=h;j++)for(let i=0;i<=n;i++){
  a[k++]=i/n;a[k++]=j/h
 }
 geo.setAttribute('uv',new T.BufferAttribute(a,2))
 let mat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
  uniforms:{tone:{value:C(enemy?0xff4536:m.name==='Pijar Tanah'?(A.id===4||night?0x00faff:0xff902e):m.name==='Simpul Daun'?0x96ed55:0x54f5e5)},
   progress:{value:0},released:{value:+released},kind:{value:m.shape},roundArea:{value:+(form.arc===PI)}},
  vertexShader:`varying vec2 p;uniform float progress,released,kind;
   void main(){
    p=uv;vec3 q=position;
    float wave=exp(-pow(abs(uv.y-progress)*8.,2.));
    if(kind==1.)q.y+=released*wave*(.48+.09*sin(uv.x*57.+progress*10.));
    gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);
   }`,
  fragmentShader:`varying vec2 p;uniform float progress,released,kind,roundArea;uniform vec3 tone;
   void main(){
    float r=p.y,u=p.x;
    float edge=min(1.-r,roundArea>.5?1.:min(u,1.-u)*r*2.);
    float border=1.-smoothstep(.011,.019,edge);
    float pulse=1.-smoothstep(.01,.036,abs(progress-r));
    float sigil=step(.9,fract(28.*u))*step(.91,r);
    float alpha=.13+.58*border+.31*pulse+.32*sigil;
    vec3 c=tone;
    if(released>.5){
     float d=abs(r-progress);
     float branch=abs(fract(12.*u+.13*sin(r*23.)+.12*sin(r*54.))-.5);
     if(kind==1.){
      alpha=(1.-smoothstep(.03,.24,d))*.72;
      c=mix(c,vec3(.87,1.,1.),smoothstep(.0,.065,.08-d+.02*sin(87.*u)));
     }else if(kind==2.){
      alpha=(1.-smoothstep(.026,.072,branch))*step(r,progress*2.);
     }else{
      alpha=(1.-smoothstep(.03,.09,branch))*step(1.-progress,r)+.4*(1.-smoothstep(.0,.08,abs(1.-r-progress)));
     }
     alpha*=1.-smoothstep(.73,1.,progress);
    }
    gl_FragColor=vec4(c,alpha);
    #include <colorspace_fragment>
   }`})
 let o=new T.Mesh(geo,mat)
 o.position.set(origin.x,0,-origin.z);o.renderOrder=3;o.userData={private:true,own:true}
 scene.add(o)
 let e={o,start:sim,end:sim+duration,progress:mat.uniforms.progress}
 effects.push(e);return e
}
