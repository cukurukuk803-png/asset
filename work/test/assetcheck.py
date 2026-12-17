"""Verify geometry, local GLB payloads and embedded data against the source assets."""
import base64, gzip, hashlib, json, struct
from pathlib import Path
root=Path(__file__).resolve().parents[1]
release=root.parent/'output/JejakMuson.html'
text=release.read_text()
data=json.JSONDecoder().raw_decode(text,text.index('const DATA=')+len('const DATA='))[0]
assert len(data['species'].splitlines())==120
assert len(data['voice'])==len(data['lines'])
assert set(data['models'])=={'tower','town','cavern','Aruna','Nara','Suri','Riaksa','Ranggas','Sembilu'}
for name,model in data['models'].items():
    directory=root/'art/hd'
    packed=base64.b64decode(model.pop('raw'),validate=True)
    assert (directory/(name+'.mesh.gz')).read_bytes()==packed
    raw=gzip.decompress(packed)
    bones=model.get('bones')
    if bones:assert 100<=len(bones)<=400
    total=model['triangles']
    if model.get('human'):
        assert len(raw)==sum(21*c['n']+12*c['t'] for c in model['chunks'])
        total=sum(c['t'] for c in model['chunks'] if c['tag'] not in ('hairShort','hairPony'))
    elif bones:
        assert len(raw)==7*model['count']
        blob=gzip.decompress(base64.b64decode(model.pop('glb'),validate=True))
        assert blob==(directory/(name+'.glb')).read_bytes()
        magic,version,size,jsize,kind=struct.unpack_from('<4sIII4s',blob)
        assert (magic,version,size,kind)==(b'glTF',2,len(blob),b'JSON')
        doc=json.loads(blob[20:20+jsize])
        assert all('uri' not in b for b in doc['buffers']+doc.get('images',[]))
        assert {doc['nodes'][n]['name'] for n in doc['skins'][0]['joints']}==set(bones)
        for mesh in doc['meshes']:
            for p in mesh['primitives']:
                assert {'POSITION','NORMAL','TANGENT','TEXCOORD_0','WEIGHTS_0','JOINTS_0'}<=p['attributes'].keys()
                assert p.get('mode',4)==4
                total+=doc['accessors'][p['indices']]['count']//3
    else:assert len(raw)==6*model['count']
    assert total==model.get('activeTri',model['triangles']) and total>=1000000
    assert model==json.loads((directory/(name+'.json')).read_text())
    print(name,total)
print(hashlib.sha256(release.read_bytes()).hexdigest())
