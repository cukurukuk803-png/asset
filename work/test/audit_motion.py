from open import *
import json
t=b.new_page(offline=True,viewport={'width':760,'height':380})
t.set_default_timeout(180000)
t.on('pageerror',lambda e:print('err',e,e.stack))
t.on('console',lambda a:print('err',a.text[:500]) if a.type=='error' else None)
t.add_init_script('''for(let n of ['drawElements','drawElementsInstanced','drawArrays','drawArraysInstanced']) WebGL2RenderingContext.prototype[n]=()=>{}''')
t.goto(pathlib.Path('test/suite.html').resolve().as_uri());t.wait_for_function('()=>window.jejak!=null')
data=t.evaluate('auditMotion()')
json.dump(data,open('test/muson/rig-weights.json','w'),indent=1)
print(len(data),data[:6],flush=True)
print('vertices',sum(a['vertices'] for a in data),'errors',sum(a['errors'] for a in data))
print('min max',[(key,min(r[key] for r in data),max(r[key] for r in data)) for key in ['rig','weighted','moved']])
assert len(data)==123 and all(not a['errors'] and a['activated']==a['weighted'] and a['moved']>0 and 100<=a['weighted']<=a['rig']<=400 for a in data)
