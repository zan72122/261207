"""留め具の点検と修理。部品の束を本体から近い順につなぎ(Prim)、2mm を超えるすき間に細い金具か針金を渡す。
既にある三角・灯り・配置・乱数には触れず、後ろへ足すだけ。棚や屋台に置いた品と、光る面は対象外として数える。
tie.py build/street.pkl [名,名]  … 点検と、直した場合の結果を表示(書き出しはしない)"""
import re,collections,ctypes,sys,os;sys.path[:0]=[os.path.dirname(os.path.abspath(__file__)),os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))]
import numpy as np
from core.mb import *
import gaptest as GT
GT.G.near2.argtypes=list(GT.G.gap.argtypes)+[GT.D];GT.G.near2.restype=ctypes.c_double
EPS=.002;METAL=re.compile('iron|brass|gold|silver|灯り|rope|foil|lead|steel');GOODS=re.compile('^(street_(crumb|bread|crust|icing|apple|orange|choc|foil|teal|purple|skin|wax)|cloth_|door_|stucco_|trim_dark|berry|hay|bark|wood_|rooftile|gold_paint|curtain)')
SKIP=('wood','wood2')   # 積んだ薪
def near(A,B,best=2.):
    A=np.ascontiguousarray(A,float);B=np.ascontiguousarray(B,float);w=ctypes.c_int64(-1);p=np.zeros((2,3));g=GT.G.near2(GT.d_(A),len(A),GT.d_(B),len(B),best,ctypes.byref(w),GT.d_(p));return (g,p,w.value) if w.value>=0 else (9.,p,-1)
def chain(T,Q,N,struct=None,eps=EPS,best=2.):
    """[(すき間, 名札の集まり, 品の側の点, 本体の側の点, 本体の側の名札, 大きさ)], 束の数。struct: 本体とみなす部品番号の真偽"""
    o=GT.groups(T,Q,len(N),eps);t=o[Q];u,inv=np.unique(t,return_inverse=True);n=len(u)
    if n<2 and struct is None: return [],n
    lo=np.full((n,3),1e9);hi=-lo;np.minimum.at(lo,inv,T.min(1));np.maximum.at(hi,inv,T.max(1));idx=np.argsort(inv,kind='stable');cut=np.r_[0,np.cumsum(np.bincount(inv,minlength=n))];C=[T[idx[cut[i]:cut[i+1]]] for i in range(n)];nm=[sorted({N[j] for j in np.unique(Q[idx[cut[i]:cut[i+1]]])}) for i in range(n)]
    done=np.zeros(n,bool);D_=np.full(n,best);P=np.zeros((n,2,3));W=np.full(n,-1);X=['']*n;q=[]
    if struct is None: q=[int(np.linalg.norm(hi-lo,axis=1).argmax())]
    else: s=np.zeros(n,bool);np.logical_or.at(s,inv,struct[Q]);q=[int(i) for i in np.flatnonzero(s)]
    done[q]=True;res=[]
    while True:
        while q:
            i=q.pop();b=np.linalg.norm(np.maximum(0,np.maximum(lo-hi[i],lo[i]-hi)),axis=1)
            for j in np.flatnonzero(~done&(b<D_)):
                g,p,w=near(C[j],C[i],D_[j])
                if g<D_[j]: D_[j]=g;P[j]=p;W[j]=i;X[j]=N[Q[idx[cut[i]+w]]]
        k=np.flatnonzero(~done&(W>=0))
        if not len(k): break
        j=int(k[D_[k].argmin()]);done[j]=True;q=[j];res.append((D_[j],nm[j],P[j][0].copy(),P[j][1].copy(),[X[j]],hi[j]-lo[j]))
    return res+[(9.,nm[j],lo[j],lo[j],[],hi[j]-lo[j]) for j in np.flatnonzero(~done)],n
