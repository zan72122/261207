"""吊る・掛ける・留める物の点検と修理。部品を本体から近い順につなぎ、3cm を超えて離れた束へ金具・受け木・吊り綱を足す。
元の三角・位置・灯り・乱数には触れず、型の後ろへ足すだけ(市庁舎の塔に埋まった煙突の笠2つだけは消す)。距離の計算は street の gaptest・tie を読むだけ。
hang.py [pkl] … 点検と、直した場合の結果を表示(書き出しはしない)。build.py は保存の直前に apply() を呼ぶ"""
import sys,os,pickle,time,collections;D=os.path.dirname(os.path.abspath(__file__));W=os.path.dirname(os.path.dirname(D));sys.path[:0]=[p for p in(D,W,W+'/districts/street') if p not in sys.path]
_b=sys.dont_write_bytecode;sys.dont_write_bytecode=True
import numpy as np,gaptest as GT,tie
from multiprocessing import Pool
sys.dont_write_bytecode=_b
from core.mb import *
TREE=('xtree','fir_','firbr','pine','bare','fbare','bigtree','hedge');TH=.03;ALIVE=('folk','goat','cat','snowman','sleigh','sweep','dove');PILE={'bark','wood_light','steel'}
def lights():
    L={}
    for f in('houses','heroes','props','c_church','c_bigtree'):
        q=pickle.load(open(f'{W}/build/town_{f}.pkl','rb'));p=q.get('p') or q.get('h');p={f[2:]:p} if 'mesh' in p else p
        for k,v in p.items():
            if isinstance(v,dict) and 'lights' in v: L[k]=[l for l in v['lights'] if l['kind']=='mesh']
    return L
def coll(p,L,snow=False): return GT.collect(dict(p,lights=L),snow)
def ray(T,o,d):
    """o から d への最初の交点までの距離(無ければ 9)"""
    o=np.asarray(o,float);d=np.asarray(d,float);a=T[:,0];e=T[:,1]-a;f=T[:,2]-a;h=np.cross(d,f);k=(e*h).sum(1);ok=abs(k)>1e-12;k=np.where(ok,k,1);s=o-a;u=(s*h).sum(1)/k;q=np.cross(s,e);v=(q@d)/k;t=(f*q).sum(1)/k;t=t[ok&(u>-1e-6)&(v>-1e-6)&(u+v<1+1e-6)&(t>1e-3)];return float(t.min()) if len(t) else 9.
def kind(n,r,snowok):
    """'留める' / '置いた物' / '光る面'"""
    g,nm,a,b,to,sz=r;s=set(nm)
    if all(x[:3]=='灯り:'[:3] for x in nm): return '光る面'
    if s<=PILE or n[:6]=='barrel' or 'rubble' in s or 'brick' in s or n[:4]=='wood': return '置いた物'
    if n[:6]=='sleigh' and 'town_coat' not in s: return '置いた物'   # 地面に立つ馬
    if 'shingle' in s or n[:6]=='sleigh' or n[:5]=='stall' and b[2]<1.6 and sz.max()<.45: return '留める'
    if n=='sweep' and 'steel' not in s: return '置いた物'   # 屋根の上に立つ人と足跡
    if snowok and not('iron' in s and sz.max()>4 and np.sort(sz)[1]<.13): return '置いた物'   # 雪の上に載る物(樋を除く)
    if sz[2]>.6 and a[2]<.45 and 'wood_mid' in s and 'wood_dark' in s and sz[0]<1.4: return '置いた物'   # 地面に立つ長椅子・樽
    return '留める'
