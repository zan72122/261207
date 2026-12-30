import pickle,json,sys,os
w=pickle.load(open(sys.argv[1]+'/world.pkl','rb'))
A=w['ANCH']; r=lambda v:[round(float(x),3) for x in v]
for h in A['houses'].values():
    for k in list(h):
        if isinstance(h[k],list): h[k]=r(h[k])
A['chimneys']=[r(c) for c in A['chimneys']]
A['groups']=w['G']; A['levels']=dict(quay=1.2,upper=4.4,pier=1.02,water=0,island=2.6)
A['lamps']=[dict(p=r(p),power=round(float(pw),3),g=int(g),r=float(rr)) for p,pw,g,rr,d in w['LAMPS']]
A['start']=[-20,1.02,26.4]; A['ferryDock']=[28.2,1.02,17.6]; A['islandDock']=[47.4,1.02,31.2]; A['lighthouse']=[60.4,2.55,31.4]
json.dump(A,open(os.path.dirname(os.path.abspath(__file__))+'/../assets/anchors.json','w'),separators=(',',':'))
print({k:(len(v) if hasattr(v,'__len__') else v) for k,v in A.items()}); print(json.dumps(A['houses']['fisher'])); print(A['bridge'],A['fountain'],A['bell'],A['beam'],A['clock'])
