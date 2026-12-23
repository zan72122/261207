"""樹木増幅器。conifer(rng,h,lod): lod0=街角の寄り用(小枝まで), lod1=中景, lod2=森林用(数千三角、複製前提)。bare(rng,h): 落葉した広葉樹(再帰分枝)。いずれも雪つき MB の build 済み mesh を返す。根元が原点。"""
import numpy as np
from .mb import *
from . import snow as S
def conifer(rng,h=12.,lod=1,snow=.10,slim=.26,garland=False):
    m=MB(int(rng.integers(1<<30)));R=h*slim;lean=rng.normal(0,.012,2)*h
    ax=lambda t:np.array([lean[0]*t*t,lean[1]*t*t,t*h])
    m.sweep([ax(t) for t in np.linspace(0,1,7)],[(np.cos(a),np.sin(a)) for a in np.linspace(0,2*np.pi,9 if lod==0 else 6)[:-1]],'bark',scl=[max(h*.017*(1-t),.008) for t in np.linspace(0,1,7)])
    n=max(9,int(h*(3.4,2.3,1.35)[lod]))
    for i in range(n):
        t=.06+.92*(i+rng.uniform(-.3,.3))/n;r=R*(1-t)**.8*(1+.10*rng.normal());k=int((7,6,5)[lod]+3*(1-t));a0=rng.uniform(0,6.28);c=ax(t)
        for j in range(k):
            a=a0+j*2*np.pi/k+rng.normal(0,.12);l=r*rng.uniform(.75,1.12)+.06;d=np.array([np.cos(a),np.sin(a),0]);s=np.linspace(0,1,5);dr=l*(.34+.16*(1-t));P=c+np.outer(s*l,d);P[:,2]+=-dr*s+dr*.55*s**3
            q=np.cross(d,[0,0,1.]);w=l*.30*np.array([.35,1.,.9,.55,.04])
            if True:
                (m.sweep(P,[(1,0),(-.5,.87),(-.5,-.87)],'bark',scl=np.linspace(.010+.012*l,.004,5),caps=False) if lod<2 else None);g=(1.,1.45,2.3)[lod]
                nt_=int((6+l*13)*(1,.52,.26)[lod])+1
                for u in range(nt_):
                    v=.10+.9*u/nt_;b=np.array([np.interp(v,s,P[:,x]) for x in range(3)]);sg=1 if u%2 else -1;tl=l*.34*(1-.62*v)*rng.uniform(.8,1.2)*g**.5+.03;e=d*.75+q*sg*.8;e=e/np.linalg.norm(e);tip=b+e*tl+[0,0,-tl*rng.uniform(.15,.42)];mid=(b+tip)/2+[0,0,tl*.06];ww=(.022+.05*tl)*g;f=np.cross(e,[0,0,1.])
                    V=np.array([b+f*ww*.5,b+[0,0,ww*.7],b-f*ww*.5,mid+f*ww-[0,0,ww*.5],mid+[0,0,ww*.8],mid-f*ww-[0,0,ww*.5],tip]);m.raw(V,[[0,3,4],[0,4,1],[1,4,5],[1,5,2],[3,6,4],[4,6,5],[0,2,5],[0,5,3],[3,5,6]],'fir',smooth=False)
    mesh=m.build();res=(.045,.08,.14)[lod]
    if snow>0: c=S.cap(mesh,depth=snow,res=max(res,h*.006),min_nz=.18,tan_rep=2.2,seed=int(rng.integers(999)),edge=.10,exclude=('bark',));f=MB();f.add(mesh);f.add(c);mesh=f.build()
    return mesh
def bare(rng,h=7.,depth=6,snow=.05,mat='bark',n=5,spread=33.,r0=None):
    """再帰分枝。雪は枝の上面に細く積もる"""
    m=MB(int(rng.integers(1<<30)))
    def br(p,d,l,r,k):
        q=[p];e=d.copy()
        for i in range(3): e=nrm(e+rng.normal(0,.10,3)+[0,0,.05]);q.append(q[-1]+e*l/3)
        m.sweep(q,[(np.cos(a),np.sin(a)) for a in np.linspace(0,2*np.pi,(n+2 if k>depth-2 else 4)+1)[:-1]],mat,scl=np.linspace(r,r*.68,4),caps=False)
        if snow>0 and k<depth and abs(e[2])<.93 and r>.006: Q=np.array(q);Q[:,2]+=r*.55;m.sweep(Q,[(-1,0),(0,.2),(1,0),(.55,1.1),(-.55,1.1)][::-1],'snow_fine',scl=np.linspace(r,r*.7,4)*.95+snow*.10,caps=False,up=(0,0,1))
        if k==0: return
        c=2 if rng.random()<.75 else 3;a0=rng.uniform(0,6.28);x=nrm(np.cross(e,[.3,.1,1.]));y=np.cross(e,x)
        for i in range(c): t=np.radians(spread*rng.uniform(.55,1.25));a=a0+i*2*np.pi/c+rng.normal(0,.4);br(q[-1],nrm(e*np.cos(t)+(x*np.cos(a)+y*np.sin(a))*np.sin(t)),l*rng.uniform(.68,.86),r*.66,k-1)
    br(np.zeros(3),nrm(np.array([rng.normal(0,.05),rng.normal(0,.05),1.])),h*.27,r0 or h*.022,depth);return m.build()
