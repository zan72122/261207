import sys; sys.path.insert(0,'forge'); from look import *
# usage: t_head.py view w h spp
D=np.load('cache/head.npz'); H=D['H']; T=lambda p: facehair.tr(H,np.asarray(p,float)); E=D['E']; f=H[:3,2]; r=H[:3,0]; u=H[:3,1]
v=sys.argv[1] if len(sys.argv)>1 else 'port'; w,h,spp=[int(x) for x in sys.argv[2:5]] if len(sys.argv)>4 else (760,900,32)
c=T(E-[0,.03,.03])
A=(np.load('cache/posed.npz')['tip']-c)
V=dict(port=cam(np.array([-.05,1.48,1.75]),c,11),front=cam(c+f*1.4,c,12.5,up=u),three=cam(c+(f*.85-r*.6)*1.4,c,12.5,up=u),side=cam(c-r*1.4,c,12.5,up=u),eye=cam(T(E)+f*.45+u*.02,T(E-[0,.004,0]),14,up=u),eye1=cam(T(D['ecl'])+f*.30+r*.05,T(D['ecl']+[0,0,.012]),9.5,up=u),lips=cam(T(E)+f*.45-u*.06-r*.12,T(E-[0,.058,-.02]),10,up=u),nose=cam(T(E)+f*.45-r*.2,T(E-[.012,.032,-.01]),9,up=u))[v]
extra=[dict(file=k,mat=m) for k,m in ((('hair','hair'),) if os.path.exists(path('hair')) and '-nohair' not in sys.argv else ())]
m=dict(MATS); 
try:
    import hair as HR; m.update(HR.MATS)
except Exception as e: pass
sc=dict(objects=person()+extra,materials=m,cam=V,
 lights=[dict(p=c+[-2.4,-.1,.7],u=[0,1.5,0],v=[1.1,0,1.1],le=light(.95,.045,72,6.5)),dict(p=c+[.5,.2,-1.9],u=[1.3,0,.4],v=[0,1.3,0],le=light(.88,.05,235,4.0))],env=dict(up=light(.75,.04,240,.75),mid=light(.80,.03,235,.75),down=light(.62,.045,300,.45)))
print(peek(sc,'h_'+v,w,h,spp,ev=.35))
