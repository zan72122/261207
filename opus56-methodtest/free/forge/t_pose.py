import sys; sys.path.insert(0,'forge'); from princess import *
B=posed(); v,f=B['v'],B['f']
for _ in range(2): v,f=catmull(v,f)
mesh('t_pose',v,tris(f)); 
sc=dict(objects=[dict(file='t_pose',mat='m')],materials=dict(m=dict()),lights=[])
hw=B['tip']; print('index tip',hw)
views=dict(front=cam([.1,1.35,4.2],[.1,.88,0],27),face=cam([.0,1.5,1.9],B['head'],12),hand=cam(hw+[.05,.12,.55],hw+[.06,0,0],24),handL=cam(B['handL']+[.1,.15,.6],B['handL'],22))
ims=[]
for k,c in views.items(): render(dict(sc,objects=[dict(o) for o in sc['objects']],cam=c),'tp_'+k,560,760,12,mode='clay'); ims.append(srgb(raw('tp_'+k)[...,:3]))
save(np.concatenate(ims,1),'out/t_pose.png')
