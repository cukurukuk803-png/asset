def morph(k):
 from mathutils import Vector
 from math import sin,cos
 parts.clear();bones.clear()
 palette.update(blue='14747b',deep='143c4b',cyan='7ce5c4',cream='e6cc90',petrol='17525c',moss='975b30',copper='b57740',rock='302c32',fire='683d2a',hot='cd843e',leaf='477335',lime='aaca52',stem='2e462a',gold='bd9d57',horn='b8a17b',jet='121719',gap='241f19',teal='307176',rose='ad7755',dark='372f23')
 def joint(n,pos,parent=None):
  assert n not in bones
  bones[n]=(list(pos),parent);return n
 def oval(b,c,p,w,h,d,ang=0,z=0,t=0):
  parts.append((b,c,np.array(p),np.array([w,h,d]),np.array(Euler([ang,0,z]).to_matrix()),t))
 def stem(b,c,a,d,r,h=None,t=0,s=1):
  v=Vector(d)-Vector(a);R=np.array(Vector((0,1,0)).rotation_difference(v.normalized()).to_matrix())
  parts.append((b,c,(np.array(a)+np.array(d))*.5,np.array([r,v.length*s*.5+r*.56,h or r]),R,t))
 def path(parent,key,pts,rs,c):
  for j,(a,d) in enumerate(zip(pts,pts[1:])):
   parent=joint(key+'.'+str(j+1),a,parent);stem(parent,c[j%len(c)],a,d,rs[j],None,-.25)
  return parent
 def spot(parent,p,i,r):
  oval(parent,'gold',p,r,r*.96,r*.92)
  oval(parent,'jet',(p[0]+i*r*.21,p[1],p[2]+r*.14),r*.78,r*.74,r*.94)
 ax=k==3;mam=k==4;mant=k==5
 base=joint('base',(0,.31,-.24));chest=joint('chest',(0,.36,0),base)
 if ax:
  oval(base,'blue',(0,.294,-.156),.243,.191,.437)
  oval(chest,'blue',(0,.341,.153),.251,.182,.391,-.17)
  oval(chest,'cream',(0,.264,.187),.204,.103,.309,-.17)
  head=joint('head',(0,.372,.275),chest)
  oval(head,'blue',(0,.423,.44),.289,.145,.289)
  oval(head,'petrol',(0,.409,.535),.262,.104,.225)
  jaw=joint('mouth',(0,.37,.36),head)
  oval(jaw,'gap',(0,.368,.52),.249,.022,.229)
  oval(jaw,'cream',(0,.336,.532),.255,.057,.218)
  for i in [-1,1]:
   oval(head,'gap',(i*.075,.452,.734),.009,.006,.01)
 if mam:
  oval(base,'fire',(0,.388,-.205),.273,.257,.426)
  oval(chest,'fire',(0,.398,.153),.279,.247,.362)
  head=joint('head',(0,.464,.296),chest)
  oval(head,'fire',(0,.505,.417),.19,.18,.222,.2)
  oval(head,'moss',(0,.438,.583),.139,.116,.216,.31)
  oval(head,'jet',(0,.403,.776),.074,.045,.045)
  jaw=joint('mouth',(0,.401,.404),head)
  oval(jaw,'dark',(0,.37,.596),.109,.05,.172,.24)
  oval(jaw,'horn',(0,.348,.586),.108,.049,.17,.26)
  for j in range(11):
   for f in range(-3,4):
    a=f*.396;z=.364-j*.099+.028*(f%2);y=.38+.253*cos(a)-.145*(z+.08)**2
    x=.242*sin(a); b=joint('plate.%02d.%d'%(j,f),(x,y,z+.056),chest if j<=4 else base)
    oval(b,'rock' if (j+f)%4 else 'moss',(x,y,z),.079,.047,.12,.42,-a,-.33)
    oval(b,'hot',(x+.034*sin(a),y+.037*cos(a),z-.008),.013,.012,.064,.33,-a)
 if mant:
  oval(base,'stem',(0,.516,-.239),.139,.149,.429,.41)
  oval(chest,'leaf',(0,.72,.107),.095,.332,.097,.52)
  head=joint('head',(0,.934,.223),chest)
  oval(head,'leaf',(0,1.004,.268),.181,.141,.122,.46,0,.5)
  oval(head,'lime',(0,.978,.337),.124,.087,.066,.24,0,.42)
  jaw=joint('mouth',(0,.93,.302),head)
  for i in [-1,1]:
   stem(jaw,'stem',(.065*i,.934,.356),(.013*i,.897,.39),.027,None,-.64)
 for i,H in [(-1,'L'),(1,'R')]:
  ep=(i*.19,.501,.606) if ax else (i*.15,.538,.599) if mam else (i*.14,1.045,.316)
  eye=joint('eye'+H,ep,head)
  if not mant:
   oval(head,'blue' if ax else 'fire',(ep[0]*.956,ep[1]+.005,ep[2]-(.026 if ax else .041)),.063,.057,.057)
   spot(eye,ep,i,.038 if ax else .029)
  else:
   oval(eye,'copper',ep,.062,.073,.06,.22,-i*.33)
   oval(eye,'jet',(ep[0],ep[1]-.006,ep[2]+.055),.019,.023,.01)
  if ax:
   fin=joint('fin'+H,(.223*i,.431,.347),head)
   for j in range(7):
    a=-.65+j*.334;L=.244-.022*cos(a*3)
    def pos(v):return ((.209+cos(a)*v*L)*i,.434+sin(a)*v*L,.336-.199*v+.029*sin(v*4))
    parent=fin
    for r in range(3):
     start=pos(r/3);end=pos((r+1)/3)
     parent=joint('gill.'+H+'.'+str(j)+'.'+str(r),start,parent)
     stem(parent,'deep',start,end,.016-.004*r,None,-.14)
     for m in [-1,1]:
      for b in range(5):
       q=(r+b/5)/3;A=pos(q);B=pos(q+.082)
       stem(parent,'cyan' if b%2 else 'teal',A,(B[0]-i*m*.028*sin(a),B[1]+m*.028*cos(a),B[2]),.004,.002,-.79)
   for j in range(12):
    oval(chest,'cyan',(i*(.213+.005*sin(j)),.393+.033*sin(j*.7),.306-j*.032),.008,.006,.012)
  if mam:
   fin=joint('fin'+H,(i*.132,.584,.358),head)
   oval(fin,'fire',(i*.161,.623,.312),.072,.095,.051,-.35,-i*.46,-.23)
   oval(fin,'dark',(i*.165,.625,.343),.058,.066,.03,-.35,-i*.46,-.23)
   for j in range(7):
    a=(i*.091,.417+j*.005,.665);b=(i*(.213+.017*sin(j)),.417+.019*(j-3),.722-.019*j)
    stem(head,'horn',a,b,.002,None,-.56)
  if mant:
   fin=joint('fin'+H,(i*.054,.733,.052),chest)
   for j in range(4):
    a=(i*.061,.735,.049);b=(i*(.148+.046*j),.356+.067*j,-.743)
    mid=(np.array(a)+np.array(b))/2
    jointA=joint('wing.'+H+'.'+str(j),a,fin)
    jointB=joint('tip.'+H+'.'+str(j),mid,jointA)
    stem(jointA,'leaf' if j%2 else 'lime',a,mid,.069,.023,.16,1.2)
    stem(jointB,'leaf' if j%2 else 'lime',mid,b,.066,.019,-.24,1.16)
    for n in range(7):
     x,y,z=np.array(a)+(np.array(b)-np.array(a))*(.11+n*.112)
     stem(jointA if n<4 else jointB,'stem',(x,y+.025,z),(x+i*.091,y+.016,z-.101),.003)
   stem(fin,"leaf",(i*.054,.733,.052),(i*.114,.67,-.22),.071)
   path(head,'antenna.'+H,[(i*(.067+.02*j),1.1+.034*j-.00096*j*j,.285-.013*j) for j in range(15)],[.008-.0004*j for j in range(14)],['stem','moss'])
  for j in range(3 if mant else 2):
   pref=('arm','leg','mid')[j]+H
   z=.26-.539*j
   if ax:p=[(.143*i,.31,z),(.347*i,.207,z-.116),(.368*i,.062,z+.023),(.406*i,.035,z+.146)];rs=[.099,.074,.046]
   if mam:p=[(.161*i,.402,z),(.22*i,.212,z-.106),(.215*i,.077,z+.028),(.231*i,.053,z+.144)];rs=[.144,.09,.068]
   if mant:
    p=[(.066*i,.774,.148),(.214*i,.566,.439),(.286*i,.949,.534),(.287*i,.641,.589)] if j==0 else [(.065*i,.514,-.096*j),(.379*i,.733-.037*j,.52-.45*j),(.442*i,.047,.916-.677*j),(.517*i,.021,1.021-.677*j)]
    rs=[.033,.061,.022] if j==0 else [.027,.018,.012]
   parent=chest if not j else base
   for r,(a,b) in enumerate(zip(p,p[1:])):
    parent=joint(pref+['','.bend','.paw'][r],a,parent)
    stem(parent,('blue','petrol','cyan')[r] if ax else ('fire','moss','rock')[r] if mam else ('stem','leaf','lime')[r],a,b,rs[r],None,-.27,1.036)
    if mant and not j and r==1:
     for q in range(9):
      v=np.array(a)+(np.array(b)-np.array(a))*(.1+.089*q)
      stem(parent,'horn',v,v+[i*.012,.057,.091],.011,None,-.81)
   for f in range(2 if mant else 4):
    u=f-(.5 if mant else 1.5)
    v=p[-1];a=(v[0]+i*.03*u,v[1],v[2]-.012);b=(a[0]+i*.018*u,.02,v[2]+.052);d=(b[0]+i*.012*u,.013,b[2]+.044)
    path(parent,pref+'.digit'+str(f),[a,b,d],[.007,.004] if mant else [.018,.012] if ax else [.021,.013],['cyan','deep'] if ax else ['rock','horn'])
 points=[(.098*sin(j*.34),(.317 if not mant else .437)-.009*j,(-.342 if not mant else -.52)-j*(.064 if not mant else .016)) for j in range(13)]
 parent=base
 for r,(a,b) in enumerate(zip(points,points[1:])):
  parent=joint('tail'+('' if r==0 else '.'+str(r)),a,parent)
  R=(.136-.008*r)*(.62 if mant else 1)
  stem(parent,'blue' if ax else 'rock' if mam else 'stem',a,b,R*(1-r*.039) if ax else R,R*1.09,-.12)
  if ax:oval(parent,'teal',(a[0],a[1]+.051,a[2]),R*.2,R*(1.37+r*.09),.104,-.52)
  if mam:oval(parent,'moss',(a[0],a[1]+R*.84,a[2]),R*.95,.03,.093,.33)
 print(k,'bones',len(bones),'parts',len(parts),flush=True)
 assert 100<=len(bones)<=400
