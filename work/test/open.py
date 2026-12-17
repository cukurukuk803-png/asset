from playwright.sync_api import sync_playwright
import pathlib,os,shutil,time
out=pathlib.Path(os.environ.get('SOLO','test/solo'));out.mkdir(exist_ok=True)
file=out/'JejakMuson.html'
shutil.copy('../output/JejakMuson.html',file)
start=time.time()
P=sync_playwright().start();b=P.chromium.launch(executable_path=os.environ.get('MUSON_CHROME'),args=['--enable-unsafe-swiftshader','--no-sandbox'])
def page(mobile=False):
 t=b.new_page(offline=True,has_touch=mobile,is_mobile=mobile,viewport={'width':844 if mobile else 1200,'height':390 if mobile else 740})
 t.on('console',lambda a:print(a.type,a.text[:1200],flush=True) if a.type!='warning' else None)
 t.on('pageerror',lambda e:print('ERROR',e,e.stack,flush=True));t.on('request',lambda r:print(r.url[:90]))
 t.goto(file.resolve().as_uri(),timeout=90000);t.wait_for_function("()=>!!window.jejak",timeout=90000);return t
if __name__=='__main__':
 t=page();print('start',time.time()-start,t.locator('body').inner_text()[:220]);t.screenshot(path='test/title.jpg')
 for i,a in enumerate(['new','choose','start','next','next','next']):
  t.locator('[data-a="'+a+'"]').first.click(timeout=5000);t.wait_for_timeout(370);print(a,t.locator('body').inner_text()[:260])
  if i in [0,1,3,5]:t.screenshot(path='test/img%d.jpg'%i)
