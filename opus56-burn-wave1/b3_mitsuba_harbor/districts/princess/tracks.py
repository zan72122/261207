"""P2 足跡の過程: 歩容(発生源の圧力場) → 雪粒の圧密・押し退け・崩れ・蹴り上げの弾道 → 降雪と丸まりで古い跡ほど埋まる痕跡。
状態は 雪の厚さ h[m] と 面密度 m[kg/m2]。すべての移動は m を保存する形で行い、質量収支を PROCESS.md に出す。"""
import numpy as np, sys, os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from core import native as nt, streetsurf as SS, terrain as T
from core.mb import *
from scipy.ndimage import gaussian_filter, binary_dilation, map_coordinates
X0,X1,Y0,Y1=SS.PATCH;RES=.012;NX=int(round((X1-X0)/RES/4))*4+1;NY=int(round((Y1-Y0)/RES/4))*4+1;RX=(X1-X0)/(NX-1);RY=(Y1-Y0)/(NY-1)
gx=X0+RX*np.arange(NX);gy=Y0+RY*np.arange(NY);AC=RX*RY
RHO0,RHOM,RHOR=115.,420.,185.      # 新雪・圧密の上限・縁の密度 kg/m3
SINK=.035                         # 今の足が沈んでいる深さ(姫の置き高さと一致させる)
WALK_T=24*60.;RATE=.040/3600       # 街路17mを灯りの前で立ち止まりながら24分、降雪 4cm/h
KAPPA=4.5e-7                      # 角の丸まり(風と焼結の実効拡散) m2/s
def path_x(y): return .62+.30*np.sin(np.clip(y,0,99)*.36)*np.clip(y/2.5,0,1)**1.5-.012*np.clip(y,0,99)
def gait():
    """(時刻, x, y, 向き, 左右, 種類) の列。時刻0=坂下で歩き始め、WALK_T=今"""
    E=[];y=-.165;s=1;Y=[(y,1)];y=.215;Y.append((y,-1));s=1;rng=np.random.default_rng(21)
    while y<16.6: y+=.42*rng.uniform(.92,1.08);Y.append((y,s));s=-s
    Y=Y[::-1];stops={12.4:(7.0,-1),8.1:(6.5,1),4.3:(5.5,-1)};pause=sum(v[0] for v in stops.values())*60;walk=len(Y)*.72;lead=WALK_T-pause-walk;t=0.;done=set();rest=lead/len(Y)
    for i,(y,s) in enumerate(Y):
        for ys,(d,sd) in stops.items():
            if ys not in done and y<ys:   # 立ち止まり: 窓の灯りへ向き直り、足踏みする
                done.add(ys);cx=path_x(ys)
                for k,(dx,dy,sg) in enumerate(((.07*sd,.06,1),(.09*sd,-.07,-1),(.13*sd,.05,1),(.12*sd,-.09,-1))): E.append((t+20+k*d*12,cx+dx,ys+dy,-90.*sd+rng.uniform(-10,10),sg,'boot'))
                t+=d*60
        yaw=np.degrees(np.arctan2(-(path_x(y-.2)-path_x(y+.2)),.4))*.7;x=path_x(y)+s*.055*(1 if y>.3 else 1);x=PXF(s) if y<.3 else x;E.append((t if y>.3 else WALK_T-(.7 if y>0 else .05),x,y,-yaw+s*4+rng.uniform(-3,3)*(y>.3),s,'boot'));t+=.72+rest
    return E
def PXF(s): return .62+(.052 if s>0 else -.050)
def fox_steps():
    """子ぎつね: 姫の少し左後ろをジグザグに。前後の足がほぼ重なる歩き"""
    E=[];rng=np.random.default_rng(5);y=16.5;k=0
    while y>FOX[1]-.12: x=path_x(y)-.52+.16*np.sin(y*1.9)+.10*np.sin(y*4.3);s=1 if k%2 else -1;E.append((WALK_T*(1-(y-FOX[1])/16.5)*.97+8,x+s*.028,y,0.,s,'paw'));y-=.115*rng.uniform(.9,1.1);k+=1
    return E
