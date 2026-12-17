from hd_gl import *
import hd_gl
mobile='mob' in sys.argv
t,req,errs=session(mobile);hd_gl.t=t;hd_gl.req=req;hd_gl.errs=errs
shot('r3poster')
run('photo');records=[]
for k in range(126):
 if k:run('browse:1')
 r=t.evaluate('''()=>{
 let a=document.querySelector('#boneCount'),b=document.querySelector('.viewer b')
 return [document.querySelector('.viewer h2').innerText,parseInt(b.innerText.replaceAll('.','')),...(a?a.innerText.match(/[0-9]+/g).map(Number):[])]
 }''')
 print(k,*r,flush=True)
 assert r[1]>1000000
 if k not in (6,7,8):assert 100<=r[3]<=r[2]<=400,r
 if 'full' in sys.argv or k in [0,2,9,10,11,14,19,23,31,57]:
  a=frame()
  assert list(a[4].values())==[r[1]],(r,a)
  if k in [0,2,9,10,11,14,19,23,31,57,120]:shot('r3model'+str(k))
 records.append(r)
print('total',len(records));json.dump(records,open('test/muson/rigs.json','w'))
frame('browse:1 rigHD');shot('r3rig')
frame('rigHD closeHD wireHD');shot('r3wire');stop()
