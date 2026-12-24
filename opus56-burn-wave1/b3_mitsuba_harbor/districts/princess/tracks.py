"""P2 足跡の過程: 歩容(発生源の圧力場) → 雪粒の圧密・押し退け・崩れ・蹴り上げの弾道 → 降雪と丸まりで古い跡ほど埋まる痕跡。
状態は 雪の厚さ h[m] と 面密度 m[kg/m2]。すべての移動は m を保存する形で行い、質量収支を PROCESS.md に出す。"""
import numpy as np, sys, os, cv2
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from core import native as nt, streetsurf as SS, terrain as T
from core.mb import *
from scipy.ndimage import gaussian_filter, binary_dilation, map_coordinates
X0,X1,Y0,Y1=SS.PATCH;RES=.012;NX=int(round((X1-X0)/RES/4))*4+1;NY=int(round((Y1-Y0)/RES/4))*4+1;RX=(X1-X0)/(NX-1);RY=(Y1-Y0)/(NY-1)
gx=X0+RX*np.arange(NX);gy=Y0+RY*np.arange(NY);AC=RX*RY
RHO0,RHOM,RHOR=115.,420.,185.      # 新雪・圧密の上限・縁の密度 kg/m3
SINK=.035                         # 今の足が沈んでいる深さ(姫の置き高さと一致させる)
WALK_T=12*60.;RATE=.025/3600       # 街路17mを灯りの前で立ち止まりながら12分、降雪 2.5cm/h(姫が坂下に着く54分前から)
T0=-202*60.;RATE0=.006/3600       # それより前(姫が坂下に着く3時間22分前から)は小雪 0.6cm/h
KAPPA=1.3e-7                      # 角の丸まり(風と焼結の実効拡散) m2/s。小雪の間は降雪量に比例して弱い
W0T,W1T=-46*60.,WALK_T-9.5*60      # 風が雪粒を運んだ時間帯(北西の風。9分半前に凪いだ)
WIND=-45.;HOP=.105;HOPB=17.;QW=.00038;CREEP=.30;CYC=18.;GUST=-27*60.;GHOP=.22;GHOPB=10.;GQ=.0008   # 風下の向き(+x,-y) / 跳躍距離 m / 起伏への感度 / 1巡で動く雪の厚さ m / 匍匐 / 1巡の秒数
def snow_acc(a,b):
    f=lambda t:RATE0*(np.minimum(t,-54*60.)-T0)+RATE*np.maximum(t+54*60.,0);return f(b)-f(a)
TF=WALK_T-9.2*60;FY1=2.2;FX=3       # 最前(y<FY1)は最後の9分を 1/3 の格子(4mm)で計算し直す
INI=.10
from scipy.interpolate import PchipInterpolator as _PC
def _curve(ys,xs): f=_PC(ys,xs);a,b=ys[0],ys[-1];return lambda y:f(np.clip(y,a,b))
# 姫の歩いた線: 坂下では荷車の轍の間を歩き、y=8 の窓の前で荷車をよけて右の轍の外へ出て、そのまま轍の脇を今の場所まで来る(主カメラでは轍と姫の体の間、1280px 幅の x=690〜705 に並ぶ)
path_x=_curve([0,.30,.55,.80,1.10,1.50,2.,3.,4.,5.,6.,7.,8.1,8.7,9.4,10.2,11.2,12.4,14.,17.2],[.62,.585,.45,.30,.205,.18,.165,.15,.13,.12,.11,.11,.10,-.10,-.48,-.76,-.86,-.80,-.78,-.95])
CW=.62                            # 荷車の轍の半幅(街路の轍と同じ)
cart_x=_curve([-3.6,-2.,0.,2.,5.,9.,13.,17.2],[-.42,-.54,-.74,-.86,-.89,-.81,-.90,-1.06])   # 荷車の中心線。坂下で街路の左の轍へつながる
def gait():
    """(時刻, x, y, 向き, 左右, 種類) の列。時刻0=坂下で歩き始め、WALK_T=今"""
    E=[];y=-.165;s=1;Y=[(y,1)];y=.215;Y.append((y,-1));s=1;rng=np.random.default_rng(21)
    while y<16.6: g_=float(path_x(y+.2)-path_x(y))/.2;y+=.42*rng.uniform(.92,1.08)/np.hypot(1,g_);Y.append((y,s));s=-s   # 曲がる所でも歩幅は道のりで一定
    Y=Y[::-1];stops={12.4:(.8,-1),8.1:(5.5,1),4.3:(2.2,1)};pause=sum(v[0] for v in stops.values())*60;walk=len(Y)*.72;lead=WALK_T-pause-walk;t=0.;done=set();rest=lead/len(Y)
    for i,(y,s) in enumerate(Y):
        for ys,(d,sd) in stops.items():
            if ys not in done and y<ys:   # 立ち止まり: 窓の灯りへ向き直り、足踏みする
                done.add(ys);cx=path_x(ys)
                for k,(dx,dy,sg) in enumerate(((.07*sd,.06,1),(.09*sd,-.07,-1),(.13*sd,.05,1),(.12*sd,-.09,-1))): E.append((t+20+k*d*12,cx+dx,ys+dy,-90.*sd+rng.uniform(-10,10),sg,'boot'))
                t+=d*60
        yaw=np.degrees(np.arctan2(-(path_x(y-.2)-path_x(y+.2)),.4))*.85;x=float(path_x(y))+s*.055*np.cos(np.radians(yaw));x=PXF(s) if y<.3 else x;E.append((t if y>.3 else WALK_T-(.7 if y>0 else .05),x,y,-yaw+s*4+rng.uniform(-3,3)*(y>.3),s,'boot'));t+=.72+rest
    return E
def PXF(s): return .62+(.052 if s>0 else -.050)
fox_x=_curve([1.9,2.05,2.45,3.1,4.,5.2,6.4,7.2,7.8,8.4,9.2,10.2,11.5,13.,17.2],[.02,.02,-.10,-.50,-.72,-.66,-.50,-.05,.36,.38,.0,-.70,-1.10,-1.18,-1.32])
def fox_steps():
    """子ぎつね: 姫の約1m後ろをついて来る。前後の足がほぼ重なる歩き。y=2.6〜6.7 は轍の間の新雪で跳ね回り、四つ足の着地が大きな跡になる"""
    E=[];rng=np.random.default_rng(5);G=sorted([(e[2],e[0]) for e in gait()]);Gy=np.array([g[0] for g in G]);Gt=np.minimum.accumulate(np.array([g[1] for g in G]));tm=lambda y:float(np.interp(y-.9,Gy,Gt))+4.;y=16.5;k=0;hop=1
    while y>FOX[1]-.12:
        if 2.62<y<6.7: E.append((tm(y),float(-.80+.25*np.sin(y*2.15+.4)+rng.normal(0,.03)),y,-28*np.cos(y*2.15+.4)+rng.uniform(-10,10),hop,'hop'));hop=-hop;y-=.37*rng.uniform(.82,1.18);continue
        x=float(fox_x(y))+(.08*np.sin(y*1.9)+.05*np.sin(y*4.3))*np.clip((y-2.3)/1.5,0,1);s=1 if k%2 else -1;E.append((tm(y),x+s*.028,y,0.,s,'paw'));y-=.115*rng.uniform(.9,1.1);k+=1
    return E
FOX=(.02,2.05)
def adults():
    E=[];rng=np.random.default_rng(9)
    for t0,xb,dr,ph in((-52*60,1.62,1,0.),(-37*60,1.22,-1,1.),(-21*60,2.22,-1,2.)):
        y=-3.4 if dr>0 else 16.8;s=1;k=0
        while -3.6<y<17.: E.append((t0+k*.6,xb+.12*np.sin(y*.5+ph)+s*.09,y,180. if dr>0 else 0.,s,'adult'));y+=dr*.66*rng.uniform(.95,1.05);s=-s;k+=1
    return E
sled_x=_curve([-3.6,-2.,0.,3.,7.,11.,14.,17.2],[2.02,1.94,1.76,1.42,1.16,1.22,1.55,2.12])   # 橇の中心線(姫の右側)。坂の先で右へ曲がり、街路の右の轍へ消える
SLED_T=-25*60.;CART_T=TF-14.
def old_traffic():
    """37分前(姫が坂下に着く25分前): 薪を積んだ橇を引いて坂を上った人。風がやむ前なので、筋は風紋に半ば埋もれる"""
    E=[(SLED_T,0,0,0,1,'sled')];rng=np.random.default_rng(77);y=16.7;s=1;k=0
    while y>-3.6: E.append((SLED_T-30+k*.8,float(sled_x(y))+s*.085,y,rng.uniform(-6,6),s,'adult'));y-=.50*rng.uniform(.93,1.07);s=-s;k+=1
    return E