def custom(n,mesh,T,m):
    """型ごとに手で決めた受け。m へ足す"""
    I='iron';b=np.r_[True,(mesh['M'][1:]!=mesh['M'][:-1])|(mesh['R'][1:]!=mesh['R'][:-1])];c=np.flatnonzero(b);X=mesh['V'][mesh['F']];lo=np.minimum.reduceat(X.min(1),c).astype(float);hi=np.maximum.reduceat(X.max(1),c).astype(float);sz=hi-lo;mt=[mesh['mats'][i] for i in mesh['M'][c]];k0=len(m.V)
    for l,h,s,a in zip(lo,hi,sz,mt):
        ce=(l+h)/2
        if a=='wood_mid' and np.allclose(s,(1.3,.04,.3),atol=.012): [m.box((ce[0]+e*.55,ce[1],l[2]-.03),(.06,.045,.36),'wood_dark') for e in(-1,1)]   # 長椅子の背の柱
        elif a==I and s.max()>4 and np.sort(s)[1]<.13 and n not in('gate',):   # 樋の受け金具: 1.5m おき
            j=int(s.argmax());S=T[((T.max(1)>l-.3)&(T.min(1)<h+.3)).all(1)];S=S[~((S.max(1)<=h+1e-4)&(S.min(1)>=l-1e-4)).all(1)]
            for t in np.linspace(l[j]+.25,h[j]-.25,max(2,int(round(s[j]/1.5))+1)):
                p=ce.copy();p[j]=t;g,q,_=tie.near(p[None,None]+np.array([[[0,0,0],[.001,0,0],[0,.001,0]]]),S,.35)
                if g<.35: v=(q[1]-q[0])/max(g,1e-9);m.cyl(q[0],q[1]+v*.02,.011,I,n=4)
        elif a[:4]=='trim' and np.allclose(s,(.09,.8,.1),atol=.012): m.box((ce[0],h[1]+.02,ce[2]),(.09,.09,.1),a)   # 持ち送りの根元
        elif a=='trim_white' and abs(s[2]-2.5)<.01 or a[:4] in('trim','stuc') and s[2]>2.4 and s[0]<.2 and s[1]<.2: 0
    if n in('well','court','court_b'):
        y0,x0,zp,ze,zr,hw=(0,.72,2.15,1.95,2.5,.75) if n=='well' else (4.4,.68,2.05,2.0,2.5,.65)
        for e in(-1,1):
            m.box((e*x0,y0,(zp-.1+zr-.03)/2),(.09,.09,zr-.03-zp+.1),'wood_dark');k=(zr-ze)/hw;m.box((e*x0,y0,ze+.10),(.07,2*(hw-.12),.07),'wood_dark')
            for u in(-1,1): m.cyl((e*x0,y0+u*.03,zp-.42),(e*x0,y0+u*(hw-.22),ze+.09),.028,'wood_dark',n=5)
    if n in('lamp_a','lamp_c'): z=3.0 if n=='lamp_a' else 2.8;m.cyl((0,0,z-.03),(0,0,z+.07),.036,I,n=8)
    if n=='gate':
        for e in(-1,1):
            for z in(.25,1.3): m.box((e*.775,.25,z),(.07,.12,.05),I)
    if n[:4]=='sled': [m.cyl((e*.30,-1.1,.40),(e*.38,-1.13,.43),.013,'rope',n=4) for e in(-1,1)]
    if n[:6]=='sleigh': m.box((0,2.55,.775),(1.03,.5,.05),'wood_dark')
    if n=='sweep': m.cyl((.29,0,.632),(.63,0,.632),.013,I,n=5);m.cyl((.63,0,.626),(.63,0,.672),.011,I,n=5)
    if n[:5]=='stall':
        w=2*min(abs(l[0]+h[0])/2 for l,h,s,a in zip(lo,hi,sz,mt) if a=='wood_mid' and s[2]>2.5);w=2*np.median([abs(l[0]+h[0])/2 for l,h,s,a in zip(lo,hi,sz,mt) if a=='wood_mid' and s[2]>2.5]);d=max((l[1]+h[1])/2 for l,h,s,a in zip(lo,hi,sz,mt) if a=='wood_mid' and s[2]>2.5);C=T[T.mean(1)[:,2]>2.2]
        for x in(-w/2,w/2):
            for y in(0,d): t=ray(C,(x*.985,y+(.02 if y==0 else -.02),2.41),(0,0,1.));zt=2.41+(t if t<1 else .12)-.010;m.box((x,y,(2.36+zt)/2),(.055,.055,zt-2.36),'wood_mid')
        m.box((0,.055,1.0075),(w-.06,.46,.066),'wood_light');m.box((0,.155,1.0725),(w-.06,.25,.066),'wood_light')   # 品を並べる二段の台
        for x in np.linspace(-w/2+.3,w/2-.3,5): t=ray(C,(x,-.40,2.085),(0,0,1.));m.cyl((x,-.40,2.07),(x,-.40,2.085+min(t,.4)),.006,'rope',n=4)
        t=ray(C,(0,.35,2.50),(0,0,1.));m.cyl((0,.35,2.40),(0,.35,2.50+min(t,.8)),.007,I,n=4)
    if n in('townhall','chapel'):
        for l,h,s,a in zip(lo,hi,sz,mt):
            if a!='brass' or s[0]<.6: continue
            ce=(l+h)/2
            if s[0]<.9: t=ray(T,(ce[0]+.012,ce[1]+.012,h[2]+.02),(0,0,1.));m.cyl((ce[0],ce[1],h[2]-.03),(ce[0],ce[1],h[2]+.04+min(t,1.6)),.022,I,n=6)
            else:   # 礼拝堂の大鐘: 壁から壁への梁と吊り金具
                z=h[2]+.16;t=[ray(T,(ce[0],ce[1]+.01,z),(e,0,0)) for e in(-1.,1.)];t=[min(x,2.2) for x in t];m.box((ce[0]+(t[1]-t[0])/2,ce[1],z),(t[0]+t[1]+.12,.2,.22),'wood_dark');m.box((ce[0],ce[1],h[2]+.02),(.10,.26,.16),I)
    if n=='church':
        for e in(-1,1): m.box((e*2.70,3.5,17.98),(.20,2.72,.20),'wood_dark');t=min(ray(T,(e*2.82,3.5,17.98),(e,0,0)),1.);m.box((e*(2.6+(t+.32)/2),3.5,17.98),(t+.32,.24,.22),'wood_dark')
        for e in(-1,1): m.box((e*3.385,3.5,21.05),(.21,6.98,.12),'wood_mid');m.box((0,3.5+e*3.385,21.05),(6.6,.21,.12),'wood_mid')
    if n[:4]=='ware':
        for l,h,s,a in zip(lo,hi,sz,mt):
            if a=='wood_mid' and np.allclose(s,(.7,.6,.6),atol=.02): c_=(l+h)/2;[m.cyl((c_[0]+e*.30,c_[1]+f*.25,h[2]-.02),(c_[0],c_[1],h[2]+.07),.012,'rope',n=4) for e in(-1,1) for f in(-1,1)]
    return len(m.V)-k0
