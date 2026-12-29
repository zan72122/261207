#!/usr/bin/env python3
"""現像: 第1題材の post.py を読み込み、影の底の色づけ(grade)だけを差し替える。引数は post.py と同じ + --contact 接触影の範囲(tools/contact.cpp の出力)"""
import sys,os,importlib.util
sp=importlib.util.spec_from_file_location('post1',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','spectral','tools','post.py'));post=importlib.util.module_from_spec(sp);sp.loader.exec_module(post)
import numpy as np
CT=None;ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def contact(o):
    """接触影の範囲だけ、色を暗い青紫(OKLCH 288°)へ寄せて少し沈める。明るい所と鮮やかな所は変えない"""
    import cv2
    L=o[...,0];C=np.hypot(o[...,1],o[...,2]);h,w=L.shape;b=open(CT,'rb').read();W,H=np.frombuffer(b[:8],'<i4');m=np.frombuffer(b[8:],'u1').reshape(H,W).astype(np.float32)/255
    if (H,W)!=(h,w): m=cv2.resize(m,(w,h),interpolation=cv2.INTER_AREA if W>w else cv2.INTER_LINEAR)
    m=cv2.GaussianBlur(m,(0,0),max(1.,h/700));k=ss(.08,.42,m)*(1-ss(.52,.84,L))*(1-ss(.08,.15,C))*.80;q=np.radians(288);o[...,1]=o[...,1]*(1-k)+.046*np.cos(q)*k;o[...,2]=o[...,2]*(1-k)+.046*np.sin(q)*k;o[...,0]=L*(1-.20*k);return o
def grade(r,Lmin=0.135,Lmax=0.985):
    """影の底を暗い青紫へ。第1題材は彩度を最大0.020足すだけで、暖色の木床に負けた。ここでは影の深さに応じて色そのものを青紫へ寄せる"""
    o=post.lin2lab(np.clip(r,0,1));o=contact(o) if CT else o;L=o[...,0];t=np.clip(1-L/0.36,0,1);t=t*t*(3-2*t);h=np.radians(288);C=np.hypot(o[...,1],o[...,2]);w=t*np.clip(1-(C-0.05)/0.06,0,1)*0.92   # 鮮やかな暗部(オパールの赤など)は守る
    for k,v in ((1,np.cos(h)),(2,np.sin(h))): o[...,k]=o[...,k]*(1-w)+0.040*v*w
    o[...,0]=(L**3+Lmin**3)**(1/3)*Lmax;k=np.clip((L-0.93)/0.07,0,1);h=np.radians(80);o[...,1]+=k*0.008*np.cos(h);o[...,2]+=k*0.008*np.sin(h);return post.gamut(post.lab2lin(o))
if __name__=='__main__':
    if '--contact' in sys.argv: i=sys.argv.index('--contact');CT=sys.argv[i+1];del sys.argv[i:i+2]
    post.grade=grade;post.main()
