from hd_gl import *
import hd_gl
t,req,errs=session(True);hd_gl.t=t;hd_gl.req=req;hd_gl.errs=errs
shot('r3start')
for i,n in enumerate([0,1,5,9,2,13]):
 if not i:run('photo')
 else:t.select_option('#photoList',str(n))
 frame('rigHD moveHD')
 print(n,t.locator('.control').inner_text(),flush=True)
 shot('moving'+str(n))
 frame()
 frame('moveHD rigHD')
 if i==0:
  frame('closeHD');shot('closefinal')
stop()
