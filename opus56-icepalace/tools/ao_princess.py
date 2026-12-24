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
sk[:,0]*=.30+.70*hs; _Y=d['Y']; _sm=lambda x,a_,b_: (lambda q:q*q*(3-2*q))(np.clip((x-a_)/(b_-a_),0,1)); _w=_sm(np.abs(_Y[:,0]),.075,.100)*_sm(np.abs(_Y[:,0]),.215,.185)*_sm(_Y[:,1],1.26,1.29)*_sm(_Y[:,1],1.455,1.425) # 袖ぐりのまわり: 袖の内側のひだを拾ったまだらな陰を、ひと続きのやわらかい陰にならす
for _c in (0,1):
    for _ in range(60): sk[:,_c]+=(A_@sk[:,_c]/dg_-sk[:,_c])*.8*_w
    sk[:,_c]+=(1-sk[:,_c])*.40*_w
np.save('build/ao_skin.npy',sk) # 髪が肌に落とす、生え際のやわらかい影
cf_=lambda: np.where((h['hlock']['b'][:,:1]>.94)&(h['hlock']['b'][:,1:2]<.47)&(h['hlock']['p'][:,1:2]>1.47),.74,0) # 額と分け目から生え始める細い束は、肌に近いだけで暗く沈めない
so3=list(occ); O('hlock',h['hlock']['p'],h['hlock']['i']); O('hcore',h['hcore']['p'],h['hcore']['i'])
for k in h: h[k]['c']=run('o',h[k]['p'],h[k]['n'],.085,40,occ)[:,None]*h[k].pop('dim',1.) # 束の芯は暗く沈める
h['hlock']['c']=np.maximum(h['hlock']['c'],cf_())
# 編み込みの冠が前髪に落とす影: 太い編み込みが上に載っているので、すぐ下の髪は暗く沈む（影が無いと、前髪が平らな帯に見える）
from scipy.spatial import cKDTree as _KD
_b=pickle.load(open('build/braid.pkl','rb')); _kd=_KD(_b['cen'])
for _n in ('hlock','hcore'):
    _p=h[_n]['p']; _d,_j=_kd.query(_p); _s=np.clip((_d-.0085)/.022,0,1); _s=_s*_s*(3-2*_s); _f=np.clip((_p[:,2]-.02)/.03,0,1)*(np.einsum('ij,ij->i',_p-_b['cen'][_j],_b['nn'][_j])<.004); h[_n]['c']=h[_n]['c']*(1-(.62*(1-_s)*_f))[:,None].astype(np.float32)

# 奥まった髪の陰は、束ごとではなく場所で決める: 重なる束の境目で明るさがそろい、もぐって切れる端が四角い切り口に見えない
from scipy.ndimage import gaussian_filter as _gf, map_coordinates as _mc
_P=np.vstack([h[k]['p'] for k in ('hlock','hcore')]); _C=np.vstack([h[k]['c'] for k in ('hlock','hcore')])[:,0]; _lo=_P.min(0)-.03; _g=.004; _sh=tuple(((_P.max(0)+.03-_lo)/_g).astype(int)+2); _I=((_P-_lo)/_g+.5).astype(int); _k=np.ravel_multi_index(_I.T,_sh); _W=np.bincount(_k,minlength=np.prod(_sh)).reshape(_sh).astype(float); _A=np.bincount(_k,_C,minlength=np.prod(_sh)).reshape(_sh); _A=_A/np.maximum(_W,1); _W=(_W>0).astype(float); _A*=_W; _A=_gf(_A,1.9)/np.maximum(_gf(_W,1.9),1e-4)
for _n in h:
    _p=h[_n]['p']; _v=_mc(_A,((_p-_lo)/_g).T,order=1,mode='nearest'); _y=np.clip((1.485-_p[:,1])/.04,0,1); _w=_y*np.clip((.90-_v)/.35,0,1)*.92; h[_n]['c']=(h[_n]['c']*(1-_w[:,None])+(_v*_w)[:,None]).astype(np.float32); print(_n,'場所で決めた陰: 平均の重み %.2f'%_w.mean())
_q=h['hlock']; _q['c']=np.maximum(_q['c'],np.where((_q['a'][:,:1]>=2)&(_q['p'][:,1:2]>1.47),.80-.55*np.clip(_q['b'][:,1:2]/.40-.35,0,1),0)).astype(np.float32) # 分け目から生え始める細い毛の根元
for _n in ('hlock','hcore'): # 額の真ん中の生え際: 分け目の両脇から始まる束は、肌に近いだけで暗く沈めない（暗いと木の葉のような形が浮く）
    _p=h[_n]['p']; _w=np.clip((.050-abs(_p[:,0]))/.015,0,1)*np.clip((_p[:,2]-.098)/.012,0,1)*np.clip((_p[:,1]-1.512)/.01,0,1)*np.clip((1.560-_p[:,1])/.012,0,1); h[_n]['c']=np.maximum(h[_n]['c'],(.86*_w)[:,None]).astype(np.float32)
pickle.dump(h,open('build/hair.pkl','wb'))
for k,m in dr.items():
    if k not in('cloth','petal','shoe'): m['b']=run('o',m['p'],m['n'],.12,48 if k!='bodice' else 128,so3 if k!='bodice' else [o for o in so3 if '/gold.' not in o])[:,None] # 胴着の頂点は金糸より粗いので、金糸の陰は別に焼いた地図（bod.map）で付ける
if dr: pickle.dump(dr,open('build/dress.pkl','wb'))
