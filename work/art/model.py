import bpy as b, numpy as np, os, sys, math as m,json
from mathutils import Euler
os.chdir(os.path.dirname(os.path.abspath(__file__)))
palette=dict(skin='b56c42',hair='24182a',shirt='fff1c8',coat='13877d',pants='293752',boot='542e2c',scarf='ec5324',gold='ffc457',white='fff7dd',eye='191328',iris='246062',lip='763232',bag='874226',blue='0caec0',cyan='6af6dc',deep='194a74',pink='ff7050',leaf='62b641',stem='115442',lime='d5ec65',fire='d44c16',rock='492938',hot='ffb337',cream='ffe292',blush='dc7356')
def design(k):
 bones.clear();parts.clear()
 def B(name,x,y,z,parent='base'):
  global active
  active=name;bones[name]=((x,y,z),parent)
 def p(c,x,y,z,a,d,e,r=0,s=0,t=0,taper=0):
  parts.append((active,c,np.array((x,y,z)),np.array((a,d,e)),np.array(Euler((r,s,t)).to_matrix()),taper))
 B('base',0,0,0,None)
 if k<3:
  B('chest',0,.78,0);p('pants',0,.82,0,.192,.166,.134)
  p('shirt',0,1.051,0,.216,.3,.145,0,0,0,.065)
  B('jacket',0,1.1,0,'chest')
  for i in [-1,1]:
   p('coat',.137*i,1.051,-.008,.112,.307,.151,0,0,-.11*i,-.08)
   p('gold',.075*i,1.106,.139,.014,.181,.013,0,0,-.17*i)
  p('coat',0,1.062,-.06,.225,.3,.121);p('boot',0,.866,.015,.231,.049,.155);p('gold',0,.864,.17,.055,.043,.016)
  B('pack',0,1.08,-.16,'chest');p('bag',0,1.033,-.218,.201,.248,.116);p('boot',0,1.151,-.271,.2,.088,.083);p('gold',0,1.118,-.352,.036,.036,.014)
  p('cream',0,1.287,-.241,.238,.061,.06)
  for i in [-1,1]:
   p('bag',i*.13,1.285,-.242,.03,.067,.066);p('boot',i*.149,1.124,.12,.031,.206,.031,0,0,i*.13)
  B('shawl',0,1.284,0,'chest');p('scarf',0,1.29,0,.207,.092,.19);p('scarf',-.035,1.24,.117,.139,.095,.064,0,0,-.28)
  p('gold',.115,1.245,.166,.041,.041,.024)
  B('ribbon',.171,1.26,-.03,'chest');p('scarf',.2,1.14,-.228,.066,.035,.274,-.61,.12,.09)
  B('head',0,1.31,0,'chest');p('skin',0,1.541,.012,.247,.268,.232,0,0,0,.07)
  B('jaw',0,1.435,.062,'head');p('skin',0,1.433,.074,.199,.138,.144)
  B('nose',0,1.46,.236,'head');p('skin',0,1.473,.238,.027,.023,.024)
  B('mouth',0,1.414,.221,'head');p('lip',0,1.413,.219,.04,.008,.006)
  for i,h in [(-1,'L'),(1,'R')]:
   B('cheek'+h,i*.144,1.46,.19,'head');p('blush',i*.142,1.461,.196,.041,.014,.006,0,i*.7,0);p('skin',i*.245,1.499,0,.044,.068,.047)
   B('earring'+h,i*.252,1.45,0,'cheek'+h);p('gold',i*.253,1.435,.017,.018,.03,.017)
   B('eye'+h,i*.092,1.523,.22,'head');p('white',i*.092,1.521,.223,.057,.064,.026,0,i*.38)
   p('iris',i*.088,1.519,.241,.043,.058,.02,0,i*.38);p('eye',i*.087,1.527,.249,.033,.047,.018,0,i*.38)
   p('white',i*.087-.012,1.551,.266,.012,.016,.009)
   B('brow'+h,i*.103,1.61,.211,'head');p('hair',i*.098,1.61,.212,.064,.015,.015,0,i*.38,-i*.14)
   B('arm'+h,i*.238,1.212,0,'chest')
   p('coat',i*.267,1.095,0,.086,.171,.092,0,0,i*.205);p('gold',i*.29,.996,.004,.081,.037,.083,0,0,i*.2)
   B('elbow'+h,i*.291,.989,0,'arm'+h);p('skin',i*.307,.895,.022,.061,.148,.062,-.24,0,i*.118)
   p('boot',i*.32,.812,.04,.071,.056,.069);p('skin',i*.326,.733,.055,.066,.095,.07);p('skin',i*.286,.76,.104,.031,.057,.031)
   B('leg'+h,i*.118,.799,0);p('pants',i*.118,.632,.005,.101,.244,.117)
   B('knee'+h,i*.118,.443,.015,'leg'+h);p('pants',i*.118,.342,0,.081,.165,.086)
   p('boot',i*.118,.206,.004,.087,.153,.09);p('bag',i*.118,.297,.002,.099,.049,.102)
   B('foot'+h,i*.118,.097,0,'knee'+h);p('boot',i*.118,.088,.049,.102,.084,.153);p('gold',i*.118,.04,.052,.102,.031,.155)
  B('mane',0,1.655,0,'head');p('hair',0,1.64,-.048,.278,.257,.254)
  for j in range(11):
   a=j*.571;p('hair',.207*m.sin(a),1.668+.045*m.cos(3*a),.217*m.cos(a),.091,.153+.038*m.sin(a*2),.085,.16,a,.32,-.26)
  B('ponytail',0,1.691,-.209,'mane');p('hair',0,1.676,-.269,.149,.202,.141);p('gold',0,1.711,-.212,.15,.049,.095)
  B('hat',0,1.76,0,'head');p('coat',0,1.772,0,.339,.043,.323);p('coat',0,1.825,0,.255,.157,.247);p('gold',0,1.829,0,.261,.04,.251)
  p('scarf',-.21,1.94,0,.04,.166,.03,0,0,.51)
  if k==1:palette.update(coat='b22e43',skin='9a5937',scarf='ffbd39',hair='382533')
  if k==2:palette.update(coat='264676',hair='ddddce',scarf='099383',skin='a9633c')
 else:
  q=k-3;main=['blue','fire','leaf'][q];accent=['cyan','hot','lime'][q];dark=['deep','rock','stem'][q]
  B('chest',0,.36,0)
  p(main,0,.394,0,.29,.29,.358);p('cream',0,.347,.142,.255,.22,.266)
  B('head',0,.592,.156,'chest')
  p(main,0,.69,.207,.394,.334,.326,0,0,0,-.083)
  p('cream',0,.588,.336,.321,.195,.229)
  B('mouth',0,.55,.566,'head');p('lip',0,.56,.563,.065,.009,.009)
  for i,h in [(-1,'L'),(1,'R')]:
   B('eye'+h,.176*i,.717,.482,'head')
   p(dark,i*.173,.72,.474,.099,.136,.06,0,i*.47);p('eye',i*.175,.731,.482,.084,.112,.057,0,i*.47)
   p('white',i*.171-.017,.778,.532,.032,.037,.021);p('white',i*.188+.02,.703,.535,.013,.013,.009)
   p('pink',i*.251,.604,.466,.05,.026,.017,0,i*.63)
   B('arm'+h,i*.226,.47,.146,'chest')
   p(main,i*.266,.295,.198,.084,.194,.093,-.33,0,.24*i)
   p(accent,i*.315,.141,.276,.105,.063,.12)
   B('leg'+h,i*.199,.313,-.166)
   p(main,i*.223,.219,-.166,.164,.182,.224);p(accent,i*.246,.079,-.041,.157,.077,.214)
   B('fin'+h,i*.301,.709,.128,'head')
   if q==0:
    for j in range(5):
     a=-.98+.54*j
     p(accent if j%2 else dark,i*(.317+.14*m.cos(a)),.721+.162*m.sin(a),.081,.081,.236,.044,.24,0,i*(a-1.57),.25)
    p('pink',i*.357,.694,.117,.077,.101,.044)
   if q==1:
    p(dark,i*.291,.926,.167,.137,.191,.099,0,0,-i*.45,.06);p(accent,i*.299,.937,.208,.074,.115,.084,0,0,-i*.44)
    for j in range(3):p('white',i*(.244+j*.055),.115,.346,.025,.044,.066)
   if q==2:
    p(dark,i*.193,1.063,.21,.021,.25,.019,.1,0,-.38*i);p(accent,i*.282,1.277,.227,.051,.082,.055)
    for j in range(2):
     p(main if j else accent,i*(.299+j*.07),.602-j*.124,-.24,.169,.406,.063,-.56,i*.44,-i*.49,.12)
     p(dark,i*(.299+j*.07),.602-j*.124,-.189,.02,.38,.023,-.56,i*.44,-i*.49)
    p(dark,i*.355,.264,-.053,.032,.28,.035,0,0,.5*i);p(main,i*.472,.07,-.04,.055,.064,.086)
  B('tail',0,.356,-.251,'chest')
  p(main,0,.436,-.501,.108,.108,.274,.34)
  if q==0:
   for i in [-1,0,1]:p(accent,i*.086,.588,-.682,.076,.195,.045,-.69,0,-i*.57)
   p('cyan',0,1,.184,.072,.146,.112,-.46);p('gold',0,.891,.455,.05,.055,.021)
  if q==1:
   for j in range(5):
    p(dark,0,.97-.102*j,-.026-.107*j,.29-.022*j,.12,.135,.43)
    for i in [-1,0,1]:p(accent,.117*i,.99-.102*j,-.144-.107*j,.033,.036,.028)
   p('hot',0,.54,-.72,.125,.106,.138)
  if q==2:p('stem',0,.83,.455,.051,.156,.066,-.56);p(accent,0,.746,-.632,.15,.255,.05,-.49)
