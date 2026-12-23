"""灯り数の自己点検: core/assemble.py の district/add_light をそのまま呼び(形状生成だけ空にして)数える。上限800は「束ね前」(描画ログの 灯り= と同じ値)で見る"""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
import mitsuba as mi;mi.set_variant('llvm_ad_spectral')
from core import assemble as A, out as O
class M_:
    class ScalarTransform4f:
        def __init__(s,*a): pass
s=A.Asm.__new__(A.Asm);s.sc={};s.bag={};s.nl=s.tris=s.vt=0;s.dark=None;s.mi=M_;s.shape=lambda *a,**k:None;s.glass=lambda *a:None;s.emitter=lambda *a:None
s.district(O.load('street'),True,None);sp=sum(isinstance(v,dict) and v.get('type')=='sphere' for v in s.sc.values())
print('灯り(束ね前=ログの値)',s.nl,'束ね後の発光形状',sp+len(s.bag))
