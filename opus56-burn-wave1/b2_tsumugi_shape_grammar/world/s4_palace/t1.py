from bits import *
a=bay(4.4,13,2.4,8.6,2.2); b=bay(2.4,6,1.1,3.4,1.4,R=5.5); c=pane(2.4,8.6); e=bay(3,6,2.2,4.8,0,thick=.5,trac=False,hood=False,sill=False,kind='round',spring=.75)
t=[tile(i) for i in range(6)]; r=ring('cornice',5.5,gold=True); r2=ring('gallery',5.5); r3=ring('base',5.5); d=drum(5.5,5.2,9)
for n in (a,b,c,e,*t,r,d): print(n,[ (x['file'],x['n']) for x in B.parts[n]])
B.put(a,TRS()); 
for n in B.parts: B.put(n,TRS())
B.write()
