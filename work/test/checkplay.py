from open import *
import json,time
t=b.new_page(offline=True,viewport={'width':620,'height':320})
t.on('pageerror',lambda e:print('err',e,e.stack))
t.add_init_script('''for(let n of ['drawElements','drawElementsInstanced','drawArrays','drawArraysInstanced']) WebGL2RenderingContext.prototype[n]=()=>{}''')
t.set_default_timeout(180000);t.goto(pathlib.Path('test/suite.html').resolve().as_uri());t.wait_for_function('()=>window.jejak!=null')
for seed in [92161,139,4477]:
 st=time.time();out=t.evaluate('seed=>check(seed)',seed);print(round(time.time()-st,2),json.dumps(out),flush=True);assert not out['fail']
environment=t.evaluate('environmentChecks()')
print('environment',json.dumps(environment))
assert environment['cast']==480 and environment['roof'] and environment['cave']
assert len(environment['training'])==10
slow,fast=environment['distance']
assert abs(fast/slow-.8)<1e-5
print('area',json.dumps(t.evaluate('geometryChecks()')))
