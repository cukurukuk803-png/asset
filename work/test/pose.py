"""Run after POSE=1 node build.cjs."""
from playwright.sync_api import sync_playwright
from pathlib import Path
from base64 import b64decode
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from threading import Thread
import os, shutil

with ThreadingHTTPServer(('127.0.0.1',0),SimpleHTTPRequestHandler) as server,sync_playwright() as p:
    Thread(target=server.serve_forever,daemon=True).start()
    browser=p.chromium.launch(executable_path=os.getenv('MUSON_CHROME') or shutil.which('chromium'),args=['--enable-unsafe-swiftshader','--no-sandbox'])
    page=browser.new_page()
    errors=[]
    page.on('console',lambda m: errors.append(m.text) if m.type=='error' else None)
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.goto(f'http://127.0.0.1:{server.server_port}/test/suite.html',timeout=120000)
    page.evaluate('poseAudit()')
    page.evaluate('checkRecorder()')
    for pose in ['putar','bungkuk','gendong']+[f'lereng-{a}-{b}' for a in (15,30,45) for b in (0,1)]:
        data=page.evaluate('poseFrame',pose)
        Path(f'test/muson/aruna-{pose}.png').write_bytes(b64decode(data.split(',')[1]))
        print(pose,flush=True)
    for id,name in [(1,'Riaksa'),(5,'Ranggas'),(9,'Sembilu')]:
        data=page.evaluate('starterFrame',id)
        Path(f'test/muson/{name}-aksi.png').write_bytes(b64decode(data.split(',')[1]))
    browser.close()
    server.shutdown()
    assert not [e for e in errors if '404' not in e],errors
