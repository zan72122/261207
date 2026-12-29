import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from geolib import *;from body import *
import princess
s=SceneW();princess.build_head_preview(s);s.save('test_face.txt')
