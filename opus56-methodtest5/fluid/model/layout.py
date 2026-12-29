"""Single source of truth for the scene layout (metres, z up, camera looks towards +y)."""
import numpy as np
A=np.radians(32); WA=np.array([np.cos(A),np.sin(A),0]); WT=np.array([-np.sin(A),np.cos(A),0])  # wheel axle / direction towards the flume source
WHEEL=dict(c=np.array([1.72,0.95,1.74]),R=1.25,Ri=0.97,W=0.60,th=0.04,n=20,tilt=0.75)
FLUME_Z=3.17            # inner floor height above wheel top
LIP=dict(x0=-1.85,x1=-0.25,y=2.95,z=3.20)
DOMAIN=(-3.4,-5.6,-1.1,3.4,4.3,3.9)
SEAT=np.array([1.50,-1.30,0.62])   # princess hip point
FEET=np.array([0.82,-1.72,0.05])
# stream centre line x(y), half width w(y), bed z(y)
Y=np.array([-7.0,-5.6,-4.6,-3.6,-2.6,-1.7,-0.9,-0.2,0.4])
CX=np.array([-1.9,-1.45,-1.05,-0.62,-0.22,0.02,-0.02,-0.25,-0.45])
HW=np.array([1.0,0.95,0.90,0.92,1.02,1.12,1.05,1.0,1.3])
BZ=np.array([-1.6,-0.62,-0.34,-0.10,0.0,0.03,0.08,0.20,0.10])
