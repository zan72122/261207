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
                w=rest(p[a:b],1.1);nn=nor(w);H=F.H(w[:,0],w[:,1]);h=.62+.42*nt.fbm(w,1/7.,3,seed=77+ri);h=np.clip(h,.18,1.05);h[0]=h[-1]=max(.25,min(h[0],h[-1])*.7);tot+=(b-a)*.4;t=.19+.03*rng.random();N=len(w)
                off=[(-t-.05,-.9),(-t,None),(t,None),(t+.05,-.9)];V=np.stack([np.stack([w[:,0]+nn[:,0]*u,w[:,1]+nn[:,1]*u,H+(h if z is None else z)],-1) for u,z in off],1)
                for k in range(3): m.grid(V[:,[k+1,k]],'rubble',smooth=False,r=float(rng.random()))
                sn=(.10+.14*np.clip(nt.fbm(w,1/3.,2,seed=9+ri)+.6,0,1.3))[:,None];pr=[(-t-.17,-.10,0),(-t-.13,.35,1),(0,1.,1),(t+.13,.35,1),(t+.17,-.10,0)];V=np.stack([np.stack([w[:,0]+nn[:,0]*u,w[:,1]+nn[:,1]*u,H+h+sn[:,0]*c+(-.05 if z==0 else 0)],-1) for u,c,z in pr],1);m.grid(V[:,::-1],'snow_fine')
                for e,sg in((0,-1),(-1,1)): m.box((*w[e],H[e]+h[e]/2-.35),(.50,.50,h[e]+1.1),'stone');m.sphere((*w[e],H[e]+h[e]+.22),(.34,.34,.17),'snow_fine',9,6)
                [occ.add(quad_along(w[k],w[min(k+4,N-1)],.3),16) for k in range(0,N-1,4)]
    o.mesh('walls',m);return round(tot)
def plots(o,F,occ,put,rng):
    """畑と果樹園: 等高線に沿う四辺形を大小まぜて空き地へ詰め、中身と境を変える。戻り: 種類ごとの数"""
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
    return c,rows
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