def cart_w(X,Y): return .064+.066*np.clip(nt.fbm(np.stack(np.broadcast_arrays(X*.2+np.sign(X-cart_x(Y))*7.,Y),-1),1/1.5,2,seed=85)*1.6+.15,0,1)   # 轍の半幅: 何度か通ってずれた所は広い
def cart():
    """9分前(風がやんだ直後): 灯油の樽を積んだ荷車が港へ下る。鉄輪が雪を石畳まで押し退ける。押さえて歩いた人は左の轍の中を歩く"""
    E=[(CART_T,0,0,0,1,'cart')];rng=np.random.default_rng(78);y=-3.45;s=1;k=0
    while y<16.8: E.append((CART_T-12+k*.25,float(cart_x(y))-CW+s*.05,y,180+rng.uniform(-6,6),s,'adult'));y+=.56*rng.uniform(.93,1.07);s=-s;k+=1
    return E
def cat_y(x): return -.80-.37*x+.22*np.sin(1.5*x+.6)
def cat_steps():
    """8分前: 姫の来る前に手前を斜めに横切った猫。後ろ足が前足の跡をほぼ踏む一列の歩き"""
    E=[];rng=np.random.default_rng(15);x=X0+.12;s=1;k=0
    while x<X1-.12: d=(cat_y(x+.05)-cat_y(x-.05))/.10;n=np.hypot(1,d);a=np.degrees(np.arctan2(1,-d));E.append((WALK_T-8*60+k*.42,x-d/n*s*.020,cat_y(x)+s*.020/n,a+rng.uniform(-7,7)+s*5,s,'cat'));x+=.165*rng.uniform(.88,1.12)/n;s=-s;k+=1
    return E
def bird_steps():
    """5〜3分前: 雪の上の松葉と種をついばみに来たツグミ。両足を揃えて跳ね、最後は翼の跡を残して飛び立つ"""
    E=[];rng=np.random.default_rng(29)
    for b,(x,y,a,n) in enumerate(((-.80,-1.62,60.,26),(-.40,-.62,-60.,22),(1.55,-1.05,-115.,18))):
        t=WALK_T-(5.2-b*.7)*60
        for k in range(n):
            a+=rng.normal(0,24)+18*np.sin(k*.7+b);r=np.radians(a);st=.088*rng.uniform(.6,1.35);x+=np.sin(r)*st;y-=np.cos(r)*st
            if not(X0+.25<x<X1-.25 and -2.6<y<.2) or np.hypot(x-.62,(y+.05)*.8)<.42: a+=150;continue
            for s in(1,-1): E.append((t+k*1.1,x+np.cos(r)*s*.019+rng.normal(0,.002),y+np.sin(r)*s*.019+rng.normal(0,.002),a+rng.uniform(-6,6)-s*9,s,'bird'))
        E.append((t+n*1.1+1,x+np.sin(r)*.03,y-np.cos(r)*.03,a,1,'wing'))
    return E
BALLS=((-.62,-1.92,.55,.021),(1.18,-1.30,.42,.014),(-.98,-.55,.42,.024),(1.62,-.35,.35,.011),(-.28,-1.28,.30,.009))   # 転がって止まった雪玉: 止まった x,y, 転がった長さ, 半径
def sole(u,v,L,W,heel=.0):
    """靴底の符号つき距離に近い関数。v=+前。"""
    t=(v/L+.5);w=np.interp(t,[0,.06,.2,.42,.68,.85,.96,1.],[.10,.34,.40,.33,.50,.44,.22,.05])*W;return np.maximum(np.abs(u)-w,np.abs(v)-L/2)
