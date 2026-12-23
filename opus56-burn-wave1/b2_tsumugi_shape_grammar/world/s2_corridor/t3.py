import sys; sys.path.insert(0,'world/s2_corridor'); from base import *; from cols import *; import time
b=Bag('s2_t'); L=dict(fl0=lambda:floor(0),fl1=lambda:floor(1),fl2=lambda:floor(2),fl3=lambda:floor(3),sty=stylobate,co=course,co1=lambda:course(1),v0=lambda:vault(True,0),v1=lambda:vault(True,3),sk=skeleton,rf=roof,ld=lantern_dome,cn=cornice,p0=parapet,p1=lambda:parapet(1),p2=lambda:parapet(2),n0=pinnacle,n1=lambda:pinnacle(1),n2=lambda:pinnacle(2),n3=lambda:pinnacle(3),va=viaduct_arch,va1=lambda:viaduct_arch(1),pr=pier,pr1=lambda:pier(1),pr2=lambda:pier(2),ar0=lambda:arch_part(0),ar4=lambda:arch_part(4),ar1=lambda:arch_part(1),c0=lambda:Kit().join(pedestal(0)).join(shaft('bundle')).join(capital(0)),c1=lambda:Kit().join(pedestal(1)).join(shaft('conch')).join(capital(1)))
for n,f in L.items():
    t=time.time(); k=f(); b.part(n,*k.save('t_'+n)); print(n,k.g.tris,round(time.time()-t,1),flush=True)
O=np.eye(3); 
for j in range(5):
    M=TRS([0,0,-j*4.5]); N=TRS([0,5.6,-j*4.5])
    b.put(['fl0','fl2','fl1','fl3','fl0'][j],M); b.put('sty',M); b.put(['v0','sk','v1','ld','v0'][j],N); b.put('co',mul(M,TRS([0,-.6,0]))); b.put('co1',mul(M,TRS([0,-1.15,0])))
    if j in(3,): b.put('sk',N)
    if j in (0,2,4): b.put('rf',N)
    for s in (-1,1):
        b.put(['c0','c1'][j%2],TRS([s*2.4,0,-j*4.5+2.25])); q=mul(N,TRS([s*2.4,0,0],yaw=90)); b.put(['ar0','ar4','ar1','ar0','ar4'][j],q); b.put('cn',q); b.put(['p0','p1','p2'][j%3],q); b.put('n%d'%(j%4),TRS([s*2.4,5.6+CT,-j*4.5+2.25]))
b.put('va',TRS([10,3,-9],yaw=60)); b.put('va1',TRS([17,3,-9],yaw=60)); 
for i in range(3): b.put('pr',TRS([10,3-.8-1.6*i,2]))
b.put('pr1',TRS([10,3,2])); b.put('pr2',TRS([10,3-.8-4.8,2]))
b.write()
