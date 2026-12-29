"""右手を膝の布へ沿わせる姿勢を、関節と布の高さの差を減らす最適化で求める（結果は geo/person.py へ書き写した。person.py の右腕の行を差し替えて使う試作道具）"""
import sys,os; os.environ['HK_WORK']='work/b'; os.chdir('/home/user/261207/opus56-methodtest4/photon'); sys.path.insert(0,'geo')
import io,contextlib,struct; import numpy as np; from scipy.spatial import cKDTree as KD; from scipy.optimize import minimize
import person
src=open('geo/person.py').read(); b=open('work/b/geo/skirt.msh','rb').read(); _,nv,ni,fl=struct.unpack('<4I',b[:16]); S=np.frombuffer(b,np.float32,nv*3,16).reshape(-1,3)
S=S[(S[:,0]<.9)&(S[:,0]>.3)&(S[:,2]<-1.1)]; T=KD(S[:,[0,2]])
def top(p,r=.009):
    i=T.query_ball_point(p[[0,2]],r); return np.sort(S[i][:,1])[-3:].mean() if len(i)>3 else .1
i0=src.index("    b=arm('R',"); i1=src.index("\n",i0)
def run(q,full=False):
    x,y,z,pa,pp,ro,m0,m1,m2,c0,c1,c2,cm,ct,th=q; cu=lambda m:(m,c1*18,c2*14)
    code=f"    b=arm('R',np.array([{x},{y},{z}]),(-.55,.0,-.75),point=({np.cos(pp)*np.cos(pa)},{np.sin(pp)},{np.cos(pp)*np.sin(pa)}),back=({ro},1,{.05}),curl=[({th*10},{ct*10},8),({m0*10},{cm*10},{c1*10}),({m1*10},{cm*10},{c1*10}),({m2*10},{cm*10},{c1*10}),({c0*10},{cm*10},{c1*10})],spread=[14,-4,-1,2,6])\n"
    s=src[:i0]+code+src[i1+1:]; g={'__name__':'x','__file__':person.__file__}; exec(compile(s,'p','exec'),g)
    with contextlib.redirect_stdout(io.StringIO()): V,r=g['posed']()
    return code,r
def gaps(r):
    o=[('w',r.pos('wrist.R'),.024)]
    for f in range(1,6):
        o.append((f'{f}k',r.pos(f'finger{f}-1.R'),.018 if f>1 else .02)); 
        for j in ((2,3) if f>1 else (2,3)): o.append((f'{f}{j}',r.pos(f'finger{f}-{j}.R'),.0095))
        o.append((f'{f}t',r.pos(f'finger{f}-3.R',1),.0065))
    return [(n,p,p[1]-top(p)-t) for n,p,t in o]
def cost(q):
    try: c,r=run(q)
    except Exception as e: return 9
    g=np.array([x[2] for x in gaps(r)])*1e3; sh,el,wr=[r.pos(n) for n in ('upperarm01.R','lowerarm01.R','wrist.R')]; hd=r.pos('finger3-1.R')-wr; u=lambda v:v/np.linalg.norm(v); an=np.degrees(np.arccos(np.clip(u(wr-el)@u(hd),-1,1))); ex=np.linalg.norm(np.array(q[:3])-sh)/(np.linalg.norm(el-sh)+np.linalg.norm(wr-el)); mid=(el+wr)/2; mg=min(0,mid[1]-top(mid,.015)-.04)*1e3; w=np.where(g<0,3.,1.); return float(.05*max(0,an-62)**2+4e4*max(0,ex-.985)**2+.05*mg**2+(w*np.minimum(np.abs(g),40)**1.5).mean()+ .02*np.sum((np.array(q[6:])-np.array([0,0,0,0,1.6,1.2,1.2,.8,.4][:len(q)-6]))**2)*20)
if __name__=='__main__':
    import time; t=time.time(); best=None
    for x,z,pa in ((.61,-1.215,np.radians(165)),(.60,-1.22,np.radians(145)),(.62,-1.20,np.radians(125))):
        q0=np.array([x,.178,z,pa,-.3,0,.0,.0,.0,.0,1.0,1.0,1.2,.8,.4]); st=np.array([.02,.015,.02,.2,.15,.15,.8,.8,.8,.8,.6,.3,.6,.5,.5]); sim=np.vstack([q0]+[q0+st*np.eye(15)[k] for k in range(15)])
        r=minimize(cost,q0,method='Nelder-Mead',options=dict(initial_simplex=sim,maxfev=420,maxiter=420)); print('費用',round(r.fun,2),'%.0fs'%(time.time()-t),np.round(r.x,3).tolist(),flush=True)
        if best is None or r.fun<best.fun: best=r
    np.save('/tmp/claude-0/s/079625793795/scratchpad/arm3.npy',best.x); c,r=run(best.x); print(c); print([(n,round(g*1e3,1)) for n,p,g in gaps(r)]); sh,el,wr=[r.pos(n) for n in ('upperarm01.R','lowerarm01.R','wrist.R')]; hd=r.pos('finger3-1.R')-wr; print('手首の曲げ角',np.degrees(np.arccos((wr-el)@hd/np.linalg.norm(wr-el)/np.linalg.norm(hd)))); print('肘',np.round(r.pos('lowerarm01.R'),3),'手首',np.round(r.pos('wrist.R'),3))