class Snow:
    def __init__(s,x0=X0,y0=Y0,nx=NX,ny=NY,rx=RX,ry=RY):
        s.X0,s.Y0,s.NX,s.NY,s.RX,s.RY=x0,y0,nx,ny,rx,ry;s.gx=x0+rx*np.arange(nx);s.gy=y0+ry*np.arange(ny);s.AC=rx*ry
        s.led=dict(press=0.,rim=0.,kick=0.,slide=0.,drag=0.,wind=0.);s.clumps=[];s.steps=0;s.sinks=[];s.fall=0.;s.sg=max(RES/rx,1.)
        P=np.stack(np.meshgrid(s.gx,s.gy),-1);s.P=P;s.g=SS.base(P[...,0],P[...,1])-SS.SNOW_D
    def start(s):
        s.h=np.full((s.NY,s.NX),SS.SNOW_D-snow_acc(T0,WALK_T),float)*(1+INI*nt.fbm(s.P,1/.7,3,seed=61));s.m=s.h*RHO0;s.t=T0;s.M0=s.m.sum()*s.AC;return s
    def refine(s,c):
        """粗い計算 c の今の状態を細かい格子へ写して引き継ぐ"""
        q=[(s.P[...,1]-c.Y0)/c.RY,(s.P[...,0]-c.X0)/c.RX];s.h=np.maximum(map_coordinates(c.h,q,order=3,mode='nearest'),.004);s.m=s.h*np.clip(map_coordinates(c.m/c.h,q,order=1,mode='nearest'),60,RHOM);s.t=c.t;s.M0=s.m.sum()*s.AC;return s
    def snowfall(s,t):
        if t-s.t<=0: return
        for a,b in((s.t,min(t,-54*60.)),(max(s.t,-54*60.),t)):   # 小雪の時間と本降りの時間
            if b-a<=0: continue
            rate=snow_acc(a,b)/(b-a);kp=KAPPA*rate/RATE;dt=b-a;n=max(1,int(np.ceil(kp*dt/(s.RX*s.RX*.2))));d=dt/n
            fill=.25*rate/RATE
            for i in range(n):
                q=rate*d
                if i%max(1,int(6*s.sg**2/4))==0: sh=np.clip((gaussian_filter(s.h,5*s.sg)-s.h)/.025,-.30,.9);w=1+fill*sh;w*=w.size/w.sum()
                q=q*w;s.h+=q;s.m+=q*RHO0;s.fall+=q.sum()*RHO0*s.AC;rho=s.m/s.h   # 丸まり: 流束形の拡散(質量保存、上流側の密度で運ぶ)
                for ax,r in((0,s.RY),(1,s.RX)):
                    f=np.diff(s.h,axis=ax)*(kp*d/(r*r));lo=[slice(None)]*2;hi=[slice(None)]*2;lo[ax]=slice(0,-1);hi[ax]=slice(1,None);lo,hi=tuple(lo),tuple(hi);mf=np.where(f>0,rho[hi],rho[lo])*f;s.h[lo]+=f;s.h[hi]-=f;s.m[lo]+=mf;s.m[hi]-=mf
        s.t=t
    def wind(s,rng,gust=False):
        """飛砂の1巡: 各点から雪粒が厚さ QW ぶん跳ね上がり、風下へ L=HOP+HOPB・(起伏) だけ跳んで着地する(西森・大内の漂砂模型)。
        高い所ほど遠くへ跳ぶので、わずかな凹凸が風紋へ育つ。踏み固めた雪は固くて削れず、窪みは風が当たらず溜まる一方になる。続けて匍匐(隣へ転がる)でならす。gust: 前半の突風。跳躍が長く(GHOP)、波長の長い低い吹きだまりが先に育つ"""
        if not hasattr(s,'wf'):
            P=s.P;w=np.radians(WIND)+.24*nt.fbm(P,1/1.6,2,seed=7);e=np.minimum.reduce([P[...,0]-X0,X1-P[...,0],P[...,1]-Y0,Y1-P[...,1]])-.10+.12*nt.fbm(P,1/.5,2,seed=12);k=np.clip(e/.55,0,1);g=np.clip(.50+1.25*nt.fbm(P,1/1.25,3,seed=9),.0,1.4)*k*k*(3-2*k);le=np.clip((P[...,0]+1.75+.40*nt.fbm(P,1/1.7,2,seed=14))/1.0,0,1);g*=.03+.97*le*le*(3-2*le);J,I=np.mgrid[0:s.NY,0:s.NX].astype(float);s.gg=np.clip(.62+.95*nt.fbm(P,1/2.2,2,seed=19),.12,1.25)*k*k*(3-2*k)*(.06+.94*le*le);s.wf=(np.cos(w)/s.RX,np.sin(w)/s.RY,g,HOP*(1+.40*nt.fbm(P,1/1.5,2,seed=8)),I,J)   # 風向のうねり・突風の濃淡(外周で0)・跳躍距離のむら
        h00=s.h.copy();cx,cy,g,L0,I,J=s.wf;hf=s.h.astype(np.float32);r=s.h-cv2.GaussianBlur(hf,(0,0),12*s.sg);Q0,HB,rl=QW,HOPB,r
        if gust: g=s.gg;L0=L0*GHOP/HOP;Q0,HB=GQ,GHOPB;rl=cv2.GaussianBlur(hf,(0,0),3.5*s.sg)-cv2.GaussianBlur(hf,(0,0),44*s.sg)
        rho=s.m/s.h;q=np.minimum(Q0*g*np.exp(-np.maximum(-r-.006,0)/.030)*np.exp(-np.maximum(rho-RHO0*1.12,0)/70.)*(.6+.8*rng.random(s.h.shape,np.float32)),s.h*.15);L=np.clip(L0+HB*np.clip(rl,-.02,.02),.01,.62)*(1+.10*rng.normal())
        x=np.clip(I+L*cx,0,s.NX-1.001);y=np.clip(J+L*cy,0,s.NY-1.001);i=x.astype(int);j=y.astype(int);fx,fy=x-i,y-j;n=s.h.size;a=(j*s.NX+i).ravel();o=np.zeros(n);om=np.zeros(n);dm=q*rho
        for d,w in((0,(1-fx)*(1-fy)),(1,fx*(1-fy)),(s.NX,(1-fx)*fy),(s.NX+1,fx*fy)): om+=np.bincount(a+d,(w*dm).ravel(),n)
        s.h-=q;s.m-=dm;om=om.reshape(s.h.shape);s.h+=om/RHO0;s.m+=om;s.led['wind']+=dm.sum()*s.AC
        for ax in(0,1):   # 匍匐
            lo=[slice(None)]*2;hi=[slice(None)]*2;lo[ax]=slice(0,-1);hi[ax]=slice(1,None);lo,hi=tuple(lo),tuple(hi);f=np.diff(s.h,axis=ax)*CREEP*.25*np.minimum(g[lo],g[hi])*np.exp(-np.maximum(np.maximum(rho[lo],rho[hi])-RHO0*1.12,0)/70.);mf=f*RHO0;s.h[lo]+=f;s.h[hi]-=f;s.m[lo]+=mf;s.m[hi]-=mf
        s.h=np.maximum(s.h,.003);s.net=getattr(s,'net',0)+(s.h-h00)   # 風だけによる増減(負=削られて古い雪が出た所)
    def win(s,x,y,r): i0,i1=max(int((x-r-s.X0)/s.RX),0),max(min(int((x+r-s.X0)/s.RX)+2,s.NX),0);j0,j1=max(int((y-r-s.Y0)/s.RY),0),max(min(int((y+r-s.Y0)/s.RY)+2,s.NY),0);return (slice(j0,j1),slice(i0,i1)),s.gx[i0:i1][None],s.gy[j0:j1][:,None]
    def relax(s,w,tan,it=30):
        B=s.g[w];h=s.h[w];m=s.m[w];k=np.ones(h.shape,bool);h2,_=nt.snow_relax(B-B.mean(),k,h,s.RX,tan,int(it*s.sg));d=h2.astype(float)-h;rho=m/np.maximum(h,1e-6);lost=np.where(d<0,-d*rho,0);gain=np.where(d>0,d,0)
        if gain.sum()<1e-12: return
        s.led['slide']+=lost.sum()*s.AC;m+=-lost+gain*lost.sum()/gain.sum();h[...]=np.maximum(h2,.002)
    def step(s,e,rng):
        t,x,y,yaw,side,kind=e
        if kind in('sled','cart','cat','bird','wing','roll'): return s.fine_mark(e,rng)
        L,W,F=dict(boot=(.198,.078,345.),adult=(.29,.108,860.),paw=(.034,.030,11.),hop=(.20,.13,0.))[kind];w,X,Y=s.win(x,y,.30 if kind!='paw' else .09)
        if X.size<4 or Y.size<4: return
        a=np.radians(yaw);u=(X-x)*np.cos(a)+(Y-y)*np.sin(a);v=(X-x)*np.sin(a)-(Y-y)*np.cos(a)   # v: 進行方向(-Y)
        h=s.h[w].copy();m=s.m[w].copy();d=sole(u,v,L,W) if kind in('boot','adult') else np.sqrt((u/.95)**2+v**2)-.0165 if kind=='paw' else np.minimum.reduce([np.hypot(u-a_,v-b_)-.021 for a_,b_ in((-.034,.050),(.030,.062),(-.026,-.052),(.036,-.044))]+[np.sqrt((u/.062)**2+(v/.105)**2)*.062-.062]);k=1/(1+np.exp(np.clip(d/.0032,-40,40)));area=(k.sum()*s.AC)
        # 接地の圧力: 踵から爪先への転がりを8段で積み、各点の最大圧をとる
        p=np.zeros_like(h)
        if kind=='paw': p=F/area*k
        elif kind=='hop': p=2300.*k;p=np.maximum(p,1.5e4*np.max([1/(1+np.exp(np.clip((np.hypot(u-a_,v-b_)-.021)/.0032,-40,40))) for a_,b_ in((-.034,.050),(.030,.062),(-.026,-.052),(.036,-.044))],0))   # 四つ足の着地 + 腹が雪をこすった浅いくぼみ
        else:
            for q in np.linspace(0,1,8): c=-.36*L+.74*L*q;f=F*(1.12 if q in(0.,1.) or q>.8 else .82);g=np.exp(-((v-c)/(.20*L))**2)*k;p=np.maximum(p,f*g/max(g.sum()*s.AC,1e-9)*.55)
        rho=m/h;rt=np.minimum(RHO0+1.42*np.sqrt(np.maximum(p,0)),RHOM);r2=np.maximum(rho,rho+(rt-rho)*k*(rt>rho))
        if kind=='boot' and y<0: lo=SS.SNOW_D-.056+(SS.SNOW_D-snow_acc(T0,WALK_T))*INI*nt.fbm(np.stack(np.broadcast_arrays(X,Y),-1),1/.7,3,seed=61);r2=np.where(k>.3,np.clip(.87*m/lo,rho,r2),r2)   # 今乗っている前足: 靴底の高さ(基準-54mm)で圧密が止まる
        h1=m/r2;V=(h-h1).sum()*s.AC;s.led['press']+=(m*(r2>rho*1.02)).sum()*s.AC
        # 押し退け: 靴の体積の一部が縁へ
        bt=kind=='boot';mv=m*k*(.20+.07*np.clip((y-3)/6,0,1) if bt else .13 if kind!='paw' else .06)
        if kind=='boot' and y>.3:   # 深い雪では踵が後ろの縁を、爪先が前の縁を引きずり、足跡の前後に細い溝が伸びる
            q=np.clip(v,-L*.5-.015,L*.5+.045);dd=np.hypot(u,v-q)-.024*(1-.35*np.clip((np.abs(v)-L*.4)/.12,0,1));k2=(1-k)/(1+np.exp(np.clip(dd/.006,-40,40)));mv=mv+m*k2*.42;d=np.minimum(d,dd);r2=np.maximum(r2,rho+(np.maximum(rt*0+185.,rho)-rho)*k2)
        rim=(np.exp(-((d-.022)/.020)**2) if bt else np.exp(-((d-.012)/.013)**2))*(d>-.002)*(1+(.70 if bt else .55)*np.tanh(-v/(.35*L)))*(1+.5*nt.fbm(np.stack(np.broadcast_arrays(X,Y),-1),1/.03,2,seed=int(abs(x*991+y*77))%9999));rim=np.maximum(rim,0);M=mv.sum();q=rim/max(rim.sum(),1e-9)*M
        s.led['rim']+=M*s.AC;m2=m-mv;h1=m2/r2+q/RHOR;s.h[w]=np.maximum(h1,.004);s.m[w]=m2+q;s.steps+=1
        if kind=='boot': s.sinks.append(float((h-h1)[k>.8].mean()) if (k>.8).any() else 0)
        s.relax(w,1.45 if bt else 2.1,30 if bt else 24)   # 靴の縁は新雪が崩れて丸い漏斗になる
        if kind in('boot','adult'): s.kick(x,y,a,L,rng,t,kind)
        if kind=='boot': s.drag(x,y,a)
    def kick(s,x,y,a,L,rng,t,kind):
        """爪先の蹴り上げ: 粒ごとに初速を与え放物線で飛ばし、着地点に塊として積む"""
        n=int(rng.integers(46,80));fx,fy=np.sin(a),-np.cos(a);tx,ty=x+fx*L*.46,y+fy*L*.46;w,X,Y=s.win(tx,ty,.05);k=np.exp(-((X-tx)**2+(Y-ty)**2)/.028**2);r=.0016+.0048*rng.random(n)**3.2;vol=4/3*np.pi*r**3*RHOR;mk=vol.sum();src=s.m[w]*k;av=src.sum()*s.AC;fr=min(mk/max(av,1e-9),.2);dm=src*fr;hh=s.h[w];s.h[w]=hh*(1-k*fr);s.m[w]-=dm;s.led['kick']+=dm.sum()*s.AC;sc=dm.sum()*s.AC/mk
        sp=rng.uniform(.45,1.75,n)*(r/.004)**-.12;el=np.radians(rng.uniform(22,64,n));az=np.arctan2(fy,fx)+rng.normal(0,.55,n);vx,vy,vz=sp*np.cos(el)*np.cos(az),sp*np.cos(el)*np.sin(az),sp*np.sin(el);z0=.02+T.street_z(ty);tt=np.linspace(0,.55,56)[None];px,py=tx+vx[:,None]*tt,ty+vy[:,None]*tt;pz=z0+vz[:,None]*tt-4.9*tt**2;gz_=T.street_z(py)+.06;hit=(pz<gz_)&(tt>.02);i=np.where(hit.any(1),hit.argmax(1),55);lx,ly=px[np.arange(n),i],py[np.arange(n),i]
        A_=np.zeros_like(s.h,np.float64)
        for q in range(n):
            j,ii=int(round((ly[q]-s.Y0)/s.RY)),int(round((lx[q]-s.X0)/s.RX))
            if 0<=j<s.NY and 0<=ii<s.NX: A_[j,ii]+=vol[q]*sc/s.AC
            else: s.led['out']=s.led.get('out',0)+vol[q]*sc
        jj,ii=np.nonzero(A_)
        if len(jj):   # 着地した塊は崩れて径 2cm ほどに広がる(1マスに積むと細い塔になる)
            pd=int(.03/s.RX)+2;wj=slice(max(jj.min()-pd,0),jj.max()+pd+1);wi=slice(max(ii.min()-pd,0),ii.max()+pd+1);a0=A_[wj,wi];a1=gaussian_filter(a0,.0085/s.RX,mode='constant') if s.sg>1.5 else a0;a1=a1*(a0.sum()/max(a1.sum(),1e-30));s.m[wj,wi]+=a1;s.h[wj,wi]+=a1/RHOR
        s.clumps.append((t,np.stack([lx,ly],-1),r))
    def drag(s,x,y,a):
        """裾は左手で持ち上げて歩くので、後ろの裾が雪の上面をかすめるだけ: 風紋の高い所を1歩ごとに最大 2mm 削って両脇へ寄せる(足跡の壁は崩さない)"""
        if y<.3: return
        cx=float(path_x(y+.25));w,X,Y=s.win(cx,y+.25,.36);sl=(path_x(Y+.05)-path_x(Y-.05))/.10;u=(X-path_x(Y))/np.sqrt(1+sl*sl);v=Y-(y+.25);st=np.clip(.65+.7*nt.fbm(np.stack(np.broadcast_arrays(X*1.,Y*.10),-1),1/.030,3,seed=71),.15,1.2);k=1/(1+np.exp(np.clip((np.abs(u)-.225)/.012,-40,40)))*np.exp(-(v/.27)**6)
        h=s.h[w];m=s.m[w];rho=m/h;lv=gaussian_filter(h,9*s.sg);top=np.clip(h-(lv+.004-.004*st),0,.002)*np.clip((h-.045)/.02,0,1);dm=top*rho*k*.75;e=np.exp(-((np.abs(u)-.30)/.10)**2)*np.exp(-(v/.27)**6)*np.clip(1+.9*nt.fbm(np.stack(np.broadcast_arrays(X,Y),-1),1/.14,2,seed=73),.5,1.4)*np.clip(1-(s.h[w]-.098)/.02,0,1);M=dm.sum()
        if M<=0 or e.sum()<=0: return
        q=e/e.sum()*M;m2=m-dm;r2=np.maximum(rho,rho+(135.-rho)*np.clip(k*.8,0,1)*(rho<135));s.h[w]=np.maximum(m2/r2+q/RHOR,.004);s.m[w]=m2+q;s.led['drag']+=M*s.AC
    def fine_mark(s,e,rng):
        """橇の滑り板・猫の足・小鳥の足と翼・雪玉の転がり筋。どれも 圧力→圧密→一部を縁へ の同じ式"""
        t,x,y,yaw,side,kind=e;a=np.radians(yaw);mvf=.10;tn=2.1
        if kind=='sled': w=(slice(None),slice(None));X,Y=s.gx[None],s.gy[:,None];d=np.abs(np.abs(X-sled_x(Y))-.31)-.028+.004*nt.fbm(s.P,1/.12,2,seed=88);p=13000*(1+.5*nt.fbm(s.P*[1,.35],1/.5,2,seed=89))/(1+np.exp(np.clip(d/.005,-40,40)));mvf=.24;rw=.024
        elif kind=='cart':   # 鉄輪: 荷重が大きく、雪の大半を縁へ押し退ける。深さは荷の揺れでむらになり、深い所で石畳が帯状に出る
            w=(slice(None),slice(None));X,Y=s.gx[None],s.gy[:,None];d=np.abs(np.abs(X-cart_x(Y)-.035*nt.fbm(s.P*[.3,1],1/.9,2,seed=84))-CW)-cart_w(X,Y)+.030*nt.fbm(s.P,1/.16,3,seed=87);p=9.0e4/(1+np.exp(np.clip(d/.006,-40,40)));mvf=np.clip(.88+.40*nt.fbm(s.P*[1,.45],1/.55,2,seed=90),.35,.95);rw=.058;tn=.95
        elif kind=='roll':
            ln,rb=yaw,side;w,X,Y=s.win(x,y-ln/2,ln/2+.08);q=np.clip((Y-(y-ln))/ln,0,1);xc=x+.05*np.sin((Y-y)*5.);r_=rb*(.35+.65*q);d=np.maximum(np.abs(X-xc)-r_*.75,np.maximum(Y-y,y-ln-Y));p=300*(.4+.6*q)/(1+np.exp(np.clip(d/.002,-40,40)));mvf=0.;rw=.006
        else:
            w,X,Y=s.win(x,y,dict(cat=.075,bird=.05,wing=.20)[kind])
            if X.size<4 or Y.size<4: return
            u=(X-x)*np.cos(a)+(Y-y)*np.sin(a);v=(X-x)*np.sin(a)-(Y-y)*np.cos(a);sg=lambda d,k:1/(1+np.exp(np.clip(d/k,-40,40)))
            if kind=='cat':   # 掌球と4つの指球、浅い全体の窪み
                d=np.sqrt((u/.92)**2+(v/1.05)**2)-.0185;p=850*sg(d,.0022)
                for uu,vv,r in((0,-.006,.0082),(-.0125,.0055,.0050),(-.0048,.0125,.0052),(.0048,.0125,.0052),(.0125,.0055,.0050)): p=np.maximum(p,4200*sg(np.hypot(u-uu,v-vv)-r,.0011))
                rw=.008
            elif kind=='bird':   # 前3本・後ろ1本の指
                d=np.full(u.shape,9.)
                for an,l in((-34,.021),(0,.026),(34,.021),(180,.015)): r=np.radians(an);dx,dy=np.sin(r),np.cos(r);q=np.clip(u*dx+v*dy,0,l);d=np.minimum(d,np.hypot(u-dx*q,v-dy*q)-.0019*(1-.35*q/l))
                p=560*sg(d,.0010);rw=.005;mvf=.05
            else:   # 羽ばたきで掃いた翼の跡
                d=np.full(u.shape,9.)
                for q_ in(-1,1):
                    for k in range(6): r=np.radians(q_*(48+k*13));dx,dy=np.sin(r),np.cos(r);l0,l1=.045,.105+.012*k-.004*k*k;q=np.clip(u*dx+v*dy,l0,l1);d=np.minimum(d,np.hypot(u-dx*q,v-dy*q)-.0042)
                p=95*sg(d,.0020);rw=.006;mvf=.12;tn=9.
        h=s.h[w].copy();m=s.m[w].copy();rho=m/h;k=np.clip(p/max(float(p.max()),1e-9),0,1);r2=np.maximum(rho,np.minimum(RHO0+1.42*np.sqrt(np.maximum(p,0)),RHOM));s.led['press']+=(m*(r2>rho*1.02)).sum()*s.AC
        mv=m*k*mvf;rim=np.exp(-((d-rw*.8)/rw)**2)*(d>0)*(1+.5*nt.fbm(np.stack(np.broadcast_arrays(X,Y),-1),1/.03,2,seed=5));rim=np.maximum(rim,0);M=mv.sum();q=rim/max(rim.sum(),1e-9)*M;s.led['rim']+=M*s.AC;m2=m-mv
        if kind=='roll': tk=4/3*np.pi*side**3*220./s.AC;f=min(tk/max(float((m2*k).sum()),1e-9),.5);dm=m2*k*f;m2=m2-dm;s.led['ball']=s.led.get('ball',0)+dm.sum()*s.AC   # 転がりながら拾った雪
        s.h[w]=np.maximum(m2/r2+q/RHOR,.004);s.m[w]=m2+q;s.steps+=1
        if kind in('cat','sled','cart'): s.relax(w,tn,dict(cat=20,sled=12,cart=60)[kind])
