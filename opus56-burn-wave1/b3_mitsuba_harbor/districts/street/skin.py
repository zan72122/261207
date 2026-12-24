"""町の人の帽子・頭巾・外套が、顔の肌に見えないかの点検(監査 E2-902)。
体の部品ごとの材質の色(OKLCH の a,b の2色)と、顔の材質の色の OKLab の差を測る。0.08 未満を肌に見える色とする。
skin.py [区画 ...] … build/<区画>.pkl を読むだけ"""
import sys,os,pickle,collections,importlib.util;_d=os.path.dirname(os.path.abspath(__file__));sys.path[:0]=[_d,os.path.dirname(os.path.dirname(_d))]
import numpy as np
from core import out as O, mats as BM, okl
import gaptest as GT
LIM=.08;WHO=('folk','haul','mv_walk','mv_carry','mv_warm','mv_child','mv_ski','sweep')
def mats(q):
    M=dict(BM.MATS)
    for n in('street',q):
        f=f'{os.path.dirname(_d)}/{n}/mats.py'
        if os.path.exists(f): s=importlib.util.spec_from_file_location(f'mats_{n}',f);m=importlib.util.module_from_spec(s);s.loader.exec_module(m);M.update(getattr(m,'MATS',{}))
    return M
def lab(d): return np.array([okl.oklch2lab(d[k]) for k in('a','b') if k in d])
if __name__=='__main__':
    for q in sys.argv[1:] or ['street']:
        d=pickle.load(open(f"{os.environ.get('STREET_BUILD',O.BUILD) if q=='street' else O.BUILD}/{q}.pkl",'rb'));MT=mats(q);R=collections.Counter();n_=0;near={}
        for n,p in d['protos'].items():
            if not n.startswith(WHO) or not len(p['mesh']['F']): continue
            T,Q,N=GT.parts(p['mesh'],'',True);H=T[...,2].max();n_+=1;S_=lab(MT['stucco_pink'])
            c=collections.Counter(Q.tolist())
            for i,m in enumerate(N):
                t=T[Q==i].reshape(-1,3);lo,hi=t.min(0),t.max(0);w=hi-lo;head=lo[2]>.84*H and w[0]>.08*H;coat=w[2]>.2*H and w[0]>.05*H and lo[2]<.8*H and hi[2]>.7*H;arm=w[2]>.15*H and lo[2]>.45*H
                if not(head or coat or arm) or m=='snow_fine' or (m=='stucco_pink' and w[0]<.1*H) or hi[1]<-.13*H: continue
                if head and abs(w[0]/H-.103)<.006 and abs(w[2]/H-.12)<.01 or m in('hay','rust','bark') and not head and w[0]<.08*H: R[m,'髪']+=1;continue
                e=float(np.linalg.norm(lab(MT[m])[:,None]-S_[None],axis=-1).min());R[m,'帽子・頭巾' if head and w[2]>.05*H else '帽子の縁' if head else '外套・袖']+=1
                if e<LIM: near.setdefault(n,[]).append((m,'帽子・頭巾' if head and w[2]>.05*H else '帽子の縁' if head else '外套・袖',round(e,3),round(float(w[0]/H),3)))
        print(q,'型',n_,'体',sum(len(d['inst'].get(n,())) for n in d['protos'] if n.startswith(WHO)));print('  使っている材質',{f'{a}/{b}':(k,round(float(np.linalg.norm(lab(MT[a])[:,None]-S_[None],axis=-1).min()),3)) for (a,b),k in R.items()} if n_ else '')
        for n,l in near.items(): print('  肌に近い',n,len(d['inst'].get(n,())),'体',l)
