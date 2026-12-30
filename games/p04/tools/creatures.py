#!/usr/bin/env python3
"""ふくろう・ひつじ・動く小物。+z が前"""
from figure import *
import colorsys
GEN,SKIN,HR,EMB,LTH,GLD,EYE,CLO,STAR,CRY,WOOL,FEA,PAGE,LEAF=0,1,2,3,4,5,6,7,8,9,10,11,12,13
GOLD=V(.95,.64,.24); rng=np.random.default_rng(8)
def tint(c,k,m): return c*(1-m[:,None])+np.asarray(k)*m[:,None]
def nz(p,f,s=0): q=p*f+s; return (np.sin(q[...,0]*1.7+np.sin(q[...,1]*2.1))+np.sin(q[...,1]*1.9+np.sin(q[...,2]*1.6))+np.sin(q[...,2]*2.3+np.sin(q[...,0]*1.3)))/3
# ================= ふくろう（立ち姿 約0.30m） =================
def owl():
    F=Fig(); B=F.bone; B('root',None,(0,0,0)); B('body','root',(0,.090,0)); B('head','body',(0,.196,.006)); 
    for s,k in((1,'L'),(-1,'R')): B('w1'+k,'body',(s*.062,.178,.004)); B('w2'+k,'w1'+k,(s*.072,.100,-.022)); B('leg'+k,'root',(s*.028,.062,.006)); B('lid'+k,'head',(s*.0265,.236,.040)); B('lid2'+k,'head',(s*.0265,.236,.040))
    B('tail','body',(0,.075,-.040))
    WH,GR,BF=V(.74,.70,.62),V(.36,.30,.25),V(.62,.46,.28)
    def body(p): d=smin(ell(p,(0,.120,.004),(.070,.088,.064)),ell(p,(0,.165,.002),(.060,.055,.052)),.03); return d
    v,t,n=mesh(body,(-.09,.02,-.09),(.09,.23,.09),.0042,3600); c=np.tile(WH,(len(v),1)); back=ss(.015,-.03,v[:,2]); sp=ss(.45,.8,np.sin(v[:,1]*260)*np.sin(np.arctan2(v[:,0],v[:,2])*13+np.floor(v[:,1]*83)*1.57)); c=tint(c,BF,.55*back); c=tint(c,GR,.55*sp*(.25+.75*back)); F.add(v,t,n,c,FEA,{'body':ss(.215,.175,v[:,1]),'head':ss(.175,.215,v[:,1])},np.stack([np.arctan2(v[:,0],v[:,2])*.5,v[:,1]*3],-1))
    H=V(0,.236,.004)
    def head(p):
        q=p-H; m=q.copy(); m[...,0]=np.abs(q[...,0]); d=ell(q,(0,0,0),(.0600,.0520,.0520)); disc=ell(m,(.0235,-.002,.030),(.034,.040,.024)); d=smin(d,disc,.010); d=smax(d,-sph(m,(.0265,.000,.0640),.0210),.012); d=smin(d,cap(q,(0,.018,.052),(0,-.012,.056),.0055,.0045),.012); return d
    v,t,n=mesh(head,H-V(.08,.075,.075),H+V(.08,.075,.085),.0030,6000); q=v-H; x=np.abs(q[:,0]); c=np.tile(WH,(len(v),1)); rr=np.sqrt(((x-.0255)/.0330)**2+((q[:,1]+.002)/.0385)**2); fr=q[:,2]>.012; c=tint(c,BF*.9,.75*np.exp(-((rr-1.0)/.10)**2)*fr); c=tint(c,V(.82,.79,.72),.8*ss(.95,.75,rr)*fr); c=tint(c,GR,.55*np.exp(-((rr-.48)/.10)**2)*fr); c=tint(c,BF,.6*ss(.02,-.02,q[:,2])); sp=ss(.4,.8,np.sin(q[:,1]*300+2)*np.sin(np.arctan2(q[:,0],q[:,1]+.05)*22)); c=tint(c,GR,.5*sp*ss(.02,-.01,q[:,2])); F.add(v,t,n,c,FEA,'head',np.stack([np.arctan2(q[:,1],x-.026)*.6,rr*.3],-1))
    a=np.linspace(0,np.pi*.60,14); b=np.linspace(0,2*np.pi,28,endpoint=False); P=np.stack([np.outer(np.sin(a),np.sin(b)),np.outer(np.sin(a),np.cos(b)),np.outer(np.cos(a),np.ones(28))],-1); vv,tt,_=grid(P); tt=tt[:,::-1] if (np.cross(vv[tt[40,1]]-vv[tt[40,0]],vv[tt[40,2]]-vv[tt[40,0]])@vv[tt[40,0]])<0 else tt
    for s,k in((1,'L'),(-1,'R')):
        E=V(s*.0265,.236,.0400); R=.0165; F.add(rot(vv*R,'y',s*.22)+E,tt,rot(vv,'y',s*.22),V(1.,.45,.06),EYE,'head',vv[:,:2])
        for nm,lo,hi,cc in(('lid',-.05,1.5,WH*.80),('lid2',-1.5,.05,WH*.86)):
            al=np.linspace(lo,hi,9); be=np.linspace(-1.35,1.35,18); G=np.stack([np.outer(np.cos(al),np.sin(be)),np.outer(np.sin(al),np.ones(18)),np.outer(np.cos(al),np.cos(be))],-1)*(R+.0010); v,t,n=grid(G,False); n=v/(R+.001); t=t if (np.cross(v[t[40,1]]-v[t[40,0]],v[t[40,2]]-v[t[40,0]])@v[t[40,0]])>0 else t[:,::-1]; A=-1.10 if nm=='lid' else .95; F.add(rot(rot(v,'x',A),'y',s*.22)+E,t,rot(rot(n,'x',A),'y',s*.22),cc,FEA,nm+k,v[:,:2]*8)
    v,t,n=mesh(lambda p:smin(cap(p-H,(0,.004,.056),(0,-.011,.0665),.0058,.0045),cap(p-H,(0,-.011,.0665),(0,-.0215,.0620),.0042,.0012),.004),H+V(-.02,-.035,.04),H+V(.02,.02,.08),.0014,500); F.add(v,t,n,V(.16,.11,.06),LTH,'head',v[:,:2]*4)
    # 翼：たたんだ形で作り、骨で開く。風切り羽は重ねた板
    for s,k in((1,'L'),(-1,'R')):
        S=V(s*.062,.178,.004)
        wing=lambda p:ell(rot(p,'x',.28,(s*.070,.13,-.008)),(s*.070,.128,-.006),(.0125,.070,.040)); v,t,n=mesh(wing,(s*.07-.035,.035,-.08),(s*.07+.035,.215,.06),.0036,1500); c=np.tile(BF*.95+WH*.15,(len(v),1)); row=np.sin(v[:,1]*330+np.cos(v[:,2]*300)*1.6); c=tint(c,WH,.55*ss(.35,.9,row)); c=tint(c,GR,.45*ss(-.5,-.95,row)); w2=ss(.125,.085,v[:,1]); F.add(v,t,n,c,FEA,{'w1'+k:1-w2,'w2'+k:w2},v[:,1:]*V(4,3))
        for i in range(11):
            f=i/10; y0=lerp(.150,.086,f); L=lerp(.060,.098,f); z0=lerp(-.034,-.012,f); u=np.linspace(0,1,8); C=np.stack([np.full(8,s*(.0745+.0016*(i%3)))-s*.016*u**2,y0-L*u*np.cos(.42+.10*f),z0-L*u*np.sin(.42+.35*(1-f))],-1); wd=.0092*np.interp(u,[0,.2,.75,1],[.5,1,1,.35]); vv_,tt_,nn,uv,ta=tube(C,np.tile(V(s,0,0),(8,1)),wd,.0011,6); bar=ss(.2,.7,np.sin(uv[:,1]*19)); c=tint(np.tile(WH*.95,(len(vv_),1)),BF*.7,.75*bar); w2=ss(.128,.095,vv_[:,1]) if i<4 else np.ones(len(vv_)); F.add(vv_,tt_,nn,c,FEA,{'w1'+k:1-w2,'w2'+k:w2},uv*V(.2,1))
        v,t,n=mesh(lambda p:cap(p,(s*.028,.075,.006),(s*.028,.022,.010),.0165,.0085),(s*.028-.03,0,-.03),(s*.028+.03,.11,.04),.004,300); F.add(v,t,n,WH*.9,FEA,'leg'+k,v[:,:2]*4)
        for ax,L in((-.55,.027),(0.,.030),(.55,.027),(3.14,.016)):
            d=V(np.sin(ax),0,np.cos(ax)); A=V(s*.028,.011,.010); v,t,n=mesh(lambda p:smin(cap(p,A,A+d*L+V(0,-.005,0),.0056,.0048),cap(p,A+d*L+V(0,-.005,0),A+d*(L+.009)+V(0,-.0095,0),.0030,.0008),.003),A-V(.045,.02,.045),A+V(.045,.015,.045),.0021,220); F.add(v,t,n,np.where((np.linalg.norm((v-A)*V(1,0,1),axis=1)>L+.002)[:,None],V(.05,.04,.035),V(.55,.42,.26)),LTH,'leg'+k,v[:,[0,2]]*4)
    for i in range(7):
        a=(i-3)*.13; u=np.linspace(0,1,7); L=.085-.006*abs(i-3); C=np.stack([np.sin(a)*L*u,.082-L*u*.72,-.040-L*u*.55-.001*abs(i-3)],-1); wd=.0115*np.interp(u,[0,.2,.8,1],[.5,1,1,.4]); v,t,n,uv,ta=tube(C,np.tile(V(0,.5,-1),(7,1)),wd,.0012,6); bar=ss(.2,.7,np.sin(uv[:,1]*17)); F.add(v,t,n,tint(np.tile(WH*.95,(len(v),1)),BF*.75,.7*bar),FEA,'tail',uv*V(.2,1))
    F.save('owl.bin')