def shade(h,f):
    import cv2;z=h+0;dy,dx=np.gradient(z,RY,RX);n=np.stack([-dx,-dy,np.ones_like(z)],-1);n/=np.linalg.norm(n,axis=-1,keepdims=True);l=nrm(A3(-.62,.42,.50));s=np.clip(n@l,0,1)/l[2];s=np.clip(s*.62,0,1.0);c=np.array([52,72,118])*(1-s[...,None])+np.array([252,238,214])*s[...,None];im=c.transpose(1,0,2)[:,::-1];im=cv2.resize(np.clip(im,0,255).astype(np.float32),(1120,int(1120*NX/NY)),interpolation=cv2.INTER_AREA).astype(np.uint8)
    from PIL import Image
    for nc in(28,20,14,10):   # 100KB 以下に減色
        Image.fromarray(im).quantize(nc,dither=Image.Dither.NONE).save(f,optimize=True)
        if os.path.getsize(f)<98000: break
    return os.path.getsize(f)
def A3(*v): return np.array(v,float)
def advance(S,t,rng,force=False):
    """降雪と丸まりを進め、風の時間帯は CYC 秒ごとに飛砂を1巡させる"""
    while S.nw<=min(t,W1T): S.snowfall(S.nw);S.wind(rng,S.nw<GUST);S.nw+=CYC
    if force or t-S.t>12: S.snowfall(t)
