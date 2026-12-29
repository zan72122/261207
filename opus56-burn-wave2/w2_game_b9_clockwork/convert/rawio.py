"""焼いた光（線形 RGB float）を読み、ゲーム内の符号化 e = sqrt(x/(x+1))（x = 1.3*放射輝度）へ"""
import numpy as np
EXPO=1.3
def raw(fn):
    with open(fn,'rb') as f:
        w,h=np.fromfile(f,'<i4',2); return np.fromfile(f,'<f4',int(w)*int(h)*3).reshape(h,w,3)
def enc(c):
    x=np.maximum(c,0)*EXPO; return np.sqrt(x/(x+1))
def to8(e,seed=1):
    r=np.random.default_rng(seed); return np.clip(np.floor(e*255+r.random(e.shape,dtype=np.float32)),0,255).astype(np.uint8)
