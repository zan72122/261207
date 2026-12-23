import sys; sys.path.insert(0,'forge'); from body import *; import eye
from concurrent.futures import ThreadPoolExecutor
V=shape(); B,F,G=base(); F=F[(G=='body')]
v,f,u=compact(V,F)
for _ in range(3): v,f=catmull(v,f)
v=v*.1; mesh('t_face',v,tris(f)); ec={s:V[grp(f'joint-{s}-eye')].mean(0)*.1 for s in 'lr'}; E=(ec['l']+ec['r'])/2
mode=sys.argv[1] if len(sys.argv)>1 else ''
g=np.array([0,0,1.])
obs=[dict(file='t_face',mat='skin')]+eye.place(ec['l'],g,'tl')+eye.place(ec['r'],g,'tr')
sc=dict(objects=obs,materials=dict(eye.MATS,skin=dict(kind='skin',col=lcl(.80,.055,50),rough=.42,rough2=.28,mix2=.4,f0=.028)),
 lights=[dict(p=[-1.6,E[1]-.2,.8],u=[0,1.2,0],v=[.9,0,.9],le=light(.95,.04,75,7)),dict(p=[1.2,E[1]+.8,-1.2],u=[1,0,.6],v=[0,.8,0],le=light(.85,.06,250,4))],env=dict(up=light(.7,.05,250,.7),mid=light(.8,.03,240,.7),down=light(.5,.05,300,.45)))
c=[0,E[1]-.03,E[2]-.05]
def go(a):
    n,a=a; d=1.6; r=np.radians(a); s=dict(sc,objects=[dict(o) for o in obs],cam=cam([c[0]+d*np.sin(r),c[1],c[2]+d*np.cos(r)],c,9.5)); render(s,'tf_'+n,560,720,28,mode=mode); x=raw('tf_'+n); return srgb(x[...,:3]) if mode else develop(denoise(x),ev=.5)
ims=[go(a) for a in (('front',0),('q',-35),('side',-90))]
save(np.concatenate(ims,1),'out/t_face.png')