FINE=('cat','bird','wing','roll')
def simulate(log=print):
    here=os.path.dirname(os.path.abspath(__file__));rng=np.random.default_rng(33);S=Snow().start();S.nw=W0T;E=sorted(old_traffic()+cart()+adults()+gait()+fox_steps(),key=lambda e:e[0]);marks=[0,.25,.5,.75,1.];mi_=0;R=[];mid=None
    small=sorted([e for e in cat_steps()+bird_steps()]+[(WALK_T-(8.8-.3*k)*60,x,y,l,r,'roll') for k,(x,y,l,r) in enumerate(BALLS)],key=lambda e:e[0])
    def snap(q,H=None): f=f'{here}/process_{int(q*100):03d}.png';H=S.h if H is None else H;sz=shade(H,f);R.append((q,S.t,S.steps,S.m.sum()*AC,S.fall,dict(S.led),float(np.median(S.h)),float(S.h.min()),float(S.h.max()),sz));log('足跡',int(q*100),'%',S.steps,'歩',sz)
    def hold():
        nonlocal mid
        if mid is None: import copy;S.snowfall(TF);mid=copy.copy(S);mid.h=S.h.copy();mid.m=S.m.copy();log('細密計算の起点',round(S.t/60,1),'分')
    for e in E:
        while mi_<5 and e[0]>=marks[mi_]*WALK_T and marks[mi_]<1:
            if marks[mi_]*WALK_T>TF: advance(S,TF,rng);hold()
            advance(S,marks[mi_]*WALK_T,rng,True);snap(marks[mi_]);mi_+=1
        if e[0]>TF: advance(S,TF,rng);hold()
        advance(S,e[0],rng);S.step(e,rng)
    advance(S,WALK_T,rng,True)
    # 最前を 4mm 格子で計算し直す: 起点の状態を引き継ぎ、最後の9分の足跡(姫の直近2歩・猫・小鳥・雪玉)を刻む
    ny=int((FY1-Y0)/RY)*FX+1;Fn=Snow(X0,Y0,(NX-1)*FX+1,ny,RX/FX,RY/FX).refine(mid);r2=np.random.default_rng(34)
    for e in sorted(small+[e for e in E if e[0]>TF and e[2]<FY1+.40],key=lambda e:e[0]):
        if e[0]-Fn.t>12: Fn.snowfall(e[0])
        Fn.step(e,r2)
    Fn.snowfall(WALK_T);H=S.h.copy();k=(ny-1)//FX;H[:k-10]=Fn.h[::FX,::FX][:k-10];snap(1.,H)
    bal=lambda s_:(s_.M0+s_.fall-s_.led.get('out',0)-s_.led.get('ball',0),s_.m.sum()*s_.AC);rel=None
    bg=float(np.median(S.h));e0,M=bal(S);e1,Mf=bal(Fn);err=M-e0;from scipy.ndimage import gaussian_filter as gf;q=S.P;kk=(q[...,1]>5)&(q[...,1]<16)&(q[...,0]>.9)&(q[...,0]<1.35);rl=(S.h-gf(S.h,7))[kk];rb=(gf(S.h,7)-gf(S.h,50))[kk];xs_=gx;js=[int((v-Y0)/RY) for v in np.arange(-2.,12,.25)];gd=[float(np.median(S.h[j,(np.abs(np.abs(gx-sled_x(gy[j]))-.31)>.08)&(np.abs(np.abs(gx-sled_x(gy[j]))-.31)<.14)])-S.h[j,np.abs(np.abs(gx-sled_x(gy[j]))-.31)<.02].mean()) for j in js]
    P=['# 足跡と雪面の過程・質量収支(自己計測)','',f'格子 {NX}x{NY}、間隔 {RX*1e3:.1f}x{RY*1e3:.1f} mm、範囲 x {X0}..{X1} m, y {Y0}..{Y1} m。最前 y<{FY1} は最後の {(WALK_T-TF)/60:.1f} 分を {Fn.RX*1e3:.1f} mm 格子({Fn.NX}x{Fn.NY})で計算し直した。初期の雪(今から3時間34分前) 厚さ {(SS.SNOW_D-snow_acc(T0,WALK_T))*100:.2f}cm → 今 {SS.SNOW_D*100:.0f}cm・密度 {RHO0:.0f} kg/m3。','降雪は 今から66分前まで 0.6 cm/h、それ以後 2.5 cm/h。','',
     '## 出来事(古い順)','(時刻は「今」から数えた分。姫が坂下に着いたのが12分前)','1. 64・49・33分前: 大人3人が右側を通る。37分前: 薪の橇を引いた人が右側を上る(2本筋とその間の靴跡)。',f'2. 58分前〜9分半前: 北西の風。雪粒が跳ねて動き({int((W1T-W0T)/CYC)+1} 巡)、風紋が育つ。同時に古い足跡と橇の筋を半ば埋める。','3. 12分前〜今: 姫が坂下から、灯りの前で3回立ち止まりながら登る。子ぎつねが後を追い、y=3〜7 では轍の間の新雪で跳ね回る。','4. 9分半前: 風がやんだ直後、灯油の樽を積んだ荷車が港へ下る。鉄輪が雪を押し退け、深い所で石畳が帯状に出る。姫は y=8 の窓の前で右の轍の外へよけ、そのまま轍の脇を歩いて来た。','5. 9分前〜: 雪玉が転がり、8分前に猫が手前を斜めに横切り、5〜3分前にツグミ3羽が雪をついばんで飛び立つ。','',
     '## 式','- 発生源の場: 歩容(歩幅 約0.42m、踵→爪先の転がり8段)・橇の滑り板・猫の掌球と指球・鳥の指 から、雪面の最大圧力場を作る。','- 荷車: 雪の質量の35〜95%(荷の揺れでむら)を縁へ押し退ける。残った雪の厚さが丸石の頂より薄い所だけ石畳が出る(石は1個ずつ高さ・幅・向きの違う起伏として計算)。','- 圧密: 密度 ρ=ρ0+1.42√p。靴の下の質量の20%(大人の靴は13%、橇は24%)を縁へ押し退け、安息角を超えた分を崩す。爪先の蹴り上げは放物線で飛ばし、着地点へ積む。',f'- 飛砂(西森・大内の漂砂模型): 1巡で厚さ {QW*1e3:.2f}mm の粒が、風下へ L={HOP*100:.1f}cm+{HOPB:.0f}×(まわりとの高低差) だけ跳ぶ。高い所ほど遠くへ跳ぶので凹凸が育ち、匍匐(係数 {CREEP}) がならす。踏み固めた雪は削れにくく、窪みは溜まる一方。北西の手すりの風下にあたる左端(x<-1.4 付近)は風が弱い。',f'- 丸まり: 流束形の拡散 κ={KAPPA:.1e} m2/s(降雪量に比例)。窪みには降雪が多めに積もる。','',
     '## 時刻ごとの記録(12mm 格子)','| 進行 | 時刻 min | 累計歩数(全員) | 雪の総質量 kg | 累積降雪 kg | 圧密された質量 kg | 縁へ押し退け kg | 蹴り上げ kg | 崩れ kg | 裾の擦れ kg | 風で動いた延べ kg | 厚さ中央値 mm | 最小 mm | 最大 mm |','|---|---|---|---|---|---|---|---|---|---|---|---|---|---|']
    for q,t,n,m,f,l,md,mn,mx,_ in R: P.append(f'| {q*100:.0f}% | {t/60:.1f} | {n} | {m:.3f} | {f:.3f} | {l["press"]:.3f} | {l["rim"]:.4f} | {l["kick"]:.4f} | {l["slide"]:.4f} | {l["drag"]:.4f} | {l["wind"]:.1f} | {md*1e3:.1f} | {mn*1e3:.1f} | {mx*1e3:.1f} |')
    P+=['',f'- 質量収支(12mm 格子): 初期+降雪−範囲外 = {e0:.6f} kg、最終 {M:.6f} kg、差 {err:.2e} kg({abs(err)/M*100:.1e} %)。',f'- 質量収支(4mm 格子): 起点+降雪−範囲外−雪玉 = {e1:.6f} kg、最終 {Mf:.6f} kg、差 {Mf-e1:.2e} kg({abs(Mf-e1)/Mf*100:.1e} %)。雪玉が拾った雪 {Fn.led.get("ball",0)*1e3:.1f} g。',f'- 風紋の高さ(x 0.9〜1.35, y 5〜16 の起伏の 3〜97% 幅): {(np.percentile(rl,97)-np.percentile(rl,3))*1e3:.1f} mm。',f'- 吹きだまりの高さ(同じ所、波長 0.3m 以上の成分の 3〜97% 幅): {(np.percentile(rb,97)-np.percentile(rb,3))*1e3:.1f} mm。',f'- 橇の筋の今の深さ(y -2〜12 の中央値): {np.median(gd)*1e3:.1f} mm。',f'- 姫の靴の沈み込み(踏んだ直後の平均): {np.mean(S.sinks)*1e3:.1f} mm(最小 {min(S.sinks)*1e3:.1f}、最大 {max(S.sinks)*1e3:.1f})。','- 図: process_000/025/050/075/100.png(左端が坂下 y=17、右端が手前 y=-3.6。光は北西=街灯の側から)。100% だけ最前を 4mm 計算の結果で差し替えている。','- 近似: 密度と圧力の関係、拡散係数、縁への配分率、跳躍距離とその感度は、見た目と既知の桁に合わせた仮定値(自己申告・未検証)。'];open(here+'/PROCESS.md','w').write('\n'.join(P)+'\n')
    keep=lambda c:not(c[0]>TF and c[1][:,1].mean()<FY1)
    return dict(net=S.net.astype(np.float32),h=S.h.astype(np.float32),rho=(S.m/S.h).astype(np.float32),bg=bg,clumps=[c for c in S.clumps if keep(c)]+Fn.clumps,E=E,err=err,hf=Fn.h.astype(np.float32),rf=(Fn.m/Fn.h).astype(np.float32),small=small)
