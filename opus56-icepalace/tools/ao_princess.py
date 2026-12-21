import sys,os,pickle,subprocess; sys.path.insert(0,'tools'); import numpy as np
from clay_lib import tri,sphere
os.makedirs('build/ao_',exist_ok=True); w=lambda n,a,t:(np.ascontiguousarray(a,dtype=t).tofile('build/ao_/'+n),'build/ao_/'+n)[1]
d=pickle.load(open('build/skin_vis.pkl','rb')); h=pickle.load(open('build/hair.pkl','rb')); occ=[]
def O(n,p,i): occ.extend([w(n+'.p',p,'f4'),w(n+'.i',i,'u4')])
O('skin',d['Y'],tri(d['quads'])); 
for s,(c,r) in d['eyes'].items(): P,Q=sphere(c,r*.985,48,32); O('eye'+s,P,tri(Q))
so=list(occ); O('hlock',h['hlock']['p'],h['hlock']['i'])
dr=pickle.load(open('build/dress.pkl','rb')) if os.path.exists('build/dress.pkl') else {}
for k,m in dr.items():
    if k not in('cloth','petal','shoe'): O(k,m['p'],m['i'])
nx,ny=(97,33)
def run(out,p,n,D,R,o): subprocess.run(['build/ao','build/ao_/'+out,w('t.p',p,'f4'),w('t.n',n,'f4'),str(D),str(R),*o],check=True); return np.fromfile('build/ao_/'+out,'f4')
a=run('o1',d['Y'],d['N'],.09,96,so); b=run('o2',d['Y'],d['N'],.16,96,occ)
np.save('build/ao_skin.npy',np.column_stack([a*b/np.maximum(a,.02)*0+np.minimum(a,1)*(.35+.65*b),b]))
for k in ('hlock','hfine','hcap'): h[k]['c']=run('o',h[k]['p'],h[k]['n'] if k!='hfine' else h[k]['n'],.10,40,occ)[:,None]
pickle.dump(h,open('build/hair.pkl','wb'))
for k,m in dr.items():
    if k not in('cloth','petal','shoe'): m['b']=np.column_stack([m['b'][:,:1],run('o',m['p'],m['n'],.12,48,occ)]) if 'b' in m else run('o',m['p'],m['n'],.12,48,occ)[:,None]
if dr: pickle.dump(dr,open('build/dress.pkl','wb'))