FOX=(.02,2.05)
def adults():
    E=[];rng=np.random.default_rng(9)
    for t0,xb,dr,ph in((-40*60,1.55,1,0.),(-27*60,-.95,-1,1.),(-14*60,2.05,-1,2.)):
        y=-3.4 if dr>0 else 16.8;s=1;k=0
        while -3.6<y<17.: E.append((t0+k*.6,xb+.12*np.sin(y*.5+ph)+s*.09,y,180. if dr>0 else 0.,s,'adult'));y+=dr*.66*rng.uniform(.95,1.05);s=-s;k+=1
    return E
def sole(u,v,L,W,heel=.0):
    """靴底の符号つき距離に近い関数。v=+前。"""
    t=(v/L+.5);w=np.interp(t,[0,.06,.2,.42,.68,.85,.96,1.],[.10,.34,.40,.33,.50,.44,.22,.05])*W;return np.maximum(np.abs(u)-w,np.abs(v)-L/2)
class Snow:
    def __init__(s):
        P=np.stack(np.meshgrid(gx,gy),-1);s.h=np.full((NY,NX),SS.SNOW_D-RATE*(42*60+WALK_T),float)*(1+.10*nt.fbm(P,1/.7,3,seed=61));s.m=s.h*RHO0;s.g=SS.base(P[...,0],P[...,1])-SS.SNOW_D;s.t=-42*60.;s.M0=s.m.sum()*AC;s.fall=0.;s.led=dict(press=0.,rim=0.,kick=0.,slide=0.,drag=0.);s.clumps=[];s.steps=0;s.sinks=[]
    def snowfall(s,t):
        dt=t-s.t
        if dt<=0: return
        n=max(1,int(np.ceil(KAPPA*dt/(RX*RX*.2))));d=dt/n
        for _ in range(n):
            a=RATE*d;hz=s.h;sh=np.clip((gaussian_filter(hz,5)-hz)/.025,-.30,.9);q=a*(1+1.1*sh);q*=a*hz.size/q.sum();s.h+=q;s.m+=q*RHO0;s.fall+=q.sum()*RHO0*AC
            rho=s.m/s.h   # 丸まり: 流束形の拡散(質量保存、上流側の密度で運ぶ)
            for ax,r in((0,RY),(1,RX)):
                k=KAPPA*d/(r*r);f=np.diff(s.h+s.g*0,axis=ax)*k;lo=[slice(None)]*2;hi=[slice(None)]*2;lo[ax]=slice(0,-1);hi[ax]=slice(1,None);lo,hi=tuple(lo),tuple(hi);mf=np.where(f>0,rho[hi],rho[lo])*f;s.h[lo]+=f;s.h[hi]-=f;s.m[lo]+=mf;s.m[hi]-=mf
        s.t=t
    def win(s,x,y,r): i0,i1=max(int((x-r-X0)/RX),0),min(int((x+r-X0)/RX)+2,NX);j0,j1=max(int((y-r-Y0)/RY),0),min(int((y+r-Y0)/RY)+2,NY);return (slice(j0,j1),slice(i0,i1)),gx[i0:i1][None],gy[j0:j1][:,None]
    def relax(s,w,tan,it=30):
        B=s.g[w];h=s.h[w];m=s.m[w];k=np.ones(h.shape,bool);h2,_=nt.snow_relax(B-B.mean(),k,h,RX,tan,it);d=h2.astype(float)-h;rho=m/np.maximum(h,1e-6);lost=np.where(d<0,-d*rho,0);gain=np.where(d>0,d,0)
        if gain.sum()<1e-12: return
        s.led['slide']+=lost.sum()*AC;m+=-lost+gain*lost.sum()/gain.sum();h[...]=np.maximum(h2,.002)
    def step(s,e,rng):
        t,x,y,yaw,side,kind=e;L,W,F=dict(boot=(.198,.078,345.),adult=(.29,.108,860.),paw=(.034,.030,11.))[kind];w,X,Y=s.win(x,y,.30 if kind!='paw' else .09)
        if X.size<4 or Y.size<4: return
        a=np.radians(yaw);u=(X-x)*np.cos(a)+(Y-y)*np.sin(a);v=(X-x)*np.sin(a)-(Y-y)*np.cos(a)   # v: 進行方向(-Y)
        h=s.h[w].copy();m=s.m[w].copy();d=sole(u,v,L,W) if kind!='paw' else np.sqrt((u/.95)**2+v**2)-.0165;k=1/(1+np.exp(np.clip(d/.0032,-40,40)));area=(k.sum()*AC)
        # 接地の圧力: 踵から爪先への転がりを8段で積み、各点の最大圧をとる
        p=np.zeros_like(h)
        if kind=='paw': p=F/area*k
        else:
            for q in np.linspace(0,1,8): c=-.36*L+.74*L*q;f=F*(1.12 if q in(0.,1.) or q>.8 else .82);g=np.exp(-((v-c)/(.20*L))**2)*k;p=np.maximum(p,f*g/max(g.sum()*AC,1e-9)*.55)
        rho=m/h;rt=np.minimum(RHO0+1.42*np.sqrt(np.maximum(p,0)),RHOM);r2=np.maximum(rho,rho+(rt-rho)*k*(rt>rho));h1=m/r2;V=(h-h1).sum()*AC;s.led['press']+=(m*(r2>rho*1.02)).sum()*AC
        # 押し退け: 靴の体積の一部が縁へ
        mv=m*k*(.13 if kind!='paw' else .06);rim=np.exp(-((d-.012)/.013)**2)*(d>-.002)*(1+.55*np.tanh(-v/(.35*L)))*(1+.5*nt.fbm(np.stack(np.broadcast_arrays(X,Y),-1),1/.03,2,seed=int(abs(x*991+y*77))%9999));rim=np.maximum(rim,0);M=mv.sum();q=rim/max(rim.sum(),1e-9)*M
        s.led['rim']+=M*AC;m2=m-mv;h1=m2/r2+q/RHOR;s.h[w]=np.maximum(h1,.004);s.m[w]=m2+q;s.steps+=1
        if kind=='boot': s.sinks.append(float((h-h1)[k>.8].mean()) if (k>.8).any() else 0)
        s.relax(w,2.1,24)
        if kind!='paw': s.kick(x,y,a,L,rng,t,kind)
        if kind=='boot': s.drag(x,y,a)
    def kick(s,x,y,a,L,rng,t,kind):
        """爪先の蹴り上げ: 粒ごとに初速を与え放物線で飛ばし、着地点に塊として積む"""
        n=int(rng.integers(46,80));fx,fy=np.sin(a),-np.cos(a);tx,ty=x+fx*L*.46,y+fy*L*.46;w,X,Y=s.win(tx,ty,.05);k=np.exp(-((X-tx)**2+(Y-ty)**2)/.028**2);r=.0016+.0048*rng.random(n)**3.2;vol=4/3*np.pi*r**3*RHOR;mk=vol.sum();src=s.m[w]*k;av=src.sum()*AC;fr=min(mk/max(av,1e-9),.2);dm=src*fr;hh=s.h[w];s.h[w]=hh*(1-k*fr);s.m[w]-=dm;s.led['kick']+=dm.sum()*AC;sc=dm.sum()*AC/mk
        sp=rng.uniform(.45,1.75,n)*(r/.004)**-.12;el=np.radians(rng.uniform(22,64,n));az=np.arctan2(fy,fx)+rng.normal(0,.55,n);vx,vy,vz=sp*np.cos(el)*np.cos(az),sp*np.cos(el)*np.sin(az),sp*np.sin(el);z0=.02+T.street_z(ty);tt=np.linspace(0,.55,56)[None];px,py=tx+vx[:,None]*tt,ty+vy[:,None]*tt;pz=z0+vz[:,None]*tt-4.9*tt**2;gz_=T.street_z(py)+.06;hit=(pz<gz_)&(tt>.02);i=np.where(hit.any(1),hit.argmax(1),55);lx,ly=px[np.arange(n),i],py[np.arange(n),i]
        for q in range(n):
            j,ii=int(round((ly[q]-Y0)/RY)),int(round((lx[q]-X0)/RX))
            if 0<=j<NY and 0<=ii<NX: s.m[j,ii]+=vol[q]*sc/AC;s.h[j,ii]+=vol[q]*sc/AC/RHOR
            else: s.led['out']=s.led.get('out',0)+vol[q]*sc
        s.clumps.append((t,np.stack([lx,ly],-1),r))
    def drag(s,x,y,a):
        """ドレスの裾が擦る浅い筋(後ろ側の裾 0.26m)"""
        cx,cy=x*0+path_x(max(y,0)),y+.30;w,X,Y=s.win(cx,cy,.30);u=X-cx;v=Y-cy;st=np.clip(.35+.9*nt.fbm(np.stack(np.broadcast_arrays(X*1.,Y*.10),-1),1/.022,3,seed=71),0,1);k=np.exp(-(u/.20)**4)*np.exp(-(v/.21)**4)*st;top=s.h[w]-gaussian_filter(s.h[w],8);k=k*np.clip((top+.006)/.006,0,1);dm=s.m[w]*0+k*.0030*RHO0;dm=np.minimum(dm,s.m[w]*.2);e=np.exp(-((np.abs(u)-.23)/.025)**2)*np.exp(-(v/.21)**4);M=dm.sum();s.h[w]=np.maximum(s.h[w]-dm/RHO0+e/e.sum()*M/RHOR,.004);s.m[w]=s.m[w]-dm+e/e.sum()*M;s.led['drag']+=M*AC
