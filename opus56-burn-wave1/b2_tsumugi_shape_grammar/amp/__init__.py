"""増幅器：少ない規則から世界を埋める道具一式。  from amp import *  で全部入る（kit の OKLCH・fbm・cell・spline なども含む）。
 mesh=面を作る  bag=部品とインスタンス  grammar=形の文法  scatter=光線で撒く  erode=水で削る  grow=枝を育てる  flow=粒を流す  shells=貝の数式  lod=距離で割る"""
import os, sys
_R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
for _p in (_R, os.path.join(_R, 'forge')):
    if _p not in sys.path: sys.path.insert(0, _p)
from kit import *
from kit import _h, _vn
from .lod import *
from .faces import *
from .bag import *
from .grammar import *
from .scatter import *
from .erode import *
from .grow import *
from .flow import *
from .shells import *
