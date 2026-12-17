"""Per-ID evidence index. Only mark checks backed by matching release logs."""
from pathlib import Path
import json, csv, hashlib
work=Path(__file__).resolve().parents[1]
out=work/'test/muson'
sha=hashlib.sha256((work.parent/'output/JejakMuson.html').read_bytes()).hexdigest()
def log(f):return (out/(f+'.log')).read_text()
def offline(f):
    assert sha in log(f) and 'errors [] []' in log(f)
for name in ('compare','profile','finalrigs','recheck','rigmove'):offline(name)
assert 'total 126' in log('finalrigs')
assert sha in log('progress') and 'OK' in log('progress')
assert sha in log('restore') and 'OK kembali menjelajah' in log('restore')
offline('restore')
duels = {1,13}
if (out/'starters.log').exists():
    offline('starters')
    assert log('starters').count('errors [] []')==2
    assert log('starters').count(sha)==2
    assert 'OK Pijar Tanah' in log('starters') and 'OK Simpul Daun' in log('starters')
    duels.update([5,9])
assert 'all counts identical True' in log('recheck')
assert sha in log('story') and all('OK '+str(i) in log('story') for i in (1,5,9))
checks=[json.loads(line.split(' ',1)[1]) for line in log('checkplay').splitlines() if line[:1].isdigit()]
assert [r['seed'] for r in checks]==[92161,139,4477] and all(not r['fail'] and r['spawns']==r['captures']==r['movesets']==120 for r in checks)
assert '"cast": 480' in log('checkplay')
models={int(row[0]):row for row in list(csv.reader((out/'model.tsv').open(),delimiter='\t'))[1:] if row[0]}
areas=(work/'src/atlas.js').read_text().split(chr(96))[1].splitlines()
assert len(areas)==30 and len(models)==123 and len((work/'src/species').read_text().splitlines())==120
with (out/'spesies.tsv').open('w') as f:
    table=csv.writer(f,delimiter='\t',lineterminator='\n')
    table.writerow(['ID','Wilayah','Nama','Rancangan','Syarat jurnal','Jurus khas','Jenis perubahan','Galeri WebGL','Kemunculan dan tangkapan simulasi','4 jurus simulasi','Duel yang direkam','Tinjauan tersisa'])
    for i,line in enumerate((work/'src/species').read_text().splitlines(),1):
        name,form,types,rule,move=line.split('|')
        assert name==models[i][1]
        zone=areas[(i-1)//4].split('|')[0]
        source='Blender + GLB' if i in [1,5,9] else 'Parametrik'
        table.writerow([f'{i:03}',zone,name,form,rule,move.split('/')[0],source,'Lulus','Lulus','Lulus','Desa' if i in duels else 'Belum','Kontak, pose ekstrem, perilaku khas dan siluet'])
with (out/'wilayah.tsv').open('w') as f:
    table=csv.writer(f,delimiter='\t',lineterminator='\n')
    table.writerow(['ID','Nama','Bioma','Sasaran','Rentang ID','Perjumpaan simulasi','Bukti kamera bermain','Tinjauan tersisa'])
    for i,line in enumerate(areas,1):
        name,coords,links,kind,task,hint=line.split('|')
        table.writerow([i,name,kind,task,f'{i*4-3:03}–{i*4:03}','Lulus',{2:'release-hutan.png',4:'village.png'}.get(i,'Belum'),'Jalur masuk, orientasi dan kunjungan ulang sesudah misi'])
print(len(areas),'wilayah,',len(models)-3,'spesies',sha)
