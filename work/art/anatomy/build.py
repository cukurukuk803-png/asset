import bpy, numpy as np, json, gzip, subprocess, os,re,sys
from mathutils import Vector
from pathlib import Path
os.chdir(Path(__file__).parent)
out=Path('../hd')
Path('tex').mkdir(exist_ok=True)
S=json.load(open('default.mhskel'))
W=json.load(open('default_weights.mhw'))['weights']
keys=list(S['bones'])
raw=np.array([r.split()[1:4] for r in open('base.obj') if r.startswith('v ')],float)
weights=np.zeros((len(raw),len(keys)),np.float32)
for k,arr in W.items():
 for i,w in arr:weights[i,keys.index(k)]=w
def obj(file,hidden=set(),skin=False):
 F=[];T=[];U=[]
 for r in open(file):
  if r.startswith('vt '):U.append(list(map(float,r.split()[1:3])))
  if skin and r.startswith('g helper'):break
  if r.startswith('f '):
   a=[x.split('/') for x in r.split()[1:]]
   f=[int(x[0])-1 for x in a]
   if all(i in hidden for i in f):continue
   F.append(f);T.extend(int(x[1])-1 for x in a)
 return F,np.array(U,np.float32)[T]
def fit(path,tag):
 D=Path('parts')/path
 lines=next(D.glob('*.mhclo')).read_text().splitlines()
 scale=np.ones(3);mapping=[];mode='';tex=None
 for r in lines:
  l=r.split()
  if not l or l[0]=='#':continue
  if l[0].endswith('_scale'):
   dim='xyz'.index(l[0][0]);scale[dim]=abs(x[int(l[1]),dim]-x[int(l[2]),dim])/float(l[3])
  elif l[0]=='verts':mode='verts'
  elif l[0]=='delete_verts':mode='delete'
  elif mode=='verts' and l[0].isdigit():
   if len(l)==1:l=l*3+[1,0,0,0,0,0]
   mapping.append(list(map(float,l)))
  elif mode=='delete' and l[0].isdigit():
   for a,b in re.findall(r'(\d+)(?:\s*-\s*(\d+))?',r):hidden.update(range(int(a),int(b or a)+1))
 a=np.array(mapping);I=a[:,:3].astype(int);b=a[:,3:6,None]
 p=(x[I]*b).sum(1)+a[:,6:]*scale
 w=(weights[I]*b).sum(1).clip(0)
 if tag=='hair':w[:]=0;w[:,keys.index('head')]=1
 if tag=='eyes':
  w[:]=0
  for i,side in [(1,'L'),(-1,'R')]:w[p[:,0]*i>=0,keys.index('eye.'+side)]=1
 if tag=='eyes':tex=D.parent/'materials/brown_eye.png'
 else:tex=D/re.search('diffuseTexture\\s+(\\S+)',next(D.glob('*.mhmat')).read_text(),re.I)[1]
 return tag,p,w,*obj(next(D.glob('*.obj'))),tex
