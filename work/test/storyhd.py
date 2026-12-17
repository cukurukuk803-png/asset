from story import *
import hashlib
print(hashlib.sha256(file.read_bytes()).hexdigest())
errors=[]
def fast(mobile=False):
 t=b.new_page(offline=True,has_touch=mobile,is_mobile=mobile,viewport={'width':844 if mobile else 1200,'height':390 if mobile else 740})
 t.on('console',lambda a:print(a.type,a.text[:400]) if a.type=='error' else None)
 t.on("console",lambda a:errors.append(a.text[:300]) if a.type=="error" else None)
 t.on("pageerror",lambda e:errors.append(str(e)))
 t.on('pageerror',lambda e:print('ERROR',e,e.stack,flush=True))
 t.on('request',lambda r:print(r.url[:80]))
 # Gameplay loop + browser controls only. No rasterization in this separate test.
 t.add_init_script("""for(let n of ['drawElements','drawElementsInstanced','drawArrays','drawArraysInstanced']) WebGL2RenderingContext.prototype[n]=()=>{};
 let original=window.requestAnimationFrame.bind(window),elapsed=0;window.requestAnimationFrame=fn=>original(now=>fn(now*2));""")
 t.goto(file.resolve().as_uri(),timeout=120000);t.wait_for_function("()=>!!window.jejak",timeout=120000);return t
for i in ([1] if os.environ.get("EPILOG") else [1,5,9]):
 print('story - logic only starter',i)
 t=fast(i!=1);game(t,i,i==1);t.close()
 assert not errors,errors[:2];print('OK',i)
