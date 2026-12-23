from parts import *
column(6,.35); column(6,.3,'twist'); lesene(6); rail_module('bal'); rail_module('shell'); merlon(); buttress(9); [finial(i) for i in range(5)]; [flag(i) for i in range(3)]
for i,k in enumerate(('onion','bulb','spire','hat','bell')): roof(TRS([i*8,0,0]),k,2.6,[(.72,.085,8),(.70,.08,310),(.72,.07,195),(.74,.09,30),(.72,.08,340)][i],ribs=[8,0,0,6,8][i])
n,b=conch(2.8,14); B.put(n,TRS([40,0,0])); B.put(PEARL,mul(TRS([40,0,0])[None],b))
bay(4.4,13,2.4,8.6,2.2); awin(1.0,2.6)
for i,n in enumerate(list(B.parts)):
    if not any(k in n for k in ('tile','under','conch','rib','pearl','bead')): B.put(n,TRS([-200-i*20,0,0]))
B.write()
