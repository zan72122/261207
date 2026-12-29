#!/usr/bin/env python3
"""現像: 第1題材の post.py を読み込み、影の底の色づけ(grade)だけを差し替える。引数は post.py と同じ"""
import sys,os;sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','spectral','tools'))
import numpy as np,post
def grade(r,Lmin=0.135,Lmax=0.985):
    """影の底を暗い青紫へ。第1題材は彩度を最大0.020足すだけで、暖色の木床に負けた。ここでは影の深さに応じて色そのものを青紫へ寄せる"""
    o=post.lin2lab(np.clip(r,0,1));L=o[...,0];t=np.clip(1-L/0.36,0,1);t=t*t*(3-2*t);h=np.radians(288);C=np.hypot(o[...,1],o[...,2]);w=t*np.clip(1-(C-0.05)/0.06,0,1)*0.92   # 鮮やかな暗部(オパールの赤など)は守る
    for k,v in ((1,np.cos(h)),(2,np.sin(h))): o[...,k]=o[...,k]*(1-w)+0.040*v*w
    o[...,0]=(L**3+Lmin**3)**(1/3)*Lmax;k=np.clip((L-0.93)/0.07,0,1);h=np.radians(80);o[...,1]+=k*0.008*np.cos(h);o[...,2]+=k*0.008*np.sin(h);return post.gamut(post.lab2lin(o))
if __name__=='__main__': post.grade=grade;post.main()
