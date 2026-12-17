from hd_gl import *
import hd_gl
t,req,errs=session(True);hd_gl.t=t;hd_gl.req=req;hd_gl.errs=errs
client=t.context.new_cdp_session(t)
def memory():
 client.send('HeapProfiler.collectGarbage');print('mem',client.send('Runtime.getHeapUsage'),flush=True)
def sample(title,cmd):
 a=frame(cmd)
 print("perangkat", t.evaluate("""()=>{let v=document.querySelector("#view"),c=v.getContext("webgl2"),e=c.getExtension("WEBGL_debug_renderer_info"),s=jejak.state;return [navigator.userAgent,e?c.getParameter(e.UNMASKED_RENDERER_WEBGL):null,innerWidth,innerHeight,v.width,v.height,s.level,s.scale,s.g.seed,s.hour,s.stats,s.memory]}"""))
 print(title,a[1],a[3],a[6],a[7],flush=True);shot('release-'+title);memory()
def direct(i):
 t.evaluate("""id=>{window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyM'}));doClicks('map:'+id+' travel:'+id)}""",i)
t.locator('[data-a=new]').tap()
sample('desa','choose start next next next')
t.evaluate("""()=>{let g=jejak.state.g,i=Math.floor(Date.now()/900000);for(let k=i;k<i+2400;k++){let x=Math.sin(2*117.19+k*31.147+375.1)*43758.5453,n=x-Math.floor(x);if([4,5,6,7].includes(new Date(k*900000).getMonth())?n>.88:n>.633&&n<.74){g.offset=k*900000+10000-Date.now();break}}}""")
for i in [1,3,2]:direct(i)
sample('hutan','next')
for j in range(6):
 direct(3);direct(2);memory()
direct(4)
frame()
frame('observe')
run('trainer next')
t.evaluate("""window.dispatchEvent(new KeyboardEvent('keydown',{code:'Digit1'}))""")
sample('duel',None)
assert t.evaluate('!!jejak.state.battle')
stop()
