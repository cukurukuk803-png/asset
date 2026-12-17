"""Ambil empat gambar galeri WebGL untuk tiap wilayah dari berkas rilis."""
from hd_gl import *
import hd_gl
import csv

base = pathlib.Path('test/muson')
folder = base / 'galeri'
folder.mkdir(exist_ok=True)
with (base / 'spesies.tsv').open() as f:
    species = list(csv.DictReader(f, delimiter='\t'))
with (base / 'model.tsv').open() as f:
    triangles = {int(row[0]):int(row[2]) for row in list(csv.reader(f,delimiter='\t'))[1:] if row[0]}
assert len(species) == 120
t, req, errs = session(True)
hd_gl.t, hd_gl.req, hd_gl.errs = t, req, errs
run('photo')
index = ['# Galeri kepulauan', '', 'Keempat penghuni tiap wilayah diambil langsung dari Galeri 3D dalam HTML luring. Kamera menyesuaikan ukuran satwa. Nama, bentuk yang dituju dan jurus diambil dari katalog. Klik gambar untuk melihat ukuran penuh.', '', '[Data per spesies](../spesies.tsv) · [Pengukuran](../model.tsv) · [Catatan WebGL](../sheets.log)', '']
for start in range(0, 120, 4):
    zone = species[start]['Wilayah']
    index += [f"## {start//4+1:02} · {zone}", '']
    for i in range(start,start+4,2):
        heads, pics, captions = [], [], []
        for row in species[i:i+2]:
            code, name = row['ID'], row['Nama']
            assert row['Wilayah'] == zone
            t.select_option('#photoList',str(int(code)))
            a = frame()
            assert t.locator('.viewer h2').inner_text() == name
            assert list(a[4].values()) == [triangles[int(code)]]
            t.screenshot(path=folder / (code+'.jpg'),quality=91,timeout=160000)
            heads.append(f"{code} · {name}")
            pics.append(f"[![{name}]({code}.jpg)]({code}.jpg)")
            captions.append(row['Rancangan'] + ' · ' + row['Jurus khas'])
        for cells in (heads,['---','---'],pics,captions):
            index.append('| ' + ' | '.join(cells) + ' |')
        index.append('')
    print(zone, start+4)
stop()
(folder/'README.md').write_text('\n'.join(index))
