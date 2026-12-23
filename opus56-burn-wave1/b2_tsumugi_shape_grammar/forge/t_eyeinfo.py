import sys; sys.path.insert(0,'forge'); from body import *
V=shape()
for s in 'lr':
    e=V[grp(f'helper-{s}-eye')]; c=V[grp(f'joint-{s}-eye')].mean(0); d=np.linalg.norm(e-c,axis=1); print(s,len(e),'c',c,'r min/med/max',d.min(),np.median(d),d.max(), 'front z',e[:,2].max()-c[2])
    # 最良球
    A=np.c_[2*e,np.ones(len(e))]; x=np.linalg.lstsq(A,(e**2).sum(1),rcond=None)[0]; r=np.sqrt(x[3]+(x[:3]**2).sum()); print(' fit',x[:3],r, 'resid',np.abs(np.linalg.norm(e-x[:3],axis=1)-r).max())