# ================= ひつじ（肩高 約0.55m） =================
def sheep():
    F=Fig(); B=F.bone; B('root',None,(0,0,0)); B('body','root',(0,.40,0)); B('neck','body',(0,.47,.20)); B('head','neck',(0,.555,.300)); B('tail','body',(0,.45,-.29))
    for s,k in((1,'L'),(-1,'R')): B('ear'+k,'head',(s*.050,.585,.285)); B('lf'+k,'body',(s*.075,.30,.150)); B('lb'+k,'body',(s*.080,.30,-.150)); B('lid'+k,'head',(s*.0465,.572,.352))
    r=np.random.default_rng(3); pts=[]
    for i in range(320):                             # 黄金角で均等に散らし、少し乱す
        y=1-2*(i+.5)/320; q=np.sqrt(1-y*y); a=i*2.39996; d=V(q*np.cos(a),y,q*np.sin(a))+r.normal(size=3)*.035; pts.append(V(0,.415,-.02)+d/np.linalg.norm(d)*V(.158,.148,.262))
    from scipy.spatial import cKDTree; T=cKDTree(np.array(pts)); R_=r.uniform(.8,1.15,len(pts))
    def wool(p):
        d=smin(ell(p,(0,.415,-.02),(.150,.140,.252)),ell(p,(0,.475,.185),(.092,.098,.088)),.05); s=p.shape[:-1]; dd,ii=T.query(p.reshape(-1,3),k=2); m=np.exp(-(dd[:,0]/.024)**2)*R_[ii[:,0]]; sw=.0022*np.sin(dd[:,0]*420)*np.exp(-(dd[:,0]/.02)**2); return d-(.020*m+sw).reshape(s)
    v,t,n=mesh(wool,(-.24,.20,-.36),(.24,.64,.34),.0085,9500); c=np.tile(V(.62,.565,.47),(len(v),1)); g=(n*(v-V(0,.415,-.02))).sum(1)/np.linalg.norm(v-V(0,.415,-.02),axis=1); c*=(.55+.5*ss(.35,.95,g))[:,None]; c=tint(c,V(.44,.40,.30),.35*ss(.36,.26,v[:,1])); nk=ss(.10,.22,v[:,2])*ss(.38,.47,v[:,1]); F.add(v,t,n,c,WOOL,{'body':1-nk,'neck':nk},np.stack([v[:,2]*2.2+v[:,0],v[:,1]*2.2+v[:,0]*.7],-1))
    FA=V(.30,.215,.150)
    # 首：胴の奥から頭の中まで一続きの毛の筒。骨へなめらかに割りふり、うつむいても離れない
    nk_=[V(0,.445,.120),V(0,.490,.200),V(0,.545,.285)]
    def nwool(p): d=poly(p,nk_,[.088,.074,.060]); s=p.shape[:-1]; dd,ii=TN.query(p.reshape(-1,3),k=2); return d-(.013*np.exp(-(dd[:,0]/.021)**2)).reshape(s)
    q=[]; 
    for i in range(9):
        f=i/8; C_=nk_[0]*(1-f)+nk_[2]*f; ra=.094-.030*f
        for j in range(11): a=(j+.5*(i%2))/11*6.283; q.append(C_+V(np.cos(a),.80*np.sin(a),-.60*np.sin(a))*ra+r.normal(size=3)*.004)
    TN=cKDTree(np.array(q)); v,t,n=mesh(nwool,(-.13,.32,.0),(.13,.66,.36),.0075,2600); c=np.tile(V(.62,.565,.47),(len(v),1)); dd,_=TN.query(v); c*=(.62+.46*np.exp(-(dd/.020)**2))[:,None]; f=((v-nk_[0])@(nk_[2]-nk_[0]))/((nk_[2]-nk_[0])@(nk_[2]-nk_[0])); h=ss(.62,1.02,f); b=ss(.30,-.05,f)
    F.add(v,t,n,c,WOOL,{'body':b,'neck':(1-b)*(1-h),'head':(1-b)*h},np.stack([v[:,2]*2.6+v[:,0],v[:,1]*2.6+v[:,0]*.7],-1))
    def head(p): m=p.copy(); m[...,0]=np.abs(m[...,0]); d=smin(ell(p,(0,.570,.315),(.058,.062,.070)),cap(p,(0,.560,.350),(0,.528,.408),.046,.034),.03); d=smin(d,sph(m,(.036,.578,.345),.025),.016); d=smax(d,-sph(m,(.0125,.531,.4415),.0052),.004); d=smax(d,-(np.abs(p[...,1]-.514-.3*m[...,0]**1.)+0.0-.0012+np.maximum(.405-p[...,2],0)),.002); return d
    v,t,n=mesh(head,(-.09,.46,.22),(.09,.66,.47),.0046,4200); c=np.tile(FA,(len(v),1)); c=tint(c,V(.50,.33,.27),.7*ss(.405,.440,v[:,2])); c*=(1+.12*nz(v,60))[:,None]; F.add(v,t,n,c,FEA,'head',v[:,[0,2]]*V(1.3,8.5))
    tops=[V(r.uniform(-.045,.045),.622+r.uniform(-.004,.012),.300+r.uniform(-.035,.030)) for _ in range(15)]
    v,t,n=mesh(lambda p:np.min([sph(p,q,.021) for q in tops],0),(-.09,.57,.22),(.09,.68,.38),.0065,1500); F.add(v,t,n,V(.60,.545,.45),WOOL,'head',np.stack([v[:,2]*3+v[:,0],v[:,1]*3],-1))
    a=np.linspace(0,np.pi*.60,10); b=np.linspace(0,2*np.pi,20,endpoint=False); P=np.stack([np.outer(np.sin(a),np.sin(b)),np.outer(np.sin(a),np.cos(b)),np.outer(np.cos(a),np.ones(20))],-1); vv,tt,_=grid(P); tt=tt[:,::-1] if (np.cross(vv[tt[40,1]]-vv[tt[40,0]],vv[tt[40,2]]-vv[tt[40,0]])@vv[tt[40,0]])<0 else tt
    for s,k in((1,'L'),(-1,'R')):
        E=V(s*.0425,.577,.3510); F.add(rot(vv*.0215,'y',s*.95)+E,tt,rot(vv,'y',s*.95),V(.42,.22,.08),EYE,'head',vv[:,:2])
        al=np.linspace(-.05,1.5,8); be=np.linspace(-1.3,1.3,14); G=np.stack([np.outer(np.cos(al),np.sin(be)),np.outer(np.sin(al),np.ones(14)),np.outer(np.cos(al),np.cos(be))],-1)*.0228; v,t,n=grid(G,False); n=v/.0228; t=t if (np.cross(v[t[40,1]]-v[t[40,0]],v[t[40,2]]-v[t[40,0]])@v[t[40,0]])>0 else t[:,::-1]; O=lambda q:rot(rot(q,'x',-.50),'y',s*.95); F.add(O(v)+E,t,O(n),FA*.9,FEA,'lid'+k,v[:,:2]*8)
        ear=lambda p:smax(ell(rot(p,'z',s*.35,(s*.050,.588,.285)),(s*.092,.586,.283),(.050,.013,.021)),-ell(rot(p,'z',s*.35,(s*.050,.588,.285)),(s*.098,.590,.300),(.036,.008,.013)),.006); v,t,n=mesh(ear,(min(s*.03,s*.16),.53,.25),(max(s*.03,s*.16),.65,.33),.0034,700); F.add(v,t,n,FA*1.1,FEA,'ear'+k,v[:,[0,2]]*V(1.3,8.5))
        for nm,z in(('lf',.150),('lb',-.150)):
            x=s*(.075 if nm=='lf' else .080); L=lambda p:smin(poly(p,[V(x,.33,z),V(x,.20,z+(.004 if nm=='lf' else -.016)),V(x,.060,z)],[.046,.026,.019]),ell(p,(x,.030,z+.008),(.024,.032,.030)),.012); v,t,n=mesh(lambda p:np.maximum(L(p),-p[...,1]),(x-.07,-.004,z-.08),(x+.07,.36,z+.08),.0062,900); c=np.where((v[:,1]<.038)[:,None],V(.055,.045,.040),FA); F.add(v,t,n,c,FEA,nm+k,np.stack([(v[:,0]+v[:,2])*1.0,v[:,1]*6.5],-1))
    v,t,n=mesh(lambda p:np.min([sph(p,q,rr) for q,rr in((V(0,.45,-.285),.034),(V(0,.425,-.305),.032),(V(.008,.395,-.312),.028),(V(-.006,.368,-.312),.022))],0),(-.06,.33,-.36),(.06,.50,-.24),.008,500); F.add(v,t,n,V(.60,.545,.45),WOOL,'tail',v[:,1:]*3)
    F.save('sheep.bin')
