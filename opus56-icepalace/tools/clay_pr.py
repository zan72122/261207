import sys,pickle; sys.path.insert(0,'tools'); from clay_lib import *
d=pickle.load(open('build/skin_vis.pkl','rb')); r=pickle.load(open('build/dress.pkl','rb')); h=pickle.load(open('build/hair.pkl','rb'))
ms=[mesh(d['Y'],d['quads'],0xf2d0bc,.5),mesh(r['bodice']['p'],r['bodice']['i'],0xe59ab0,.5),mesh(r['trim']['p'],r['trim']['i'],0xf3c0cc,.5),mesh(r['gold']['p'],r['gold']['i'],0xe0b050,.3),mesh(h['hlock']['p'],h['hlock']['i'],0x9a6a3a,.5)]
c=r['cloth']; C,R=int(c['par'][0,0]),int(c['par'][1,0]); i=np.arange(C*R).reshape(R,C); f=np.stack([i[:-1],np.roll(i,-1,1)[:-1],np.roll(i,-1,1)[1:],i[1:]],-1).reshape(-1,4); ms.append(mesh(c['x'],f,0xf0a8bc,.5))
shoot(ms,sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]),int(sys.argv[5]))
