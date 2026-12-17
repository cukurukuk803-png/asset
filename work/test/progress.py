"""Offline compatibility check. Supply an unmodified v3 HTML as the first argument."""
import json, sys, hashlib
from open import *
baseline=pathlib.Path(sys.argv[1]).resolve()
def session(html,deny=False):
 t=b.new_page(offline=True,has_touch=True,is_mobile=True,viewport={'width':844,'height':390})
 t.set_default_timeout(150000)
 t.on('pageerror',lambda e:errors.append(str(e)))
 t.on('request',lambda r:requests.append(r.url))
 t.add_init_script("""for(let n of ['drawElements','drawElementsInstanced','drawArrays','drawArraysInstanced']) WebGL2RenderingContext.prototype[n]=()=>{}""")
 if deny:t.add_init_script("Object.defineProperty(window,'localStorage',{get(){throw new Error('denied')}})")
 t.goto(html.as_uri())
 t.wait_for_function('()=>window.jejak!==undefined')
 return t
def press(actions):
 t.evaluate("""s=>s.split(' ').forEach(a=>document.querySelector('[data-a="'+a+'"]').click())""",actions)
errors=[];requests=[]
print('sumber',hashlib.sha256(baseline.read_bytes()).hexdigest())
t=session(baseline)
press("new choose choose:9 start next next next")
old=t.evaluate("localStorage.getItem('muson.v3')")
assert json.loads(old)['box'][0]['id']==9
t.close()
print('tujuan',hashlib.sha256(file.read_bytes()).hexdigest())
t=session(file.resolve(),True)
assert t.evaluate("!jejak.state.canStore")
def upload(raw):
 t.locator('#import').set_input_files({'name':'uji.json','mimeType':'application/json','buffer':raw.encode()})
t.on("dialog",lambda d:d.accept())
press('backup')
upload('{invalid')
t.wait_for_function("()=>document.querySelector('#toast').innerText.includes('tidak valid')")
assert t.evaluate('jejak.state.g.box.length===0')
upload(old)
t.wait_for_function("()=>jejak.state.mode==='roam'&&jejak.state.g.team.length===1")
press('pause backup')
with t.expect_download() as pending:press('export')
data=json.loads(pending.value.path().read_text())
assert all(data[k]==json.loads(old)[k] for k in ['v','avatar','visited','team','flags','log','box','id'])
assert not errors and requests==[baseline.as_uri(),file.resolve().as_uri()],(errors,requests)
print('Sembilu v3, penyimpanan ditolak, JSON rusak ditolak, impor dan ekspor utuh. OK')
t.close()
