"""OKLCH 色管理。全ての色は (L, C, H度) で定義する。"""
import numpy as np
M1=np.array([[0.4122214708,0.5363325363,0.0514459929],[0.2119034982,0.6806995451,0.1073969566],[0.0883024619,0.2817188376,0.6299787005]])
M2=np.array([[0.2104542553,0.7936177850,-0.0040720468],[1.9779984951,-2.4285922050,0.4505937099],[0.0259040371,0.7827717662,-0.8086757660]])
M1i=np.linalg.inv(M1);M2i=np.linalg.inv(M2)
def lin2oklab(rgb): return np.cbrt(np.asarray(rgb)@M1.T)@M2.T
def oklab2lin(lab): return ((np.asarray(lab)@M2i.T)**3)@M1i.T
def oklch2lab(c):
    c=np.asarray(c,float);h=np.radians(c[...,2]);return np.stack([c[...,0],c[...,1]*np.cos(h),c[...,1]*np.sin(h)],-1)
def lab2oklch(l): l=np.asarray(l);return np.stack([l[...,0],np.hypot(l[...,1],l[...,2]),np.degrees(np.arctan2(l[...,2],l[...,1]))%360],-1)
def lch(L,C,H):
    """OKLCH → 線形sRGB(反射率)。sRGB外は彩度を下げて収める"""
    for k in range(60):
        r=oklab2lin(oklch2lab([L,C,H]))
        if r.min()>=.0015 and r.max()<=.96: break
        C*=.95
        if k>40: L=min(max(L,.12),.97)
    return np.clip(r,.0015,.96)
def srgb_enc(x): x=np.clip(x,0,None);return np.where(x<=.0031308,12.92*x,1.055*np.power(np.maximum(x,1e-9),1/2.4)-.055)
def srgb_dec(x): return np.where(x<=.04045,x/12.92,((x+.055)/1.055)**2.4)