def pin(n,T,Q,k,r,m):
    """束 r の頂点のうち本体に近い所を最大4つ選び、金具で留める"""
    if n.startswith(ALIVE): return 0   # 人・動物・雪だるまには自動の金具を付けない
    g,nm,a,b,to,sz=r;o=GT.groups(T,Q,k,.002);t=o[Q];i=t[np.linalg.norm(T-a,axis=2).min(1).argmin()];P=T[t==i];S=T[t!=i];S=S[((S.max(1)>P.min((0,1))-g*1.5-.1)&(S.min(1)<P.max((0,1))+g*1.5+.1)).all(1)];V=np.unique(P.reshape(-1,3).round(4),axis=0);V=V[np.linspace(0,len(V)-1,min(len(V),36)).astype(int)];V=np.vstack([a[None],V]);E=np.array([[0,0,0],[1e-3,0,0],[0,1e-3,0]]);C=[]
    for v in V:
        if any(np.linalg.norm(v-c[0])<=max(.28*sz.max(),.05) for c in C): continue
        e=g*1.35+.01;Z=S[((S.max(1)>v-e)&(S.min(1)<v+e)).all(1)]
        if not len(Z): continue
        h,q,_=tie.near((v+E)[None],Z,e)
        if h<e: C.append((v,q[1].copy()))
        if len(C)==4: break
    s=' '.join(nm+to);x=.013 if 'trim' in nm[0] or 'stucco' in nm[0] or 'plank' in nm[0] or g>.12 else .006;mat=nm[0] if x>.01 and nm[0]!='iron' and g<.12 else 'timber_tar' if 'fir' in s or 'timber_tar' in nm else 'iron'
    for p,q in C: v=(q-p)/max(np.linalg.norm(q-p),1e-9);m.cyl(p-v*.006,q+v*.010,x,mat,n=5 if x>.01 else 4,caps=False)
    return len(C)
