"""船の型の総点検: 上部構造(操舵室・船室・箱・荷・積み艇)が船体の外へ出ていないかを、5cm ごとの水平断面で数える。
overhang.py [型名...]   舷縁より下は同じ高さの外板、上は舷縁の幅と比べる。船体そのもの(外板・舷縁・帯板・船尾板・甲板)と艤装(索・帆柱・灯具・錨・防舷物)は別に数える"""
import sys,os,linecache;H=os.path.dirname(os.path.abspath(__file__));sys.path[:0]=[os.path.dirname(os.path.dirname(H)),H]
import numpy as np
from core import mb as MBm
from core.mb import MB,xf
import hull,ship as SH,boats as B
from core import out as O
SELF={'shell','rail','wale','deck','stern'};UP=['cabin','house','funnel','rowboat','netpile','barrel','crate','coil'];RIG=['pole','mast','boomsail','setsail','cloth','sidelights','porthole','lantern','lit_string','line','flag','swan','chain','bulb','S_cap'];SNOW={'snowcap','S_cap'}
OUT=[("q+[.05,0,-.75]",'船首の防舷物'),("d.sweep(spline([p-[.1,0,.2]",'船首材'),("d.sweep(spline([p+[.1,0,-.2]",'船尾材'),("p+[4.2,0,1.1]",'第一斜檣'),("c.m.cyl((2.6,0,2.4)",'帆桁'),("(2.75,0,2.35),.035",'提灯の腕'),("p=h.P(.40,h.zs(.40),s)",'櫂'),("G.window(c,M,min(wh_[0]",'船尾の窓'),("dz in(-.75,.75)",'船尾の飾り'),("q=hl.P(0.,zs0);t=np",'船尾の飾り'),("t0 in np.linspace(-1,1,20)",'船尾の飾り'),("zs0+1.45",'船尾灯の腕'),("p0,p1=hl.P(0.,.9)",'舵'),("bevel=.02);dk.box((0,-.07,0)",'砲門の蓋'),("(.05,.03,.40),'iron',M=M)",'砲門の蓋'),("swan(dk",'船首像'),("[0,0,k*.5]",'船首像'),("hl.zs(.93)-1.3",'錨'),("lantern_green')): u_=MS",'舷灯の台'),
 ("'rope',n=8);line",'防舷物'),("bl=sp.get('bowsprit'",'第一斜檣'),("p1+(tip-p1)*(t*.92)",'第一斜檣の帆'),("[(.1,.5)",''),("e0=hl.P(0.,hl.zs(0.))",'旗竿'),("e=h.P(0,h.zs(0))*[1,0,1]",'旗竿'),("Y.cyl(g0,g1",'ガフとブーム')]   # 船体の外に付くのが正しい物。元の行の文字で見分ける
TOP={'fishing','tug','packet','barge','lamp_boat','row','tallship'};DECK=[];_dk=hull.Hull.deck
def deck(s,m,mat,zf,*a,**k): DECK.append((s,zf));return _dk(s,m,mat,zf,*a,**k)
hull.Hull.deck=deck
row_=lambda f:f is not None and f.f_code.co_name in('row','lamp_boat')
def tag(mat):
    f=sys._getframe(2);n=[];rl=''
    while f is not None and f.f_code.co_name not in TOP: rl=linecache.getline(f.f_code.co_filename,f.f_lineno) if f.f_code.co_name=='rowboat' else rl;n.append(f.f_code.co_name);f=f.f_back
    ln=f.f_lineno if f is not None else 0
    tx=(linecache.getline(f.f_code.co_filename,ln) if f is not None else '')+(rl if row_(f) else '')
    if f is not None and f.f_code.co_name=='cap': return '雪'
    row=f is not None and f.f_code.co_name in('row','lamp_boat')
    if any(q in SNOW for q in n): return '雪'
    if 'rowboat' in n and not row: return '積み艇'
    if any(q in SELF for q in n): return '船体'
    for k,v in OUT:
        if k in tx: return '外付:'+v
    for q in UP:
        if q in n and q!='rowboat': return {'cabin':'操舵室・船室','house':'操舵室・船室','funnel':'煙突','netpile':'網の山','barrel':'樽','crate':'木箱','coil':'綱の輪'}[q]
    for q in RIG:
        if q in n: return '艤装:'+q
    return f'その他:{mat if isinstance(mat,str) else mat[0]}@{ln}'
_raw,_add,_init=MB.raw,MB.add,MB.__init__
def init(s,*a,**k): _init(s,*a,**k);s.tg=[]
def raw(s,V,F,mat,*a,**k):
    n=len(s.F);r=_raw(s,V,F,mat,*a,**k);[s.tg.append(tag(mat)) for _ in range(len(s.F)-n)];return r
def add(s,o,M=None,r=None):
    n=len(s.F);ln=[len(f) for f in o.F] if isinstance(o,MB) else None;t=list(o.tg) if ln else None;q=_add(s,o,M,r)
    if len(s.F)>n:
        if ln: f=s.F.pop();s.F+=np.split(f,np.cumsum(ln)[:-1]);s.tg+=t
        else: s.tg.append(tag('まとめ'))
    return q
def capped(cap0,**kw):
    def f(m,*a,**k):   # 元の形の札を残したまま、雪だけを足す
        me=cap0(m,*a,**k);n=sum(len(q) for q in m.F);F=np.concatenate(me.F);V=np.concatenate(me.V);_raw(m,V,F[n:],'snow_fine',N=np.zeros_like(V));m.tg.append('雪');return m
    return f
