import bpy as b,numpy as np,math,os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
from math import pi
def begin(name,lod):
 global mesh,parts,inds,faces,uv,count,M,colors
 b.ops.wm.read_factory_settings(use_empty=True)
 parts=[];inds=[];faces=[];uv=[];count=0;M=lod;colors=[]
 mesh=b.data.meshes.new(name)
def patch(w,h,col,func):
 global count
 if col not in colors: colors.append(col)
 n,m=(w,h) if M==0 else (max(5,w//10),max(4,h//10))
 u,v=np.meshgrid(np.linspace(0,1,n+1),np.linspace(0,1,m+1))
 pts=np.stack(np.broadcast_arrays(*func(u,v,u*2*pi)),axis=-1).reshape((-1,3))
 g=np.arange(len(pts)).reshape(u.shape)[:-1,:-1].ravel()+count
 parts.append(pts);uv.append(np.stack((u,v),axis=-1).reshape((-1,2)))
 faces.append(np.column_stack((g,g+1,g+n+2,g+n+1)));inds.extend([colors.index(col)]*len(g));count+=len(pts)
def tower():
 for i in range(7):
  def f(u,v,a):
   z=(v+i)*1.5;brick=np.sin(a*11+np.floor(v*7)*pi/2)**2
   r=1.88-z*.076+.035*np.cos(56*a)*np.sin(v*pi)+.03*(brick**.2)*(abs(np.sin(v*7*pi))**.3)
   return np.cos(a)*r,np.sin(a)*r,z
  patch(356,160,'c74235' if i%2 else 'ffedbd',f)
 for z,r,t,c in [(10.5,1.73,.38,'294353'),(10.88,1.09,1.8,'ffbc51'),(12.68,1.51,.24,'394857'),(12.92,1.66,1.62,'15818b'),(14.54,.18,.6,'ffc95a'),(0,2.18,.65,'54444b')]:
  def f(u,v,a):
   rr=(r*(1-.92*v if t==1.62 else 1))*(1+.045*np.cos(26*a)+.03*np.sin(8*pi*v))
   return np.cos(a)*rr,np.sin(a)*rr,z+t*v
  patch(318,104,c,f)
 for j in range(12):
  def f(u,v,a):return 1.12*math.cos(j*pi/6)+.054*np.cos(a),1.12*math.sin(j*pi/6)+.054*np.sin(a),10.78+v*2
  patch(32,48,'3c3132',f)
def town():
 for j in range(3):
  for face in range(4):
   def wall(u,v,a):
    k=face*pi*.5;xx=(u-.5)*6;z=v*3+j*3.6
    depth=3+.085*np.sin(10*pi*u)**12+.02*np.sin(40*pi*u)+.08*np.cos(v*6*pi)**16
    return math.cos(k)*xx+math.sin(k)*depth,math.sin(k)*xx-math.cos(k)*depth,z
   patch(200,130,'f3c386',wall)
   def roof(u,v,a):
    k=face*pi*.5;xx=(u-.5)*(7.9-2.7*v);depth=3.95-1.35*v
    return math.cos(k)*xx+math.sin(k)*depth,math.sin(k)*xx-math.cos(k)*depth,2.7+j*3.6+v*.95+xx**2*.027+.045*np.sin(24*a)
   patch(210,105,'157e81' if j==1 else 'c74122',roof)
   for q in range(3):
    def win(u,v,a):
     k=face*pi*.5;xx=(u-.5)*1.11+(q-1)*1.77;depth=3.121+.04*np.sin(5*pi*u)**10
     return math.cos(k)*xx+math.sin(k)*depth,math.sin(k)*xx-math.cos(k)*depth,.49+j*3.6+v*1.82+.19*v*np.sin(pi*u)
    patch(36,48,'4c5863',win)
def cavern():
 for j in range(14):
  def arch(u,v,a):
   r=7+.55*np.cos(a*7+j*.6)+.29*np.sin(19*a+9*v)+.09*np.sin(a*49+v*36)+.044*np.cos(a*78-v*30)
   return r*np.cos(a),2.8*(v+j-7),2.36+r*np.sin(a)
  patch(368,126,['675569','615167','655770'][j%3],arch)
def output(name):
 mesh.from_pydata(np.concatenate(parts).tolist(),[],np.concatenate(faces).tolist())
 for c in colors:
  mat=b.data.materials.new(c);mat.diffuse_color=tuple((int(c[i:i+2],16)/255)**2.2 for i in (0,2,4))+(1,);mat.use_backface_culling=False;mesh.materials.append(mat)
 mesh.polygons.foreach_set('material_index',np.array(inds,dtype='i'))
 tex=mesh.uv_layers.new();tex.data.foreach_set('uv',np.concatenate(uv)[np.concatenate(faces).ravel()].astype('f').ravel())
 ob=b.data.objects.new(name,mesh);b.context.collection.objects.link(ob)
 b.context.view_layer.update()
 ev=ob.evaluated_get(b.context.evaluated_depsgraph_get()).to_mesh();ev.calc_loop_triangles()
 n=sum(tri.area>1e-13 for tri in ev.loop_triangles)
 open('ukuran.tsv','a').write(f'{name}\t{M}\t{len(ev.loop_triangles)}\t{n}\n')
 if not M:
  assert n>1e6;b.ops.wm.save_as_mainfile(filepath=os.path.abspath(name+'.blend'),compress=True)
 else:b.ops.export_scene.gltf(filepath=os.path.abspath(name+'.glb'),export_format='GLB')
for l in [2,0]:
 for fn in [tower,town,cavern]:begin(fn.__name__,l);fn();output(fn.__name__)
