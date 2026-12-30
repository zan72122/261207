# ウーパールーパー
import numpy as np
from sdf import *
from common import *
def axo():
    bones=[('root',-1,(0,.10,0)),('head',0,(0,.12,.13)),('gillL',1,(.10,.15,.13)),('gillR',1,(-.10,.15,.13)),('tail',0,(0,.09,-.17)),('tail2',4,(0,.09,-.33)),('armL',0,(.075,.07,.09)),('armR',0,(-.075,.07,.09)),('legL',0,(.07,.06,-.12)),('legR',0,(-.07,.06,-.12))]
    S='#f6b9b4';G='#e4576b'
    ps=[P(chain([(0,.095,.10),(0,.10,-.02),(0,.088,-.17)],[.083,.090,.062]),'root',S,0,.06),P(ell((0,.128,.205),(.132,.088,.112)),'head',S,0,.05),P(ell((0,.108,.262),(.098,.055,.072)),'head',S,0,.05),
        P(chain([(0,.086,-.17),(0,.080,-.27)],[.056,.040]),'tail',S,0,.03),P(chain([(0,.080,-.27),(0,.082,-.36),(0,.10,-.46)],[.040,.026,.010]),'tail2',S,0,.03),
        P(ell((0,.118,-.27),(.010,.062,.13)),'tail','#f9cfc4',0,.02),P(ell((0,.112,-.38),(.009,.060,.10)),'tail2','#f9cfc4',0,.02),P(ell((0,.175,-.06),(.009,.030,.16)),'root','#f9cfc4',0,.02)]
    def side(s,t):
        r=[P(cap((s*.065,.07,.085),(s*.125,.035,.105),.026,.021),'arm'+t,S,0,.025),P(cap((s*.055,.06,-.11),(s*.115,.035,-.105),.027,.021),'leg'+t,S,0,.025)]
        for b,c,z in(('arm',(s*.125,.030,.105),1),('leg',(s*.115,.030,-.105),1)):
            for i in range(4):
                a=(i-1.5)*.5;d=V(s*np.cos(a),-.25,np.sin(a)+.25);d/=np.linalg.norm(d);r.append(P(cap(V(*c)+d*.012,V(*c)+d*.045,.0105,.008),b+t,S,0,.010))
        for i,(el,bz,ln) in enumerate(((52,-.10,.19),(24,-.38,.205),(-4,-.55,.17))):
            o=V(s*(.108-.006*i),.165-.026*i,.150-.012*i);e=np.radians(el);d=V(s*np.cos(e),np.sin(e),bz);d/=np.linalg.norm(d)
            pts=[o,o+d*ln*.5+V(0,.010,0),o+d*ln+V(0,.028,-.012)];r.append(P(chain(pts,[.0165,.0125,.006]),'gill'+t,G,0,.012))
            for k in range(7):
                f=.22+.11*k;base=o+d*ln*f+V(0,.024*f,0)
                for sg in(1,-1):
                    u=V(0,sg*.85,-.25)+d*.75;u/=np.linalg.norm(u);r.append(P(cap(base,base+u*(.046-.014*abs(f-.5)*2),.0075,.0045),'gill'+t,G,0,.006))
        return r
    ps+=both(side);ps.append(P(tor((0,.133,.290),.066,.0055,rot(-20,0,0)),'head',S,sub=True,k=.008))
    def paint(v,n,c,f,_):
        b=sst(.2,-.7,n[:,1])*(v[:,1]<.13);c=mix(c,lin('#ffe3d6'),b*.8);ck=sst(.032,.012,np.hypot(np.abs(v[:,0])-.092,v[:,1]-.105))*(v[:,2]>.22);c=mix(c,lin('#f07c80'),ck*.7)
        sp=(nz(v,58,1.3)>.42)*(n[:,1]>.2);c=mix(c,lin('#ef9a9a'),sp*.45);return c,f*0
    m=mesh(ps,bones,.0072,lo=(-.36,-.01,-.5),hi=(.36,.40,.36),paint=paint,tris=15000,wk=.02);m['mat']=np.full(len(m['v']),7);pack(m,bones,'axo')
axo()
