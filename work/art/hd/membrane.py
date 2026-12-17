"""Permukaan bebas ber-UV. GLB terpisah supaya pahatan tambahan bisa diganti tanpa membangun kisi lama."""
import math
from math import sin,cos,pi
from mathutils import Vector

def sails(k,rig,name):
 verts=[];faces=[];uvs=[];weights=[]
 def sheet(n,m,fn):
  for j in range(m+1):
   for i in range(n+1):
    u,v=i/n,j/m
    xyz,wt=fn(u,v)
    q=len(verts)
    verts.append(convert(xyz));weights.append(wt);uvs.append((u,v))
    if i*j:faces.append((q-n-2,q-n-1,q,q-1))
 def blend(start,t):
  f=int(t)
  return [(start+str(f),1-t+f),(start+str(f+1),t-f)]
 for side,H in [(-1,'L'),(1,'R')]:
  if k==3:
   for j in range(6):
    def fan(u,v):
     r=.07+v*(.95-.126*sin(pi*u)**2)
     a=-.65+(j+u)*.334;L=.244-.022*cos(a*3)
     w=[]
     for b0,l in [(j,1-u),(j+1,u)]:
      w.extend((s,p*l) for s,p in blend('gill.'+H+'.'+str(b0)+'.',min(1.999,r*2.95)))
     if v<.12:w=[('fin'+H,1-v/.12),('gill.'+H+'.'+str(j)+'.0',(1-u)*v/.12),('gill.'+H+'.'+str(j+1)+'.0',u*v/.12)]
     return ((.209+cos(a)*r*L)*side,.434+sin(a)*r*L,.336-.199*r+.029*sin(r*4)-.019*sin(pi*u)*v+.003*sin(41*u)*v),w
    sheet(24,42,fan)
   for j in ['arm','leg']:
    for d in range(3):
     def web(u,v):
      a=.07+v*(.74-.16*sin(pi*u))
      z=.406 if j=='arm' else -.133
      return (side*(.406+(.03+.03*a)*(d+u-1.5)),.035-.022*a,z-.012+.108*a),[(j+H+'.digit'+str(d)+'.1',1-u),(j+H+'.digit'+str(d+1)+'.1',u)]
     sheet(12,12,web)
  if k==5:
   for j in range(4):
    def blade(u,v):
     S=.012+sin(v*pi)**.68
     r=(u-.5)*S*(1-.064*sin(v*102)**6)
     x=.061+(.115+.073*j)*v+.188*r
     y=.735+(-.379+.067*j)*v+.066*S-.059*abs(r)+.018*sin(v*8)*r+.005*sin(96*v+abs(r)*15)*abs(r)
     prefix=H+'.'+str(j);w=max(0,min(1,6*v-2.5))
     return (side*x,y,.049-.91*v-.084*r),[('wing.'+prefix,1-w),('tip.'+prefix,w)]
    sheet(48,100,blade)
  if k==4:
   for j in range(10):
    def scute(u,v):
     a=side*(.09+.65*u)
     z=.34-j*.099-v*(.147+.051*sin(u*pi))
     h=.33+.021*sin(pi*v)+.022*sin(pi*u)**4+.002*sin(75*u+v*4)
     return (.82*h*sin(a),.38+h*cos(a)-.145*(z+.08)**2,z),[(('plate.%02d.'%j)+str(side*ix),w) for ix,w in [(0,1-u),(2,u)]]
    sheet(40,24,scute)
 me=b.data.meshes.new('Selaput')
 me.from_pydata(verts,[],faces);me.update()
 uv=me.uv_layers.new()
 for loop in me.loops:uv.data[loop.index].uv=uvs[loop.vertex_index]
 for f in me.polygons:f.use_smooth=True
 ob=b.data.objects.new('Selaput',me);b.context.collection.objects.link(ob)
 ob.parent=rig;ob.modifiers.new('Kulit','ARMATURE').object=rig
 mat=b.data.materials.new('Selaput');mat.diffuse_color={3:(.06,.52,.43,1),4:(.14,.065,.04,1),5:(.19,.35,.046,1)}[k];me.materials.append(mat)
 groups={n:ob.vertex_groups.new(name=n) for n in bones}
 for i,wt in enumerate(weights):
  for n,w in wt:
   if w>1e-7:groups[n].add([i],w,'REPLACE')
 b.ops.object.select_all(action='DESELECT');ob.select_set(True);rig.select_set(True)
 b.ops.export_scene.gltf(filepath=str(here/(name+'.glb')),use_selection=True,export_format='GLB',export_skins=True,export_tangents=True,export_animations=True,export_yup=True)
 return len(faces)*2
