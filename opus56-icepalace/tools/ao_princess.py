import sys,os,pickle,subprocess; sys.path.insert(0,'tools'); import numpy as np
from clay_lib import tri,sphere
os.makedirs('build/ao_',exist_ok=True); w=lambda n,a,t:(np.ascontiguousarray(a,dtype=t).tofile('build/ao_/'+n),'build/ao_/'+n)[1]
d=pickle.load(open('build/skin_vis.pkl','rb')); h=pickle.load(open('build/hair.pkl','rb')); occ=[]
def O(n,p,i): occ.extend([w(n+'.p',p,'f4'),w(n+'.i',i,'u4')])
O('skin',d['Y'],tri(d['quads'])); 
for s,(c,r) in d['eyes'].items(): P,Q=sphere(c,r*.985,48,32); O('eye'+s,P,tri(Q))
so=list(occ); so2=list(occ)
dr=pickle.load(open('build/dress.pkl','rb')) if os.path.exists('build/dress.pkl') else {}
for k,m in dr.items():
    if k not in('cloth','petal','shoe'): O(k,m['p'],m['i'])
nx,ny=(97,33)
def run(out,p,n,D,R,o): subprocess.run(['build/ao','build/ao_/'+out,w('t.p',p,'f4'),w('t.n',n,'f4'),str(D),str(R),*o],check=True); return np.fromfile('build/ao_/'+out,'f4')
a=run('o1',d['Y'],d['N'],.09,96,so); b=run('o2',d['Y'],d['N'],.16,96,[o for o in occ if '/gold.' not in o]) # 肌の頂点は細い金の鎖より粗く、鎖の遮蔽を焼くと羽のような影の形になる。鎖の影は影の地図にまかせる
np.save('build/ao_skin.npy',np.column_stack([a*b/np.maximum(a,.02)*0+np.minimum(a,1)*(.35+.65*b),b]))
so4=[]; occ,keep=so4,occ; O('hl',h['hlock']['p'],h['hlock']['i']); O('hc',h['hcore']['p'],h['hcore']['i']); occ=keep; hs=run('o3',d['Y'],d['N'],.045,96,so4); sk=np.load('build/ao_skin.npy'); hs=np.clip(hs*1.08,0,1)
import scipy.sparse as sp_; q_=d['quads']; e_=np.vstack([q_[:,[0,1]],q_[:,[1,2]],q_[:,[2,3]],q_[:,[3,0]]]); A_=sp_.coo_matrix((np.ones(len(e_)*2),(np.r_[e_[:,0],e_[:,1]],np.r_[e_[:,1],e_[:,0]])),shape=(len(hs),)*2).tocsr(); A_.data[:]=1; dg_=np.maximum(np.asarray(A_.sum(1)).ravel(),1); wb_=np.clip((1.41-d['Y'][:,1])/.03,0,1) # 肩と背中では、揺れて離れる髪の遮蔽が染みに見えないようぼかして薄める
for _ in range(40): hs=hs+(A_@hs/dg_-hs)*.8*wb_
hs=hs+(1-hs)*.45*wb_
sk[:,0]*=.30+.70*hs; np.save('build/ao_skin.npy',sk) # 髪が肌に落とす、生え際のやわらかい影
cf_=lambda: np.where((h['hlock']['b'][:,:1]>.94)&(h['hlock']['b'][:,1:2]<.47)&(h['hlock']['p'][:,1:2]>1.47),.74,0) # 額と分け目から生え始める細い束は、肌に近いだけで暗く沈めない
so3=list(occ); O('hlock',h['hlock']['p'],h['hlock']['i']); O('hcore',h['hcore']['p'],h['hcore']['i'])
for k in h: h[k]['c']=run('o',h[k]['p'],h[k]['n'],.085,40,occ)[:,None]*h[k].pop('dim',1.) # 束の芯は暗く沈める
h['hlock']['c']=np.maximum(h['hlock']['c'],cf_())
pickle.dump(h,open('build/hair.pkl','wb'))
for k,m in dr.items():
    if k not in('cloth','petal','shoe'): m['b']=run('o',m['p'],m['n'],.12,48 if k!='bodice' else 128,so3 if k!='bodice' else [o for o in so3 if '/gold.' not in o])[:,None] # 胴着の頂点は金糸より粗いので、金糸の陰は別に焼いた地図（bod.map）で付ける
if dr: pickle.dump(dr,open('build/dress.pkl','wb'))
