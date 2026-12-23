import sys; sys.path.insert(0,'world/s2_corridor'); from cols import *; import time
b=Bag('s2_t'); 
for i,n in enumerate(KINDS):
    t=time.time(); k=Kit(); k.join(pedestal(i)); k.join(shaft(n)); k.join(capital(i)); s=k.save('t_'+n); b.part(n,*s); print(n,[x['file'] for x in s],k.g.tris,round(time.time()-t,1)); b.put(n,TRS([(i-2.5)*1.6,0,0],yaw=20))
b.write()
