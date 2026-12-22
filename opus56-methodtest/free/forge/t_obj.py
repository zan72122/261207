"""覗き窓：物一つ。t_obj.py file mat px,py,pz lx,ly,lz fov w h spp [clay]"""
import sys; sys.path.insert(0,'forge'); from scene import *
f,m=sys.argv[1:3]; p,l=[[float(x) for x in a.split(',')] for a in sys.argv[3:5]]; fv=float(sys.argv[5]); w,h,s=[int(x) for x in sys.argv[6:9]]; mode=sys.argv[9] if len(sys.argv)>9 else ''
sc=dict(objects=[dict(file=f,mat=m)],materials={m:dict(MATS,**MATS2)[m]},cam=cam(p,l,fv),lights=[dict(p=[p[0]-3,2.5,p[2]],u=[1.4,0,0],v=[0,1.4,.5],le=light(.95,.05,72,9))],env=dict(up=light(.75,.05,240,.5),mid=light(.8,.05,235,.5),down=light(.6,.05,300,.2)))
print(peek(sc,'o_'+f,w,h,s,mode=mode))