def shade(h,f):
    import cv2;z=h+0;dy,dx=np.gradient(z,RY,RX);n=np.stack([-dx,-dy,np.ones_like(z)],-1);n/=np.linalg.norm(n,axis=-1,keepdims=True);l=nrm(A3(-.75,-.35,.42));s=np.clip(n@l,0,1)/l[2];s=np.clip(s*.62,0,1.0);c=np.array([52,72,118])*(1-s[...,None])+np.array([252,238,214])*s[...,None];im=c.transpose(1,0,2)[:,::-1];im=cv2.resize(im.astype(np.float32),(1120,int(1120*NX/NY)),interpolation=cv2.INTER_AREA);im=(np.round(im/6)*6).astype(np.uint8);cv2.imwrite(f,im[...,::-1],[cv2.IMWRITE_PNG_COMPRESSION,9]);return os.path.getsize(f)
def A3(*v): return np.array(v,float)
def simulate(log=print):
    here=os.path.dirname(os.path.abspath(__file__));rng=np.random.default_rng(33);S=Snow();E=sorted(adults()+gait()+fox_steps(),key=lambda e:e[0]);marks=[0,.25,.5,.75,1.];mi_=0;R=[];last=S.t;buf=0
    def snap(q): f=f'{here}/process_{int(q*100):03d}.png';sz=shade(S.h,f);R.append((q,S.t,S.steps,S.m.sum()*AC,S.fall,dict(S.led),float(np.median(S.h)),float(S.h.min()),float(S.h.max()),sz));log('足跡',int(q*100),'%',S.steps,'歩',sz)
    for e in E:
        while mi_<5 and e[0]>=marks[mi_]*WALK_T and marks[mi_]<1: S.snowfall(marks[mi_]*WALK_T);snap(marks[mi_]);mi_+=1
        if e[0]-S.t>12: S.snowfall(e[0])
        S.step(e,rng)
    S.snowfall(WALK_T);snap(1.)
    bg=float(np.median(S.h));M=S.m.sum()*AC;err=M-(S.M0+S.fall-S.led.get('out',0));P=['# 足跡の過程と質量収支(自己計測)','',f'格子 {NX}x{NY}、間隔 {RX*1e3:.1f}x{RY*1e3:.1f} mm、範囲 x {X0}..{X1} m, y {Y0}..{Y1} m。初期の雪(42分前) 厚さ {(SS.SNOW_D-RATE*(42*60+WALK_T))*100:.1f}cm → 今 {SS.SNOW_D*100:.0f}cm・密度 {RHO0:.0f} kg/m3。',f'場面設定: 姫は坂下 y=17 から今の位置まで、灯りの前で3回立ち止まりながら 24 分かけて登った。降雪 {RATE*3600*100:.0f} cm/h。それ以前(40・27・14分前)に大人3人が通った跡は、ほとんど埋まっている。','','## 過程','1. 発生源の場: 歩容(歩幅 約0.42m、足の間隔 11cm、踵→爪先の転がり8段)から靴底の最大圧力場を計算。','2. 粒の移動: 密度 ρ=ρ0+1.42√p で圧密、靴の下の質量の13%を縁へ押し退け、安息角(tan=2.1)を超えた分を崩し、爪先の蹴り上げは1歩 46〜80 粒を放物線で飛ばして着地点へ積む。裾の擦れは最大3mm。',f'3. 痕跡: 降雪(窪みへ多めに積もる)と流束形の拡散 κ={KAPPA:.1e} m2/s で、古い跡ほど角が丸まり埋まる。','','## 時刻ごとの記録','| 進行 | 時刻 min | 累計歩数(人+きつね+大人) | 雪の総質量 kg | 累積降雪 kg | 圧密された質量 kg | 縁へ押し退け kg | 蹴り上げ kg | 崩れ kg | 裾の擦れ kg | 厚さ中央値 mm | 最小 mm | 最大 mm |','|'+'---|'*13]
    for q,t,n,m,f,l,md,mn,mx,_ in R: P.append(f'| {q*100:.0f}% | {t/60:.1f} | {n} | {m:.3f} | {f:.3f} | {l["press"]:.3f} | {l["rim"]:.4f} | {l["kick"]:.4f} | {l["slide"]:.4f} | {l["drag"]:.4f} | {md*1e3:.1f} | {mn*1e3:.1f} | {mx*1e3:.1f} |')
    P+=['',f'- 質量収支: 初期 {S.M0:.4f} + 降雪 {S.fall:.4f} − 範囲外へ飛散 {S.led.get("out",0):.6f} = {S.M0+S.fall-S.led.get("out",0):.4f} kg、最終 {M:.4f} kg、誤差 {err:.2e} kg({abs(err)/M*100:.2e} %)。',f'- 姫の靴の沈み込み(踏んだ直後の平均): {np.mean(S.sinks)*1e3:.1f} mm(最小 {min(S.sinks)*1e3:.1f}、最大 {max(S.sinks)*1e3:.1f})。',f'- 図: process_000/025/050/075/100.png(左端が坂下 y=17、右端が姫の前 y=-3.6。光は街灯の側から)。','- 近似: 密度と圧力の関係、拡散係数、縁への配分率は見た目と既知の桁に合わせた仮定値(自己申告・未検証)。飛んだ粒の立体表示は質量計算の着地点と同じ位置を使う。'];open(here+'/PROCESS.md','w').write('\n'.join(P)+'\n')
    # 足跡の現在深さ(新しい/古い)
    return dict(h=S.h.astype(np.float32),rho=(S.m/S.h).astype(np.float32),bg=bg,clumps=S.clumps,E=E,err=err)
