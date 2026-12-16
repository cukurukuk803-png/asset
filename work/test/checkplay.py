from open import *
import json,time
t=b.new_page(offline=True,viewport={'width':620,'height':320})
t.on('pageerror',lambda e:print('err',e,e.stack))
t.add_init_script('''for(let n of ['drawElements','drawElementsInstanced','drawArrays','drawArraysInstanced']) WebGL2RenderingContext.prototype[n]=()=>{}''')
t.set_default_timeout(180000);t.goto(pathlib.Path('test/suite.html').resolve().as_uri());t.wait_for_function('()=>window.jejak!=null')
for seed in [92161,139,4477]:
 st=time.time();out=t.evaluate('seed=>check(seed)',seed);print(round(time.time()-st,2),json.dumps(out),flush=True);assert not out['fail']
print('environment',json.dumps(t.evaluate('environmentChecks()')))
