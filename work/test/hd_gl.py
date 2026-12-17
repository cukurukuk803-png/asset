from open import *
import json,sys,hashlib,statistics
# Offline GPU test. Hold requestAnimationFrame between measurements so software WebGL can finish.
def session(mobile=False):
 c=b.new_context(offline=True,viewport={'width':844 if mobile else 1280,'height':390 if mobile else 720},has_touch=mobile,is_mobile=mobile)
 t=c.new_page();errs=[];req=[]
 t.on('console',lambda a:errs.append(a.text[:450]) if a.type=='error' else None)
 t.on('pageerror',lambda a:errs.append(str(a)))
 t.on('request',lambda r:req.append(r.url[:110]))
 t.set_default_timeout(180000)
 t.add_init_script("""{
 let raw=window.requestAnimationFrame.bind(window),queue=0,override=false;
 window.drew=0;window.jt=0;window.errorsGL=[];
 for(let n of ['drawArrays','drawArraysInstanced','drawElements','drawElementsInstanced']){
 let f=WebGL2RenderingContext.prototype[n];
 WebGL2RenderingContext.prototype[n]=function(...a){
 if(a[0]===4)drew+=a[n.includes('Elements')?1:2]/3*(n.endsWith('Instanced')?a.at(-1):1)
 return f.apply(this,a)
 }}
 window.requestAnimationFrame=f=>{if(window.jejak&&f.name && !f.name.includes('poll') && (f.name===window.loopName||f.toString().includes('requestAnimationFrame('))){queue=f;window.loopName=f.name;return 0}
 return raw(stamp=>{if(window.jejak&&f.toString().includes('requestAnimationFrame(')&&f.name){queue=f;window.loopName=f.name;return}f(stamp)})}
 window.step=()=>{
 if(!queue)throw Error("frame not ready");
 let f=queue;queue=0;window.drew=0;let st=performance.now();if(!jt)jt=st;jt+=166;
 f(jt);
 const ctx=document.querySelector('#view').getContext('webgl2');
 ctx.readPixels(0,0,1,1,ctx.RGBA,ctx.UNSIGNED_BYTE,new Uint8Array(4));let e=ctx.getError();if(e)errorsGL.push(e)
 let data=window.jejak.state;
 return [data.mode,drew,data.triangles,Math.round(performance.now()-st),data.submitted,data.memory.geometries,data.ac?.state,data.weather]
 }
 window.doClicks=list=>{for(let k of list.split(' ')){
 let o=document.querySelector('[data-a="'+k+'"]');if(!o)throw Error(k+' '+document.body.innerText);o.click()}}
 window.loaded=()=>!!window.jejak&&!!queue
 }""")
 if os.environ.get("PAGI"):t.add_init_script("Date.now=()=>Date.UTC(2026,6,12,8,15);Math.random=(()=>{let s=92161;return ()=>((s=Math.imul(s,1664525)+1013904223)>>>0)/4294967296})()")
 st=time.monotonic();t.goto(file.resolve().as_uri())
 t.wait_for_function("()=>window.loaded?.()",polling=100)
 print('start',round(time.monotonic()-st,2),hashlib.sha256(file.read_bytes()).hexdigest(),t.evaluate('[drew,jejak.state.triangles,jejak.state.submitted,jejak.state.canStore,loopName]'),errs)
 return t,req,errs
def frame(action=None):
 a=t.evaluate('(cmd)=>{if(cmd)doClicks(cmd);return step()}',action)
 print(json.dumps(a),flush=True)
 assert a[1]==a[2] and a[1]>1e6,a
 return a
def shot(name):t.screenshot(path='test/muson/'+name+'.png',timeout=160000)
def run(cmd):t.evaluate('k=>doClicks(k)',cmd)
def stop():
 print('network',req,'errors',errs,t.evaluate('errorsGL'));assert not errs and len(req)==1 and not t.evaluate('errorsGL')
 t.close()
if __name__=='__main__':
 mobile='mob' in sys.argv
 t,req,errs=session(mobile);pre='phone' if mobile else 'desk'
 if 'all' in sys.argv:
  frame('photo')
  for i in range(125):
   frame('browse:1')
   if i in [1,5,6,7,8,10,22,50,124]:shot('gallery'+str(i))
  frame('browse:1 closeHD wireHD');shot('kisi')
 elif 'pic' in sys.argv:
  shot(pre+'home');frame('photo closeHD');shot(pre+'face')
  for i in range(6):frame('browse:1');shot(pre+'model'+str(i))
  frame('leaveHD new');shot(pre+'edit');frame('choose');shot(pre+'pilih')
 elif 'intro' in sys.argv:
  frame('new choose start');shot(pre+'harbour');frame('next');shot(pre+'cut');frame('next next');shot(pre+'walk')
 elif 'perf' in sys.argv:
  if mobile:t.locator('[data-a=new]').tap()
  else:t.locator('[data-a=new]').click()
  frame('choose start next next next')
  def bench(k,n=5):
   samples=[]
   for i in range(n):
    if k=='duel':t.evaluate("""for(let code of ['Digit1','Digit3','Digit2','Digit4'])window.dispatchEvent(new KeyboardEvent('keydown',{code}))""")
    samples.append(frame()[3])
   print(k,'fps',round(1000/statistics.mean(samples),3),'p95 ms',max(samples),'n',n,flush=True)
  bench('desa');shot(pre+'play')
  t.evaluate("""()=>{let g=jejak.state.g,i=Math.floor(Date.now()/900000);for(let k=i;k<i+2400;k++){let x=Math.sin(2*117.19+k*31.147+375.1)*43758.5453,n=x-Math.floor(x);if([4,5,6,7].includes(new Date(k*900000).getMonth())?n>.88:n>.633&&n<.74){g.offset=k*900000+10000-Date.now();break}}}""")
  def direct(i):t.evaluate("""id=>{window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyM'}));doClicks('map:'+id+' travel:'+id)}""",i)
  for i in [1,3,2]:direct(i)
  frame('next');bench('hutan');shot(pre+'forest')
  client=t.context.new_cdp_session(t)
  for j in range(4):
   direct(3);direct(2);frame()
   client.send('HeapProfiler.collectGarbage');print('mem',j,client.send('Runtime.getHeapUsage'))
  direct(4);frame();frame('observe');frame('trainer next');bench('duel');shot(pre+'duel')
 stop()