def bv(v):return Vector((v[0],-v[2],v[1]))
def meshdata(pair,lvl):
 tag,points,w,faces,uv,tex=pair
 keep=np.unique(np.array([i for f in faces for i in f]));idx=np.zeros(len(points),int);idx[keep]=np.arange(len(keep))
 p=(points[keep]-origin)*factor;w=w[keep]
 if tag=='coat':p[:,2]+=(p[:,2]-.006)*.035
 if tag=='hair':p[:,2]+=(p[:,2]-.012)*.022
 mesh=bpy.data.meshes.new(tag);mesh.from_pydata([bv(v) for v in p],[],[idx[f].tolist() for f in faces]);mesh.update()
 mesh.uv_layers.new().data.foreach_set('uv',uv.ravel())
 ob=bpy.data.objects.new(tag,mesh);bpy.context.collection.objects.link(ob)
 mask=w.sum(1)<.00001
 if mask.any():
  print('fallback',tag,mask.sum())
  for j in np.where(mask)[0]:w[j]=weights[np.argmin(((x[:13380]-points[keep[j]])**2).sum(1))]
 w[w.sum(1)<.00001,keys.index('head')]=1
 w=w/w.sum(1,keepdims=True)
 for j,k in enumerate(keys):
  g=ob.vertex_groups.new(name=k)
  for v in np.where(w[:,j]>.0001)[0]:g.add([int(v)],float(w[v,j]),'REPLACE')
 m=bpy.data.materials.new(tag);m.use_nodes=True
 nd=m.node_tree.nodes.new('ShaderNodeTexImage');nd.image=bpy.data.images.load(str(tex.absolute()),check_existing=True)
 m.node_tree.links.new(nd.outputs[0],m.node_tree.nodes.get('Principled BSDF').inputs[0]);mesh.materials.append(m)
 if not Path('tex/'+tex.stem+'.webp').exists():
  size=2048 if tag=='skin' else 1536 if tag in ['hair','coat'] else 768
  subprocess.check_call(['convert',str(tex),'-resize',str(size)+'x'+str(size)+'>','-quality','88','tex/'+tex.stem+'.webp'])
 sub=ob.modifiers.new('Anatomi','SUBSURF');sub.levels=sub.render_levels=lvl;sub.uv_smooth='PRESERVE_BOUNDARIES'
 if tag in ['skin','coat','boot']:
  tx=bpy.data.textures.new(tag+' relief',type='CLOUDS');tx.noise_scale=.003 if tag=='skin' else .012;tx.noise_depth=2
  mod=ob.modifiers.new('Relief','DISPLACE');mod.texture=tx;mod.strength=.00026 if tag=='skin' else .002 if tag=='coat' else .0009
 rig=ob.modifiers.new('Anatomical rig','ARMATURE');rig.object=arm;ob.parent=arm
 return ob,tex.stem
def arr(collection,field,n,dtype):
 a=np.empty((len(collection),n),dtype);collection.foreach_get(field,a.ravel());return a
def export(ob,tex):
 E=ob.evaluated_get(bpy.context.evaluated_depsgraph_get());me=E.to_mesh(preserve_all_data_layers=True,depsgraph=bpy.context.evaluated_depsgraph_get());me.calc_loop_triangles()
 pos=arr(me.vertices,'co',3,'f4')[:,[0,2,1]];pos[:,2]*=-1
 norm=arr(me.vertices,'normal',3,'f4')[:,[0,2,1]];norm[:,2]*=-1
 uv=arr(me.uv_layers.active.data,'uv',2,'f4')
 idx=arr(me.loops,'vertex_index',1,'i4').ravel()
 tri=arr(me.loop_triangles,'loops',3,'i4')
 uv=np.rint(uv.clip(0,1)*65535).astype('u8')
 _,where,rev=np.unique((idx.astype('u8')<<32)+(uv[:,0]<<16)+uv[:,1],return_index=True,return_inverse=True)
 vid=idx[where];uv=uv[where].astype('u2');index=rev.ravel()[tri].astype('i4')
 si=np.zeros((len(pos),4),np.uint8);sw=np.zeros((len(pos),4),np.float32)
 for i,v in enumerate(me.vertices):
  a=sorted([(t.weight,t.group) for t in v.groups if t.weight>.0001],reverse=True)[:4]
  for j,(wt,gr) in enumerate(a):si[i,j]=gr;sw[i,j]=wt
 assert sw.sum(1).min()>0
 sw=np.rint(255*sw/sw.sum(1,keepdims=True)).astype('i4');sw[:,0]+=255-sw.sum(1);sw=sw.astype('u1')
 used.update(si[sw>0].tolist())
 n=len(vid);t=len(tri);mi=pos.min(0);span=pos.max(0)-mi
 chunks.append(dict(tag=ob.name,tex=tex,n=n,t=t,mi=mi.tolist(),span=span.tolist()))
 def emit(a):
  a=np.ascontiguousarray(a);stream.write(a.view('u1').reshape(len(a),-1).T.tobytes())
 emit(np.rint((pos[vid]-mi)*65535/span).astype('u2'));emit((norm[vid]*127).round().astype('i1'));emit(uv);emit(si[vid]);emit(sw[vid]);emit(np.diff(index.ravel(),prepend=0).astype('i4'))
 E.to_mesh_clear();print(ob.name,n,t,flush=True)
