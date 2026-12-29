"""現像：post.py 接頭辞 出力.png [ev=] [dn=1] [layers=ABC] [bloom=]
A=フォトン抜きの光  B=フォトンが間接に照らした分  C=フォトンの集光そのもの（C は粒均しに通さない）"""
import sys,os,numpy as np; sys.path[:0]=[os.path.dirname(os.path.abspath(__file__)),os.path.join(os.path.dirname(os.path.abspath(__file__)),'../work/oidn')]
from pfm import load; from PIL import Image; from scipy.ndimage import gaussian_filter
M1=np.array([[.4122214708,.5363325363,.0514459929],[.2119034982,.6806995451,.1073969566],[.0883024619,.2817188376,.6299787005]]); M2=np.array([[.2104542553,.7936177850,-.0040720468],[1.9779984951,-2.4285922050,.4505937099],[.0259040371,.7827717662,-.8086757660]])
def lab(c): return np.cbrt(np.maximum(c@M1.T,0))@M2.T
def unlab(l): return (l@np.linalg.inv(M2).T)**3@np.linalg.inv(M1).T
def dn(img,alb,nr):
    import pyoidn; r=np.empty_like(img)
    out=pyoidn.denoise(np.ascontiguousarray(img),albedo=np.ascontiguousarray(alb),normal=np.ascontiguousarray(nr),hdr=True); return np.asarray(out)
def pits(x,k=.7): # 暗く抜けた一粒：分散のある硝子を抜けた線は波長を一つ背負い、青緑の波長は sRGB の赤が負になる。平均すれば正しいが、まれな重い線が一粒で残る。周り 8 画素のどれよりも 3 割以上暗い画素だけを、隣の中央値で埋める
    e=np.pad(x,((1,1),(1,1),(0,0)),mode='edge'); N=np.stack([np.roll(np.roll(e,i,0),j,1)[1:-1,1:-1] for i in (-1,0,1) for j in (-1,0,1) if i or j]); m=((x<k*N.min(0))|(x<-.02)).any(2,keepdims=True)
    return np.where(m,np.maximum(np.median(N,0),0),x)
def comp(pre,layers='ABC',denoise=True,cdn=0.0,gdn=.8):
    a=np.clip(load(pre+'_alb.pfm'),0,1); n=load(pre+'_nrm.pfm'); s=0
    for k in layers:
        x=np.maximum(pits(load(f'{pre}_{k}.pfm')),0) if k!='C' else load(f'{pre}_C.pfm')
        if denoise and k=='A': d=dn(x,a,n); x=d+.15*np.clip(x-d,-.35*d-.01,.35*d+.01)  # 粒均しで消えた細かな質感を少しだけ戻す（飛び抜けた粒は戻さない）
        elif denoise and k=='B': x=dn(x,a,n)
        elif denoise and k=='C': # 集光は生のまま。硝子ごしに見える所だけは粒を均す（msk＝分散のある硝子を通った割合）
            w=np.full(x.shape[:2]+(1,),cdn)
            if os.path.exists(pre+'_msk.pfm'): w=np.maximum(w,gdn*np.clip(load(pre+'_msk.pfm')[...,:1],0,1))
            if w.max()>0: x=(1-w)*x+w*dn(np.maximum(x,0),a,n)
        s=s+x
    if 'A' in layers and os.path.exists(pre+'_G.pfm'): # 太陽の鋭い照り返し：一粒だけの当たりは捨て、隣とそろう輝きだけを残す
        g=np.maximum(load(pre+'_G.pfm'),0); e=np.pad(g,((1,1),(1,1),(0,0)),mode='edge'); nb=sum(np.roll(np.roll(e,i,0),j,1) for i in (-1,0,1) for j in (-1,0,1))[1:-1,1:-1]-g; s=s+np.minimum(g,nb/8*3.5)
    return np.maximum(s,0)
