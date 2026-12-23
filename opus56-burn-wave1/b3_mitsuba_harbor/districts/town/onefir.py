"""大樅だけを見る: onefir.py 出力名 ox,oy,oz tx,ty,tz fov"""
import sys,os,subprocess;D=os.path.dirname(os.path.abspath(__file__));sys.path[:0]=[D,os.path.dirname(os.path.dirname(D))]
import numpy as np,plaza as PL
from core import out as O
from core.mb import *
b=PL.bigtree(np.random.default_rng(12));o=O.Out('town_view_t');o.proto('bigtree',b['mesh'],b['lights']);o.place('bigtree',I4());[o.proto(n,q) for n,q in b['protos'].items()];[o.place(n,M) for n,M in b['br']]
print({n:len(q['F']) for n,q in b['protos'].items()},len(b['mesh']['F']),len(b['br']),len(b['lights']),sum(len(l.get('F',[])) for l in b['lights']));o.save()
W=os.path.dirname(os.path.dirname(D));subprocess.run([sys.executable,D+'/preview.py','--only','town_view_t','--o='+sys.argv[2],'--t='+sys.argv[3],'--fov',sys.argv[4],'--res','900x1000','--out',W+'/wip/town/'+sys.argv[1]],timeout=80);os.remove(O.BUILD+'/town_view_t.pkl')
