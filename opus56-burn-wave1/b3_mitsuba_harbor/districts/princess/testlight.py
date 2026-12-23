"""試験専用の街灯(本番の pkl には入れない)。build/princess_testlight.pkl"""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from core import out as O, streetsurf as SS, cameras as C, terrain as T
o=O.Out('princess_testlight');x,y,h=C.KEY_LAMP;z=float(SS.base(x,y));o.light(O.Out.light_sphere((x,y,z+h),.13,'gas',L=600))
x0,x1,y0,y1=SS.PATCH;o.cut([(x0,y0),(x1,y0),(x1,y1),(x0,y1)],-.8);o.save()
