import sys,os;sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
import numpy as np
from core import out as O
from core.mb import *
o=O.Out('_ice');m=MB();x0,y0,z0=0.,0.,34.
m.box((0,0,z0-.05),(3,3,.1),'snow_fine')
g=MB();g.lathe([(.0,0),(.15,0),(.16,.05),(.17,.30),(.165,.33),(.135,.33),(.13,.30),(.125,.07),(0,.06)],64,'snow',M=trans(0,0,z0),caps=False);o.special('lantern','ice_block',g)
m.cyl((0,0,z0+.07),(0,0,z0+.14),.022,'cloth_cream');f=MB();f.lathe([(0,0),(.010,.012),(.012,.025),(.006,.05),(0,.065)],10,'x',M=trans(0,0,z0+.15),caps=False);o.light(O.Out.light_mesh(f,spd='candle',L=6000))
p=MB();p.extrude([(-.07,0),(.07,0),(0,.12)],.24,'snow',M=trans(-.42,.08,z0+.02)@rotx(90)@trans(0,0,-.12)@rotx(0));o.special('prism','lead_crystal',p)
p=MB();p.sphere((.42,-.05,z0+.11),.11,'snow',48,32);o.special('ball','gem_ice',p)
o.light(O.Out.light_sphere((-1.3,.9,z0+.55),.035,spd='tungsten',L=9000))
o.mesh('m',m);o.save()
