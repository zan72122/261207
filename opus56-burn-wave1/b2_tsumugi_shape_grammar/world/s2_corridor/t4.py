import sys; sys.path.insert(0,'world/s2_corridor'); from small import *; import time
b=Bag('s2_t'); b.mat('s2_silk',**dict(MATS['weed'],rough=.35,trans=.6,sheen=[.12,.11,.12])); 
L={**{f'sh{i}':(lambda i=i:shell_flat(i)) for i in range(7)},**{f'co{i}':(lambda i=i:coral(i)) for i in range(6)},**{f'fl{i}':(lambda i=i:flower(i)) for i in range(4)},**{f'pot{i}':(lambda i=i:pot(i)) for i in range(3)},'bench':bench,'fount':fountain,'lan':lantern,'post':lamppost,'swag':swag,'drape':drape,'sea':seahorse,'dol':dolphin,'nau':shellstatue,'door':door,'brk':broken,**{f'rub{i}':(lambda i=i:rubble(i)) for i in range(4)},'harp':harp,'jar':jar,'weed':lambda:weed(0),'prl':lambda:pearls(14)}
for n,f in L.items():
    t=time.time(); k=f(); b.part(n,*k.save('t_'+n)); print(n,k.g.tris if k.g.n else 0,round(time.time()-t,1),end=' | ',flush=True)
sm=[n for n in L if n[:2] in('sh','co','fl') and n!='sh'] + ['prl','weed','harp','jar','rub0','rub1','rub2','rub3']
for i,n in enumerate(sm): b.put(n,TRS([(i%9-4)*.85,-.6+0,(i//9)*1.1],yaw=20*(i%5)-20))
big=['pot0','pot1','pot2','bench','fount','post','sea','dol','nau','door','brk','drape','swag','lan']; x=-9.
for n in big: b.put(n,TRS([x+20,5.4 if n in('drape','swag','lan') else 0,-1],yaw=12)); x+=1.95
b.write()