def ladder(n,mesh):
    """屋根のはしごが天窓の小屋根を突き抜けている型では、はしご(縦木2・鉤2・段)を丸ごと外す"""
    if n[:4] not in('cot_','two_','thr_','fou_','ware','inn','row_','cour'): return mesh
    b=np.r_[True,(mesh['M'][1:]!=mesh['M'][:-1])|(mesh['R'][1:]!=mesh['R'][:-1])];c=np.flatnonzero(b);e=np.r_[c[1:],len(mesh['F'])];X=mesh['V'][mesh['F']].astype(float);lo=np.minimum.reduceat(X.min(1),c);hi=np.maximum.reduceat(X.max(1),c);mt=[mesh['mats'][i] for i in mesh['M'][c]];A=np.linalg.norm(np.cross(X[:,1]-X[:,0],X[:,2]-X[:,0]),axis=1);T=X[np.isin(mesh['M'],[i for i,x in enumerate(mesh['mats']) if x in('rooftile','slate','shingle')])&(A>.6)];out=set()
    for i,a in enumerate(mt):
        s=hi[i]-lo[i]
        if a!='wood_mid' or abs(np.sort(s)[2]-.48)>.012 or np.sort(s)[1]>.07 or i in out: continue
        ax=int(s.argmax());h=[]
        for v in np.linspace(lo[i],hi[i],7):
            Z=T[((T.max(1)[:,:2]>=v[:2])&(T.min(1)[:,:2]<=v[:2])).all(1)]
            if len(Z): dn=ray(Z,v,(0,0,-1.));up=ray(Z,v,(0,0,1.));h.append(dn if dn<up and dn<1.2 else -up if up<1.2 else 0)
        if not h or min(h)>-.05 or max(h)<.05: continue
        ok=lambda j:0<=j<len(mt) and mt[j] in('wood_mid','iron') and ax<2 and lo[j][ax]>lo[i][ax]-.09 and hi[j][ax]<hi[i][ax]+.09
        j=i
        while ok(j): out.add(j);j-=1
        j=i
        while ok(j): out.add(j);j+=1
    if not out: return mesh
    k=np.ones(len(mesh['F']),bool)
    for j in out: k[c[j]:e[j]]=False
    STAT['ladder:'+n]=(len(out),int((~k).sum()));return dict(mesh,F=mesh['F'][k],M=mesh['M'][k],R=mesh['R'][k])
def drop(n,mesh):
    """塔の壁に埋まって口の端だけ突き出た煙突の笠2つを外す"""
    if n!='townhall': return ladder(n,mesh)
    C=mesh['V'][mesh['F']].mean(1);k=np.isin(mesh['M'],[i for i,x in enumerate(mesh['mats']) if x in('rooftile','brick','timber_tar')])&(C[:,0]>.05)&(C[:,0]<.75)&(C[:,1]>4.40)&(C[:,1]<4.85)&(C[:,2]>12.95)&(C[:,2]<13.75);k&=np.array([mesh['mats'][i]=='rooftile' for i in mesh['M']]);STAT['drop']=int(k.sum());return dict(mesh,F=mesh['F'][~k],M=mesh['M'][~k],R=mesh['R'][~k])
