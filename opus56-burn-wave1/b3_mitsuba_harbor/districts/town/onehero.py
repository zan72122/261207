"""市庁舎・風車・掃除人・cot_d だけを今のソースで作り、本番と同じ場所に置いて形を見る: onehero.py 名,名 出力 ox,oy,oz tx,ty,tz fov"""
import sys,os,subprocess,pickle;D=os.path.dirname(os.path.abspath(__file__));sys.path[:0]=[D,os.path.dirname(os.path.dirname(D))]
import numpy as np,heroes as HR,houses as HS,details as DT
from core import out as O
from core.mb import *
d=pickle.load(open(O.BUILD+'/town.pkl','rb'));o=O.Out('town_view_t')
for n in sys.argv[1].split(','):
    if n=='sweep': h=pickle.load(open(O.BUILD+'/town_heroes.pkl','rb'))['p']['townhall']['size'];m=DT.sweep((h['ridge']-h['H'])/(h['d']/2));o.proto(n,m)
    elif n in('townhall','windmill','windmill_b'):
        h=dict(townhall=HR.townhall,windmill=HR.windmill,windmill_b=lambda r:HR.windmill(r,58.))[n](np.random.default_rng(len(n)))
        if n=='townhall': HS.sculpt(h,5,0.,0.);h=HR.valley(h)
        h=HS.add_pots(h);o.proto(n,h['mesh'],h['lights'])
    else: h=HS.make(n,HS.styles()[n],.11);o.proto(n,h['mesh'],h['lights'])
    [o.place(n,M) for M,*_ in d['inst'][n]]
o.save();W=os.path.dirname(os.path.dirname(D));subprocess.run([sys.executable,D+'/preview.py','--only','town_view_t','--o='+sys.argv[3],'--t='+sys.argv[4],'--fov',sys.argv[5],'--res','900x700','--out',W+'/wip/town/'+sys.argv[2]],timeout=80);os.remove(O.BUILD+'/town_view_t.pkl')
