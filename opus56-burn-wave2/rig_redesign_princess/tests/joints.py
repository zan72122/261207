"""外形だけから関節の位置を推定する（作り手が決めた数値は使わない）。自動リグが外形から関節を読めるかの代わりの検査。
面を薄く輪切りにして、断面の輪の数・太さ・位置から決める。使い方: python joints.py x.glb"""
import sys, json, numpy as np; from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent.parent/'src'))
from check import load
def loops(V,T,ax,c):
    """軸 ax の位置 c での断面。輪ごとに (中心, 幅, 面積)"""
    s=V[:,ax]-c; s=np.where(np.abs(s)<1e-9,1e-9,s); q=s[T]; m=(q.min(1)<0)&(q.max(1)>0); t=T[m]; E={}; pts={}; o=[k for k in range(3) if k!=ax]
    for tri in t:
        k=[]
        for i in range(3):
            a,b=tri[i],tri[(i+1)%3]
            if s[a]*s[b]<0:
                e=(min(a,b),max(a,b)); k.append(e)
                if e not in pts: w=s[a]/(s[a]-s[b]); pts[e]=(V[a]*(1-w)+V[b]*w)[o]
        if len(k)==2: E.setdefault(k[0],[]).append(k[1]);E.setdefault(k[1],[]).append(k[0])
    seen=set();out=[]
    for e in E:
        if e in seen: continue
        L=[e];seen.add(e);cur=e
        while True:
            n=[x for x in E[cur] if x not in seen]
            if not n: break
            cur=n[0];seen.add(cur);L.append(cur)
        P=np.array([pts[x] for x in L]); x,y=P.T; A=abs((x*np.roll(y,-1)-np.roll(x,-1)*y).sum())/2; out.append(dict(c=(P.min(0)+P.max(0))/2,size=np.ptp(P,axis=0),area=A,lo=P.min(0),hi=P.max(0)))
    return sorted(out,key=lambda d:-d['area'])
def estimate(V,T):
    J={}; H=V[:,1].max(); W=V[:,0].max()
    # 腕：x の輪切り。胴に入ると断面が急に大きくなる所が肩
    xs=np.arange(.06,W-.004,.006); S=[[l for l in loops(V,T,0,x) if l['c'][0]>.62*H] for x in xs]; area=np.array([s[0]['area'] if s else 0 for s in S]); cen=np.array([s[0]['c'] if s else [0,0] for s in S]); hgt=np.array([s[0]['size'][0] if s else 0 for s in S])
    arm=np.median(hgt[(xs>W*.45)&(xs<W*.65)]); k=np.nonzero((hgt>1.55*arm)&(xs<W*.45))[0].max(); sh=xs[k]+.006; J['shoulder']=[sh,*cen[k+2]]
    i=(xs>W*.775)&(xs<W*.84); thin=np.array([s[0]['size'].prod() if s else 9 for s in S]); wr=xs[i][np.argmin(np.where(np.arange(len(xs[i]))<3,9,thin[i]))]; J['wrist']=[wr,*cen[np.argmin(abs(xs-wr))]]; J['elbow']=[(sh+wr)/2,*cen[np.argmin(abs(xs-(sh+wr)/2))]]; J['hand_tip']=V[V[:,0].argmax()].tolist()
    # 脚：y の輪切り。左右の脚の輪が別々に見える一番上が股
    ys=np.arange(.02,H*.60,.006); leg=[]; 
    for y in ys:
        q=[l for l in loops(V,T,1,y) if l['lo'][0]>0 and l['size'][0]<.16 and l['size'][1]<.26 and l['area']>8e-4]; leg.append(q[0] if q else None)
    top=max(y for y,l in zip(ys,leg) if l); J['crotch_y']=float(top); f=[(y,l) for y,l in zip(ys,leg) if l]; d=np.array([l['size'][1] for _,l in f]); yy=np.array([y for y,_ in f]); foot=d[:4].max(); an=yy[np.nonzero(d<.55*foot)[0][0]]
    at=lambda y:f[np.argmin(abs(yy-y))][1]['c']; hip=top+.10*H*.5; J['hip']=[at(top)[0],hip,at(top)[1]]; J['ankle']=[at(an)[0],an,at(an)[1]]; kn=(hip+an)/2; J['knee']=[at(kn)[0],kn,at(kn)[1]]; J['toe']=[at(.02)[0],.02,f[0][1]['hi'][1]-.01]
    # 首：肩より上で、中央の輪（襟の内側にある首）が一番細い高さ
    ysn=np.arange(J['shoulder'][1]+.03,H*.92,.004); n=[]
    for y in ysn:
        q=[l for l in loops(V,T,1,y) if abs(l['c'][0])<.01 and l['c'][1]>-.03 and l['size'][0]>.05 and l['size'][0]<.2]; n.append(min((l['size'][0] for l in q),default=9))
    k=int(np.argmin(n)); J['neck']=[0,float(ysn[k])-.02,0.0]; J['head']=[0,float(ysn[k])+.02,.02]; J['top']=[0,H,0]
    return {k:(np.round(v,4).tolist() if not np.isscalar(v) else round(float(v),4)) for k,v in J.items()}
if __name__=='__main__':
    _,V,_,_,T,_=load(sys.argv[1]); J=estimate(V,T); print(json.dumps(J))
    import body as B
    ref=dict(shoulder='upperarm01.L',elbow='lowerarm01.L',wrist='wrist.L',hip='upperleg01.L',knee='lowerleg01.L',ankle='foot.L',neck='neck02',head='head')
    for k,n in ref.items(): print(f'{k:9s} 推定 {np.round(J[k],3)}  素体の骨 {B.JH[n].round(3)}  ずれ {np.linalg.norm(np.array(J[k])-B.JH[n])*100:.1f} cm')