# ================= 小物 =================
def torus(c,R,r,ax,n=48,k=10,sy=1.,sq=1.):
    a=np.arange(n)/n*2*np.pi; b=np.arange(k)/k*2*np.pi; X=V(*ax)/np.linalg.norm(ax); U=np.cross(X,V(0,0,1) if abs(X[2])<.9 else V(1,0,0)); U/=np.linalg.norm(U); W=np.cross(X,U); d=np.cos(a)[:,None]*U+np.sin(a)[:,None]*W; f=lambda q:np.sign(q)*np.abs(q)**sq
    P=V(*c)+d[:,None]*(R+r*f(np.cos(b)))[None,:,None]+X*(r*sy*f(np.sin(b)))[None,:,None]; P=np.concatenate([P,P[:1]]); v,t,nn=grid(P,True); t=t[:,::-1] if vol(v,t)<0 else t; return v,t,vnorm(v,t)
def rod(a,b,r,k=10,r2=None):
    a,b=V(*a),V(*b); r2=r if r2 is None else r2; T=b-a; L=np.linalg.norm(T); T/=L; U=np.cross(T,V(0,0,1) if abs(T[2])<.9 else V(1,0,0)); U/=np.linalg.norm(U); W=np.cross(T,U); an=np.arange(k)/k*2*np.pi; d=np.cos(an)[:,None]*U+np.sin(an)[:,None]*W; P=np.stack([a+d*1e-5,a+d*r,b+d*r2,b+d*1e-5]); rows=[P[0],P[1],P[1],P[2],P[2],P[3]]; v,t,n=grid(np.stack(rows),True); t=t[:,::-1] if vol(v,t)<0 else t; return v,t,vnorm(v,t)
