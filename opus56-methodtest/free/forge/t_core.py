import numpy as np, sys; sys.path.insert(0, 'forge'); from kit import *
def ico(n):
    t=(1+5**.5)/2; V=[(-1,t,0),(1,t,0),(-1,-t,0),(1,-t,0),(0,-1,t),(0,1,t),(0,-1,-t),(0,1,-t),(t,0,-1),(t,0,1),(-t,0,-1),(-t,0,1)]
    F=[(0,11,5),(0,5,1),(0,1,7),(0,7,10),(0,10,11),(1,5,9),(5,11,4),(11,10,2),(10,7,6),(7,1,8),(3,9,4),(3,4,2),(3,2,6),(3,6,8),(3,8,9),(4,9,5),(2,4,11),(6,2,10),(8,6,7),(9,8,1)]
    V=norm(np.array(V,float)); F=np.array(F)
    for _ in range(n):
        m=len(V); E=np.sort(np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]),1); u,inv=np.unique(E,axis=0,return_inverse=True); V=np.concatenate([V,norm(V[u[:,0]]+V[u[:,1]])]); k=len(F); a,b,c=inv[:k]+m,inv[k:2*k]+m,inv[2*k:]+m
        F=np.concatenate([np.stack([F[:,0],a,c],1),np.stack([F[:,1],b,a],1),np.stack([F[:,2],c,b],1),np.stack([a,b,c],1)])
    return V,F
V,F=ico(5)
mesh('t_floor',[[-3,0,-3],[3,0,-3],[3,0,3],[-3,0,3]],[[0,2,1],[0,3,2]],C=np.ones((4,3)))
for i,x in enumerate([-.75,-.25,.25,.75]): mesh(f't_s{i}',V*.22+[x,.22,0],F,N=V)
rg=np.random.default_rng(1); st=[]
for i in range(6000):
    a=rg.uniform(0,.12,1)[0]*1; x=rg.uniform(-.2,.2); z=rg.normal(0,.008); s=np.linspace(0,1,40); st.append(np.stack([x+.01*np.sin(s*9+x*8),.75-.5*s+.03, .0+z+.35+.02*np.sin(s*7+x*4),np.full(40,4e-5)],1))
curves('t_hair',st)
sc=dict(objects=[dict(file='t_floor',mat='fl')]+[dict(file=f't_s{i}',mat=m) for i,m in enumerate(['skin','ice','cice','satin'])]+[dict(file='t_hair',mat='hair')],
 materials=dict(fl=dict(col=lcl(.8,.02,250),rough=.6),skin=dict(kind='skin',col=lcl(.8,.06,50),rough=.45,rough2=.28,mix2=.4,f0=.028),ice=dict(kind='glass',ior=1.31,sig_a=[1.2,.35,.2]),cice=dict(kind='glass',rough=.3,ior=1.31,sig_a=[.8,.2,.1],sig_s=25,g=.6,cloud=.8,cloud_f=8),satin=dict(col=lcl(.72,.13,5),rough=.35,sheen=[.2,.1,.12],f0=.05),hair=dict(kind='hair',col=lcl(.62,.09,70))),
 lights=[dict(p=[-3,1.5,2],u=[0,2,0],v=[1.5,0,1.5],le=light(.95,.05,75,9)),dict(p=[1,3,-3],u=[2,0,0],v=[0,0.5,1.5],le=light(.85,.06,250,3))],
 env=dict(up=light(.7,.06,250,.5),mid=light(.8,.03,240,.5),down=light(.5,.05,300,.3)),cam=cam([0,.9,3.2],[0,.35,0],24))
if __name__=='__main__': print(peek(sc,'t_core',1200,600,64))
