# はりねずみ
import numpy as np
from sdf import *
from common import *
def hedge():
    bones=[('root',-1,(0,.16,-.03)),('head',0,(0,.15,.13)),('nose',1,(0,.13,.24)),('armL',0,(.08,.07,.11)),('armR',0,(-.08,.07,.11)),('legL',0,(.085,.07,-.1)),('legR',0,(-.085,.07,-.1))]
    C='#ecd2ab'
    ps=[P(ell((0,.165,-.03),(.155,.135,.195)),'root','#8d6a4c',.0,.05),P(ell((0,.10,-.01),(.142,.085,.175)),'root',C,.8,.05),P(ell((0,.150,.135),(.098,.088,.080)),'head',C,.7,.05),P(cap((0,.128,.18),(0,.128,.258),.050,.024),'nose',C,.4,.05),P(ell((0,.136,.285),(.021,.018,.017)),'nose','#3b2a2c',0,.008)]
    ps+=both(lambda s,t:[P(ell((s*.075,.028,.115),(.028,.026,.040)),'arm'+t,'#d79f86',0,.02),P(cap((s*.08,.09,.09),(s*.076,.04,.108),.034,.026),'arm'+t,C,.4,.03),P(ell((s*.082,.028,-.085),(.030,.026,.044)),'leg'+t,'#d79f86',0,.02),P(cap((s*.085,.09,-.10),(s*.083,.04,-.09),.036,.028),'leg'+t,C,.4,.03),P(ell((s*.072,.212,.120),(.028,.030,.015),rot(10,s*25,0)),'head','#c99a7a',.2,.015)])
    def paint(v,n,c,f,_):
        ck=sst(.035,.012,np.hypot(np.abs(v[:,0])-.062,v[:,1]-.125))*(v[:,2]>.16);c=mix(c,lin('#e99a83'),ck*.5);return c,f
    m=mesh(ps,bones,.0098,lo=(-.2,-.01,-.26),hi=(.2,.33,.33),paint=paint,tris=6000,wk=.022);m['mat']=np.where(m['fur']>.05,0,1)
    # 針：黄金角で並べ、うしろへ寝かせる
    q=np.random.RandomState(3);pts=[];dirs=[];L=[];R=[];n=760;ce=V(0,.165,-.03);r=V(.150,.130,.190)
    for i in range(n):
        y=1-2*(i+.5)/n;a=i*2.39996;rr=np.sqrt(1-y*y);u=V(rr*np.cos(a),y,rr*np.sin(a));p=ce+u*r
        if p[1]<.125+.05*max(0,u[2]) or (u[2]>.55 and p[1]<.225):continue
        nn=u/r;nn/=np.linalg.norm(nn);d=nn+V(0,.12,-.75)*(.75)+q.normal(size=3)*.10;d/=np.linalg.norm(d);pts.append(p-nn*.006);dirs.append(d);L.append(.082+.022*q.rand()-(.03 if u[2]>.4 else 0));R.append(.0078)
    k=cones(pts,dirs,L,R,lin('#5c3f30'),lin('#f3dcb2'),'root',bones);k['mat']=np.full(len(k['v']),6)
    j=join([m,k]);j['mat']=np.concatenate([m['mat'],k['mat']]);pack(j,bones,'hedge')
hedge()