def convert(a):return (a[0],-a[2],a[1])
def make(k,lod):
 b.ops.wm.read_factory_settings(use_empty=True)
 name=['Aruna','Nara','Suri','Riaksa','Ranggas','Sembilu'][k]
 design(k)
 counts=np.array([np.prod(d[3])**.55 for d in parts])
 base=[1210000,109000,33000][lod]
 ns=np.maximum(4,np.ceil(np.sqrt(counts/counts.sum()*base/4))).astype(int)
 verts=[];faces=[];uv=[];cols=[];indices=[];ranges=[];mt=list(dict.fromkeys(p[1] for p in parts))
 off=0
 for j,((bone,c,center,size,rot,taper),n) in enumerate(zip(parts,ns)):
  u,v=np.meshgrid(np.linspace(0,1,2*n+1),np.linspace(0,1,n+1))
  a=u.ravel()*2*m.pi;d=(v.ravel()-.5)*m.pi
  f=np.cos(d);h=np.sin(d)
  vec=np.array([f*np.sin(a)*(1+taper*h),h,f*np.cos(a)*(1+taper*h)]).T
  if lod==0:
   detail=0
   if c in ['hair','coat','pants','bag','scarf','shirt','boot']:
    detail=.022*np.cos(18*a+np.sin(6*d+.7*j)*1.4)+.008*np.cos(48*a+6*d)+.014*np.sin(18*d+3*np.sin(a*3))
   if c in ['blue','fire','rock','deep','cyan','leaf','stem','lime','hot']:
    detail=.022*np.cos(24*a+np.pi*np.sin(22*d))*(.5+.5*np.cos(44*d))+.013*np.sin(44*d)
   if c in ['skin','cream','gold']:detail=.003*np.sin(a*58)*np.cos(52*d)
   vec*=1+(detail*f)[:,None]
  w=(vec*size)@rot.T+center
  verts.append(w[:,[0,2,1]]*[1,-1,1])
  uv.append(np.column_stack((u.ravel(),v.ravel())))
  grid=np.arange(len(a)).reshape(u.shape)[:-1,:-1].ravel()+off;step=2*n+1
  faces.append(np.column_stack([grid,grid+1,grid+1+step,grid+step]));indices.extend([mt.index(c)]*len(grid))
  ranges.append((bone,off,len(a)));off+=len(a)
 mesh=b.data.meshes.new(name);mesh.from_pydata(np.concatenate(verts).tolist(),[],np.concatenate(faces).tolist())
 for c in mt:
  mat=b.data.materials.new(c)
  mat.diffuse_color=tuple((int(palette[c][i:i+2],16)/255)**2.2 for i in (0,2,4))+(1,)
  mat.roughness=.33 if c in ['iris','gold','blue','eye'] else .78;mat.metallic=.35 if c=='gold' else 0
  mesh.materials.append(mat)
 mesh.polygons.foreach_set('material_index',np.array(indices,dtype=np.int32));mesh.polygons.foreach_set('use_smooth',np.ones(len(indices),bool))
 tex=mesh.uv_layers.new();tex.data.foreach_set('uv',np.concatenate(uv)[np.concatenate(faces).ravel()].astype('f').ravel())
 ob=b.data.objects.new(name,mesh);ctx=b.context;ctx.collection.objects.link(ob)
 arm=b.data.armatures.new('Tulang');rig=b.data.objects.new('Rig',arm);ctx.collection.objects.link(rig);ctx.view_layer.objects.active=rig
 b.ops.object.mode_set(mode='EDIT')
 for h,(pos,parent) in bones.items():
  bone=arm.edit_bones.new(h);bone.head=convert(pos);bone.tail=bone.head.copy();bone.tail.z+=.055
  if parent:bone.parent=arm.edit_bones[parent]
 b.ops.object.mode_set(mode='OBJECT')
 for h in bones:ob.vertex_groups.new(name=h)
 for h,st,n in ranges:ob.vertex_groups[h].add(list(range(st,st+n)),1,'REPLACE')
 ob.parent=rig;ob.modifiers.new('Gerak','ARMATURE').object=rig
 jaw=rig.pose.bones['mouth']
 for frame,val in [(1,1),(9,3),(16,1)]:jaw.scale.y=val;jaw.keyframe_insert(data_path='scale',frame=frame)
 ctx.scene.frame_set(1);ctx.view_layer.update()
 ev=ob.evaluated_get(ctx.evaluated_depsgraph_get()).to_mesh();ev.calc_loop_triangles()
 count=sum(1 for tri in ev.loop_triangles if tri.area>1e-13)
 print('UKUR',name,lod,len(ev.loop_triangles),count,flush=True)
 open('ukuran.tsv','a').write(f'{name}\t{lod}\t{len(ev.loop_triangles)}\t{count}\n')
 if lod==0:
  assert count>=1000000
  b.ops.wm.save_as_mainfile(filepath=os.path.abspath(name+'.blend'),compress=True)
 else:b.ops.export_scene.gltf(filepath=os.path.abspath(name+str(lod)+'.glb'),export_format='GLB',export_yup=True,export_animations=True,export_frame_range=True)
bones={};parts=[]
for level in [2,1,0]:
 for k in [0,1,2,3,4,5]:
  if level==1 and k in [1,2]:continue
  make(k,level)
