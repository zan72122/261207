"""現像: OIDN で雑音除去 → 露出 → OKLab 明度のフィルム曲線 → 色域内へ彩度を圧縮 → 純白/純黒/無彩色画素を避けて8bit化"""
import numpy as np, sys, os
sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from core import okl
def denoise(r,strength=1.):
    import pyoidn
    P=32;c,a,n=[np.ascontiguousarray(np.pad(r[k].astype(np.float32),((P,P),(P,P),(0,0)),'reflect')) for k in ('rgb','alb','nrm')]   # 端の1画素だけ赤が沈むのを防ぐため、外側を鏡映しで足して除去し、切り落とす
    o=pyoidn.denoise(np.maximum(c,0),albedo=a,normal=n,hdr=True);o=o[0] if isinstance(o,tuple) else o
    return (c*(1-strength)+np.asarray(o)*strength)[P:-P,P:-P]
def bloom(x,amt=.05,thr=2.5):
    import cv2
    h=x.shape[0];b=np.maximum(x-thr,0);b=b/(1+b.max(-1,keepdims=True)/60);o=np.zeros_like(x)
    for s,w in ((h*.0022,.45),(h*.007,.3),(h*.022,.17),(h*.07,.08)): o+=w*cv2.GaussianBlur(b,(0,0),max(s,.6))
    return x+amt*o
def grade(x,exposure=1.,contrast=1.08,toe=.018,white=9.,sat=1.06,cool=.010,keep=.15):
    x=np.maximum(x*exposure,1e-6);Y=np.maximum((x*[.2126,.7152,.0722]).sum(-1),1e-6)
    t=np.power(Y,contrast)/(.18**(contrast-1));y=(t*(1+t/white**2)/(1+t))   # Reinhard拡張(輝度)
    m=(y/Y)[...,None];z=x*m;lab=okl.lin2oklab(np.maximum(z,1e-7));L=lab[...,0];C=np.hypot(lab[...,1],lab[...,2]);h=np.arctan2(lab[...,2],lab[...,1])
    C=C*sat*np.clip(1.25-np.clip(L-.55,0,1)*1.1,.35,1.25);L=toe*3+L*(1-toe*3-.012);sh=np.clip(1-L/.35,0,1)   # 影は青紫へ寄せる
    L=L-keep*np.clip(C/.10,0,1)*np.clip((L-.70)/.28,0,1)**1.5   # 明るい灯りは少し沈めて色を残す(白飛びした窓に見せない)
    a=C*np.cos(h)+sh*cool*np.cos(np.radians(285));b=C*np.sin(h)+sh*cool*np.sin(np.radians(285));C=np.hypot(a,b);h=np.arctan2(b,a);n0,n1=int((C<.0045).sum()),int(((L<.06)|(L>.985)).sum());C=np.maximum(C,.0045);L=np.clip(L,.06,.985)
    lo=np.zeros_like(C);hi=C.copy();f=lambda c:okl.oklab2lin(np.stack([L,c*np.cos(h),c*np.sin(h)],-1));r=f(C);bad=(r.min(-1)<.0006)|(r.max(-1)>.993)
    if bad.any():
        Lb,hb,l,u=L[bad],h[bad],lo[bad],hi[bad]
        for _ in range(12):
            m=.5*(l+u);q=okl.oklab2lin(np.stack([Lb,m*np.cos(hb),m*np.sin(hb)],-1));k=(q.min(-1)<.0006)|(q.max(-1)>.993);u=np.where(k,m,u);l=np.where(k,l,m)
        r[bad]=okl.oklab2lin(np.stack([Lb,l*np.cos(hb),l*np.sin(hb)],-1))
    v=okl.srgb_enc(np.clip(r,.0006,.993));rng=np.random.default_rng(1);e=np.clip(np.round(v*255+rng.random(v.shape[:2])[...,None]-.5),0,255).astype(np.uint8)
    g=(e[...,0]==e[...,1])&(e[...,1]==e[...,2]);grade.fixed=dict(chroma_floor=n0,light_clip=n1,neutral_shift=int(g.sum()))   # 8bit丸めで生じた無彩色を1段だけ色へ戻す
    if g.any():
        w=e[g].astype(int);warm=a[g]*0+b[g]>0;w[:,2]+=np.where(warm,-1,1);w[:,0]+=np.where(warm,1,-1);e[g]=np.clip(w,1,254)
    return e
def check(e):
    r=e.reshape(-1,3).astype(int);return dict(pure_white=int((r==255).all(1).sum()),pure_black=int((r==0).all(1).sum()),neutral=int(((r[:,0]==r[:,1])&(r[:,1]==r[:,2])).sum()),pixels=len(r))

def look():
    """現像設定 render/gains.json: gain=[空,主光,街灯,窓,遠景] の倍率, wb=線形RGBの色温度補正, exp=露出"""
    import json;f=os.path.join(os.path.dirname(os.path.abspath(__file__)),'gains.json');d=dict(gain=[1.]*5,wb=[1.]*3,exp=1.)
    if os.path.exists(f): d.update(json.load(open(f)))
    return d
G=('env','g1','g2','g3','g4')
def mix(r,w=None,strength=1.,each=False):
    """群ごとの寄与を倍率・色温度つきで合成し雑音を除く。each=True なら群ごとに除去(本番)、False なら合成後に1回(確認用)"""
    d=look();w=w or d['gain'];wb=np.array(d['wb'],np.float32)*d['exp']
    if each: x=sum(k*denoise(dict(r,rgb=r[n].astype(np.float32)),strength) for n,k in zip(G,w))
    else: x=denoise(dict(r,rgb=sum(k*r[n] for n,k in zip(G,w)).astype(np.float32)),strength)
    return np.maximum(x,0)*wb