for name,sex,age,H,coat,hair in [('Aruna','female','young',1.75,'male_casualsuit01','braid01'),('Nara','male','young',1.83,'male_casualsuit01','short02'),('Suri','female','old',1.7,'male_casualsuit01','bob01')]:
 if '--' in sys.argv and name not in sys.argv: continue
 bpy.ops.wm.read_factory_settings(use_empty=True);x=raw.copy();hidden=set()
 for a,mix in ([(age,1.)] if age=='young' else [('young',.3),('old',.7)]):
  delta=np.loadtxt('asian-'+sex+'-'+a+'.target');x[delta[:,0].astype(int)]+=delta[:,1:]*mix
 origin=np.array([0,x[:13380,1].min(),0]);factor=H/(x[:13380,1].max()-origin[1])
 parts=[fit(path,tag) for path,tag in [('clothes/'+coat,'coat'),('clothes/shoes02','boot'),('hair/'+hair,'hair'),('eyes/high-poly','eyes'),('eyebrows/eyebrow001','brow'),('eyelashes/eyelashes01','lash')]]
 if name=='Aruna':
  for tag2,hair2 in [('hairShort','short01'),('hairPony','ponytail01')]:
   extra=fit('hair/'+hair2,'hair');parts.append((tag2,*extra[1:]))
 parts.insert(0,('skin',x,weights,*obj('base.obj',hidden,True),next(Path('parts/skins/'+age+'_asian_'+sex).glob('*.png'))))
 arm=bpy.data.objects.new('Rig '+name,bpy.data.armatures.new(name));bpy.context.collection.objects.link(arm);arm.select_set(True);bpy.context.view_layer.objects.active=arm;bpy.ops.object.mode_set(mode='EDIT')
 bones={};B=arm.data.edit_bones
 for k,e in S['bones'].items():
  a,b=[(x[S['joints'][e[i]]].mean(0)-origin)*factor for i in ['head','tail']]
  q=B.new(k);q.head=bv(a);q.tail=bv(b)
  if q.length<.0001:q.tail.z+=.002
  bones[k]=[a.tolist(),e['parent']]
 for k,(p,par) in bones.items():
  if par:B[k].parent=B[par]
 bpy.ops.object.mode_set(mode='OBJECT')
 levels=[3,2 if 'male_'==coat[:5] else 3,2,2,2,2,2,2,2]
 obs=[meshdata(item,level) for item,level in zip(parts,levels)]
 dg=bpy.context.evaluated_depsgraph_get()
 def count():
  bpy.context.view_layer.update()
  return sum(len(ob.evaluated_get(dg).data.polygons)*2 for ob,tex in obs)
 print(name,'count',count(),flush=True)
 for i in [2,4,3,1]:
  if count()<1020000:
   m=obs[i][0].modifiers[0];m.render_levels=m.levels=m.levels+1
 chunks=[];used=set()
 with gzip.open(str(out/name)+'.mesh.gz','wb',compresslevel=4) as stream:
  for ob,tex in obs:export(ob,tex)
 info=dict(name=name,human=True,bones=bones,chunks=chunks,weighted=len(used),count=sum(c['n'] for c in chunks),triangles=sum(c['t'] for c in chunks),activeTri=sum(c['t'] for c in chunks if c['tag'] not in ['hairShort','hairPony']),height=H)
 print(name,len(bones),len(used),info['activeTri'],flush=True)
 assert 100<=len(used)<=len(bones)<=400 and info['triangles']>=1000000
 json.dump(info,open(out/(name+'.json'),'w'))
 bpy.ops.wm.save_as_mainfile(filepath=str((out/(name+'.blend')).absolute()),compress=True)
