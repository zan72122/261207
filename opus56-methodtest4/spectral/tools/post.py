#!/usr/bin/env python3
"""後処理: raw(XYZ バッファ群) -> ノイズ除去(OIDN) -> ブルーム -> 階調(AgX系) -> OKLCH 彩度圧縮で sRGB へ
使い方: post.py out.png in.raw [in2.raw ...] [--ev 0] [--wb 5600] [--nodn] [--sat 1.1]  crop の raw は全体画像の上に重ねる(サンプル数重み)"""
import numpy as np,struct,sys,argparse
from PIL import Image
M_X2S=np.array([[3.2404542,-1.5371385,-0.4985314],[-0.9692660,1.8760108,0.0415560],[0.0556434,-0.2040259,1.0572252]])
M_X22020=np.array([[1.7166512,-0.3556708,-0.2533663],[-0.6666844,1.6164812,0.0157685],[0.0176399,-0.0427706,0.9421031]])
M_20202X=np.linalg.inv(M_X22020)
def raw(f):
    b=open(f,'rb').read();h=struct.unpack('<8i',b[:32]);a=np.frombuffer(b[32:],'<f4').reshape(6,h[2],h[1],3).copy();return h,a
def load(files):
    hs=[raw(f) for f in files];W,H=hs[0][0][6],hs[0][0][7];A=np.zeros((6,H,W,3),np.float64);N=np.zeros((H,W,1))
    for h,a in hs:
        assert (h[6],h[7])==(W,H); y,x=h[5],h[4];A[:,y:y+h[2],x:x+h[1]]+=a*h[3];N[y:y+h[2],x:x+h[1]]+=h[3]
    ys,xs=np.where(N[...,0]>0);sl=(slice(ys.min(),ys.max()+1),slice(xs.min(),xs.max()+1));N=np.maximum(N,1e-9);return (A/N)[(slice(None),)+sl].astype(np.float32),N[sl]
def denoise(c,alb,nrm):
    import pyoidn
    alb=np.clip(alb,0,1).astype(np.float32).copy();n=nrm.astype(np.float32).copy()
    a2=pyoidn.denoise(alb,hdr=False) if False else alb
    return np.asarray(pyoidn.denoise(np.maximum(c,0).astype(np.float32).copy(),albedo=a2,normal=n,hdr=True))
AI=np.array([[0.856627153315983,0.137318972929847,0.11189821299995],[0.0951212405381588,0.761241990602591,0.0767994186031903],[0.0482516061458583,0.101439036467562,0.811302368396859]])
AO=np.array([[1.1271005818144368,-0.11060664309660323,-0.016493938717834573],[-0.1413297634984383,1.157823702216272,-0.016493938717834257],[-0.14132976349843826,-0.11060664309660294,1.2519364065950405]])
def agx(rgb2020,contrast=1.0):
    x=np.maximum(rgb2020,0)@AI   # AI は列方向和=1 (GLSL 列優先表記)
    x=np.clip((np.log2(np.maximum(x,1e-10))+12.47393)/(4.026069+12.47393),0,1)
    x2=x*x;x4=x2*x2;y=15.5*x4*x2-40.14*x4*x+31.96*x4-6.868*x2*x+0.4298*x2+0.1191*x-0.00232
    return y
def lin2lab(r):
    A=np.array([[0.4122214708,0.5363325363,0.0514459929],[0.2119034982,0.6806995451,0.1073969566],[0.0883024619,0.2817188376,0.6299787005]]);B=np.array([[0.2104542553,0.7936177850,-0.0040720468],[1.9779984951,-2.4285922050,0.4505937099],[0.0259040371,0.7827717662,-0.8086757660]])
    return np.cbrt(r@A.T)@B.T
def lab2lin(o):
    l=o[...,0]+0.3963377774*o[...,1]+0.2158037573*o[...,2];m=o[...,0]-0.1055613458*o[...,1]-0.0638541728*o[...,2];s=o[...,0]-0.0894841775*o[...,1]-1.2914855480*o[...,2];l,m,s=l**3,m**3,s**3
    return np.stack([4.0767416621*l-3.3077115913*m+0.2309699292*s,-1.2684380046*l+2.6097574011*m-0.3413193965*s,-0.0041960863*l-0.7034186147*m+1.7076147010*s],-1)
def gamut(rgb):
    """sRGB 外の色を OKLCH の色相・明度を保って彩度だけ縮める(分光色の飽和を白飛びさせない)"""
    lab=lin2lab(rgb);lab[...,0]=np.clip(lab[...,0],0,0.9995);bad=((rgb<-1e-4)|(rgb>1.0001)).any(-1);q=lab[bad];lo=np.zeros(len(q));hi=np.ones(len(q))
    for _ in range(14):
        m=(lo+hi)/2;t=lab2lin(np.column_stack([q[:,0],q[:,1]*m,q[:,2]*m]));ok=((t>=-1e-4)&(t<=1.0001)).all(-1);lo=np.where(ok,m,lo);hi=np.where(ok,hi,m)
    q[:,1]*=lo;q[:,2]*=lo;lab[bad]=q;return np.clip(lab2lin(lab),0,1)