def ball(c,r,n=16,m=24):
    a=np.linspace(1e-4,np.pi-1e-4,n); b=np.arange(m)/m*2*np.pi; P=np.stack([np.outer(np.sin(a),np.sin(b)),np.outer(np.cos(a),np.ones(m)),np.outer(np.sin(a),np.cos(b))],-1); v,t,_=grid(P); t=t[:,::-1] if vol(v,t)<0 else t; return v*r+V(*c),t,v.copy()
def bx(c,h,b=.1):
    v,t,n=mesh(lambda p:box(p,c,h,min(h)*b),V(*c)-V(*h)*1.2-.002,V(*c)+V(*h)*1.2+.002,max(min(h)*.5,max(h)/14),160); return v,t,n
def star3(c,R,th,nrm=(0,0,1),up=(0,1,0),n=5,inner=.46):
    Z=V(*nrm)/np.linalg.norm(nrm); up=(0,0,1) if abs(V(*up)@Z)>.98 else up; Y=V(*up)-Z*(V(*up)@Z); Y/=np.linalg.norm(Y); X=np.cross(Y,Z); a=np.arange(2*n)*np.pi/n; r=np.where(np.arange(2*n)%2,R*inner,R); P=[];T=[]
    for zc,zr,f in((th,th*.2,1),(-th,-th*.2,-1)):
        for i in range(2*n):
            j=(i+1)%(2*n); g=lambda i:V(*c)+X*r[i]*np.sin(a[i])+Y*r[i]*np.cos(a[i])+Z*zr; tri=[V(*c)+Z*zc,g(i),g(j)]; tri=tri[::-1] if f>0 else tri; T.append([len(P),len(P)+1,len(P)+2]); P+=tri
    v,t=np.array(P),np.array(T); return v,t,vnorm(v,t)