def kind(name,r):
    """'留める' / '置いた品' / '光る面'"""
    g,nm,a,b,to,sz=r;v=b-a;L=np.linalg.norm(v)+1e-9
    if all(x.startswith('灯り') for x in nm) and (sz.min()<1e-3 or any('window' in x or 'lead' in x for x in nm)): return '光る面'
    if name in SKIP: return '置いた品'
    if name=='cat' or name[:7]=='snowman' or 'street_skin' in nm+to or (name[:4]=='folk' and not any(METAL.search(x) for x in nm)): return '顔・体'   # 眉・目・口・ひげ・炭: 金具が表情を変えるので触らない(監査7回目 E1-701)
    if name[:3]=='ice' and name!='icef': return '氷の中'   # 氷の器の中の泡と、くり抜きの底に立つろうそく
    if name[:2]!='h_' and g>.45 and b[2]<.05: return '地面に立つ'
    if v[2]<-.55*L and all(GOODS.match(x) for x in nm) and not any(METAL.search(x) for x in to): return '置いた品'
    if name[:5] in('stall','crate','apple') and all(GOODS.match(x) for x in nm): return '置いた品'
    return '留める'
def pins(m,R):
    for g,nm,a,b,to,sz in R:
        d=(b-a)/max(g,1e-9);w=g>.03;lt=any(x.startswith('灯り') for x in nm);s=' '.join(nm+to);mat='timber_tar' if 'fir' in s or '灯り:candle' in nm or 'wreath' in s else 'wood_dark' if 'wood' in s and not METAL.search(s) else 'silver' if 'silver@stands' in nm else 'iron'
        m.cyl(a-d*(0. if lt else .004),b+d*.005,.0013 if sz.max()<.13 else .0016 if mat=='silver' else .003 if w else .0045,mat,n=3 if w else 4,caps=False)
STAT=collections.OrderedDict()
def extra(name):
    """針金1本では形がおかしくなる物の、手で決めた金具(元の部品の後ろへ足す)"""
    m=MB(991);I='iron';PI=np.pi
    if name=='cart':
        for s in(-1,1):
            m.box((s*.36,0,.50),(.045,.12,.16),'wood_dark')
            for y in(-.70,.60): m.box((s*.378,y,.82),(.030,.05,.50),'wood_dark')
        m.box((0,1.05,.59),(.74,.05,.05),'wood_dark')
    elif name=='shovel': m.lathe([(.019,-.02),(.024,.0),(.021,.13),(.017,.16)],8,'steel',M=trans(0,.006,.22),caps=False);m.cyl((0,.004,.20),(0,.002,.32),.016,'wood_light',n=8,caps=False)
    elif name=='arch':
        for k in range(3): a=k*2*PI/3+.52;m.cyl((.106*np.cos(a),.106*np.sin(a),3.1-.45+.062),(.060*np.cos(a),.060*np.sin(a),3.1-.45-.132),.006,I,n=4,caps=False)
    elif name=='gate':
        for e in(-1,1):
            for k in range(3): a=k*2*PI/3+.52;m.cyl((e*3.75+.124*np.cos(a),-.98+.124*np.sin(a),2.05+.075),(e*3.75+.070*np.cos(a),-.98+.070*np.sin(a),2.05-.135),.008,I,n=4,caps=False)
            m.lathe([(.02,-.165),(.075,-.13),(.0,-.128)],6,I,M=trans(e*3.75,-.98,2.05))
    elif name[:5]=='stall':
        for x in(-.7,.7): m.lathe([(.064,.046),(.020,.085),(0,.090)],10,I,M=trans(x,.1,1.82),caps=False);m.cyl((x,.1,1.90),(x,.1,1.85),.005,I,n=4,caps=False)
    elif name in('lamp','lampb'): m.cyl((1.05,0,3.15-.33),(1.05,0,3.15-.19),.010,'brass',n=7,caps=False)   # 火口の管を籠の底へ通す
    elif name=='lgate': m.cyl((1.62,0,1.60),(1.62,0,1.715),.018,I,n=6,caps=False)
    elif name=='hoist': m.cyl((-.16,-1.72,8.35),(.16,-1.72,8.35),.016,I,n=6)
    elif name=='well': m.tube([(.21-.130*np.cos(t),-.06,1.085+.075*np.sin(t)) for t in np.linspace(0,PI,9)],.006,I,n=4);m.cyl((.21,-.06,1.15),(.21,-.06,1.13),.012,'rope',n=5)
    elif name=='ftree': m.cyl((0,0,7.7),(0,.0,8.50),.022,'bark',r1=.014,n=5);m.cyl((0,.0,8.50),(0,.06,8.50),.014,I,n=4)
    elif name=='h_bakery': m.cyl((-2.968,.2,2.812),(-2.968,.2,2.884),.003,I,n=4,caps=False)   # 左端の吊りパンの綱を灯りの桟へ(E3-902)
    else: return None
    return m
