import sys; sys.path.insert(0,'world/s2_corridor'); from garden import *; import time
b=Bag('s2_t')
for n,f in PARTS.items():
    if len(sys.argv)>1 and n not in sys.argv[1:]: continue
    t=time.time(); k=f(); b.part(n,*k.save('t_%02d'%list(PARTS).index(n))); print(n,k.g.tris if k.g.n else 0,round(time.time()-t,1),end=' | ',flush=True); b.put(n,TRS())
b.write()
