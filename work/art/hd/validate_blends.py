import bpy, numpy as np, json, math, os
from pathlib import Path
from mathutils import Quaternion, Vector
here=Path(__file__).resolve().parent
rows=[]
def turn(b,q):
 ori=b.bone.matrix_local.to_quaternion()
 b.rotation_mode='QUATERNION'
 b.rotation_quaternion=ori.inverted() @ q @ ori
for name in ['Aruna','Nara','Suri','Riaksa','Ranggas','Sembilu']:
 bpy.ops.wm.open_mainfile(filepath=str(here/(name+'.blend')))
 ctx=bpy.context;scene=ctx.scene;scene.frame_set(1)
 meta=json.load(open(here/(name+'.json')))
 arm=next(o for o in scene.objects if o.type=='ARMATURE')
 human=meta.get('human',False)
 arm.show_in_front=True;arm.data.display_type='STICK'
 for ob in scene.objects:
  if ob.name in ['hairShort','hairPony']:ob.hide_set(True);ob.hide_render=True
 dg=ctx.evaluated_depsgraph_get()
 count=0;valid=0;groups=set();vertices=0
 for ob in scene.objects:
  if ob.type!='MESH' or ob.hide_render:continue
  assert any(m.type=='ARMATURE' and m.object==arm for m in ob.modifiers)
  for v in ob.data.vertices:
   for g in v.groups:
    if g.weight>.0001:groups.add(ob.vertex_groups[g.group].name)
  ev=ob.evaluated_get(dg);me=ev.to_mesh();me.calc_loop_triangles()
  vs=np.empty((len(me.vertices),3),'f');me.vertices.foreach_get('co',vs.ravel())
  tri=np.empty((len(me.loop_triangles),3),'i');me.loop_triangles.foreach_get('vertices',tri.ravel())
  vertices+=len(vs);count+=len(tri)
  normal=np.cross(vs[tri[:,1]]-vs[tri[:,0]],vs[tri[:,2]]-vs[tri[:,0]])
  valid+=int(np.count_nonzero(np.linalg.norm(normal,axis=1)>1e-13))
  ev.to_mesh_clear()
 row=dict(name=name,mesh_triangles=count,nonzero=valid,bones=len(arm.pose.bones),weighted_source=len(groups),vertices=vertices)
 print('EVAL',row,flush=True)
 assert count==meta.get('activeTri',meta['triangles']) and valid>=1000000
 assert 100<=len(groups)<=len(arm.pose.bones)<=400
 rows.append(row)
 # A short preview in Blender, based on the same rest axes as the procedural runtime pose.
 scene.frame_start=1;scene.frame_end=49;scene.render.fps=24
 arm.animation_data_clear()
 for fr in [1,7,13,19,25,31,37,43,49]:
  t=math.tau*(fr-1)/48
  for j,b in enumerate(arm.pose.bones):
   k=b.name;side=1 if k.endswith(('.L','L')) else -1
   a=side*math.sin(2*t);q=None
   if human:
    if k.startswith('upperarm01'):q=Quaternion((1,0,0),-.37*a+.07) @ Quaternion((0,-1,0),-side*.54)
    if k.startswith('lowerarm01'):q=Quaternion((1,0,0),.39-abs(a)*.44)
    if k.startswith('upperleg01'):q=Quaternion((1,0,0),.45*a) @ Quaternion((0,-1,0),-side*.075)
    if k.startswith('lowerleg01'):q=Quaternion((1,0,0),max(0,-a)*.7)
    if k.startswith('finger'):q=Quaternion((1,0,0),-.132+.045*a)
    if k.startswith('foot'):q=Quaternion((1,0,0),-.18*a)
    if k=='head':q=Quaternion((0,0,1),.094*math.sin(t))
    if k=='jaw':q=Quaternion((1,0,0),.042*max(0,math.sin(3*t)))
   else:
    wave=math.sin(2*t+j*.44)
    if k.startswith(('plate','wing','tip','gill','antenna','tail','fin')):q=Quaternion((0,0,1),.046*wave)
    elif k.startswith(('leg','arm','mid')):q=Quaternion((1,0,0),.112*wave)
    elif k=='head':q=Quaternion((0,0,1),.064*math.sin(t))
   if q is not None:
    turn(b,q);b.keyframe_insert(data_path='rotation_quaternion',frame=fr)
 if arm.animation_data:arm.animation_data.action.name=name+' | Uji gerak'
 scene.frame_set(1)
 if '--write-preview' in __import__('sys').argv:bpy.ops.wm.save_as_mainfile(filepath=str(here/(name+'.blend')),compress=True)
json.dump(rows,open(here/'../../test/muson/blender-check.json','w'),indent=1)
