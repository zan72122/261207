import pickle,sys,os; sys.path.insert(0,'tools')
from pack import *; from clay_lib import tri
d=pickle.load(open('build/skin_vis.pkl','rb')); P=Pack()
p,ix=d['Y'],tri(d['quads']); order,i=reorder(p,ix)
ao=np.load('build/ao_skin.npy') if os.path.exists('build/ao_skin.npy') else np.ones((len(p),2))
P.quant('skin.p',p[order]); P.snorm('skin.n',d['N'][order],16); P.index('skin.i',i); P.raw('skin.ji',d['ji'][order].astype('u1')); P.raw('skin.jw',np.round(d['jw'][order]*255).astype('u1'),q=255); P.quant('skin.mask',np.column_stack([d['mask'],d['lid'],ao[:,0],np.load('build/scalp.npy')])[order],8)
P.quant('skin.nl',d['nail'][order],16)
for k,v in d['morph'].items(): P.quant('skin.m_'+k,v[order],16)
f=d['fine']; order,i=reorder(f['p'],tri(f['f'])); P.quant('fine.p',f['p'][order]); P.snorm('fine.n',f['t'][order],8); P.index('fine.i',i); P.quant('fine.k',f['k'][order],8)
for k,v in f['m'].items(): P.quant('fine.m_'+k,v[order],16)
P.h['rig']=dict(bones=d['bones'],J=[d['J'][b].tolist() for b in d['bones']],Jt=[d['Jt'][b].tolist() for b in d['bones']],parent=[d['parent'][b] for b in d['bones']],eyes={s:[*c.tolist(),float(r)] for s,(c,r) in d['eyes'].items()})
if os.path.exists('build/hair.pkl'):
    h=pickle.load(open('build/hair.pkl','rb'))
    for n,m in h.items():
        order,i=reorder(m['p'],m['i']) if n!='hlock' else (np.arange(len(m['p'])),m['i']) # 毛束は「3点×節」の並びのまま（実行時に節を間引くため）
        P.quant(n+'.p',m['p'][order]); P.snorm(n+'.n',m['n'][order],8); P.index(n+'.i',i)
        for k in ('t',): 
            if k in m: P.snorm(n+'.t',m['t'][order],8)
        for k in ('a','b','c','w'):
            if k in m: P.quant(f'{n}.{k}',m[k][order],8 if k!='a' else 16)
if os.path.exists('build/dress.pkl'):
    h=pickle.load(open('build/dress.pkl','rb'))
    for n,m in h.items():
        if n=='cloth':
            for k,v in m.items(): P.quant('cloth.'+k,v)
            continue
        if n=='petal': P.quant('petal.p',m['uv']); P.quant('petal.a',m['a'],16); P.index('petal.i',m['i']); continue
        order,i=reorder(m['p'],m['i']); P.quant(n+'.p',m['p'][order]); P.snorm(n+'.n',m['n'][order],16); P.index(n+'.i',i)
        P.raw(n+'.ji',m['ji'][order].astype('u1')); P.raw(n+'.jw',np.round(m['jw'][order]*255).astype('u1'),q=255)
        for k in ('a','b'):
            if k in m: P.quant(f'{n}.{k}',m[k][order],16 if k=='a' else 8)
P.write('assets/princess.bin')