def tone(x,ev=0.,bloom=.035,sat=1.06,con=1.0,vig=.10):
    x=x*2.0**ev; h,w=x.shape[:2]
    if bloom>0: # 光学系のにじみ：強い光だけが広がる
        b=np.minimum(x,40); f=w/2400; g=.5*gaussian_filter(b,(4*f,4*f,0))+.3*gaussian_filter(b,(16*f,16*f,0))+.2*gaussian_filter(b,(60*f,60*f,0)); x=x*(1-bloom)+g*bloom
    if vig>0: yy,xx=np.mgrid[0:h,0:w]; r2=((xx/w-.5)**2+(yy/h-.5)**2*(h/w)**2)*2; x=x*(1-vig*r2)[...,None]
    l=lab(x); L=l[...,0]; Y=np.maximum(L,0)**3 # 明るさの曲線：肩を長く、足をわずかに締める
    A,B,Cc,D,E_=2.51,.03,2.43,.59,.14; k=.62*Y; T=(k*(A*k+B))/(k*(Cc*k+D)+E_); T=T/ (1.0) ; L2=np.cbrt(np.clip(T,0,1)); L2=.5+(L2-.5)*con
    L2=.095+(.985-.095)*np.clip(L2,0,1)**1.04
    c=np.hypot(l[...,1],l[...,2]); hue=np.arctan2(l[...,2],l[...,1]); r=L2/np.maximum(L,1e-4); c2=c*np.clip(r,0,1.6)*sat
    c2*=1-.55*np.clip((L-1.02)/.9,0,1); c2=.33*np.tanh(c2/.33); c2=np.maximum(c2,.007)
    a,b=c2*np.cos(hue),c2*np.sin(hue); sh=np.clip((.66-L2)/.50,0,1)**1.1*np.clip(1.3-np.hypot(a,b)/.13,.15,1); sh=sh*(1-.8*np.clip(((-.77*a+.64*b)/(np.hypot(a,b)+.006)-.25)/.6,0,1)); a=a+.012*sh; b=b-.034*sh  # 影は青紫へ。髪など色味の濃い所と、葉の緑には弱く
    a2=np.hypot(a,b); m=np.maximum(.0075/np.maximum(a2,1e-6),1); a,b=a*m,b*m
    # 色域の外は明るさと色相を保って彩度だけ縮める。限界の彩度を画素ごとに二分探索し、その八割から先をなめらかに押さえる（段差を作らない）
    c=np.hypot(a,b)+1e-9; ua,ub=a/c,b/c; lo,hi=np.zeros_like(c),np.full_like(c,.40)
    for _ in range(12): m=(lo+hi)/2; t=unlab(np.stack([L2,ua*m,ub*m],-1)); ok=(t.min(-1)>=.0004)&(t.max(-1)<=.995); lo=np.where(ok,m,lo); hi=np.where(ok,hi,m)
    cm=np.maximum(lo,1e-6); q=c/cm; q=np.where(q<.78,q,.78+.22*np.tanh((q-.78)/.22)); rgb=unlab(np.stack([L2,ua*q*cm,ub*q*cm],-1))
    rgb=np.clip(rgb,.0004,.995); s=np.where(rgb<=.0031308,12.92*rgb,1.055*rgb**(1/2.4)-.055); return s
def save(s,f,seed=1):
    r=np.random.default_rng(seed); o=np.clip(s*255+r.uniform(-.5,.5,s.shape[:2]+(1,))*.9+.5,0,255).astype(np.uint8); g=(o[...,0]==o[...,1])&(o[...,1]==o[...,2]); o[...,2]=np.where(g,np.where(o[...,2]<250,o[...,2]+2,o[...,2]-3),o[...,2]); Image.fromarray(o).save(f,quality=94) if f.endswith('.jpg') else Image.fromarray(o).save(f)
if __name__=='__main__':
    o=dict(a.split('=') for a in sys.argv[3:]); x=comp(sys.argv[1],o.get('layers','ABC'),int(o.get('dn',1))>0,float(o.get('cdn',0))); save(tone(x,float(o.get('ev',0)),float(o.get('bloom',.035)),con=float(o.get('con',1))),sys.argv[2])