def blossom(c,R,nrm,r,n=5):
    """丸い花びら5枚の花。花びらは中ほどがくぼみ、先が少し反る。色の濃さは芯から先へ"""
    Z=V(*nrm)/np.linalg.norm(nrm); up=V(0,0,1) if abs(Z[1])>.98 else V(0,1,0); Y=up-Z*(up@Z); Y/=np.linalg.norm(Y); X=np.cross(Y,Z); P=[];T=[];C=[]; a0=r.uniform(0,6.28)
    ts=[0.,.30,.62,.88,1.]; wd=[.10,.30,.43,.34,.10]
    for i in range(n):
        a=a0+i/n*6.283+r.uniform(-.06,.06); D=X*np.sin(a)+Y*np.cos(a); W=X*np.cos(a)-Y*np.sin(a); o=len(P); l=r.uniform(.92,1.06); cup=r.uniform(.24,.38)
        for t,w in zip(ts,wd):
            for e in(-1,0,1): notch=.05*(t>.95)*(e==0); P.append(V(*c)+(D*(t*l-notch+.05)+W*w*e+Z*(cup*t*(1.15-.55*t)+.10*abs(e)*w/.43+.012*i))*R); C.append(ss(.0,.62,t)-.10*(e==0)*(1-t))
        for q in range(4):
            for e in(0,1): b=o+q*3+e; T+=[[b,b+4,b+1],[b,b+3,b+4]]
    o=len(P); P.append(V(*c)+Z*R*.20); C.append(.10)
    for j in range(7): a=j/7*6.283; P.append(V(*c)+(X*np.sin(a)+Y*np.cos(a))*R*.17+Z*R*.07); C.append(-.25)
    T+=[[o,o+1+j,o+1+(j+1)%7] for j in range(7)]; v,t=np.array(P),np.array(T); nn=vnorm(v,t); f=np.sign((nn@Z)+1e-9); return v,t,nn*f[:,None],np.array(C)
class Props:
    def __init__(s): s.F=Fig(); s.F.bone('o',None,(0,0,0)); s.r={}; s.n=0
    def begin(s,k): s.k=k; s.i0=sum(len(q['t']) for q in s.F.p)
    def end(s): n=sum(len(q['t']) for q in s.F.p); s.r[s.k]=[s.i0*3,(n-s.i0)*3]
    def add(s,m,col,mat,uv=None,tan=None): v,t,n=m[:3]; s.F.add(v,t,n,col,mat,'o',v[:,:2]*4 if uv is None else uv,tan)
