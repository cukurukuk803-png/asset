"""Run from work after SILHOUETTE=1 node build.cjs."""
import os, shutil
from pathlib import Path
from base64 import b64decode
from itertools import combinations
from io import BytesIO
from PIL import Image, ImageDraw, ImageChops, ImageFont
from playwright.sync_api import sync_playwright

out = Path('test/muson/siluet')
out.mkdir(parents=True, exist_ok=True)
angles = range(0,360,60)
sheet = Image.new('RGB',(6*1080,5*1080),'white')
draw = ImageDraw.Draw(sheet)
font = ImageFont.truetype('DejaVuSans.ttf',36)
masks = {}
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.getenv('MUSON_CHROME') or shutil.which('chromium'),args=['--enable-unsafe-swiftshader','--no-sandbox'])
    page = browser.new_page(offline=True)
    page.on('pageerror',lambda e: print(e,flush=True))
    page.route('http://localhost/', lambda r: r.fulfill(path='test/suite.html', content_type='text/html'))
    page.goto('http://localhost/')
    rows=page.evaluate("checkPlans()")
    assert len(rows)==117 and len(set(r[1] for r in rows))==8
    print(len(rows), min(r[3] for r in rows),max(r[3] for r in rows),flush=True)
    for row,id in enumerate([33,34,35,36,108]):
        for col,angle in enumerate(angles):
            name,data = page.evaluate('args=>silhouetteFrame(...args)',[id,angle])
            im = Image.open(BytesIO(b64decode(data.split(',')[1]))).convert('L')
            assert im.size==(1920,1080)
            im.save(out/f'{name}-{angle}.png')
            mask = ImageChops.invert(im)
            x,y,right,bottom = mask.getbbox()
            assert min(x,y,1920-right,1080-bottom)>0
            cx,cy=(x+right)//2,(y+bottom)//2
            centered=Image.new('L',im.size)
            centered.paste(mask,(960-cx,540-cy))
            masks[name,angle]=centered
            tile=ImageChops.invert(centered.crop((420,0,1500,1080)))
            assert right-x<=1080 and bottom-y<=960
            sheet.paste(tile,(1080*col,1080*row))
            draw.text((1080*col+36,1080*row+15),f'{name}   {angle}°',fill='black',font=font)
        print(name,flush=True)
    browser.close()
sheet.crop((0,0,6480,4320)).save(out/"wilayah-09.png")
sheet.crop((0,3240,6480,5400)).save(out/"tentakel.png")
scores=[]
for a,b in combinations(dict.fromkeys(n for n,_ in masks),2):
    if "Sifona" in (a,b) and "Selami" not in (a,b): continue
    vals=[]
    for angle in angles:
        x,y=masks[a,angle],masks[b,angle]
        vals.append(ImageChops.darker(x,y).histogram()[255]/ImageChops.lighter(x,y).histogram()[255])
    print(a,b,[round(v,3) for v in vals])
    scores.extend(vals)
assert max(scores)<=.70
