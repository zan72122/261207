"""GLB の中身の内訳: 属性ごとの容量、塊の種類ごとの三角形数"""
import json,struct,sys,collections
f=open(sys.argv[1],'rb').read();n=struct.unpack('<I',f[12:16])[0];J=json.loads(f[20:20+n]);S=collections.Counter();T=collections.Counter();V=collections.Counter()
sz=lambda a:J['bufferViews'][J['accessors'][a]['bufferView']]['extensions']['EXT_meshopt_compression']['byteLength']
for m in J['meshes']:
    p=m['primitives'][0];S['index']+=sz(p['indices']);k=m['name'].split('_')[0]+'_'+m['name'].split('_')[1];T[k]+=J['accessors'][p['indices']]['count']//3
    for a,i in p['attributes'].items(): S[a]+=sz(i)
    V[k]+=J['accessors'][p['attributes']['POSITION']]['count']
print('全体',round(len(f)/1e6,2),'MB 三角',sum(T.values()),'頂点',sum(V.values()));print({k:round(v/1e6,2) for k,v in S.most_common()});print(dict(T));print(dict(V))
