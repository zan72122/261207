#!/usr/bin/env python
"""低解像度の光合わせ(Dr.Jit の自動微分 + Adam)。
対象は「光源群の強さ」だけ(空/主光/街灯/窓/遠景の5変数)。形・材質・カメラは変えない。
光輸送は光源の強さに線形なので、群ごとの寄与画像 I_k(480x270, 雑音除去済み) を作れば  画像 = Σ exp(θ_k) I_k  が厳密に成り立ち、
その先の露出・トーンカーブ・OKLab 明度まで微分して目標の明暗設計へ合わせる。
 1) render/multi.py --raw --shots full,princess,mid,far,aerial --res 480x270 --spp 32 --dir wip/fit
 2) render/lightfit.py wip/fit        → docs/lightfit.json(--write を付けると render/gains.json も書き換える)"""
import sys,os,json,numpy as np
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));sys.path.insert(0,R)
import mitsuba as mi;mi.set_variant('llvm_ad_rgb');import drjit as dr
from render import post
G=['env','g1','g2','g3','g4']
def okL(r,g,b):
    l=.4122214708*r+.5363325363*g+.0514459929*b;m=.2119034982*r+.6806995451*g+.1073969566*b;s=.0883024619*r+.2817188376*g+.6299787005*b
    l,m,s=[dr.power(dr.maximum(q,1e-6),1/3) for q in(l,m,s)];return .2104542553*l+.7936177850*m-.0040720468*s,1.9779984951*l-2.4285922050*m+.4505937099*s,.0259040371*l+.7827717662*m-.8086757660*s
def tone(c):   # post.grade の輝度曲線と同じ式
    Y=dr.maximum(.2126*c[0]+.7152*c[1]+.0722*c[2],1e-6);t=dr.power(Y,1.08)/(.18**.08);y=t*(1+t/81.)/(1+t);return [q*y/Y for q in c]
def regions(name,D):
    """画角ごとの (領域名, マスク, 目標OKLab明度, 重み)。マスクは深度・法線・寄与の比から自動で決める"""
    d,n=D['depth'],D['nrm'];I=[D[k].mean(-1) for k in G];sky=d>1.5e4;up=(n[...,2]>.8)&~sky;near=up&(d<26);o=[]
    if name=='full':
        q=np.quantile(I[1][near]/I[0][near],[.25,.75]);k=I[1]/np.maximum(I[0],1e-6)
        o+=[('空',sky,.60,1.),('主光の雪',near&(k>=q[1]),.74,1.5),('影の雪',near&(k<=q[0]),.42,1.2),('中景の雪',up&(d>60)&(d<400),.42,1.),('遠い山',(d>900)&~sky,.44,1.)]
    elif name=='princess': o+=[('姫の足元',up&(d<12),.62,1.)]
    elif name=='mid': o+=[('町の雪',up&(d<400),.44,1.),('窓あかり',(I[3]>np.quantile(I[3],.97)),.86,.7)]
    elif name=='far': o+=[('海',up&(d<1500),.50,.5),('灯台まわり',(I[4]>np.quantile(I[4],.97)),.80,.7)]
    elif name=='aerial': o+=[('俯瞰の雪',up,.46,1.)]
    return [r for r in o if r[1].sum()>30]
def main(d):
    D={};T=[]
    for n in('full','princess','mid','far','aerial'):
        f=f'{d}/{n}.npz'
        if not os.path.exists(f): continue
        q=np.load(f);q={k:q[k] for k in q.files};A={k:post.denoise(dict(q,rgb=q[k])) for k in G};A.update(depth=q['depth'],nrm=q['nrm'])
        for nm,m,t,w in regions(n,A): i=np.flatnonzero(m.ravel());i=i[np.linspace(0,len(i)-1,min(len(i),6000)).astype(int)];T.append((n+':'+nm,[[mi.Float(A[k].reshape(-1,3)[i,c].astype(np.float32)) for c in range(3)] for k in G],t,w))
    L0=post.look();g00=L0['gain'];wb=[w*L0['exp'] for w in L0['wb']];opt=mi.ad.Adam(lr=.02);th0=[float(np.log(v)) for v in g00];opt['th']=mi.Float(th0);lim=float(np.log(1.35))   # 手で決めた倍率を出発点に ±35% だけ動かす
    def fwd():
        g=[dr.exp(dr.gather(mi.Float,opt['th'],k)) for k in range(5)];out=[]
        for nm,I,t,w in T: c=tone([wb[j]*sum(g[k]*I[k][j] for k in range(5)) for j in range(3)]);L,a,b=okL(*c);out.append((dr.mean(L),w,t,dr.mean(a),dr.mean(b)))
        return out
    hist=[]
    for it in range(400):
        o=fwd();loss=sum(w*dr.square(L-t) for L,w,t,_,_ in o)+.02*dr.sum(dr.square(opt['th']-mi.Float(th0)));dr.backward(loss);opt.step();opt['th']=dr.clip(opt['th'],mi.Float([v-lim for v in th0]),mi.Float([v+lim for v in th0]))
        if it in(0,399) or it%100==0: hist.append((it,float(loss[0]),[round(float(q[0][0]),3) for q in o]));print(it,hist[-1][1:],flush=True)
    g=[round(float(np.exp(v)),3) for v in np.array(opt['th'])];o0=hist[0][2]
    res=dict(groups=['空','主光','街灯','窓','遠景'],gain_before=g00,gain=g,regions=[dict(name=T[i][0],target=T[i][2],before=o0[i],after=hist[-1][2][i]) for i in range(len(T))],loss=[h[:2] for h in hist]);json.dump(res,open(R+'/docs/lightfit.json','w'),ensure_ascii=False,indent=1);'--write' in sys.argv and json.dump(dict(post.look(),gain=g),open(R+'/render/gains.json','w'));print(json.dumps(res,ensure_ascii=False,indent=1))
main(sys.argv[1])