def props():
    G=Props()
    # --- 星：ふっくらした五つの山。てのひらに乗る ---
    G.begin('star')
    def st(p):
        a=np.arctan2(p[...,0],p[...,1]); k=2*np.pi/5; a=np.abs((a+k/2)%k-k/2); r=np.hypot(p[...,0],p[...,1]); x,y=r*np.cos(a),r*np.sin(a); A=V(.100,0); C=V(.046*np.cos(k/2),.046*np.sin(k/2)); nx,ny=(C-A)[1],-(C-A)[0]; L=np.hypot(nx,ny); d=((x-A[0])*nx+(y-A[1])*ny)/L; d=-d if ((0-A[0])*nx)/L>0 else d; zt=.040*np.clip(1-(r/.105),0,1)**.62; d3=np.hypot(np.maximum(d+.018,0),np.maximum(np.abs(p[...,2])-zt*.62,0))-.0165; return d3
    v,t,n=mesh(st,(-.12,-.12,-.06),(.12,.12,.06),.0052,2600); G.add((v,t,n),(1,.72,.30),STAR); G.end()
    # --- 灯籠の硝子（樽形） ---
    G.begin('glass'); y=np.linspace(-.150,.150,11); a=np.arange(30)/30*2*np.pi; P=np.stack([np.stack([(.108+.022*np.cos(q/.15*1.45))*np.sin(a),np.full(30,q),(.108+.022*np.cos(q/.15*1.45))*np.cos(a)],-1) for q in y]); G.add(grid(P) if vol(*grid(P)[:2])>0 else grid(P,flip=True),(.8,.85,.9),GEN); G.end()
    # --- 天球儀：外の輪（子午線）と、回る黄道・赤道の輪、太陽と月 ---
    B=GOLD; G.begin('arm0')
    G.add(torus((0,0,0),.62,.020,(1,0,0),72,8,.55,.5),B,GLD); G.add(torus((0,0,0),.655,.026,(0,1,0),80,8,.35,.4),B*.92,GLD)
    for i in range(36): a=i/36*2*np.pi; G.add(rod((.638*np.sin(a),.010,.638*np.cos(a)),((.672 if i%3 else .678)*np.sin(a),.010,(.672 if i%3 else .678)*np.cos(a)),.0034 if i%3 else .0052,5),V(.10,.08,.14),GEN)
    for i in range(4): a=i*np.pi/2+np.pi/4; C=cr([(.655*np.sin(a),-.01,.655*np.cos(a)),(.60*np.sin(a),-.30,.60*np.cos(a)),(.34*np.sin(a),-.60,.34*np.cos(a)),(.16*np.sin(a),-.735,.16*np.cos(a))],16); v,t,n,uv,ta=tube(C,np.tile(V(np.cos(a),0,-np.sin(a)),(16,1)),np.linspace(.024,.018,16),np.linspace(.013,.020,16),8); G.add((v,t,n),B*.95,GLD)
    G.add(ball((0,-.700,0),.055),B,GLD); G.add(torus((0,-.725,0),.17,.022,(0,1,0),40,8),B*.9,GLD); G.end()
    G.begin('arm1'); G.add(torus((0,0,0),.565,.017,(0,1,0),72,8,.9,.5),B,GLD); G.add(torus((0,0,0),.565,.013,(1,0,0),64,8,.8,.5),B*.95,GLD); G.add(torus((0,0,0),.565,.013,(0,0,1),64,8,.8,.5),B*.95,GLD)
    for s in(1,-1): G.add(torus((0,s*.40,0),.40,.010,(0,1,0),56,6),B*.9,GLD)
    G.add(rod((0,-.60,0),(0,.60,0),.0095,8),B,GLD); G.add(ball((0,.60,0),.026,10,14),B,GLD); v,t,n=ball((0,0,0),.105,22,36); c=tint(np.tile(V(.030,.060,.190),(len(v),1)),V(.20,.27,.14),ss(.10,.35,nz(v,26)+.6*nz(v,60,3))); G.add((v,t,n),c,LTH); G.end()
    G.begin('arm2'); G.add(torus((0,0,0),.500,.024,(0,1,0),72,8,.22,.4),B,GLD)
    for i in range(12): a=i/12*2*np.pi; G.add(star3((.500*np.sin(a),.010,.500*np.cos(a)),.016,.006,(0,1,0)),V(.30,.36,.75),GLD)
    v,t,n=ball((0,0,.50),.052,16,24); G.add((v,t,n),B*1.05,GLD)
    for i in range(12): a=i/12*2*np.pi; d=V(np.cos(a),np.sin(a),0); G.add(rod(V(0,0,.50)+d*.054,V(0,0,.50)+d*(.092 if i%2 else .078),.0085,6,.0012),B*1.05,GLD)
    v,t,n=mesh(lambda p:np.maximum(sph(p,(0,0,-.50),.056),-sph(p,(.030,.006,-.488),.050)),(-.07,-.07,-.57),(.07,.07,-.43),.0042,1100); G.add((v,t,n),V(.74,.76,.84),GLD); G.end()
    # --- 風見：矢と星 ---
    G.begin('vane'); G.add(rod((0,0,0),(0,.62,0),.016,8,.010),B*.8,GLD); G.add(ball((0,.30,0),.045,10,16),B,GLD); G.add(rod((0,.60,-.42),(0,.60,.40),.011,8),B,GLD); v,t,n=star3((0,.60,.47),.105,.018,(1,0,0),(0,0,1)); G.add((v,t,n),B,GLD)
    for q in(-.40,-.32,-.24): G.add(bx((0,.60,q),(.004,.075,.026)),B*.9,GLD)
    G.add(star3((0,.78,0),.13,.022,(1,0,0)),B,GLD); G.end()
    # --- 星の地球儀（机の上）と、ひらいた本 ---
    G.begin('globe'); v,t,n=ball((0,0,0),.165,36,64); u=np.arctan2(v[:,0],v[:,2]); c=np.tile(V(.020,.032,.115),(len(v),1)); r=np.random.default_rng(5); m=np.zeros(len(v)); D=v/.165; S=[(lambda d:d/np.linalg.norm(d))(r.normal(size=3)) for _ in range(46)]
    for q in S: m=np.maximum(m,ss(.0021,.0006,1-D@q))
    G.add((v,t,n),tint(c,GOLD,m),LTH)
    for q in S[:34]: G.add(star3(q*.1655,.013,.0022,q,(0,1,.01)),GOLD,GLD)
    for i in range(0,33,1):
        a,b=S[i],S[min(range(i+1,46),key=lambda j:-S[j]@S[i])]; C=np.array([(lambda d:d/np.linalg.norm(d))(lerp(a,b,x))*.1660 for x in np.linspace(0,1,8)]); v,t,n,uv,ta=tube(C,C,.0016,.0010,5); G.add((v,t,n),GOLD*.8,GLD)
    G.add(torus((0,0,0),.1665,.0022,(0,1,0),64,5),GOLD,GLD); G.end()
    G.begin('globe0'); G.add(torus((0,0,0),.190,.0085,(0,0,1),60,8,.6,.5),B,GLD); G.add(rod((0,-.19,0),(0,-.26,0),.014,10),B,GLD); G.add(rod((0,-.262,0),(0,-.282,0),.100,28,.108),V(.16,.075,.035),LTH); G.add(torus((0,-.262,0),.098,.006,(0,1,0),36,6),B,GLD); G.end()
    def leafpage(s,y0,th,col,mat,w=.150,h=.215,bend=.020,n=12):
        x=np.linspace(0,1,n); prof=np.stack([s*w*x,y0+bend*np.sin(np.clip(x*1.25,0,1)*np.pi)*(1-.35*x)],-1); R=[]
        for z in(-h/2,h/2): R.append(np.concatenate([np.stack([prof[:,0],prof[:,1]+th,np.full(n,z)],-1),np.stack([prof[::-1,0],prof[::-1,1],np.full(n,z)],-1)]))
        Pp=np.stack([R[0].mean(0)+(R[0]-R[0].mean(0))*.0+0*R[0],R[0],R[0],R[1],R[1],R[1].mean(0)+0*R[1]]); v,t,nn=grid(Pp); t=t[:,::-1] if vol(v,t)<0 else t; return v,t,vnorm(v,t)
    G.begin('book')
    for s in(1,-1):
        G.add(leafpage(s,0,.006,0,0,.160,.228,.004),V(.16,.05,.07),LTH); 
        for i in range(4): G.add(leafpage(s,.007+.0042*i,.0038,0,0,.150-.002*i,.214,.012+.004*i),V(.56,.50,.39)*(1-.05*(i%2)),PAGE)
        for i in range(7): y=.062-.022*i
    G.end(); G.begin('page'); G.add(leafpage(1,.026,.0012,0,0,.146,.212,.026),V(.58,.52,.41),PAGE); G.end()
    G.begin('tome'); G.add(bx((0,0,0),(.030,.170,.100),.12),V(.13,.17,.42),CLO); G.add(bx((0,0,-.004),(.024,.163,.098),.05),V(.60,.53,.41),PAGE)
    for yy in(-.11,.10): G.add(bx((0,yy,.004),(.0315,.007,.0985),.2),B,GLD)
    G.add(star3((0,.0,.1005),.019,.004),B,GLD); G.end()
    # --- 水晶の群れ（六角柱）を3種 ---
    for q in range(3):
        G.begin(f'cry{q}'); r=np.random.default_rng(30+q); N=[7,6,5][q]
        for i in range(N):
            a=r.uniform(0,6.28); tl=0.06 if i==0 else r.uniform(.25,.62); L=(1. if i==0 else r.uniform(.38,.78))*[.62,.50,.40][q]; R=L*r.uniform(.12,.17); d=V(np.sin(a)*np.sin(tl),np.cos(tl),np.cos(a)*np.sin(tl)); b=V(np.sin(a),0,np.cos(a))*(.0 if i==0 else R*1.1+.03); U=np.cross(d,V(0,0,1)); U/=np.linalg.norm(U); W=np.cross(d,U); an=np.arange(6)/6*2*np.pi+r.uniform(0,1); rr=1+r.uniform(-.13,.13,6); rg=lambda k,f:b+d*(L*k-.08)+(np.cos(an)[:,None]*U+np.sin(an)[:,None]*W)*(R*f*rr)[:,None]; top=b+d*(L-.08)+U*R*.12; P=[rg(0,.86),rg(.5,1.),rg(.76+.05*r.uniform(-1,1),.96)]; V_=[];T_=[];UV=[]
            def quad(*c):
                k=len(V_); V_.extend(c); T_.extend([[k,k+1,k+2]]+([[k,k+2,k+3]] if len(c)>3 else []))
            for j in range(6):
                m=(j+1)%6; quad(P[0][j],P[0][m],P[1][m],P[1][j]); quad(P[1][j],P[1][m],P[2][m],P[2][j]); quad(P[2][j],P[2][m],top)
            v,t=np.array(V_),np.array(T_); t=t[:,::-1] if vol(v,t)<0 else t; n=vnorm(v,t); h=((v-b)@d)/L; hue=[.74,.62,.86][q]+r.uniform(-.03,.03); c=np.array([np.array(colorsys.hsv_to_rgb(hue%1,lerp(.62,.22,min(1,max(0,x))),.95))**2.2*lerp(.30,1.0,min(1,max(0,x))) for x in h]); G.add((v,t,n),c,CRY,np.stack([h,np.full(len(h),i*.37)],-1))
        G.end()
    # --- 星の木：芽・若木・満開 ---
    def treeg(k,seed,trunkH,r0,depth,spread,leafN,flowN,leafS):
        r=np.random.default_rng(seed); tips=[]; ends=[]; G.begin(f'tree{k}'); BK=V(.40,.36,.34)
        def br(p,d,L,R,g):
            n=9; P=[p]; q=p.copy(); e=d.copy()
            for i in range(n-1): e=e+r.normal(size=3)*.11+V(0,.05,0); e/=np.linalg.norm(e); q=q+e*L/(n-1); P.append(q)
            P=np.array(P); w=np.linspace(R,R*.60 if g<depth else R*.16,n); N=np.tile(V(.3,.1,1),(n,1)); v,t,nn,uv,ta=tube(P,N,w*(1+.05*np.sin(np.arange(n)*2.)),w,8 if R>.02 else 6); G.add((v,t,nn),BK*(1+.16*nz(v,30))[:,None],LTH,uv*V(.8,2.2))
            if g>=depth: tips.extend([(P[j],e) for j in range(3,n)]); ends.append((P[-1],e)); return
            m=r.integers(3,5) if g>0 else 4
            for i in range(m): a=i/m*6.28+r.uniform(-.4,.4); s=V(np.sin(a),r.uniform(.15,.75),np.cos(a)); dd=e*.55+s*spread; dd/=np.linalg.norm(dd); br(P[-1 if i else -2],dd,L*r.uniform(.58,.78),R*.60,g+1)
            if g>=1: tips.extend([(P[j],e) for j in range(5,n)])
        br(V(0,-.02,0),V(.05,1,.02),trunkH,r0,0)
        if k:
            for i in range(5): a=i/5*6.28+.3; C=cr([(0,.10,0),(.05*np.sin(a),.04,.05*np.cos(a)),(.16*np.sin(a),.00,.16*np.cos(a)),(.26*np.sin(a),-.06,.26*np.cos(a))],8)*V(r0/.055,1,r0/.055); v,t,n,uv,ta=tube(C,np.tile(V(0,1,.01),(8,1)),np.linspace(r0*.6,r0*.12,8),np.linspace(r0*.6,r0*.12,8),7); G.add((v,t,n),BK*.95,LTH,uv)
        C=np.mean([p for p,_ in tips],0)
        VV=[];TT=[];NN=[];CC=[];UU=[]
        for i in range(leafN):
            p,e=tips[r.integers(len(tips))]; p=p+r.normal(size=3)*(.002+.003*k); d=e*.4+r.normal(size=3)*.7+V(0,-.25,0); d/=np.linalg.norm(d); sd=np.cross(d,r.normal(size=3)); sd/=np.linalg.norm(sd); up=np.cross(sd,d); L=leafS*r.uniform(.7,1.2); o=len(VV); hw=L*.27; VV+=[p+d*L*t+sd*hw*e_+up*(L*.10*abs(e_)-L*.22*t*t) for t in(0,.5,1) for e_ in(-1,0,1)]; TT+=[[o+r_*3+c_+x for x in tr] for r_ in(0,1) for c_ in(0,1) for tr in((0,1,4),(0,4,3))]; no=(p-C); no/=np.linalg.norm(no)+1e-6; no=no*.75+up*np.sign(up@no+1e-9)*.45; no/=np.linalg.norm(no); NN+=[(lambda z:z/np.linalg.norm(z))(no-sd*e_*.38*np.sign(up@no+1e-9)+d*t*.20) for t in(0,.5,1) for e_ in(-1,0,1)]; cc=lerp(V(.10,.20,.13),V(.22,.34,.20),r.random())*r.uniform(.8,1.2); CC+=[cc*k_ for k_ in(.8,.8,.8,1,1,1,1.15,1.15,1.15)]; UU+=[[t*2-1,e_] for t in(0,.5,1) for e_ in(-1,0,1)]
        G.add((np.array(VV),np.array(TT),np.array(NN)),np.array(CC),LEAF,np.array(UU)); G.end()
        G.begin(f'tflow{k}'); F_=[]
        for i in range(flowN):
            p,e=ends[(i*(1 if k==0 else 7))%len(ends)] if i<len(ends) else tips[r.integers(len(tips))]; o=(p-C)/np.linalg.norm(p-C+1e-6); p=p+o*.004; nd=o+r.normal(size=3)*.4; v,t,nn,sh=blossom(p,(.052 if k<2 else .062)*r.uniform(.8,1.2),nd,r); G.add((v,t,nn),lerp(V(1.,.62,.20),V(1.,.90,.70) if i%3 else V(.98,.66,.84),np.clip(sh,0,1)[:,None])*(.55+.45*np.clip(sh,0,1))[:,None],STAR); 
        G.end()
        print('木',k,'先端',len(tips))
    treeg(0,3,.20,.013,1,.55,26,3,.062); treeg(1,6,.52,.030,2,.75,300,26,.085); treeg(2,12,.86,.062,3,.85,1500,120,.105)
    # --- 弓形の流れ星のしっぽは実行側。りぼん付きの羽ペン ---
    G.begin('quill'); C=cr([(0,0,0),(.01,.08,0),(.03,.17,.0),(.075,.25,0)],14); v,t,n,uv,ta=tube(C,np.tile(V(0,0,1),(14,1)),np.interp(np.linspace(0,1,14),[0,.3,.4,.8,1],[.0022,.0024,.020,.018,.002]),.0014,6); G.add((v,t,n),tint(np.tile(V(.72,.70,.66),(len(v),1)),V(.30,.36,.62),ss(.4,.9,uv[:,1])),FEA,uv); G.add(rod((0,-.045,0),(0,.012,0),.030,18,.022),V(.05,.07,.18),LTH); G.add(torus((0,.012,0),.020,.004,(0,1,0),24,6),B,GLD); G.end()
    for q in G.F.p: q['I'][:]=0
    G.F.save('props.bin',dict(parts=G.r))
    print({k:v[1]//3 for k,v in G.r.items()})
import sys
for k in (sys.argv[1:] or ['owl','sheep','props']): globals()[k]()