def _cusp():
    """sRGB で各色相がいちばん鮮やかになる明度(OKLCH)。立方体の6本の稜線をなぞって表にする"""
    t=np.linspace(0,1,200)[:,None];K=np.array([[1,0,0],[1,1,0],[0,1,0],[0,1,1],[0,0,1],[1,0,1],[1,0,0]],float);q=lin2lab(np.concatenate([K[i]+(K[i+1]-K[i])*t for i in range(6)]));h=np.degrees(np.arctan2(q[:,2],q[:,1]))%360;i=np.argsort(h);return h[i],q[i,0]
CUSP=_cusp()
def gamut2(rgb,keep=0.12):
    """純色用: sRGB の外へ出る色は、彩度を捨てて白っぽくする代わりに、その色相が最も鮮やかに出る明度へ寄せてから収める。
    寄せる量は、はみ出しの度合いに応じて連続に変える(境目を作らない)"""
    lab=lin2lab(rgb);L,C=lab[...,0],np.hypot(lab[...,1],lab[...,2]);h=np.degrees(np.arctan2(lab[...,2],lab[...,1]))%360;u=lab[...,1:]/np.maximum(C,1e-9)[...,None]
    def cmax(L):
        lo=np.zeros(L.shape);hi=np.full(L.shape,0.45)
        for _ in range(14):
            m=(lo+hi)/2;t=lab2lin(np.concatenate([L[...,None],u*m[...,None]],-1));ok=((t>=-1e-4)&(t<=1.0001)).all(-1);lo=np.where(ok,m,lo);hi=np.where(ok,hi,m)
        return lo
    L=np.clip(L,0,0.999);Lc=np.interp(h,*CUSP,period=360);x=np.clip((C/np.maximum(cmax(L),1e-4)-0.75)/0.75,0,1);x=x*x*(3-2*x);kp=keep+0.28*np.exp(-((h-266)/34)**2);L1=np.where(L>Lc,L-(L-Lc)*(1-kp)*x,L);C1=np.minimum(C,cmax(L1));return np.clip(lab2lin(np.concatenate([L1[...,None],u*C1[...,None]],-1)),0,1)
def pure(x2020,r,share,k0=0.62,k1=0.98,sat=1.0):
    """分光色(sRGB の外側に近い純色)は、チャンネル別の階調曲線だと橙→鮭色のように転ぶ。
    そこだけ、輝度に対してだけ階調をかけて色度を保った版へ、純度と「日射の光子が占める割合」に応じて滑らかに寄せる"""
    s=np.asarray(x2020,float)@M_20202X.T@M_X2S.T;mx=s.max(-1);pu=1-s.min(-1)/np.maximum(mx,1e-6);w=np.clip((pu-k0)/(k1-k0),0,1);sh=np.clip((share-0.05)/0.70,0,1);w=w*w*(3-2*w)*np.clip(mx/0.02,0,1)*sh*sh*(3-2*sh)
    o=lin2lab(s);Lr=lin2lab(r)[...,0];q=o*(Lr/np.maximum(o[...,0],1e-4))[...,None];q[...,0]=Lr;k=w>0;v=np.array(r);v[k]=gamut2(lab2lin(q[k]));return r*(1-w[...,None])+v*w[...,None]
def grade(r,Lmin=0.135,Lmax=0.985):
    """色の約束: 影の底は純黒にせず暗い青紫へ、明部の頂は純白にせずわずかな暖色へ寄せる(OKLCH で)"""
    o=lin2lab(np.clip(r,0,1));L=o[...,0];t=np.clip(1-L/0.34,0,1);t=t*t*(3-2*t);h=np.radians(285);o[...,1]+=t*0.020*np.cos(h);o[...,2]+=t*0.020*np.sin(h);o[...,0]=(L**3+Lmin**3)**(1/3)*Lmax
    k=np.clip((L-0.93)/0.07,0,1);h=np.radians(80);o[...,1]+=k*0.008*np.cos(h);o[...,2]+=k*0.008*np.sin(h);return gamut(lab2lin(o))
def hairmask(alb):
    """髪の画素(ガイド用アルベドの比が髪専用の値)を見分ける。髪は除去を弱めて毛の細い明暗を残す"""
    import cv2
    q=np.maximum(alb,1e-4);e=np.abs(np.log(q[...,0]/q[...,1])-np.log(.62/.45))+np.abs(np.log(q[...,1]/q[...,2])-np.log(.45/.30));return cv2.GaussianBlur(np.clip(1-e/0.12,0,1).astype(np.float32),(0,0),0.8)
