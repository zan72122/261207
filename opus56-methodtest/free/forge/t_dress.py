import sys; sys.path.insert(0,'forge'); from look import *; import cloth, dress, stance
v=sys.argv[1]; mode=sys.argv[2] if len(sys.argv)>2 else 'clay'; w,h,spp=[int(x) for x in sys.argv[3:6]] if len(sys.argv)>5 else (600,760,10)
objs=[dict(file='body',mat='skin')]
m=dict(MATS); m['cl']=dict(col=lcl(.75,.1,5)); m['cl2']=dict(col=lcl(.85,.07,8))
f=dress.bodyfield(); th,vv,surf=dress.bodice(f); T,V=np.meshgrid(th,np.linspace(0,1,300),indexing='ij'); X=surf(T.ravel(),V.ravel()); mesh('t_bod',X,cloth.gridtris(len(th),300)[:,::-1]); objs.append(dict(file='t_bod',mat='cl'))
for n in sys.argv[6:]:
    d=np.load(f'cache/{n}.npz'); mesh('t_'+n,d['X'],cloth.gridtris(int(d['nu']),int(d['nv']))); objs.append(dict(file='t_'+n,mat='cl2' if 'tul' in n else 'cl'))
c=stance.ORIGIN+[0,.75,0]
C=dict(full=cam([.35,1.35,4.6],c+[-.1,.05,0],22),bod=cam([.1,1.35,1.9],stance.ORIGIN+[-.02,1.12,.03],15),back=cam([2.2,1.3,-3.8],c,22),left=cam([4.2,1.2,1.2],c,22))[v]
sc=dict(objects=objs,materials=m,cam=C,lights=[dict(p=[-2.4,1.2,2.2],u=[0,1.5,0],v=[1.1,0,1.1],le=light(.95,.045,72,6.5)),dict(p=[1.5,1.6,-2.4],u=[1.3,0,.4],v=[0,1.3,0],le=light(.88,.05,235,4.0))],env=dict(up=light(.75,.04,240,.75),mid=light(.80,.03,235,.75),down=light(.62,.045,300,.45)))
print(peek(sc,'d_'+v,w,h,spp,mode='' if mode=='x' else mode,ev=.35))
