"""bake.py geodir bakeBinary spp bounces : writes the light description from the OKLCH palette and runs the baker on every mesh of the manifest"""
import json,sys,subprocess,os; sys.path.insert(0,os.path.join(os.path.dirname(__file__),'../model')); from packio import pal; import numpy as np
g,b,spp,nb=sys.argv[1:5]; m=json.load(open(g+'/manifest.json')); s=lambda n,k=1:' '.join('%.5f'%(v*k) for v in pal(n)); sun=json.load(open(os.path.join(os.path.dirname(__file__),'../web/light.json')))
L=[f"sky {s('skyZenith')} {s('skyHorizon')} {s('skyGlow')} {s('groundBounce')}",f"sun {' '.join(map(str,sun['dir']))} {s('sun',sun['power'])}"]
for q in m['meshes']:
    e=q['extra']; 
    if q['mat']=='fake': continue
    L.append(f"mesh {g}/{q['name']} {0 if e.get('wheel') or e.get('noOcc') else 1} {0 if e.get('wheel') or e.get('noBake') else 1} {e.get('bk',1)}")
open(g+'/bake.txt','w').write('\n'.join(L)); print(subprocess.run([b,g+'/bake.txt',spp,nb],capture_output=True,text=True))
