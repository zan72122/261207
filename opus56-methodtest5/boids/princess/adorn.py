# 冠・首飾り・耳飾り：麦の穂の金冠に、真珠と青い石
GOLD,PEARL,SAPH=0,1,2;JW=Mesh(P=3,N=3,U=4,W=len(GROUP));hw_=np.eye(len(GROUP))[4]
HM=trimesh.Trimesh(S1['R'],S1['F'],process=False)
def jput(P,F,N,mat,W,rest=False,u=0.):
    if rest:P=toP(P);N=dirP(N)
    n=len(P);JW.add(P,F,N=N,U=np.tile([u,0,0,mat],(n,1)),W=np.tile(W,(n,1)) if W.ndim==1 else W)
def jtube(L,r,mat=GOLD,k=6,rest=True,W=hw_,closed=False):
    L=np.asarray(L);L=np.concatenate([L,L[:1]]) if closed else L;P,F,N=tube(L,r if np.isscalar(r) else np.asarray(r),k,cap=not closed);jput(P,F,N,mat,W,rest)
def jball(c,s,mat,M=None,nu=10,nv=7,rest=True,W=hw_):
    P,F,N=ball(1,nu,nv);s=np.asarray(s,float)*np.ones(3);Q=P*s;N=nrm(N/s);M=np.eye(3) if M is None else M;jput(Q@M.T+c,F,N@M.T,mat,W,rest)
def headring(n,y,off):
    """傾いた輪：前は生え際のすぐ後ろ、後ろは頭頂のやや下"""
    a=np.arange(n)/n*2*np.pi;c=np.array([0,0,.025]);d=np.stack([np.sin(a),0*a,np.cos(a)],1);o=np.stack([0*a,y(a),0*a+.025],1);t=HM.ray.intersects_first(o+d*.3,-d);tr=HM.triangles[t];nn=np.cross(tr[:,1]-tr[:,0],tr[:,2]-tr[:,0]);s=np.einsum('ij,ij->i',tr[:,0]-(o+d*.3),nn)/np.einsum('ij,ij->i',-d,nn);P=o+d*.3-d*s[:,None];P=smoothring(P,10);return P+d*(off-.0125*ss(1.9,2.5,np.minimum(a,2*np.pi-a)))[:,None],a
yr=lambda a:1.668+.004*np.cos(a);nr_=180;rg,ra=headring(nr_,yr,.0105);up_=np.array([0,1.,0]);out_=nrm(rg-np.array([0,0,.025])*[1,1,1]-np.array([0,1,0])*rg[:,1:2])
tw=np.arange(nr_)/nr_*2*np.pi*46
for ph in(0,np.pi):jtube(rg+out_*(np.cos(tw+ph)*.0009)[:,None]+up_*(np.sin(tw+ph)*.0009)[:,None],.0009,closed=True)
for ph in(0,np.pi):jtube(rg+up_*.0085+out_*.0006+out_*(np.cos(tw+ph)*.0007)[:,None]+up_*(np.sin(tw+ph)*.0007)[:,None],.0008,closed=True)
at=lambda deg:(lambda x:(np.array([np.interp(x,np.r_[ra,2*np.pi],np.r_[rg[:,k],rg[0,k]]) for k in range(3)]),np.array([np.sin(x),0,np.cos(x)])))(np.radians(deg)%(2*np.pi))
for i in range(72):p,d=at(i*5);jball(p+up_*.0043+d*.0006,.00175,PEARL)
def ear(deg,h,lean,grains=9):
    """麦の穂：軸に互い違いの粒と、細いのぎ"""
    p,d=at(deg);s=nrm(np.cross(up_,d));ax=nrm(up_+d*.16+s*lean);t=np.linspace(0,1,8);L=p+up_*.007+np.outer(t,ax)*h+np.outer(t*t,s*lean*.30+d*.02)*h;jtube(L,np.linspace(.0009,.0005,8))
    for k in range(grains):
        q=.42+.58*k/(grains-1);c=np.array([np.interp(q,t,L[:,j]) for j in range(3)])
        for sg in((-1,1) if k<grains-1 else (0,)):
            dr=nrm(ax*1.0+s*sg*.62+d*.10);M=np.stack([nrm(np.cross(dr,d)),dr,np.cross(nrm(np.cross(dr,d)),dr)],1);sz=h*.0011*36*.9/36;jball(c+s*sg*.0016+dr*.0018,np.array([.00115,.0027,.00105])*(1.12-.35*k/grains),GOLD,M,7,6)
            if k%2==0 or k==grains-1:jtube(np.stack([c+dr*.0036,c+dr*.0066+ax*.0012,c+dr*.0100+ax*.0038]),np.array([.00026,.0002,.00012]),k=4)