def _solid(name): return name[:7]=='snowman'   # 本体が雪の物は雪も本体に数える
def fix(name,p):
    """proto(dict) を点検し、金具を足した proto を返す"""
    e=extra(name);mesh=p['mesh'];C_=lambda p:GT.collect(p,_solid(name));T0,Q0,N0=C_(p)
    if len(N0)<2: return p
    r0,_=chain(T0,Q0,N0);k0=collections.Counter(kind(name,r) for r in r0);f=MB(990);f.add(mesh)
    if e is not None: f.add(e);T,Q,N=C_(dict(p,mesh=f.build()));r1,_=chain(T,Q,N)
    else: r1=r0
    left=[r for r in r1 if kind(name,r)=='留める'];r2=r1;q=dict(p,mesh=f.build()) if e is not None else p
    for _ in range(4):   # 金具で束がつながると次の相手が変わるので、無くなるまで繰り返す
        R=[r for r in left if r[0]<.45]
        if not R: break
        pins(f,R);q=dict(p,mesh=f.build());T,Q,N=C_(q);r2,_=chain(T,Q,N);left=[r for r in r2 if kind(name,r)=='留める']
    STAT[name]=(len(N0),dict(k0),k0['留める']-len(left),left,max([0]+[r[0] for r in r2 if kind(name,r)=='置いた品']),max([0]+[r[0] for r in r0 if kind(name,r)=='留める']));return q
