import os,sys,numpy as np,json,math as m,gzip,struct
from pathlib import Path
from mathutils import Euler
import bpy as b
here=Path(__file__).resolve().parent
os.chdir(here)
original=(here.parent/'model.py').read_text()
exec(original[original.index('palette='):original.index('def make(')])
rawPalette=palette.copy()
bones={};parts=[]
def convert(a):return (a[0],-a[2],a[1])
exec((here/'fauna.py').read_text())
exec((here/'membrane.py').read_text())
def generate(k):
 b.ops.wm.read_factory_settings(use_empty=True)
 name=['Aruna','Nara','Suri','Riaksa','Ranggas','Sembilu'][k]
 morph(k)
 areas=np.array([np.prod(d[3])**.53 for d in parts]);ns=np.maximum(7,np.ceil(np.sqrt(areas/areas.sum()*1250000/4))).astype(int)
 points=[];coords=[];face=[];indices=[];ranges=[];mt=list(dict.fromkeys(p[1] for p in parts));off=0;chunks=[];ao=[]
 centers=np.array([p[2] for p in parts]);radii=np.array([np.prod(p[3])**(1/3) for p in parts])
 for j,((bone,c,center,size,rot,taper),n) in enumerate(zip(parts,ns)):
  m2=n*2;u,v=np.meshgrid(np.arange(m2)/m2,np.arange(1,n)/n)
  a=np.r_[0,u.ravel(),0]*2*np.pi;d=(np.r_[0,v.ravel(),1]-.5)*np.pi
  f=np.cos(d);h=np.sin(d);vx=f*np.sin(a)*(1+taper*h);vz=f*np.cos(a)*(1+taper*h)
  detail=0
  if c in ['coat','pants','bag','scarf','shirt','boot','hair']:
   detail=.011*np.cos(17*a+np.sin(6*d+.7*j)*1.7)+.005*np.cos(38*a+5*d)+.014*np.sin(18*d+3*np.sin(a*3))
   if c=='hair':detail=.018*np.sin(27*a+2.5*d)+.007*np.cos(64*a+6*d)
   if bone=='hat':detail*=.17
  if c in ['blue','fire','rock','deep','cyan','leaf','stem','lime','hot']:
   detail=.008*np.cos(26*a+np.pi*np.sin(18*d))*(.5+.5*np.cos(36*d))+.004*np.sin(36*d)
   if bone.startswith('fin'):detail+=.009*np.cos(a*7+d*5)
  if c in ['skin','cream','gold','trim']:detail=.00026*np.sin(a*48)*np.cos(44*d)
  if bone=='head' and c=='skin' and k<3:
   # orbit hollows, cheekbones
   fr=np.clip(vz*3,0,1)
   vz+=fr*(.092*np.exp(-((abs(vx)-.45)**2+(h+.294)**2)*16)+.073*np.exp(-(vx**2+(h+.54)**2)*10)-.055*np.exp(-((abs(vx)-.385)**2+(h+.076)**2)*22))
   vx*=1+.06*np.exp(-((h+.25)**2)*8)
   h+=.065*np.maximum(-h,0)**3
  if bone.startswith('brow'):h+=.49*f**2
  if c=='skin' and bone=='nose':vz-=.46*h;h+=.82*np.clip(h,0,1)**2
  if bone=='head' and k>2 and c=='cream':vz+=.035*np.exp(-((abs(vx)-.48)**2+(h-.05)**2)*8)*(vz>0)
  if bone=='hat' and j and c in ['gold','boot','coat'] and size[0]>.2:
   vx*=1+.07*f;vz*=1+.07*f
  if c=='hair' and bone=='mane':
   vx+=.31*f*h
   if size[0]<.15:vz+=.26*f*h+.16*f*f
  if c=='hair' and bone.startswith('brow'):h+=.31*(1-vx*vx)
  if bone=='mouth' and k<3: vz+=.18*f
  if bone=='jacket' and c=='coat':vz+=.09*f*np.sin(d*13-2*vx)
  if k==3 and bone=='head' and c=='blue' and size[0]>.3:
   vz+=.055*np.exp(-((abs(vx)-.44)**2+(h-.32)**2)*16)*(vz>0)
   h+=.067*np.exp(-((abs(vx)-.44)**2+(h-.79)**2)*16)
   detail*=.34
  if bone.startswith('fin') and k==3 and c!='pink':vx+=.22*f*np.sin(3*d)
  if bone in ['armL','armR','jacket'] and c=='coat':vx*=1+.1*np.cos(d*3.7);vz*=1+.09*np.cos(d*3.7)
  if c not in ['jet','gold','gap']:
   detail+=.003*np.sin(a*78+np.sin(11*h)*3.6)*np.cos(90*h)
   if k==4: detail+=.005*np.sin(78*a+d*4)
   if k==5: detail+=.006*np.sin(46*a+np.cos(d*18)*1.7)
  # Punggung, bahu dan pelipis. Gunakan koordinat lokal sebelum rotasi.
  if k==3 and bone=='head' and c in ('blue','petrol') and size[0]>.2:
   front=np.maximum(0,vz)
   vx*=1+.11*front-.07*h
   h+=.17*np.exp(-((abs(vx)-.61)**2+(vz-.54)**2)*19)*np.maximum(0,h)
   h-=.13*front**2
  if bone in ('chest','base') and k in (3,4):
   vx*=1+(.162 if k==4 else .115)*np.exp(-(vz-.42)**2*6)-.18*np.maximum(0,-vz)**2
   h+=.078*abs(vx)**2+.037*np.cos(13*vz)*np.maximum(0,h)
  if k==4 and bone.startswith('plate'):
   vx*=1+.42*vz
   h+=.28*(1-abs(vx))**2-.54*vz**2+.046*np.cos(19*vx+vz*3)
  if k==5 and bone in ('base','chest'):
   ridge=np.cos(24*(vz if bone=='base' else h))
   vx*=1+.071*ridge
   if bone=='base':h+=.064*ridge+.16*vz**2
   else:vz*=1+.052*ridge
  if k==5 and bone.startswith('eye') and c=='copper':detail=.021*np.cos(48*a+np.sin(d*46))*np.cos(53*d)
  vec=np.array([vx,h,vz]).T*(1+(detail*f)[:,None])
  w=(vec*size)@rot.T+center
  shade=np.ones(len(a))
  if c not in ['eye','white','shine','jet','iris','gold','hot']:
   neighbors=np.argsort(np.linalg.norm(centers-center,axis=1)-radii*.67)
   for q in neighbors[1:18]:
    if q==j or radii[q]<.021:continue
    _,c2,ct,sz,R,_=parts[q]
    if c2 in ['jet','white','gold','eye','blush']:continue
    wn=(w-ct)@R/sz;dn=np.sqrt(np.sum(wn*wn,axis=1))
    shade*=1-.24*np.exp(-np.maximum(0,(dn-1)*7))*(dn>=.76)
   shade=np.clip(shade,.42,1)
  if k>=3 and c in ['blue','leaf','fire','deep','rock']:
   shade*=.93+.054*np.cos(28*a+2*np.sin(16*d))*f*np.cos(29*d)
  elif c in ['pants','bag','shirt','coat','scarf']:
   shade*=.93+.065*np.sin(55*a)*np.sin(53*d)
  if c not in ['jet','gold','gap','hot']:
   grain=np.sin(19*w[:,0]+np.sin(w[:,2]*27)*2)*np.cos(34*w[:,1])
   freckles=np.sin(w[:,0]*117+3*np.cos(w[:,1]*54))*np.cos(w[:,2]*122+4*np.sin(w[:,0]*67))
   shade=np.clip(shade*(.89+.132*grain+.087*freckles-.21*(freckles<-.73)),.18,1.)
  ao.append(np.rint(255*shade).astype('u1'))
  points.append(w[:,[0,2,1]]*[1,-1,1]);coords.append(np.column_stack((a/(np.pi*2),d/np.pi+.5)))
  l=np.arange(m2);g=np.arange((n-2)*m2);nextg=(g//m2)*m2+(g+1)%m2
  # Ring closures and single vertex poles.
  end=(n-1)*m2+1;lo=(n-2)*m2+1
  tris=np.vstack([np.column_stack((l*0,(l+1)%m2+1,l+1)),np.column_stack((g+1,nextg+1,nextg+1+m2)),np.column_stack((g+1,nextg+1+m2,g+1+m2)),np.column_stack((lo+l,lo+(l+1)%m2,l*0+end))])
  indices.extend([mt.index(c)]*len(tris));face.append(tris+off);ranges.append((bone,off,len(a)));off+=len(a)
  chunks.append([bone,c,int(n)])
 mesh=b.data.meshes.new(name);verts=np.concatenate(points);faces=np.concatenate(face).astype('i')
 mesh.vertices.add(len(verts));mesh.vertices.foreach_set('co',verts.astype('f').ravel());mesh.loops.add(faces.size);mesh.loops.foreach_set('vertex_index',faces.ravel());mesh.polygons.add(len(faces));mesh.polygons.foreach_set('loop_start',np.arange(len(faces),dtype='i')*3);mesh.update(calc_edges=True)
 for c in mt:
  mat=b.data.materials.new(c);mat.diffuse_color=tuple((int(palette[c][i:i+2],16)/255)**2.2 for i in (0,2,4))+(1,);mat.roughness=.31 if c in ['jet','gold','iris'] else .69;mesh.materials.append(mat)
 mesh.polygons.foreach_set('material_index',np.array(indices,dtype=np.int32));mesh.polygons.foreach_set('use_smooth',np.ones(len(indices),bool))
 uv=mesh.uv_layers.new();uv.data.foreach_set('uv',np.concatenate(coords)[faces.ravel()].astype('f').ravel())
 attr=mesh.attributes.new('Oklusi','FLOAT','POINT');attr.data.foreach_set('value',np.concatenate(ao).astype('f')/255)
 ob=b.data.objects.new(name,mesh);ctx=b.context;ctx.collection.objects.link(ob)
 arm=b.data.armatures.new('Tulang');rig=b.data.objects.new('Rig',arm);ctx.collection.objects.link(rig);ctx.view_layer.objects.active=rig
 b.ops.object.mode_set(mode='EDIT')
 for h,(pos,parent) in bones.items():
  bn=arm.edit_bones.new(h);bn.head=convert(pos);bn.tail=bn.head.copy();bn.tail.z+=.055
  if parent:bn.parent=arm.edit_bones[parent]
 b.ops.object.mode_set(mode='OBJECT')
 for h in bones:ob.vertex_groups.new(name=h)
 for h,st,n in ranges:ob.vertex_groups[h].add(list(range(st,st+n)),1,'REPLACE')
 ob.parent=rig;ob.modifiers.new('Gerak','ARMATURE').object=rig
 jaw=rig.pose.bones['mouth']
 for frame,val in [(1,1),(9,3),(16,1)]:jaw.scale.y=val;jaw.keyframe_insert(data_path='scale',frame=frame)
 ctx.scene.frame_set(1);ctx.view_layer.update()
 ev=ob.evaluated_get(ctx.evaluated_depsgraph_get()).to_mesh();ev.calc_loop_triangles()
 actual=np.empty((len(ev.vertices),3),'f');ev.vertices.foreach_get('co',actual.ravel())
 actual=actual[:,[0,2,1]]*[1,1,-1]
 good=np.count_nonzero(np.linalg.norm(np.cross(actual[faces[:,1]]-actual[faces[:,0]],actual[faces[:,2]]-actual[faces[:,0]]),axis=1)>1e-13)
 print('UKUR',name,len(ev.loop_triangles),good,len(actual),flush=True);assert len(ev.loop_triangles)==good and good>1000000
 raw=[]
 for (bn,o,n),row in zip(ranges,chunks):
  xyz=actual[o:o+n];mi=xyz.min(axis=0);delta=np.maximum(xyz.max(axis=0)-mi,1e-8);row.extend([mi.tolist(),delta.tolist()])
  packed=np.round((xyz-mi)/delta*65535).astype('<u2')
  raw.append(np.diff(packed,axis=0,prepend=np.zeros((1,3),'<u2')))
 d=np.concatenate(raw).T
 data=np.stack([d.astype('u1'),(d>>8).astype('u1')]).tobytes()+np.concatenate(ao).tobytes()
 info={'name':name,'bones':bones,'palette':palette,'chunks':chunks,'count':len(actual),'triangles':int(good)}
 info['activeTri']=info['triangles']+sails(k,rig,name)
 Path(name+'.json').write_text(json.dumps(info,separators=(',',':')))
 Path(name+'.mesh.gz').write_bytes(gzip.compress(data,compresslevel=5,mtime=0))
 b.ops.wm.save_as_mainfile(filepath=str(here/(name+'.blend')),compress=True)
for ki in ([3] if '--first' in sys.argv else [5] if '--last' in sys.argv else [3,4,5]):generate(ki)
