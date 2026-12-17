"""Periksa pemulihan WebGL di tengah permainan setelah kehilangan konteks."""
from hd_gl import *
import hd_gl
t,req,errs=session(True)
hd_gl.t,hd_gl.req,hd_gl.errs=t,req,errs
before=frame('new choose start next next next')
assert before[0]=='roam'
t.evaluate("""()=>{
 const view=document.querySelector('#view')
 window.loss=view.getContext('webgl2').getExtension('WEBGL_lose_context')
 view.addEventListener('webglcontextlost',()=>{window.dropped=true},{once:true})
 view.addEventListener('webglcontextrestored',()=>{window.restored=true},{once:true})
 loss.loseContext()
}""")
t.wait_for_function('()=>window.dropped && jejak.state.panel==="pause"',polling=50,timeout=15000)
print('Jeda otomatis',t.evaluate('jejak.state.panel'))
t.evaluate('loss.restoreContext()')
t.wait_for_function('()=>window.restored',polling=50,timeout=30000)
after=frame('close')
assert after[0]=='roam' and not t.evaluate('jejak.state.panel')
shot('restore')
print('OK kembali menjelajah')
stop()