GROUND=('road','cob','bank','litter','plaza','lane','kerb','retain','lanewall','wsteps','hedge','cwall','coping','exbase','bench_stone')
def world(d):
    """世界座標の吊り物。旗綱・電飾は柱に対して、しずく飾り・台の小物・軒の灯りは家や石に対して点検する。[(名前, 部品数, すき間の一覧)]"""
    out=[]
    A=[(GT.parts(d['meshes']['strings'],'@strings'),None)]+[(GT.parts(l,'灯り:'+l['spd']),0) for l in d['lights'][:8]]
    T=np.concatenate([a[0][0] for a in A]);N=[];Q=[]
    for (t,q,n),_ in A: Q.append(q+len(N));N+=n
    R,_=chain(T,np.concatenate(Q).astype(np.int32),N,np.array([x=='street_timber@strings' for x in N]),best=20.);out.append(('旗綱・電飾の綱',sum(x!='street_timber@strings' for x in N),R))
    T=[];Q=[];N=[];S_=[]
    def put(t,q,n,st): T.append(t);Q.append(q+len(N));N.extend(n);S_.extend([st]*len(n))
    put(*GT.parts(d['meshes']['stands'],'@stands',True),False);put(*GT.parts(d['meshes']['bench_stone'],'@bench',True),True)
    for n,g in d['special'].items(): put(*GT.parts(g[1],'@'+n),False)
    if 'eavewire' in d['meshes']: put(*GT.parts(d['meshes']['eavewire'],'@eavewire'),False)
    if 'worldpins' in d['meshes']: put(*GT.parts(d['meshes']['worldpins'],'@worldpins'),False)
    for l in d['lights'][8:]: put(*GT.parts(l,'灯り:'+l['spd']),False)
    T0=np.concatenate(T);hung=~np.array(S_)[np.concatenate(Q)];lo,hi=T0[hung].min(1).min(0)-.5,T0[hung].max(1).max(0)+.5;H=T0[hung].mean(1);cell=set(map(tuple,np.unique(np.concatenate([np.floor(H*2+o).astype(int) for o in np.stack(np.meshgrid(*[[-1,0,1]]*3),-1).reshape(-1,3)]),axis=0).tolist()))
    for n,I in d['inst'].items():
        if not I or n[:5] in('crumb','chunk') or n[:4] in('folk',): continue
        t,q,nm=GT.collect(d['protos'][n],True)
        for M,_,_ in (I if len(nm) else ()):
            c=t.mean(1)@M[:3,:3].T+M[:3,3];k=np.array([tuple(x) in cell for x in np.floor(c*2).astype(int).tolist()])|((t.max(1)-t.min(1)).max(1)>.8)
            if not k.any(): continue
            u=t[k]@M[:3,:3].T+M[:3,3];b=(u.max(1)>lo).all(1)&(u.min(1)<hi).all(1);u=u[b];qq=q[k][b]
            if len(u): v,w=np.unique(qq,return_inverse=True);put(u,w,[nm[j]+'@'+n for j in v],True)
    R,_=chain(np.concatenate(T),np.concatenate(Q).astype(np.int32),N,np.array(S_));out.append(('軒の灯り・氷の露台',sum(not s for s in S_),R));return out
def eave(m,Q,house,M):
    """軒の豆電球の列: 電線を通し、3つおきと両端を軒へ金具で留める"""
    Q=np.asarray(Q,float);W=Q+[0,0,.036];m.tube(W,.006,'timber_tar',n=3);T=house['V'][house['F']].astype(float);IM=np.linalg.inv(np.asarray(M,float));L=xf(W,IM);k=~np.isin(house['M'],[i for i,x in enumerate(house['mats']) if x[:4]=='snow']);T=T[k];T=T[((T.max(1)>L.min(0)-.9)&(T.min(1)<L.max(0)+.9)).all(1)]
    for i in sorted({*range(0,len(L),3),len(L)-1}):
        up=T[T[:,:,2].max(1)>L[i][2]-.02];g,p,_=near(np.repeat(L[i][None,None]+[[[0,0,0],[.001,0,0],[0,.001,0]]],1,0),up,.9)
        if g<.9: q=xf(p,np.asarray(M,float));d=(q[1]-q[0])/max(g,1e-9);m.cyl(q[0],q[1]+d*.006,.004,'iron',n=3,caps=False)
if __name__=='__main__':
    import pickle,time;d=pickle.load(open(sys.argv[1],'rb'));t=time.time();S=0
    if '--world' in sys.argv:
        for w,k,R in world(d):
          print('##',w,'部品',k,'離れた束',len(R),round(time.time()-t,1),'秒')
          for r in sorted(R,key=lambda r:-r[0]): print(round(r[0]*1000),r[1][:4],'→',r[4],np.round(r[2],2),np.round(r[3],2),np.round(r[5],2))
        sys.exit()
    for n in d['protos']:
        if len(sys.argv)>2 and n not in sys.argv[2].split(','): continue
        a=len(d['protos'][n]['mesh']['F']);q=fix(n,d['protos'][n]);s=STAT.get(n);S+=len(q['mesh']['F'])-a;print(n,'三角 +',len(q['mesh']['F'])-a,s and (s[0],dict(s[1]),'直',s[2],'残','置いた品の最大',round(s[4]*1000),[(round(r[0]*1000),r[1][:3],r[4][:2],np.round(r[2],2).tolist()) for r in s[3]][:6]),flush=True)
    print('計 三角 +',S,round(time.time()-t,1),'秒')
