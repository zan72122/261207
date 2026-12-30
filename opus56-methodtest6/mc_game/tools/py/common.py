import numpy as np
from sdf import *
def mix(a,b,t):t=np.asarray(t)[:,None];return a*(1-t)+b*t
sst=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def nz(v,f,s):return np.sin(v[:,0]*f+s)*np.sin(v[:,1]*f*1.1+s*2)*np.sin(v[:,2]*f*.9+s*3)
def both(fn): # 左右対称の部品
    r=[]
    for s,t in((1,'L'),(-1,'R')):r+=fn(s,t)
    return r