def surface(d):
    X,Y=np.meshgrid(gx,gy);dl=(d['h']-d['bg']);P=np.stack([X,Y],-1);dl=dl-(SS.SNOW_D-RATE*(42*60+WALK_T))*.10*nt.fbm(P,1/.7,3,seed=61);e=np.minimum.reduce([X-X0,X1-X,Y-Y0,Y1-Y]);f=np.clip(e/.16,0,1);f=f*f*(3-2*f);return X,Y,SS.base(X,Y)+dl*f,dl*f
def snow_mesh(mb,d):
    X,Y,Z,dl=surface(d);b=4;by,bx=(NY-1)//b,(NX-1)//b;A_=np.abs(dl)>.0017;fine=np.zeros((by,bx),bool)
    for j in range(b+1):
        for i in range(b+1): fine|=A_[j:j+by*b-b+1+0:b,i:i+bx*b-b+1:b][:by,:bx] if j<b and i<b else False
    fine=binary_dilation(fine,iterations=1);Zc=Z.copy()
    c=~fine;up=np.pad(c,1,constant_values=False)
    # 粗い区画と接する辺: 中間の頂点を直線補間へ
    H_=up[:-1,1:-1]|up[1:,1:-1];Vv=up[1:-1,:-1]|up[1:-1,1:]   # 横辺(by+1,bx), 縦辺(by,bx+1)
    for k in range(1,b):
        w=k/b;r=np.arange(0,NY,b)[:,None];q=np.arange(bx)[None]*b;Zc[r,q+k]=np.where(H_,Z[r,q]*(1-w)+Z[r,q+b]*w,Zc[r,q+k]);r2=np.arange(by)[:,None]*b;q2=np.arange(0,NX,b)[None];Zc[r2+k,q2]=np.where(Vv,Z[r2,q2]*(1-w)+Z[r2+b,q2]*w,Zc[r2+k,q2])
    gyy,gxx=np.gradient(Zc,RY,RX);N=nrm(np.stack([-gxx,-gyy,np.ones_like(Zc)],-1)).reshape(-1,3);I=np.arange(NX*NY).reshape(NY,NX);ff=np.repeat(np.repeat(fine,b,0),b,1);q=np.stack([I[:-1,:-1],I[:-1,1:],I[1:,1:],I[1:,:-1]],-1)[ff];J=I[::b,::b];q2=np.stack([J[:-1,:-1],J[:-1,1:],J[1:,1:],J[1:,:-1]],-1)[c];Q=np.concatenate([q,q2]);F=np.concatenate([Q[:,[0,1,2]],Q[:,[0,2,3]]]);u,inv=np.unique(F,return_inverse=True);V=np.stack([X,Y,Zc],-1).reshape(-1,3)[u];F=inv.reshape(-1,3);rho=d['rho'].reshape(-1)[u][F].mean(1);n=mb.n;mb.raw(V,F,'snow_fine',uv=V[:,:2],N=N[u],r=.5);k=mb._mat('princess_snow_press');mb.M[-1][rho>215]=k
    # 外側へ3cm重ねる帯
    for a,bn in((A3(X0,Y0),0),):
        xs=np.linspace(X0,X1,95);ys=np.linspace(Y0,Y1,430);W=.034
        for (px,py,ox,oy) in((xs,0*xs+Y0,0,-W),(xs,0*xs+Y1,0,W),(0*ys+X0,ys,-W,0),(0*ys+X1,ys,W,0)): G=np.stack([np.stack([px+ox*k,py+oy*k,SS.base(px+ox*k,py+oy*k)-.0010*k],-1) for k in(0,1.)],0);n_=np.cross(G[1,0]-G[0,0],G[0,1]-G[0,0]);mb.grid(G if n_[2]>0 else G[::-1],'snow_fine',UV=(G if n_[2]>0 else G[::-1])[...,:2],r=.5)
    return map_z(Z)
