"""家並みの外と隙間を意味のある地面で埋める: 連続した石垣(切れ目は門と家の前だけ)、畑・果樹・積み藁の区画、踏み跡の小道。"""
from field import *
from core.mb import *
from core import native as nt
import layout as LY
def rest(line,step):
    line=np.asarray(line,float);L=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(line[:,:2],axis=0),axis=1))]);n=max(int(round(L[-1]/step)),2);t=np.linspace(0,L[-1],n+1);return np.stack([np.interp(t,L,line[:,k]) for k in range(line.shape[1])],-1)
def nor(p): t=nrm(np.gradient(p[:,:2],axis=0));return np.stack([-t[:,1],t[:,0]],-1)
class Ground:
    """描画される地面(遠い帯は1.8m格子)と同じ粗さで高さを返す。細い帯が埋もれたり浮いたりするのを防ぐ"""
    def __init__(s,F):
        s.F=F;s.gx=np.arange(-420.,420.9,1.8);s.gy=np.arange(-160.,960.9,1.8);s.gy=s.gy[s.gy<664];X,Y=np.meshgrid(s.gx,s.gy);s.Z=F.H(X,Y)
    def __call__(s,x,y):
        x=np.asarray(x,float);y=np.asarray(y,float);a=s.F.H(x,y);k=(x>-149)&(x<129)&(y>-69)&(y<221);b=map_coordinates(s.Z,[(np.atleast_1d(y)+160)/1.8,(np.atleast_1d(x)+420)/1.8],order=1,mode='nearest').reshape(x.shape);return np.where(k,a,b)
def runs(ok,n0):
    i=np.flatnonzero(np.diff(np.concatenate([[0],ok.astype(int),[0]])));return [(a,b) for a,b in zip(i[::2],i[1::2]) if b-a>=n0]
def bank(m,w,nn,H,h,t,seed):
    """石垣の両脇の吹きだまり: 石の見える高さを所々で変える"""
    for sg in(-1,1):
        f=np.clip(.52+.75*nt.fbm(np.stack([w[:,0]*.22+seed,w[:,1]*.22+sg*5],-1),1.,2,seed=71),.12,.92)*np.maximum(h,0);c=[(t-.03,f+.02),(t+.12,f*.95),(t+.45,f*.45),(t+1.2,f*0-.07)];V=np.stack([np.stack([w[:,0]+sg*nn[:,0]*u,w[:,1]+sg*nn[:,1]*u,H+z],-1) for u,z in c],1);m.grid(V[:,::-1] if sg>0 else V,'snow_fine')
