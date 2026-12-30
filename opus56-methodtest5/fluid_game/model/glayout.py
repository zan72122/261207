"""stands in for ../fluid/model/layout.py when the mill of the method scene is built for the game (metres, z up)"""
import numpy as np
WA=np.array([0,1.,0]); WT=np.array([-1.,0,0])      # wheel axle points north, the race comes from the west
WHEEL=dict(c=np.array([21.2,7.6,.66]),R=.86,Ri=.60,W=.72,th=.034,n=12,tilt=-.75)
FLUME_Z=1.6; LIP=dict(x0=0,x1=0,y=0,z=0); SEAT=np.zeros(3); DOMAIN=(0,0,0,1,1,1)
