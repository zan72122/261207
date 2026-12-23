import sys; sys.path.insert(0,'world/s2_corridor'); from arches import *; import time
b=Bag('s2_t'); L=[('ar%d'%i,(lambda i=i:arch_part(i))) for i in range(6)]
for j,(n,f) in enumerate(L):
    t=time.time(); k=f(); b.part(n,*k.save('t_'+n)); print(n,k.g.tris,round(time.time()-t,1)); b.put(n,TRS([(j%3-1)*4.9,(1-j//3)*4.2,0]))
b.write()