def walls(o,F,occ,R,rng):
    """道端の石垣: つながった帯。高さはゆっくり変わり、低い所は雪に埋もれ、所々崩れる。戻り: 総延長m"""
    m=MB(61);tot=0.;PO=[]
    for ri,(d,q) in enumerate(R):
        n=nor(q);cx,cy=q[len(q)//2][:2]
        for sd in(-1,1):
            p=q[:,:2]+n*sd*(3.35+.35*nt.fbm(q[:,:2],1/9.,2,seed=ri*2+sd+5))[:,None];sec=np.array([LY.sector(*x) for x in p[::20]]).repeat(20)[:len(p)];keep=nt.fbm(p,1/26.,2,seed=400+ri+sd)
            th=np.select([sec=='T1',sec=='T2',sec=='T5',sec=='T4'],[-.35,-.30,.02,.06],.22)+(.10 if d>150 else 0)
            ok=(keep>th)&allowed(p[:,0],p[:,1],.4)&np.array([not occ.pt(x,y,1|2|4|8) for x,y in p]);s=int(rng.integers(12,60))
            while s<len(ok): g=int(rng.integers(4,8));ok[s:s+g]=False;PO+=[(p[k],q[k,2]) for k in(s-1,min(s+g,len(ok)-1)) if 0<=k<len(ok) and ok[k]];s+=int(rng.integers(22,75))
            for a,b in runs(ok,8):
                w=rest(p[a:b],1.1);nn=nor(w);H=F.H(w[:,0],w[:,1]);h=.62+.42*nt.fbm(w,1/7.,3,seed=77+ri);h=np.clip(h,.18,1.05);e_=np.minimum(np.arange(len(w)),np.arange(len(w))[::-1]);h=np.minimum(h,-.06+.24*e_);t=.19+.03*rng.random();N=len(w)
                off=[(-t-.05,-.9),(-t,None),(t,None),(t+.05,-.9)];V=np.stack([np.stack([w[:,0]+nn[:,0]*u,w[:,1]+nn[:,1]*u,H+(h if z is None else z)],-1) for u,z in off],1)
                mm=MB(61+a+ri)
                for k in range(3): mm.grid(V[:,[k+1,k]],'rubble',smooth=False,r=float(rng.random()))
                sn=(.10+.14*np.clip(nt.fbm(w,1/3.,2,seed=9+ri)+.6,0,1.3))[:,None];pr=[(-t-.17,-.10,0),(-t-.13,.35,1),(0,1.,1),(t+.13,.35,1),(t+.17,-.10,0)];V=np.stack([np.stack([w[:,0]+nn[:,0]*u,w[:,1]+nn[:,1]*u,H+h+sn[:,0]*c+(-.05 if z==0 else 0)],-1) for u,c,z in pr],1);mm.grid(V[:,::-1],'snow_fine')
                [occ.add(quad_along(w[k],w[min(k+4,N-1)],.3),16) for k in range(0,N-1,4)]
                if b-a<24: continue   # 9.6m より短い切れ端は建てない(俯瞰で黒い棒に見える)
                m.add(mm);bank(m,w,nn,H,h,t,ri*7+sd+a);tot+=(b-a)*.4
    o.mesh('walls',m);return round(tot)
def border(m,p,G,kind,seed):
    """囲いの一辺(折れ線 p): 石垣 / 生け垣 / 二段の柵。どれも切れ目なくつながる"""
    w=rest(p,1.7);n=nor(w);z=G(w[:,0],w[:,1]);N=len(w);nz=nt.fbm(w/2.3,1.,2,seed=seed)
    if kind=='fence':
        q=rest(p,2.5);zq=G(q[:,0],q[:,1]);[m.box((x,y,zz+.34),(.12,.12,1.5),'wood_dark') for (x,y),zz in zip(q[:,:2],zq)];[m.box((x,y,zz+1.12),(.19,.19,.09),'snow_fine') for (x,y),zz in zip(q[:,:2],zq)]
        for e in(.52,.90): m.tube(np.stack([w[:,0],w[:,1],z+e],-1),.042,'wood_dark',n=3);m.sweep(np.stack([w[:,0],w[:,1],z+e+.065],-1),[(-.045,-.02),(.045,-.02),(0,.045)],'snow_fine')
        h=np.full(N,.42)*np.clip(.8+nz,.2,1.3);V=np.stack([np.stack([w[:,0]+n[:,0]*u,w[:,1]+n[:,1]*u,z+e*h-(.07 if e==0 else 0)],-1) for u,e in((-.95,0),(-.4,.55),(0,1.),(.4,.55),(.95,0))],1);m.grid(V[:,::-1],'snow_fine');return
    t,h,mt=(.20,.62+.25*nz,'rubble') if kind=='wall' else (.36,1.0+.25*nz,'town_hedge')
    V=np.stack([np.stack([w[:,0]+n[:,0]*u,w[:,1]+n[:,1]*u,z+(h if e else -.6)],-1) for u,e in((-t-.04,0),(-t,1),(t,1),(t+.04,0))],1)
    for k in range(3): m.grid(V[:,[k+1,k]],mt,smooth=False,r=.3+.1*k)
    V=np.stack([np.stack([w[:,0]+n[:,0]*u,w[:,1]+n[:,1]*u,z+h+e],-1) for u,e in((-t-.12,-.12),(-t-.05,.10),(0,.22),(t+.05,.10),(t+.12,-.12))],1);m.grid(V[:,::-1],'snow_fine');bank(m,w,n,z,h,t,seed)
def gate(m,G,a,b,open_=70.):
    """門: 太い柱二本と、内へ開いた板戸"""
    za,zb=float(G(a[0],a[1])),float(G(b[0],b[1]));d=nrm(b-a);L=np.linalg.norm(b-a)
    for q,z in((a,za),(b,zb)): m.box((*q,z+.45),(.24,.24,1.9),'wood_dark');m.sphere((*q,z+1.44),(.19,.19,.10),'snow_fine',8,5)
    c,s_=np.cos(np.radians(open_)),np.sin(np.radians(open_));e=np.array([d[0]*c-d[1]*s_,d[0]*s_+d[1]*c])*L*.94
    for h in(.35,.70,1.05): m.cyl((*a,za+h),(*(a+e),za+h),.045,'wood_mid',n=5)
    m.cyl((*a,za+.35),(*(a+e),za+1.05),.04,'wood_mid',n=5);m.box((*(a+e),za+.70),(.09,.09,.95),'wood_mid')
def _plots_v1(F,occ,rng):
    """前回の区画割りの空回し。乱数列を前回と同じ所まで進めるためだけに使う(町中の木や人の配置を変えない)。何も置かない"""
    put=lambda *a,**k:False
    from collections import Counter
    c=Counter();rows=[]
    X=[(rng.uniform(-430,-150),rng.uniform(-150,215)) for _ in range(700)]+[(rng.uniform(150,412),rng.uniform(-60,640)) for _ in range(2000)]+[(rng.uniform(-250,250),rng.uniform(-150,-14)) for _ in range(800)]
    for x,y in X:
        if not allowed(x,y,2.): continue
        d=float(T.coast_dist(x,y))
        if d>300: continue
        g=np.array([T.coast_dist(x+3,y)-T.coast_dist(x-3,y),T.coast_dist(x,y+3)-T.coast_dist(x,y-3)],float);a=float(np.degrees(np.arctan2(g[1],g[0])))+90+rng.choice([0,0,0,18,-22])+rng.normal(0,5);w,l=rng.uniform(8,24),rng.uniform(7,15);f=LY.fbox(x,y,a,(-w/2,w/2,-l/2,l/2))
        if not allowed(f[:,0],f[:,1],.6).all() or not occ.free(f): continue
        ty=['畑','果樹','藁','畑','菜園','牧'][int(rng.integers(6))];c[ty]+=1;occ.add(LY.fbox(x,y,a,(-w/2+.4,w/2-.4,-l/2+.4,l/2-.4)),32);A=np.radians(a);Rm=np.array([[np.cos(A),-np.sin(A)],[np.sin(A),np.cos(A)]]);W=lambda u,v:np.array([x,y])+Rm@np.array([u,v]);free=255-32
        bd=['fence_r','hedge','fence_r','bare_3',None][int(rng.integers(5))]
        if bd:
            st=3.4 if bd=='fence_r' else 3.0 if bd=='hedge' else 4.6;op=int(rng.integers(4))
            for e,(L_,fx) in enumerate(((w,lambda t:(t,-l/2)),(l,lambda t:(w/2,t)),(w,lambda t:(t,l/2)),(l,lambda t:(-w/2,t)))):
                if e==op and bd!='bare_3': continue
                k=int(L_/st)
                for i in range(k): put(bd,*W(*fx(-L_/2+(i+.5)*L_/k)),a+90*(e%2),.05,1. if bd!='bare_3' else rng.uniform(.55,.8),16,4|2|1)
        if ty in('畑','菜園'):
            sp=1.25 if ty=='畑' else 1.7
            for v in np.arange(-l/2+1.1,l/2-.9,sp): rows.append((np.array([W(-w/2+1.,v),W(w/2-1.,v)]),.34 if ty=='畑' else .5,.17 if ty=='畑' else .26))
            if ty=='菜園': [put(['hives','barrels_a','bench','well'][int(rng.integers(4))],*W(rng.uniform(-w/3,w/3),l/2-1.2),a+180,.0,1.,16,free) for _ in range(2)]
        elif ty=='果樹':
            for i,u in enumerate(np.arange(-w/2+2,w/2-1.4,3.9)): [put(['bare_3','bare_0'][int(rng.random()<.3)],*W(u,v+(i%2)*1.6),rng.uniform(0,360),-.3,rng.uniform(.55,.85),16,free) for v in np.arange(-l/2+2,l/2-1.8,3.6)]
        elif ty=='藁': [put('hay',*W(u,rng.normal(0,.5)),rng.uniform(0,360),-.2,rng.uniform(.7,1.05),16,free) for u in np.arange(-w/2+2.4,w/2-1.8,4.6)];put(['sled_a','sled_b'][int(rng.integers(2))],*W(rng.uniform(-w/4,w/4),-l/2+1.6),a+rng.normal(90,20),0.,1.,16,free)
        else: [put('goat',*W(rng.uniform(-w/2+1,w/2-1),rng.uniform(-l/2+1,l/2-1)),rng.uniform(0,360),0.,1.,16,free) for _ in range(int(rng.integers(2,6)))];put('shed_b' if rng.random()<.5 else 'hay',*W(w/2-2.6,l/2-2.2),a,.0,1.,16,free);rows.append((np.array([W(w*.32*np.cos(t)*(1+.15*np.sin(3*t)),l*.30*np.sin(t)) for t in np.linspace(0,2*np.pi,22)]),-1,0))
def plots(o,F,occ,put,rng,R=()):
    """畑と果樹園: 道に接した地所ごとに、閉じた囲い(門は一つ)を作り、中を1〜3枚に割る。隣の地所とは境を共有する。戻り: 種類ごとの数"""
    from collections import Counter
    G=Ground(F);c=Counter();rows=[];m=MB(63);X=[]
    for ri,(d,q) in enumerate(R):   # 道沿い
        L=len(q);g=nrm(np.gradient(q[:,:2],axis=0))
        for i in range(12,L-12,18):
            if LY.sector(*q[i][:2]) not in('T4','T5','T6'): continue
            for sd in(-1,1): X.append((q[i][0],q[i][1],float(np.degrees(np.arctan2(g[i][1],g[i][0])))+(180 if sd<0 else 0),1))   # 局所+Vが道から離れる向き
    X=[X[i] for i in rng.permutation(len(X))]
    def block(px,py,a,far,w,l,near):
        A=np.radians(a);Rm=np.array([[np.cos(A),-np.sin(A)],[np.sin(A),np.cos(A)]]);o_=np.array([px,py])+Rm@np.array([0,near]);W=lambda u,v:o_+Rm@np.array([u,v]);f=np.array([W(-w/2-.5,-.3),W(w/2+.5,-.3),W(w/2+.5,l+.5),W(-w/2-.5,l+.5)])
        if not allowed(f[:,0],f[:,1],.8).all() or max(T.coast_dist(*x) for x in f)>300 or not occ.free(f): return None
        return W
    todo=[(x,y,a,0,rng.uniform(17,46),rng.uniform(13,23),4.3) for x,y,a,_ in X]+[(rng.uniform(-430,-150),rng.uniform(-150,215),rng.uniform(0,360),2,rng.uniform(12,24),rng.uniform(10,16),0.) for _ in range(260)]+[(rng.uniform(-250,250),rng.uniform(-150,-14),rng.uniform(0,360),2,rng.uniform(12,24),rng.uniform(10,16),0.) for _ in range(300)];k=0
    while todo:
        x,y,a,lv,w,l,near=todo.pop(0)
        for sc in(1.,.72,.52):
            W=block(x,y,a,0,w*sc,l*max(sc,.7),near)
            if W is not None: w*=sc;l*=max(sc,.7);break
        else: continue
        if w<9: continue
        k+=1;f=np.array([W(-w/2,0),W(w/2,0),W(w/2,l),W(-w/2,l)]);occ.add(f,32);free=255-32;bk=['wall','wall','fence','hedge','fence'][int(rng.integers(5))];n=1 if w<17 else 2 if w<30 else 3;cut=np.concatenate([[-w/2],np.sort(-w/2+w*(np.arange(1,n)/n+rng.uniform(-.07,.07,n-1))),[w/2]]);gu=float(rng.uniform(cut[0]+3.2,cut[1]-3.2)) if cut[1]-cut[0]>7 else 0.
        P=[W(gu+1.5,0),W(w/2,0),W(w/2,l),W(-w/2,l),W(-w/2,0),W(gu-1.5,0)];
        for p,q in zip(P[:-1],P[1:]): border(m,np.array([p,q]),G,bk,k*5) if np.linalg.norm(q-p)>1.2 else None
        gate(m,G,P[-1],P[0]);[border(m,np.array([W(u,0),W(u,l)]),G,'fence' if bk=='fence' or rng.random()<.5 else bk,k*5+3) for u in cut[1:-1]]
        for u0,u1 in zip(cut[:-1],cut[1:]):
            ww=u1-u0;uc=(u0+u1)/2;ty=['畑','果樹','藁','畑','菜園','牧'][int(rng.integers(6))];c[ty]+=1;U=lambda u,v:W(uc+u,l/2+v)
            if ty in('畑','菜園'):
                sp=1.25 if ty=='畑' else 1.7
                for v in np.arange(-l/2+1.8,l/2-1.6,sp): rows.append((np.array([U(-ww/2+1.7,v),U(ww/2-1.7,v)]),.34 if ty=='畑' else .5,.17 if ty=='畑' else .26))
                if ty=='菜園': [put(['hives','barrels_a','bench','well'][int(rng.integers(4))],*U(rng.uniform(-ww/3,ww/3),l/2-1.7),a+180,.0,1.,16,free) for _ in range(2)]
            elif ty=='果樹':
                for i,u in enumerate(np.arange(-ww/2+2.3,ww/2-1.7,3.9)): [put(['bare_3','bare_0'][int(rng.random()<.3)],*U(u,v+(i%2)*1.6),rng.uniform(0,360),-.3,rng.uniform(.55,.85),16,free) for v in np.arange(-l/2+2.3,l/2-2.,3.6)]
            elif ty=='藁':   # 積み藁: 数も並びも地所ごとに変える(一列/片隅の山/散らし)
                md=int(rng.integers(3));nh=int(rng.integers(1,7));S_=[(-ww/2+2.6+j*rng.uniform(3.0,4.4),l*.22) for j in range(nh)] if md==0 else [(ww/2-2.6-(j%2)*3.1-rng.uniform(0,.5),l/2-2.6-(j//2)*3.0) for j in range(nh)] if md==1 else [(rng.uniform(-ww/2+2.4,ww/2-2.4),rng.uniform(-l/2+2.4,l/2-2.4)) for j in range(nh)]
                [put('hay',*U(u,v),rng.uniform(0,360),-.2,rng.uniform(.55,1.15),16,free) for u,v in S_ if abs(u)<ww/2-1.9 and abs(v)<l/2-1.9];put(['sled_a','sled_b'][int(rng.integers(2))],*U(rng.uniform(-ww/4,ww/4),-l/2+2.4),a+rng.normal(90,20),0.,1.,16,free)
            else:
                [put('goat',*U(rng.uniform(-ww/2+1.5,ww/2-1.5),rng.uniform(-l/2+1.5,l/2-1.5)),rng.uniform(0,360),0.,1.,16,free) for _ in range(int(rng.integers(2,6)))];put('shed_b' if rng.random()<.6 else 'hay',*U(ww/2-3.,l/2-2.8),a,.0,1.,16,free)
        if lv==0 and rng.random()<.62: todo.insert(0,(*W(rng.uniform(-3,3),l+.05),a,1,w*rng.uniform(.7,1.),rng.uniform(12,20),.75))   # 奥の隣地: 境を背中合わせに
    c['地所']=k;o.mesh('plots',m);return c,rows
def rowmesh(o,G,rows,rng):
    m=MB(62)
    for p,hw,h in rows:
        if hw<0: continue
        q=rest(p,1.7);q=q+rng.normal(0,.05,q.shape);n=nor(q);z=G(q[:,0],q[:,1]);k=h*rng.uniform(.75,1.2,len(q));k[0]=k[-1]=.02;V=np.stack([np.stack([q[:,0]+n[:,0]*u*hw,q[:,1]+n[:,1]*u*hw,z+e*k-(.12 if e==0 else 0)],-1) for u,e in((-1.15,0),(-.6,.8),(0,1.),(.6,.8),(1.15,0))],1);m.grid(V[:,::-1],'snow_fine')
    o.mesh('furrows',m);return len(rows)
def trods(F,occ,HH,H,R,LN,rng,extra=()):
    """踏み跡の小道: 家の裏口→畑・隣家・石段、道と道のあいだの近道。戻り: 折れ線の列"""
    out=[list(e) for e in extra];C=np.array([(x,y) for _,x,y,*_ in HH]);ends=np.concatenate([C]+[q[::40,:2] for _,q in R]+[c[::20,:2] for c in LN]);cnt=0
    for j in rng.permutation(len(HH)):
        n,x,y,yaw,z,lit,sec,d,side=HH[j]
        if sec not in('T5','T4','T6') and rng.random()<.35: continue
        b=H[n]['bbox'];a=np.radians(yaw);e=np.array([x,y])+np.array([[np.cos(a),-np.sin(a)],[np.sin(a),np.cos(a)]])@np.array([rng.choice([b[0]-.7,b[1]+.7]),b[3]*.6]);r=np.linalg.norm(ends-e,axis=1);K=np.flatnonzero((r>9)&(r<(46 if sec in('T5','T4','T6') else 26)))
        for k in rng.permutation(K)[:7]:
            t=np.linspace(0,1,40)[:,None];v=ends[k]-e;mid=(e+ends[k])/2+np.array([-v[1],v[0]])*rng.uniform(-.25,.25);p=(1-t)**2*e+2*t*(1-t)*mid+t*t*ends[k];h=np.array([occ.pt(*w,1|2|4|8|16) for w in p]);h[:2]=False
            if not allowed(p[:,0],p[:,1],.5).all(): continue
            stop=int(np.argmax(h)) if h.any() else 40
            if stop<14 or (h.any() and not occ.pt(*p[stop],1|2|4)): continue
            out.append(p[:stop+1]);cnt+=1;break
    return out
def trodmesh(o,F,G,T_):
    """踏み跡の帯: 左右交互の足形のくぼみを持つ細い帯(0.45m 刻み)"""
    m=MB(63);N=0
    for p in T_:
        q=rest(np.asarray(p,float)[:,:2],.36);n=nor(q);wob=.13*nt.fbm(q,1/2.5,2,seed=12)[:,None];q=q+n*wob;z=G(q[:,0],q[:,1]);i=np.arange(len(q));L=(i%2==0);u=np.array([-.52,-.38,-.17,.0,.17,.38,.52]);e=np.zeros((len(q),7));e[:]=[-.30,.10,.05,.07,.05,.10,-.30];e[L,2]-=.075;e[~L,4]-=.075;e[:,1:6]+=.02
        V=np.stack([np.stack([q[:,0]+n[:,0]*a,q[:,1]+n[:,1]*a,z+e[:,k]],-1) for k,a in enumerate(u)],1);m.grid(V[:,:3][:,::-1],'snow_fine');m.grid(V[:,2:5][:,::-1],'town_rut',smooth=False);m.grid(V[:,4:][:,::-1],'snow_fine');N+=len(q)
    o.mesh('trods',m);return N
def shore(R):
    """舟小屋(H5)へ下りる小道: いちばん海寄りの横道から自区画の端(海岸距離24m)まで"""
    import json,os
    p=os.path.join(os.path.dirname(os.path.abspath(__file__)),'shore_links.json');out=[];U=[]
    for x,y in json.load(open(p)):
        if any(np.hypot(x-a,y-b)<14 for a,b in U): continue
        B=[(np.hypot(q[:,0]-x,q[:,1]-y).min(),i) for i,(d,q) in enumerate(R) if d<60]
        if not B: continue
        r,i=min(B)
        if r>95: continue
        q=R[i][1];k=int(np.hypot(q[:,0]-x,q[:,1]-y).argmin());a=q[k,:2];b=np.array([x,y]);t=np.linspace(0,1,60)[:,None];v=b-a;l=a+v*t+np.array([-v[1],v[0]])/max(r,1)*1.4*np.sin(t*7+x);ok=allowed(l[:,0],l[:,1],.1);e=int(np.argmin(ok)) if not ok.all() else 60
        if ok[0] and e>5: out.append(l[:e]);U.append((x,y))
    return out
def rutmesh(o,G,L_):
    """橇の筋: 滑り木2本の溝(幅10cm・深さ12cm)を持つ帯"""
    m=MB(64)
    for p in L_:
        q=rest(spline(np.asarray(p,float)[:,:2],40),.5);n=nor(q);z=G(q[:,0],q[:,1]);u=np.array([-.75,-.40,-.27,-.14,.14,.27,.40,.75]);e=np.array([-.3,.11,-.01,.10,.10,-.01,.11,-.3]);V=np.stack([np.stack([q[:,0]+n[:,0]*a,q[:,1]+n[:,1]*a,z+b],-1) for a,b in zip(u,e)],1)
        for i,j,mt in((0,2,'snow_fine'),(1,4,'town_rut'),(3,5,'snow_fine'),(4,7,'town_rut'),(6,8,'snow_fine')): m.grid(V[:,i:j][:,::-1],mt,smooth=False)
    o.mesh('sledruts',m)