def srgb(x): return np.where(x<=0.0031308,12.92*x,1.055*np.maximum(x,1e-9)**(1/2.4)-0.055)
def cat(xyz,T):
    """Bradford 順応: 光源色温度 T(昼光軌跡近似) -> D65"""
    if not T: return xyz
    x=(-4.6070e9/T**3+2.9678e6/T**2+0.09911e3/T+0.244063) if T<=7000 and T>=4000 else (-2.0064e9/T**3+1.9018e6/T**2+0.24748e3/T+0.23704)
    if T<4000: x=-0.2661239e9/T**3-0.2343589e6/T**2+0.8776956e3/T+0.179910;y=-0.9549476*x**3-1.37418593*x**2+2.09137015*x-0.16748867
    else: y=-3*x*x+2.87*x-0.275
    B=np.array([[0.8951,0.2664,-0.1614],[-0.7502,1.7135,0.0367],[0.0389,-0.0685,1.0296]]);s=B@np.array([x/y,1,(1-x-y)/y]);d=B@np.array([0.95047,1,1.08883]);return xyz@(np.linalg.inv(B)@np.diag(d/s)@B).T
def bloom(x,amt,H):
    import cv2
    if amt<=0: return x
    o=np.zeros_like(x);ws=0
    for s,w in((0.0016,.45),(0.006,.3),(0.022,.17),(0.07,.08)): 
        o+=w*cv2.GaussianBlur(x,(0,0),max(0.6,s*H),borderType=cv2.BORDER_REPLICATE);ws+=w
    return x*(1-amt)+o/ws*amt
def main():
    p=argparse.ArgumentParser();p.add_argument('out');p.add_argument('raw',nargs='+');p.add_argument('--ev',type=float,default=0);p.add_argument('--wb',type=float,default=4400);p.add_argument('--nodn',action='store_true');p.add_argument('--nograde',action='store_true');p.add_argument('--hairraw',type=float,default=0.0,help='髪だけノイズ除去を弱める割合');p.add_argument('--nopure',action='store_true');p.add_argument('--sat',type=float,default=1.12);p.add_argument('--con',type=float,default=1.12);p.add_argument('--bloom',type=float,default=0.06);p.add_argument('--blend',type=float,default=1.0,help='ノイズ除去の混合率');p.add_argument('--scale',type=float,default=1);p.add_argument('--dncaus',type=int,default=1);a=p.parse_args()
    A,N=load(a.raw);main_,caus,haze,alb,nrm,m2=A
    c=np.maximum(main_@M_X22020.T,0)
    if not a.nodn:
        d=denoise(c,alb,nrm);hm=hairmask(alb)*a.hairraw;b=(a.blend*(1-hm))[...,None]
        if a.hairraw>0:   # 髪に残す生の画素は、除去後の値の2.2倍で頭打ちにし、明るさの比だけを使う(色の粒を出さない)
            yd=np.maximum(d.mean(-1,keepdims=True),1e-6);r=np.clip(c.mean(-1,keepdims=True)/yd,0.35,2.2);c=np.where(hm[...,None]>0.01,d*r,c)
        c=c*(1-b)+d*b
    cc=caus@M_X22020.T;hz=haze@M_X22020.T
    if not a.nodn:
        for q in (0,1):
            z=(cc,hz)[q];neg=np.minimum(z,0)  # 分光色は広色域でも負になり得るため、XYZ で除去する
            src=(caus,haze)[q];v=denoise(np.maximum(src,0),alb,nrm) if (a.dncaus and q==0) else (denoise(np.maximum(src,0),np.ones_like(alb),np.zeros_like(nrm)) if q==1 else src)
            if q==0: cc=v@M_X22020.T
            else: hz=v@M_X22020.T
    ph=np.abs(cc+hz).max(-1);share=ph/np.maximum(ph+c.max(-1),1e-6)   # 光子(分散を通った日射)が占める割合。輝度で測ると紫が過小評価されるため、いちばん強い成分で測る
    x=(c+cc+hz)@M_20202X.T; x=cat(x,a.wb)@M_X22020.T*2.0**a.ev; x=bloom(x.astype(np.float32),a.bloom,x.shape[0])
    y=agx(x); y=(0.5+(y-0.5)*a.con) if False else y
    y=np.clip(y,0,1); g=0.42; y=np.where(y<g,g*(np.maximum(y,0)/g)**a.con,1-(1-g)*((1-y)/(1-g))**a.con)   # 肩と足を保ったコントラスト
    l=np.maximum(y@AO.T,-0.05); l=np.sign(l)*np.abs(l)**2.2; r=l@M_20202X.T@M_X2S.T
    o=lin2lab(r);o[...,1:]*=a.sat;r=gamut(lab2lin(o));r=r if a.nopure else pure(x,r,share);r=r if a.nograde else grade(r); s=srgb(r)
    rng=np.random.default_rng(1);im=Image.fromarray(np.clip(s*255+rng.random(s.shape),0,255).astype(np.uint8))
    if a.scale!=1: im=im.resize((int(im.width*a.scale),int(im.height*a.scale)),Image.LANCZOS)
    im.save(a.out);print(a.out,im.size,'Y median %.4f p99 %.3f'%(np.median(x[...,1]),np.percentile(x[...,1],99)))
if __name__=='__main__': main()
