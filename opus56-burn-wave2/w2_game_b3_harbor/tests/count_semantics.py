"""意味マップの件数を、変換コードを通さずに B3 の build/*.pkl から数え直して突き合わせる。必須の項目も全件調べる
  /opt/mi3/bin/python tests/count_semantics.py B3_DIR"""
import json, os, pickle, sys
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));B=sys.argv[1];sys.path.insert(0,B);want=set();per={}
for n in('princess','street','town','harbor','farshore','mountains','snowfall'):
    d=pickle.load(open(f'{B}/build/{n}.pkl','rb'));ids=[f'{n}.{k}' for k in d['meshes']]+[f'{n}.{k}' for k in d['special']]+[f'{n}.{k}' for k in d['raw']]+[f'{n}.{k}#{i}' for k,v in d['inst'].items() for i in range(len(v))];per[n]=len(ids);want|=set(ids);assert len(ids)==len(set(ids)),n
import re;z=re.search(r'^ZONES\s*=\s*(.+)$',open(f'{B}/core/ground.py').read(),re.M);g=[f'ground{i}' for i in range(z.group(1).count('('))];assert "s.sc[f'ground{i}']" in open(f'{B}/core/assemble.py').read();want|=set(g);per['ground']=len(g)   # 地面は pkl ではなく組み立ての時に ground0.. の名で場面へ入る
E=json.load(open(R+'/semantics.json'));E=E['entries'] if isinstance(E,dict) else E;have=[e['id'] for e in E];print('生成コード側',sum(per.values()),per);print('semantics.json',len(have),'重複',len(have)-len(set(have)),'足りない',len(want-set(have)),'余分',len(set(have)-want))
bad=[]
for e in E:
    ok=all(k in e for k in('id','type','position','bounds','movable','interact','snow','collision')) and len(e['position'])==3 and len(e['bounds'])==3 and e['collision'] and e['collision']['shape'] in('box','cylinder') and len(e['collision']['center'])==3
    ok=ok and (e['interact'] is None or (len(e['interact']['point'])==3 and e['interact']['reaction'])) and (e['collision']['shape']=='cylinder' or len(e['collision']['size'])==3)
    if not ok: bad.append(e['id'])
print('違い',sorted(want-set(have))[:5],sorted(set(have)-want)[:5]);print('項目の欠け',len(bad),bad[:5]);print('種類',sorted({e['type'] for e in E}));sys.exit(0 if len(have)==sum(per.values()) and set(have)==want and not bad else 1)
