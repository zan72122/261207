"""budget.py — 配布物の GLB を読み、三角形とバイト数を数えて上限と比べる。 python3 budget.py [DIST]"""
import json,struct,os,sys
D=sys.argv[1] if len(sys.argv)>1 else os.path.join(os.path.dirname(os.path.abspath(__file__)),'../dist');T=B=0
for f in sorted(x for x in os.listdir(D) if x.endswith('.glb')):
    b=open(f'{D}/{f}','rb').read();n=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+n]);t=sum(j['accessors'][p['indices']]['count']//3 for m in j['meshes'] for p in m['primitives']);T+=t;B+=len(b);print(f'{f:14s} 三角 {t:>9,}  {len(b)/1e6:6.2f} MB  {sorted(j.get("extensionsRequired",[]))}')
A=sum(os.path.getsize(f'{D}/{x}') for x in os.listdir(D) if os.path.isfile(f'{D}/{x}'));print(f'GLB 合計 三角 {T:,}(上限 2,000,000)  {B/1e6:.2f} MB(上限 40)  配布物全体 {A/1e6:.2f} MB');sys.exit(0 if T<=2e6 and B<=40e6 else 1)
