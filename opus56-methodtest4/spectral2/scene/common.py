"""第1題材(../spectral)の部品をそのまま読み込み、出力先と材質だけを差し替える薄い層"""
import sys,os
HERE=os.path.dirname(os.path.abspath(__file__));BASE=os.path.normpath(os.path.join(HERE,'..','..','spectral'));sys.path.insert(0,os.path.join(BASE,'scene'));sys.path.insert(0,HERE)
import numpy as np,geolib;geolib.DATA=os.path.join(HERE,'data')
from geolib import *
class SceneW2(SceneW):
    """材質の宣言を後から上書きできる版。MAT[名前] があれば、その内容に取り替える(None なら元のまま)"""
    MAT={}
    def mat(s,n,/,**k): super().mat(n,**(SceneW2.MAT.get(n) or k))
    def save(s,fn): open(os.path.join(HERE,fn),'w').write('\n'.join(s.L)+'\n')
def cabochon(rx=1.0,rz=0.76,h=0.46,girdle=0.10,base=0.16,nu=72,nv=40):
    """カボション(丸い山形)。底はゆるい凸。単位は半径=1"""
    t=np.linspace(0,1,nv//2+1);a=t*np.pi/2;top=[(np.cos(x)**0.92,girdle/2+h*np.sin(x)) for x in a];bot=[(np.cos(x)**0.55,-girdle/2-base*np.sin(x)) for x in a[::-1]];pr=[(max(r,1e-4),y) for r,y in bot+top];m=lathe(pr,nu);m.UV=None;return m.xf(scale=[rx,1,rz])
def axisC(m,ax): m.C=np.repeat(nrm(np.asarray(ax,float))[None],len(m.P),0);return m
