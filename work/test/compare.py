import os
os.environ["PAGI"]="1"
from hd_gl import *
import hd_gl
t,req,errs=session();hd_gl.t=t;hd_gl.req=req;hd_gl.errs=errs
shot('home')
for name,cmd in [('face','photo closeHD'),('riaksa','wideHD browse:1'),('rig','rigHD moveHD'),('kisi','moveHD rigHD wireHD'),('ranggas','browse:1'),('sembilu','browse:1'),('editor','leaveHD new'),('start','choose'),('opening','start'),('village','next next next'),('observe','observe'),('duel','trainer next')]:
 frame(cmd);shot(name)
t.evaluate("window.dispatchEvent(new KeyboardEvent('keydown',{code:'Digit1'}))")
frame();shot("fan")
frame();frame();shot("wave")
stop()
