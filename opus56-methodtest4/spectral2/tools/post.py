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
    m=cv2.GaussianBlur(m,(0,0),max(1.,h/700));k=ss(.08,.42,m)*(1-ss(.40,.68,L))*(1-ss(.08,.15,C))*.80;q=np.radians(288);o[...,1]=o[...,1]*(1-k)+.042*np.cos(q)*k;o[...,2]=o[...,2]*(1-k)+.042*np.sin(q)*k;o[...,0]=L*(1-.27*k);return o
def grade(r,Lmin=0.135,Lmax=0.985):
    """影の底を暗い青紫へ。第1題材は彩度を最大0.020足すだけで、暖色の木床に負けた。ここでは影の深さに応じて色そのものを青紫へ寄せる"""
    o=post.lin2lab(np.clip(r,0,1));o=contact(o) if CT else o;L=o[...,0];t=np.clip(1-L/0.36,0,1);t=t*t*(3-2*t);h=np.radians(288);C=np.hypot(o[...,1],o[...,2]);w=t*np.clip(1-(C-0.05)/0.06,0,1)*0.92   # 鮮やかな暗部(オパールの赤など)は守る
    for k,v in ((1,np.cos(h)),(2,np.sin(h))): o[...,k]=o[...,k]*(1-w)+0.040*v*w
    o[...,0]=(L**3+Lmin**3)**(1/3)*Lmax;k=np.clip((L-0.93)/0.07,0,1);h=np.radians(80);o[...,1]+=k*0.008*np.cos(h);o[...,2]+=k*0.008*np.sin(h);return post.gamut(post.lab2lin(o))
def use_p3():
    """出力先を sRGB から Display P3 へ替える。色域の判定も丸めも、第1題材の同じ関数が P3 の座標でそのまま働く"""
    S=np.linalg.inv(post.M_X2S);xy=np.array([[.680,.320],[.265,.690],[.150,.060]]);P=np.stack([xy[:,0]/xy[:,1],np.ones(3),(1-xy.sum(1))/xy[:,1]]);wh=S.sum(1);P3=P*np.linalg.solve(P,wh);T=post.M_X2S@P3      # T: P3 線形 -> sRGB 線形
    a,b=post.lin2lab,post.lab2lin;post.M_X2S=np.linalg.inv(P3);post.lin2lab=lambda r:a(r@T.T);post.lab2lin=lambda o:b(o)@np.linalg.inv(T).T;return P3
def icc_p3(P3):
    """Display P3 の ICC プロファイル(v4、行列＋曲線)を規格の式から組み立てる"""
    import struct
    B=np.array([[.8951,.2664,-.1614],[-.7502,1.7135,.0367],[.0389,-.0685,1.0296]]);D50=np.array([.96422,1,.82521]);A=np.linalg.inv(B)@np.diag(B@D50/(B@P3.sum(1)))@B;Q=A@P3;s15=lambda v:struct.pack('>i',int(round(v*65536)));xyz=lambda v:b'XYZ \0\0\0\0'+b''.join(map(s15,v));ml=lambda t:b'mluc\0\0\0\0'+struct.pack('>II',1,12)+b'enUS'+struct.pack('>II',len(t)*2,28)+t.encode('utf-16-be')
    trc=b'para\0\0\0\0'+struct.pack('>HH',3,0)+b''.join(map(s15,(2.4,1/1.055,.055/1.055,1/12.92,.04045)));tags=[(b'desc',ml('Display P3')),(b'cprt',ml('CC0')),(b'wtpt',xyz(D50)),(b'chad',b'sf32\0\0\0\0'+b''.join(s15(v) for v in A.ravel())),(b'rXYZ',xyz(Q[:,0])),(b'gXYZ',xyz(Q[:,1])),(b'bXYZ',xyz(Q[:,2])),(b'rTRC',trc),(b'gTRC',trc),(b'bTRC',trc)]
    off=128+4+12*len(tags);tb=struct.pack('>I',len(tags));da=b''
    for n,d in tags: d+=b'\0'*(-len(d)%4);tb+=n+struct.pack('>II',off+len(da),len(d));da+=d
    h=struct.pack('>I',off+len(da))+b'\0'*4+struct.pack('>I',0x04200000)+b'mntrRGB XYZ '+struct.pack('>6H',2026,1,1,0,0,0)+b'acsp'+b'\0'*28+b''.join(map(s15,D50))+b'\0'*48;return h+tb+da
if __name__=='__main__':
    if '--contact' in sys.argv: i=sys.argv.index('--contact');CT=sys.argv[i+1];del sys.argv[i:i+2]
    else:      # 納品カットは、接触影の範囲を自動で用意する(同じフォルダの カット名.ct)
        import json,struct,subprocess;J=json.load(open('shots.json'));o=sys.argv[1];c=os.path.basename(o).split('_')[0]
        if c in J and 'ct' in J[c]:
            CT=os.path.join(os.path.dirname(o),c+'.ct')
            if not os.path.exists(CT): w=struct.unpack('<8i',open(sys.argv[2],'rb').read(32))[6];cw=int(next(l for l in open('scene/scene.txt') if l.startswith(f'camera {c} ')).split(' w=')[1].split()[0]);subprocess.run(['build/contact','scene/scene.txt',c,str((w+.01)/cw),str(J[c]['ct']),CT],check=True,stderr=subprocess.DEVNULL)
    post.grade=grade
    if os.environ.get('P3'):      # P3=1 で 名前_p3.png を書く
        prof=icc_p3(use_p3());sys.argv[1]=sys.argv[1].replace('.png','_p3.png');sv=post.Image.Image.save;post.Image.Image.save=lambda s,f,**k:sv(s,f,icc_profile=prof,**k)
    post.main()
