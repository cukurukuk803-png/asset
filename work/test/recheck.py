from hd_gl import *
import hd_gl
t,req,errs=session(True);hd_gl.t=t;hd_gl.req=req;hd_gl.errs=errs
run('photo')
records=[]
for k in range(126):
 if k:run('browse:1')
 r=t.evaluate('''()=>{
 let a=document.querySelector('#boneCount'),b=document.querySelector('.viewer b')
 return [document.querySelector('.viewer h2').innerText,parseInt(b.innerText.replaceAll('.','')),...(a?a.innerText.match(/[0-9]+/g).map(Number):[])]
 }''')
 assert r[1]>1000000
 if k not in [6,7,8]:assert 100<=r[3]<=r[2]<=400,r
 records.append(r)
print(len(records),'counts',records[:6])
json.dump(records,open('test/muson/rig-dist.json','w'))
assert records==json.load(open('test/muson/rigs.json'))
print('all counts identical',True)
run('browse:1')
for i in [0,1,5,9,-1,-2,13,99,120]:
 if i:t.select_option('#photoList',str(i))
 a=frame();assert list(a[4].values())==[next(q[1] for q in records if q[0]==t.locator('.viewer h2').inner_text())]
 if i in [0,1,5,9,13,120]:shot('finalmodel'+str(i))
frame('leaveHD new');frame('choose');stop()
