"""右手を腿の上へ沿わせる：腿の面から布の厚みぶん浮かせた高さと、関節・指先・掌の差を減らす最適化。結果は body.py の RWRIST / RIGHT へ書き写してある（脚の姿勢を変えたら回し直す）"""
import body; from cloth import *; from scipy.optimize import minimize
V0=body.shape(); body.shape=lambda:V0.copy()
B0=Body(); S=B0.P[(B0.arm<.1)&(B0.N[:,1]>.2)]; S=S[(S[:,0]>-.95)&(S[:,0]<.1)&(S[:,2]>.6)&(S[:,2]<1.35)&(S[:,1]<.62)]; T=KD(S[:,[0,2]]); CLOTH=.011
def top(p,r=.008): i=T.query_ball_point(p[[0,2]],r); return np.sort(S[i][:,1])[-4:].mean() if len(i)>4 else .4
def put_(q):
    x,y,z,az,pt,ro,lx,m2,m3,m4,m5,c1,c2,th=q; body.RWRIST=np.array([x,y,z]); body.RIGHT=dict(point=(np.cos(pt)*np.cos(az),np.sin(pt),np.cos(pt)*np.sin(az)),back=(ro,1,lx),curl=[(th*10,8,8),(m2*10,c1*12,c2*8),(m3*10,c1*14,c2*9),(m4*10,c1*15,c2*9),(m5*10,c1*16,c2*10)],spread=[10,-3,0,2,5]); return body.posed(False)[1]
def gaps(r):
    o=[('手首',r.pos('wrist.R'),.021)]
    for f in range(1,6):
        o.append((f'{f}根',r.pos(f'finger{f}-1.R'),.015 if f>1 else .018))
        for j in (2,3): o.append((f'{f}-{j}',r.pos(f'finger{f}-{j}.R'),.0085))
        o.append((f'{f}先',r.pos(f'finger{f}-3.R',1),.0060))
    return [(n,p,p[1]-top(p)-t-CLOTH) for n,p,t in o]
def cost(q):
    r=put_(q); g=np.array([x[2] for x in gaps(r)])*1e3; el,wr,sh=r.pos('lowerarm01.R'),r.pos('wrist.R'),r.pos('upperarm01.R'); hd=nrm(r.pos('finger3-1.R')-wr); an=np.degrees(np.arccos(np.clip(nrm(wr-el)@hd,-1,1))); ex=np.linalg.norm(np.array(q[:3])-sh)/(np.linalg.norm(el-sh)+np.linalg.norm(wr-el)); w=np.where(g<0,2.5,1.); reg=(np.array(q[6:])-Q0[6:]); return float((w*np.minimum(np.abs(g),30)**1.4).mean()+.04*max(0,an-48)**2+4e4*max(0,ex-.96)**2+1.2*(reg**2).sum())
if __name__=='__main__':
    t=time.time(); best=None
    for x,z,az in ((-.475,.875,118),(-.49,.90,108),(-.46,.86,128)):
        Q0=np.array([x,top(np.array([x,0,z]))+.034,z,np.radians(az),-.25,-.1,.1,.3,.2,.2,.4,-.5,-.6,.4]); st=np.array([.02,.012,.02,.25,.15,.2,.2,.8,.8,.8,.8,.5,.4,.5]); r=minimize(cost,Q0,method='Nelder-Mead',options=dict(initial_simplex=np.vstack([Q0]+[Q0+st*np.eye(14)[k] for k in range(14)]),maxfev=420,maxiter=420)); print('費用 %.2f %.0fs'%(r.fun,time.time()-t),np.round(r.x,3).tolist(),flush=True)
        if best is None or r.fun<best.fun: best=r
    R=put_(best.x); print('RWRIST=np.array(',np.round(body.RWRIST,4).tolist(),')'); print('RIGHT=',{k:np.round(v,3).tolist() for k,v in body.RIGHT.items()}); print([(n,round(g*1e3,1)) for n,p,g in gaps(R)])