B=12   # 1区画 = 4mm×12 = 48mm
def surface(d):
    """12mm の計算を3次補間で 4mm へ、最前は 4mm の計算で差し替え。外周 16cm で基準面へ戻す(street との継ぎ目は動かない)"""
    rx,ry=RX/FX,RY/FX;nx,ny=(NX-1)*FX+1,(NY-1)*FX+1;x=X0+rx*np.arange(nx);y=Y0+ry*np.arange(ny);J,I=np.meshgrid(np.arange(ny)/FX,np.arange(nx)/FX,indexing='ij');up=lambda A,o:map_coordinates(A,[J,I],order=o,mode='nearest')
    P=np.stack(np.meshgrid(gx,gy),-1);ini=(SS.SNOW_D-snow_acc(T0,WALK_T))*INI*nt.fbm(P,1/.7,3,seed=61);b0=SS.base(P[...,0],P[...,1]);D=up(d['h'].astype(float)-d['bg']-ini,3);rho=up(d['rho'],1)
    k=len(d['hf']);w=np.clip((k-1-np.arange(k))/(.12/ry),0,1)[:,None];w=w*w*(3-2*w);D[:k]=D[:k]*(1-w)+(d['hf']-d['bg']-up(ini,1)[:k])*w;rho[:k]=rho[:k]*(1-w)+d['rf']*w
    # 轍だけは坂の肩の縁 16cm 手前まで深さを保つ(前は 2.5m かけて浅くなり、そこで轍が途切れて見えた)
    ex=np.minimum(x-X0,X1-x)[None];kr=T._sstep(.42,.26,np.abs(np.abs(x[None]-cart_x(y)[:,None])-CW));ey=np.minimum((y[:,None]-Y0)/.16,(Y1-y[:,None])/(2.5-2.34*kr));f=np.clip(np.minimum(ex/.16,ey),0,1);f=f*f*(3-2*f);D=np.where(y[:,None]>14.5,np.maximum(D,-.066+.026*T._sstep(14.5,16.8,y)[:,None]),D)*f
    # 古さ t(0=新雪 1=締まった古い雪): 踏み固め + 風食で出た所 + 風紋の谷。外周では 0(street の新雪と色もつなぐ)
    comp=.95*np.clip((cv2.dilate(rho.astype(np.float32),np.ones((9,5),np.uint8))-135)/130,0,1)**.8;   # 壁も踏まれて締まるので、底の密度を 1〜2cm 外まで効かせる
    bx_=np.exp(-((x[None]-path_x(y)[:,None])/.17)**4);comp=comp*(1-bx_*(1-np.clip(.40+.16*(y-.6),.40,.90))[:,None])   # 姫の足跡の底は、締まってもまだ新しい雪: 手前ほど明るい
    sc_=np.clip(-up(cv2.GaussianBlur(d['net'],(0,0),1.2),1)/.013-.10,0,1);tr=np.clip(-(D-cv2.GaussianBlur(D.astype(np.float32),(0,0),21))/.006,0,1);t=(1-(1-comp)*(1-.62*sc_)*(1-.30*tr))*f*(1-.45*kr*T._sstep(12.5,16.,y)[:,None])
    X,Y=np.meshgrid(x,y);Zs=up(b0,3)+D;nr=np.abs(np.abs(X-cart_x(Y))-CW)<.30;st,sr=np.full(X.shape,-9.),np.zeros(X.shape);a,b=stones(X[nr],Y[nr]);st[nr]=a-.045*T._sstep(12.,15.5,Y[nr])   # 坂の肩へ向けて丸石は雪に沈む
    sr[nr]=b;dp=d['bg']+up(ini,1);fx_=np.clip(ex/.16,0,1);cob=nr&(fx_>.97)&(y[:,None]<15.6)&(y[:,None]>Y0+.16)&(st>(Zs-up(b0,3))/np.maximum(f,.02)+dp+.0004);st=up(b0,3)-dp*f+st;Zo=np.where(cob,st,Zs)
    # 石と雪は別々のなめらかな曲面にして、境はその交わりに任せる(前は1枚の格子で高さと材質を切り替えていて、境が格子の三角の歯になった)
    ids,I_,J_=stone_ids(X,Y);key=(I_+4096)*65536+J_+32768;kk,cnt=np.unique(key[cob],return_counts=True);keep=kk[cnt>=9];out=cob&np.isin(key,keep)   # 1.4cm2 未満しか出ない石は雪の下のまま
    dist=cv2.distanceTransform((~out).astype(np.uint8),cv2.DIST_L2,5)*(rx+ry)/2;w=T._sstep(.029,.014,dist);band=dist<.06
    Zg=Zs-(up(b0,3)-dp*f);Zg=cv2.GaussianBlur(Zg.astype(np.float32),(0,0),2.2).astype(float)+(up(b0,3)-dp*f);Zn=Zs*(1-w)+Zg*w;assert np.abs(Zn-Zs)[dist>.03].max()==0
    fl=up(b0,3)-dp*f;return x,y,Zn,D,rho,t,out,dict(Zo=Zo,Zs=Zs,Zn=Zn,floor=fl,keys=keep,gap=np.where(out,st-Zn,-1.),dist=dist)
def stone_ids(X,Y):
    """点が属する石の番号 (列 i, 段 j)"""
    j=np.floor((Y-.05*np.sin(X*1.1))/.158);i=np.floor(X/.118-.5*(j%2));return None,i.astype(int),j.astype(int)
