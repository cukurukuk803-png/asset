"""Aggregate measured values. Run after exporting and testing the distribution."""
from pathlib import Path
import json,hashlib,csv
work=Path(__file__).resolve().parent;hd=work/'muson'
game=work.parent.parent/'output'/'JejakMuson.html'
sha=hashlib.sha256(game.read_bytes()).hexdigest()
read=lambda f:json.loads((hd/f).read_text())
gal=read('rig-dist.json')
source={z['name']:z for z in read('blender-check.json')}
motion={z['name']:z for z in read('rig-weights.json')}
assert len(gal)==126 and len(source)==6 and len(motion)==123
assert sha in (hd/'finalrigs.log').read_text() and 'errors [] []' in (hd/'finalrigs.log').read_text()
for f in ['standalone','release_only']:
 assert hashlib.sha256((work/f/game.name).read_bytes()).hexdigest()==sha
with (hd/'model.tsv').open('w') as f:
 out=csv.writer(f,delimiter='\t',lineterminator='\n')
 out.writerow(['ID','Nama','Segitiga WebGL galeri','Tulang','Berbobot dalam game','Verteks skinned','Indeks dengan sampel bergerak','Segitiga Blender','Berbobot Blender'])
 for name,tri,*extra in gal:
  assert tri>1000000
  if extra:
   bone,weighted=extra
   row=motion[name];assert row['errors']==0 and row['rig']==bone and row['weighted']==weighted
   assert 100<=weighted<=bone<=400
   src=source.get(name,{})
   out.writerow([row['id'],name,tri,bone,weighted,row['vertices'],row['moved'],src.get('mesh_triangles','—'),src.get('weighted_source','—')])
  else:out.writerow(['',name,tri,'—','—','—','—','—','—'])
print(sha,game.stat().st_size,'bytes',game.stat().st_size/1048576,'MiB')
print(len(motion),'models',sum(row['vertices'] for row in motion.values()),'weighted vertices')
for k in ['rig','weighted','moved']:print(k,min(row[k] for row in motion.values()),max(row[k] for row in motion.values()))
print('min max triangle:',min((t,n) for n,t,*_ in gal if n in motion),max((t,n) for n,t,*_ in gal if n in motion))
print('weighted vs moved samples',[(n,r['weighted'],r['moved']) for n,r in motion.items() if r['weighted']!=r['moved']])