def map_z(Z): return lambda x,y:map_coordinates(Z,[np.atleast_1d((np.asarray(y)-Y0)/RY),np.atleast_1d((np.asarray(x)-X0)/RX)],order=1,mode='nearest').squeeze()
def clump_mesh(mb,d,zf,rng):
    import trimesh;base=[trimesh.creation.icosphere(subdivisions=1),trimesh.creation.icosphere(subdivisions=0)];VV=[[],[]];n=[0,0];FF=[[],[]]
    def put(p,r,lod):
        b=base[lod];v=np.asarray(b.vertices);v=v*(1+.22*rng.normal(size=(len(v),1)))*r*rng.uniform(.75,1.2,3);VV[lod].append(v+p);FF[lod].append(np.asarray(b.faces)+n[lod]);n[lod]+=len(v)
    for t,P,r in d['clumps']:
        if t<0: continue
        bury=RATE*(WALK_T-t)
        for p,q in zip(P,r):
            if not(X0+.05<p[0]<X1-.05 and Y0+.05<p[1]<Y1-.05): continue
            top=2*q*.95-bury
            if top<.0015: continue
            put(A3(p[0],p[1],float(zf(p[0],p[1]))+q*.55-bury*.6),q,0 if p[1]<3 else 1)
    # いま宙にある粒: 後ろ足の爪先が蹴った 0.12〜0.2 秒後
    for i in range(150):
        r=.0009+.0030*rng.random()**2.5;v=rng.uniform(.4,1.7);el=np.radians(rng.uniform(20,75));az=np.radians(-90)+rng.normal(0,.7);t=rng.uniform(.04,.26);p=A3(.57,.13,0)+A3(0,0,float(zf(.57,.13))+.03)+A3(v*np.cos(el)*np.cos(az),v*np.cos(el)*np.sin(az),v*np.sin(el))*t-A3(0,0,4.9*t*t)
        if p[2]>zf(p[0],p[1])+r: put(p,r,0)
    for l in(0,1):
        if VV[l]: mb.raw(np.concatenate(VV[l]),np.concatenate(FF[l]),'snow_fine',r=.5)
def add(o,cached,log):
    d=cached('tracks',lambda:simulate(log));mb=MB(9);zf=snow_mesh(mb,d);n0=sum(map(len,mb.F));clump_mesh(mb,d,zf,np.random.default_rng(2));o.mesh('snow',mb);log('雪面',n0,'粒',sum(map(len,mb.F))-n0);return zf
if __name__=='__main__': simulate()