def stone_mesh(mb,x,y,q,log=print):
    """雪から顔を出す石を1個ずつ、石の形に沿った極座標の網で作る。高さは stones() と同じ式。裾は雪の下まで続く"""
    h=lambda a,b:(lambda v:v-np.floor(v))(np.sin(a*127.1+b*311.7)*43758.5453);fz=lambda X,Y:map_coordinates(q['floor'],[(Y-Y0)/(y[1]-y[0]),(X-X0)/(x[1]-x[0])],order=1,mode='nearest');n=0
    I=q['keys']//65536-4096;J=q['keys']%65536-32768;yc=(J+.5)*.158
    for a_,b_,nr_,nf in((-9.,1.4,9,36),(1.4,4.4,8,26),(4.4,99.,6,18)):
        k=(yc>=a_)&(yc<b_)
        if not k.any(): continue
        i,j=I[k][:,None,None].astype(float),J[k][:,None,None].astype(float);r1,r2,r3,r4=[h(i+17*c,j+5*c) for c in range(4)];ro=np.concatenate([[.30],1-(1-.30)*(1-np.linspace(0,1,nr_)[1:])**1.7])[None,:,None];ph=np.linspace(0,2*np.pi,nf,endpoint=False)[None,None,:]
        c,s_=np.cos(ph),np.sin(ph);m=(np.abs(c)**3.2+np.abs(s_)**3.2)**(-1/3.2);a,b=ro*m*c,ro*m*s_
        def pos(a,b,ro):
            t=(r1-.5)*.14;a0=a*np.cos(t)+b*np.sin(t);b0=-a*np.sin(t)+b*np.cos(t);u=a0*(.90+.08*r2)/2+i+.5+.05*(r1-.5);X=(u+.5*(j%2))*.118;Yy=(b0*(.90+.08*r4)/2+j+.5+.05*(r3-.5))*.158+.05*np.sin(1.1*X)
            st=.0165+.010*(r2-.5)-.034*(1-np.clip(1-ro**4.2,0,1)**.5)+.004*(r3-.5)*a+.004*(r4-.5)*b;return np.stack([X,Yy,fz(X,Yy)+st-.045*T._sstep(12.,15.5,Yy)],-1)
        P=pos(a,b,ro+0*ph);C=pos(np.zeros_like(r1),np.zeros_like(r1),np.zeros_like(r1));K=len(P);nv=nr_*nf+1;V=np.concatenate([P.reshape(K,-1,3),C.reshape(K,1,3)],1);g=np.arange(nr_*nf).reshape(nr_,nf);g1=np.roll(g,-1,1)
        F=np.concatenate([np.stack([g[:-1],g[1:],g1[1:]],-1).reshape(-1,3),np.stack([g[:-1],g1[1:],g1[:-1]],-1).reshape(-1,3),np.stack([0*g[0]+nr_*nf,g[0],g1[0]],-1)]);F=(F[None]+np.arange(K)[:,None,None]*nv).reshape(-1,3);V=V.reshape(-1,3)
        dz=V[:,2]-map_coordinates(q['Zn'],[(V[:,1]-Y0)/(y[1]-y[0]),(V[:,0]-X0)/(x[1]-x[0])],order=1,mode='nearest');kp=dz[F].max(1)>-.004;R4=np.repeat(r4.ravel(),len(F)//K);N=smooth_normals_fast(V,F)   # 雪の下 4mm より深い所は省く
        mb.raw(V,F[kp],'princess_cob',uv=V[:,:2],N=N,r=R4[kp]);n+=int(kp.sum())
    log('雪から出た石',len(I),'三角',n)
def stones(X,Y):
    """丸石の頂の形: 街路区画と同じ大きさ(11.8×15.8cm)の千鳥の列。戻り値 = 床からの高さ, 石ごとの乱数"""
    h=lambda a,b:(lambda v:v-np.floor(v))(np.sin(a*127.1+b*311.7)*43758.5453);pu,py=.118,.158;Y1_=Y-.05*np.sin(X*1.1);j=np.floor(Y1_/py);u=X/pu-.5*(j%2);i=np.floor(u);r1,r2,r3,r4=[h(i+17*k,j+5*k) for k in range(4)]
    a=(u-i-.5-.05*(r1-.5))*2/(.90+.08*r2);b=(Y1_/py-j-.5-.05*(r3-.5))*2/(.90+.08*r4);t=(r1-.5)*.14;a,b=a*np.cos(t)-b*np.sin(t),a*np.sin(t)+b*np.cos(t);q=(np.abs(a)**3.2+np.abs(b)**3.2)**(1/3.2);dome=np.clip(1-q**4.2,0,1)**.5
    return .0165+.010*(r2-.5)-.034*(1-dome)+.004*(r3-.5)*a+.004*(r4-.5)*b,r4
def _lin(A,s):
    w=np.arange(s)/s;q=(A[:-1,None]*(1-w)[None,:,None]+A[1:,None]*w[None,:,None]).reshape(-1,A.shape[1]);A=np.concatenate([q,A[-1:]]);q=(A[:,:-1,None]*(1-w)+A[:,1:,None]*w).reshape(len(A),-1);return np.concatenate([q,A[:,-1:]],1)
def snow_mesh(mb,d,tol=.000168,log=print):
    """48mm 区画ごとに 4/8/16/48mm の刻みを選ぶ適応網目。補間誤差が 許容=tol×カメラ距離 を超えない最も粗い刻み。隣と刻みが違う辺は粗い側の直線に合わせ、隙間を作らない"""
    x,y,Z,D,rho,tt,nr,SQ=surface(d);ny,nx=Z.shape;by,bx=(ny-1)//B,(nx-1)//B;st=np.ones((by,bx),int);yc=y[B//2::B][:by][:,None];xc=x[B//2::B][:bx][None];T_=tol*np.maximum(np.hypot(xc-.35,yc+5.3),3.)*(1+2.*(yc<-2.75))
    for s in(2,4,12):
        E=np.abs(_lin(Z[::s,::s],s)-Z);m=np.zeros((by,bx))
        for a in range(B): m=np.maximum(m,np.maximum.reduceat(E[a:a+(by-1)*B+1:B],np.arange(0,bx*B,B),axis=1)[:,:bx])
        st=np.where((m<T_)&(st==(1 if s==2 else 2 if s==4 else 4)),s,st)
    # 石のきわの雪は 8mm(手前)・16mm(奥) の刻み
    kb=np.zeros((by,bx),bool);nr=SQ['dist']<.012;gap=SQ['gap'];GG=[]
    for a in range(0,B,3):
        for c in range(0,B,3): kb|=nr[a:a+(by-1)*B+1:B,c:c+(bx-1)*B+1:B]
    st=np.where(kb,np.where(yc<4.5,2,4),st)
    gy_,gx_=np.gradient(Z,y[1]-y[0],x[1]-x[0]);Nn=np.stack([-gx_,-gy_,np.ones_like(Z)],-1).astype(np.float32);Nn/=np.linalg.norm(Nn,axis=-1,keepdims=True);pad=np.pad(st,1,mode='edge');VV,NN,FF,RR=[],[],[],[];off=0
    for s in(1,2,4,12):
        bj,bi=np.nonzero(st==s)
        if len(bj)==0: continue
        n=B//s;a=np.arange(n+1)*s;jj=(bj[:,None,None]*B+a[None,:,None]);ii=(bi[:,None,None]*B+a[None,None,:]);jj,ii=np.broadcast_arrays(jj,ii);z=Z[jj,ii].copy();nn=Nn[jj,ii].copy()
        for dj,di,ax,ix in((-1,0,'i',0),(1,0,'i',n),(0,-1,'j',0),(0,1,'j',n)):
            sn=pad[bj+1+dj,bi+1+di]
            for t in(2,4,12):
                if t<=s: continue
                q=np.flatnonzero(sn==t)
                if len(q)==0: continue
                r=t//s;c0=np.arange(n+1)//r*r;c1=np.minimum(c0+r,n);w=(np.arange(n+1)-c0)/r
                if ax=='i': z[q,ix]=z[q][:,ix][:,c0]*(1-w)+z[q][:,ix][:,c1]*w;nn[q,ix]=nn[q][:,ix][:,c0]*(1-w)[None,:,None]+nn[q][:,ix][:,c1]*w[None,:,None]
                else: z[q,:,ix]=z[q][:,:,ix][:,c0]*(1-w)+z[q][:,:,ix][:,c1]*w;nn[q,:,ix]=nn[q][:,:,ix][:,c0]*(1-w)[None,:,None]+nn[q][:,:,ix][:,c1]*w[None,:,None]
        I=np.arange((n+1)**2).reshape(n+1,n+1);Q=np.stack([I[:-1,:-1],I[:-1,1:],I[1:,1:],I[1:,:-1]],-1).reshape(-1,4);F=np.concatenate([Q[:,[0,1,2]],Q[:,[0,2,3]]]);F=(F[None]+np.arange(len(bj))[:,None,None]*(n+1)**2).reshape(-1,3);V=np.stack([x[ii],y[jj],z],-1).reshape(-1,3);GG.append(gap[jj,ii].reshape(-1)[F].min(1));VV.append(V);NN.append(nn.reshape(-1,3));RR.append(tt[jj,ii].reshape(-1)[F].mean(1));FF.append(F+off);off+=len(V)
    V=np.concatenate(VV);F=np.concatenate(FF);r=np.concatenate(RR);lv=np.floor(r*8+np.random.default_rng(4).random(len(r))*.9+.05).astype(int).clip(0,8);kp=np.concatenate(GG)<.006;F,lv=F[kp],lv[kp];log('石の下で省いた雪の三角',int((~kp).sum()))
    mb.raw(V,F,'snow_fine',uv=V[:,:2],N=nrm(np.concatenate(NN)),r=.5)
    for i in range(8): mb.M[-1][lv==i+1]=mb._mat(f'princess_firn{i}')
    log('網目の区画数',{s:int((st==s).sum()) for s in(1,2,4,12)},'三角',len(F))
    # 外側へ3cm重ねる帯
    xs=np.linspace(X0,X1,95);ys=np.linspace(Y0,Y1,430);W=.034
    for (px,py,ox,oy) in((xs,0*xs+Y0,0,-W),(xs,0*xs+Y1,0,W),(0*ys+X0,ys,-W,0),(0*ys+X1,ys,W,0)): G=np.stack([np.stack([px+ox*k,py+oy*k,SS.base(px+ox*k,py+oy*k)-.0010*k],-1) for k in(0,1.)],0);n_=np.cross(G[1,0]-G[0,0],G[0,1]-G[0,0]);mb.grid(G if n_[2]>0 else G[::-1],'snow_fine',UV=(G if n_[2]>0 else G[::-1])[...,:2],r=.5)
    rl=D-cv2.GaussianBlur(D.astype(np.float32),(0,0),36);f=lambda A:(lambda x_,y_:map_coordinates(A,[np.atleast_1d((np.asarray(y_)-Y0)/(RY/FX)),np.atleast_1d((np.asarray(x_)-X0)/(RX/FX))],order=1,mode='nearest').squeeze());stone_mesh(mb,x,y,SQ,log);return f(SQ['Zo']),f(rl)   # 粒と小物の置き場所は前と同じ高さの場で決める
def litter(mb,zf,rf,rng):
    """最前の粒立ち: 風で転がってきた氷の粒(風紋の谷と風下側に溜まる)、小さな雪塊と雪玉、松葉、小枝"""
    import trimesh;ic=trimesh.creation.icosphere(subdivisions=2);oc=np.array([[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1.]]);of=np.array([[0,2,4],[2,1,4],[1,3,4],[3,0,4],[2,0,5],[1,2,5],[3,1,5],[0,3,5]])
    n=60000;x=rng.uniform(X0+.08,X1-.08,n);y=-2.75+4.6*rng.random(n)**1.7;r=rf(x,y);dn=np.exp(-np.maximum(r+.0015,0)/.0016)*(.25+.9*np.clip(.5+nt.fbm(np.stack([x,y],-1),1/.45,3,seed=91),0,1));k=np.flatnonzero(rng.random(n)<dn)[:5000];a=.0005+.0010*rng.random(len(k))**1.8
    def quat(m): q=rng.normal(size=(m,4));q/=np.linalg.norm(q,axis=1,keepdims=True);a_,b,c,d=q.T;return np.stack([1-2*(c*c+d*d),2*(b*c-a_*d),2*(b*d+a_*c),2*(b*c+a_*d),1-2*(b*b+d*d),2*(c*d-a_*b),2*(b*d-a_*c),2*(c*d+a_*b),1-2*(b*b+c*c)],-1).reshape(-1,3,3)
    v=np.einsum('nij,nvj->nvi',quat(len(k)),oc[None]*(a[:,None,None]*rng.uniform(.65,1.25,(len(k),1,3))))+np.stack([x[k],y[k],zf(x[k],y[k])+a*.45],-1)[:,None];mb.raw(v.reshape(-1,3),(of[None]+np.arange(len(k))[:,None,None]*6).reshape(-1,3),'princess_grain',smooth=False,r=.5)
    def lump(px,py,rr,sink,amp,seed): w=np.asarray(ic.vertices);w=w*(1+amp*nt.fbm(w,1.1,3,seed=seed))[:,None]*rr*rng.uniform(.9,1.1,3);mb.raw(w+[px,py,float(zf(px,py))+rr*sink],np.asarray(ic.faces),'snow_fine',r=.5)
    for i,(px,py,l,rr) in enumerate(BALLS): lump(px,py,rr,.55,.13,i)
    for i in range(46): px,py=rng.uniform(X0+.2,X1-.2),-2.6+3.2*rng.random()**1.4;lump(px,py,.0028+.0075*rng.random()**2.4,.45,.34,30+i)
    # 松葉: 2本ひと組。左手前に多い(手すりの枝飾りから落ちた)
    for i in range(34):
        px,py=(rng.normal(-1.05,.55),rng.normal(-1.55,.50)) if i<24 else (rng.uniform(-1.6,2.3),rng.uniform(-2.2,.4))
        if not(X0+.1<px<X1-.1 and Y0+.3<py<.8): continue
        h=rng.uniform(0,2*np.pi);L=rng.uniform(.038,.060)
        for q in(-1,1): t=np.linspace(0,1,6);an=h+q*(.05+.16*t);X_=px+L*t*np.cos(an);Y_=py+L*t*np.sin(an);Z_=zf(X_,Y_)+.0007+.0030*np.sin(np.pi*t)*rng.random();mb.tube(np.stack([X_,Y_,Z_],-1),.00062*np.array([1,1,1,.95,.8,.35]),'fir',n=4)
    # 落ちた小枝2本(赤い実は監査3回目で全部外した: 雪の上の赤い点が血の滴に見えるおそれがあるため)
    for px,py,h in((-.74,-1.30,.5),(1.36,-1.12,2.4)):
        z0=float(zf(px,py))+.006;d=A3(np.cos(h),np.sin(h),.04);t=np.linspace(0,1,7)[:,None];S_=A3(px,py,z0)+d*.085*t+A3(0,0,.010)*np.sin(np.pi*t);mb.tube(S_,.0013*np.linspace(1,.6,7),'wood_dark',n=5)
        for q in range(6): b=S_[2+q%5];e=b+A3(np.cos(h+(-1)**q*1.1),np.sin(h+(-1)**q*1.1),0)*rng.uniform(.012,.022);e[2]=float(zf(e[0],e[1]))+.0045;mb.tube(np.stack([b,(b+e)/2+A3(0,0,.004),e]),.0005,'wood_dark',n=4)
def map_z(Z): return lambda x,y:map_coordinates(Z,[np.atleast_1d((np.asarray(y)-Y0)/RY),np.atleast_1d((np.asarray(x)-X0)/RX)],order=1,mode='nearest').squeeze()
def clump_mesh(mb,d,zf,rng):
    import trimesh;base=[trimesh.creation.icosphere(subdivisions=1),trimesh.creation.icosphere(subdivisions=0)];VV=[[],[]];n=[0,0];FF=[[],[]]
    def put(p,r,lod):
        b=base[lod];v=np.asarray(b.vertices);v=v*(1+.22*rng.normal(size=(len(v),1)))*r*rng.uniform(.75,1.2,3);VV[lod].append(v+p);FF[lod].append(np.asarray(b.faces)+n[lod]);n[lod]+=len(v)
    for t,P,r in d['clumps']:
        if t<0: continue
        bury=snow_acc(t,WALK_T)
        for p,q in zip(P,r):
            if not(X0+.05<p[0]<X1-.05 and Y0+.05<p[1]<Y1-.05): continue
            top=2*q*.95-bury
            if top<.0015 or (p[1]>3 and q<.0024): continue   # 遠い所の小粒は画素より小さい
            put(A3(p[0],p[1],float(zf(p[0],p[1]))+q*.55-bury*.6),q,0 if p[1]<3 else 1)
    # いま宙にある粒: 後ろ足の爪先が蹴った 0.12〜0.2 秒後
    for i in range(150):
        r=.0009+.0030*rng.random()**2.5;v=rng.uniform(.4,1.7);el=np.radians(rng.uniform(20,75));az=np.radians(-90)+rng.normal(0,.7);t=rng.uniform(.04,.26);p=A3(.57,.13,0)+A3(0,0,float(zf(.57,.13))+.03)+A3(v*np.cos(el)*np.cos(az),v*np.cos(el)*np.sin(az),v*np.sin(el))*t-A3(0,0,4.9*t*t)
        if p[2]>zf(p[0],p[1])+r: put(p,r,0)
    for l in(0,1):
        if VV[l]: mb.raw(np.concatenate(VV[l]),np.concatenate(FF[l]),'snow_fine',r=.5)
def add(o,cached,log):
    d=cached('tracks',lambda:simulate(log));mb=MB(9);zf,rf=snow_mesh(mb,d,log=log);n0=sum(map(len,mb.F));clump_mesh(mb,d,zf,np.random.default_rng(2));n1=sum(map(len,mb.F));litter(mb,zf,rf,np.random.default_rng(3));import trail;trail.add(mb,log,zf);o.mesh('snow',mb);log('雪面',n0,'蹴った粒',n1-n0,'最前の粒と小物',sum(map(len,mb.F))-n1);return zf
if __name__=='__main__': simulate()