MB.__init__,MB.raw,MB.add=init,raw,add
hull.snowcap=B.snowcap=SH.snowcap=capped(hull.snowcap);SH.S_cap=B.S_cap=capped(SH.S_cap)
_lm,_lq=O.Out.light_mesh,O.Out.light_quad
def lm(f0):
    def f(*a,**k):
        d=f0(*a,**k);g=sys._getframe(1);fs=[]
        while g is not None: fs.append(g);g=g.f_back
        d['tg']='舷窓' if any(q.f_code.co_name=='porthole' for q in fs) or any('min(wh_[0]' in linecache.getline(q.f_code.co_filename,q.f_lineno) for q in fs if q.f_code.co_name=='tallship') else '';return d
    return f
O.Out.light_mesh=staticmethod(lm(_lm));O.Out.light_quad=staticmethod(lm(_lq))
def tab(h,z,n=600):
    u=np.linspace(0,1,n);P=h.P(u,np.full(n,z));k=h.zk(u)<z;return P[k,0],P[k,1]
def over(h,Q):
    """点 Q が外板(舷縁より上は舷縁)から外へ出た距離[m]。負は内側"""
    u=np.linspace(0,1,600);G=h.P(u,h.zs(u));zg=np.interp(Q[:,0],G[:,0],G[:,2]);z=np.minimum(Q[:,2],zg);o=np.full(len(Q),-9.);Z=np.round(z/.01).astype(int)
    for q in np.unique(Z):
        k=Z==q;zz=q*.01;zz=max(zz,-h.T*.6);X,Y=tab(h,min(zz,h.zs(.45)) if zz<h.zs(.45) else zz) if zz<=h.zs(.45) else (np.concatenate([[0]]),np.array([0.]))
        if zz>h.zs(.45):   # 舷弧の上: 舷縁より下にある所だけ外板がある。無い所は舷縁の幅
            P=h.P(u,np.minimum(zz,h.zs(u)));X,Y=P[:,0],P[:,1]
        x=Q[k,0];y=np.interp(x,X,Y);e=np.maximum(np.maximum(x-X.max(),X.min()-x),0);o[k]=np.where(e>0,np.hypot(e,np.maximum(np.abs(Q[k,1])-y,0)),np.abs(Q[k,1])-y)
    return o,zg
def slices(V,F,dz=.05):
    A=V[F];lo,hi=A[...,2].min(1),A[...,2].max(1);o=[V[np.unique(F)]]
    for z in np.arange(np.floor(lo.min()/dz),np.ceil(hi.max()/dz)+1)*dz:
        T=A[(lo<z)&(hi>z)]
        if not len(T): continue
        for a,b in((0,1),(1,2),(2,0)):
            p,q=T[:,a],T[:,b];k=(p[:,2]-z)*(q[:,2]-z)<0;p,q=p[k],q[k];t=(z-p[:,2])/(q[:,2]-p[:,2]);o.append(p+(q-p)*t[:,None])
    return np.concatenate(o)
def types():
    T={f'fish{k}':(lambda k=k:B.fishing(11+k,k)) for k in range(5)};T.update(fish3s=lambda:B.fishing(19,3,True),tug=B.tug,packet=B.packet,barge0=lambda:B.barge(21,0),barge1=lambda:B.barge(22,1),lampboat=B.lamp_boat,row0=lambda:B.row(31,'harbor_hull_white','harbor_hull_red',False),row1=lambda:B.row(32,'harbor_hull_green','harbor_hull_ochre',True),row2=lambda:B.row(33,'harbor_hull_oak','harbor_hull_blue',False),ship1=lambda:SH.tallship(1,SH.SHIP1),ship2=lambda:SH.tallship(2,SH.SHIP2));return T
if __name__=='__main__':
    T=types();names=sys.argv[1:] or list(T);bad=0;TH=.02
    for n in names:
        DECK.clear();c=T[n]();h=getattr(c,'hl',None) or DECK[0][0];m=c.m;g={}
        V=np.concatenate(m.V);
        for F,t in zip(m.F,m.tg): g.setdefault(t,[]).append(F)
        rows=[]
        for t,Fs in g.items():
            F=np.concatenate(Fs);Q=slices(V,F);o,zg=over(h,Q);k=o>TH
            if k.any() and t!='船体': rows.append((t,o,Q,zg,k))
        W=[l['V'] for l in c.L if l['spd'] in('window','window_dim') and l.get('tg')!='舷窓'];Q=np.concatenate(W) if W else np.zeros((0,3))
        if len(Q):
            o,zg=over(h,Q);k=o>TH
            if k.any(): rows.append(('窓の灯り',o,Q,zg,k))
        up=[r for r in rows if not r[0].startswith(('艤装','雪','外付'))];bad+=bool(up);print(f'{n}: 断面で2cm超のはみ出し 上部構造{len(up)}種 艤装{sum(r[0].startswith("艤装") for r in rows)}種')
        for t,o,Q,zg,k in rows:
            lo=k&(Q[:,2]<zg-.005);hi=k&~lo
            for lab,q in(('舷縁より下',lo),('舷縁より上',hi)):
                if q.any(): j=np.where(q)[0][o[q].argmax()];lv=len(np.unique(np.round(Q[q,2]/.05)));print(f'    {t} {lab}: 最大{o[j]*100:.0f}cm 断面{lv}段 z {Q[q,2].min():.2f}..{Q[q,2].max():.2f} x {Q[q,0].min():.2f}..{Q[q,0].max():.2f} 最大の点{Q[j].round(2).tolist()} 舷縁z{zg[j]:.2f}')
    print('型',len(names),'上部構造がはみ出す型',bad)