def bloom(deg,r=.0052):
    p,d=at(deg);s=nrm(np.cross(up_,d));c=p+up_*.0125+d*.0022
    for k in range(6):a=k/6*2*np.pi;dr=s*np.cos(a)+up_*np.sin(a);M=np.stack([nrm(np.cross(dr,d)),dr,d],1);jball(c+dr*r*.72,[r*.40,r*.52,.0007],GOLD,M,9,6)
    M=np.stack([s,up_,d],1);P,F,N=ball(1,8,5);cut=np.sign(P)*np.abs(P)**.8;fc_=cut*[.0029,.0029,.0021];Q=fc_@M.T+c+d*.0012;Pf=Q[F].reshape(-1,3);Ff=np.arange(len(Pf)).reshape(-1,3);jput(Pf,Ff,normals(Pf,Ff),SAPH,hw_,True)
ear(0,.036,0.,11)
for i,(a,h) in enumerate([(17,.031),(34,.027),(52,.022),(72,.018)]):ear(a,h,.16+.05*i);ear(-a,h,-.16-.05*i)
for a in(8.5,-8.5,25.5,-25.5,43,-43,62,-62):bloom(a,.0056 if abs(a)<20 else .0048)
# 首飾り
nl=140;a_n=np.arange(nl)/nl*2*np.pi;yn=lambda a:1.392-.030*(.5+.5*np.cos(a))**2;pn,Nn_,Wn=ringat(yn,nl,.0013,cz=.018);pn=smoothring(pn,3);jtube(pn,.00062,k=5,rest=False,W=np.repeat(np.concatenate([Wn,Wn[:1]]),5,0),closed=True)
for i in range(0,nl,4):jball(pn[i]+Nn_[i]*.0002,.0011,GOLD,None,6,5,False,Wn[i])
c=pn[0]+np.array([0,-.0065,0])+Nn_[0]*.0022;P,F,N=ball(1,10,7);M=np.stack([nrm(np.cross([0,1.,0],Nn_[0])),[0,1.,0],Nn_[0]],1);Q=(np.sign(P)*np.abs(P)**.85*[.0036,.0050,.0024])@M.T+c;Pf=Q[F].reshape(-1,3);Ff=np.arange(len(Pf)).reshape(-1,3);jput(Pf,Ff,normals(Pf,Ff),SAPH,Wn[0]);jtube(c+np.outer(np.cos(np.linspace(0,2*np.pi,24,endpoint=False)),M[:,0])*.0039+np.outer(np.sin(np.linspace(0,2*np.pi,24,endpoint=False)),M[:,1])*.0053,.00055,k=5,rest=False,W=Wn[0],closed=True)
# 耳飾り：真珠のしずく
for sg in(1,-1):
    k=(hR[:,0]*sg>.060)&(hR[:,1]<1.56)&(hR[:,1]>1.51)&(hR[:,2]<.05);e=hR[k];lob=e[np.argmin(e[:,1]-.4*np.abs(e[:,0]))]+[sg*.001,.0035,.002];jball(lob+[sg*.0010,0,.0006],.0017,GOLD);jtube(np.stack([lob+[sg*.0014,-.001,.0006],lob+[sg*.0016,-.0075,.0006]]),.0004,k=5);jball(lob+[sg*.0016,-.0118,.0006],[.0033,.0041,.0033],PEARL,None,14,10)
Vj,Fj=JW.done();j,w=bones4(Vj['W']);put('jw_p',Vj['P'],'f4');put('jw_n',np.c_[q8(Vj['N']),Vj['U'][:,3]],'i1');put('jw_j',j,'u1');put('jw_w',w,'u1');put('jw_i',Fj.ravel(),'u4');log('冠・首飾り・耳飾り',len(Vj['P']),len(Fj))