STAT={}
def fix(n,p,L):
    if n.startswith(TREE) or n[:4]=='folk': return p
    def look(q):
        T,Q,N=coll(q,L)
        if len(N)<2: return T,Q,N,[]
        R=[r for r in tie.chain(T,Q,N,eps=.002)[0] if r[0]>TH];X=[]
        if R:
            t=GT.groups(T,Q,len(N),.002)[Q];ms=q['mesh'];k=np.isin(ms['M'],[i for i,x in enumerate(ms['mats']) if x.startswith('snow')]);S=ms['V'][ms['F'][k]].astype(float)
            for r in R:   # 雪に触れているか(2mm 以内)
                P=T[t==t[np.linalg.norm(T-r[2],axis=2).min(1).argmin()]];Z=S[((S.max(1)>P.min((0,1))-.01)&(S.min(1)<P.max((0,1))+.01)).all(1)];X.append((kind(n,r,len(Z)>0 and tie.near(P,Z,.01)[0]<.002),r))
        return T,Q,N,X
    q=dict(p,mesh=drop(n,p['mesh']));T,Q,N,R0=look(q);R=R0;f=MB(990);f.add(q['mesh']);k=custom(n,q['mesh'],T,f);np_=0
    for _ in range(3):
        q=dict(p,mesh=f.build()) if k or np_ else q;T,Q,N,R=look(q);X=[r for a,r in R if a=='留める' and r[0]<.5]
        if not X: break
        np_+=sum(pin(n,T,Q,len(N),r,f) for r in X)
    c0=collections.Counter(a for a,_ in R0);STAT[n]=(len(N) if not k and not np_ else len(coll(p,L)[2]),dict(c0),[r for a,r in R if a=='留める'],len(q['mesh']['F'])-len(p['mesh']['F']),R0,R);return q
def _job(n):
    t=time.time();q=fix(n,_P[n],_L.get(n,[]));t=time.time()-t
    if t>8: print('  ',n,round(t,1),'秒',flush=True)
    return n,(q['mesh'] if q['mesh'] is not _P[n]['mesh'] else None),STAT.get(n),STAT.get('drop') if n=='townhall' else None,STAT.get('ladder:'+n)
def apply(P,L=None):
    L=L or lights()
    global _P,_L;_P,_L=P,L
    with Pool(3) as W_:
        for n,m_,st,dr,la in W_.imap(_job,sorted(P,key=lambda n:-len(P[n]['mesh']['F']))):
            if m_ is not None: P[n]['mesh']=m_
            if st: STAT[n]=st
            if dr is not None: STAT['drop']=dr
            if la: STAT['ladder:'+n]=la;print('  天窓を突き抜けるはしごを外した',n,'部品・三角',la)
    A=[STAT[n] for n in P if n in STAT];print('吊り物: 型',len(A),'部品',sum(a[0] for a in A),'離れ',dict(sum((collections.Counter(a[1]) for a in A),collections.Counter())),'残り',sum(len(a[2]) for a in A),'三角 +',sum(a[3] for a in A),'外した三角',STAT.get('drop'))
if __name__=='__main__':
    d=pickle.load(open(sys.argv[1] if len(sys.argv)>1 else W+'/build/town.pkl','rb'));t=time.time();P=d['protos'];O_={n:P[n]['mesh'] for n in P};apply(P);print(round(time.time()-t),'秒')
    use={n:len(d['inst'].get(n,[])) for n in P}
    for n in P:
        if n in STAT and (STAT[n][3] or STAT[n][2]): s=STAT[n];print(n,'x',use[n],s[1],'三角 +',s[3],'残り',[(round(r[0]*1000),r[1][:3],r[4][:2],r[2].round(2).tolist()) for r in s[2]][:5])
    pickle.dump(dict(stat={k:v for k,v in STAT.items()},mesh={n:P[n]['mesh'] for n in P if P[n]['mesh'] is not O_[n]}),open(W+'/wip/town/hang.pkl','wb'),4)
