import bpy as b, os,json,gzip,numpy as np,math
from pathlib import Path
from math import pi
here=Path(__file__).resolve().parent
os.chdir(here)
for name in ['tower','cavern','town']:
 b.ops.wm.open_mainfile(filepath=str(here.parent/(name+'.blend')))
 ob=b.data.objects[name];me=ob.evaluated_get(b.context.evaluated_depsgraph_get()).to_mesh()
 me.calc_loop_triangles()
 grid=np.empty((len(me.vertices),3),'f');me.vertices.foreach_get('co',grid.ravel());grid=grid[:,[0,2,1]]*[1,1,-1]
 q=np.empty((len(me.polygons),4),'i');me.loops.foreach_get('vertex_index',q.ravel())
 ids=np.empty(len(q),'i');me.polygons.foreach_set('use_smooth',np.ones(len(q),bool));me.polygons.foreach_get('material_index',ids)
 chunks=[];raw=[];v=0;idx=0
 while idx<len(q):
  assert q[idx,0]==v
  nx=int(q[idx,3]-v)-1
  l=idx
  while idx<len(q) and q[idx,0]==v+idx-l+(idx-l)//nx:idx+=1
  ny=(idx-l)//nx;count=(nx+1)*(ny+1)
  xyz=grid[v:v+count];mi=xyz.min(axis=0);delta=np.maximum(xyz.max(axis=0)-mi,1e-8)
  chunks.append(['',me.materials[ids[l]].name,nx,mi.tolist(),delta.tolist(),ny])
  packed=np.round((xyz-mi)/delta*65535).astype('<u2')
  raw.append(np.diff(packed,axis=0,prepend=np.zeros((1,3),'<u2')))
  v+=count
 assert v==len(grid)
 d=np.concatenate(raw).T;data=np.stack([d.astype('u1'),(d>>8).astype('u1')]).tobytes()
 info={'name':name,'chunks':chunks,'count':len(grid),'triangles':len(me.loop_triangles)}
 Path(name+'.json').write_text(json.dumps(info,separators=(',',':')))
 Path(name+'.mesh.gz').write_bytes(gzip.compress(data,compresslevel=6,mtime=0))
 print('GEDUNG',name,len(grid),len(me.loop_triangles),flush=True)
