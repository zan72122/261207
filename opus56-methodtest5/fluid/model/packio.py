"""write meshes for tools/packgeo.mjs"""
import numpy as np, json, os
# (longest allowed deviation in the plant's own units, share of triangles kept) for instanced plants
SIMP=[('bellc',[.0030,.22]),('bell',[.0010,.42]),('daisy',[.0012,.50]),('fernc',[.0025,.55]),('crown0',[.06,.45]),('crown1',[.08,.60])]
class Pack:
    def __init__(s,d): s.d=d; os.makedirs(d,exist_ok=True); s.m=[]; s.extra={}
    def add(s,name,mat,v,f,n=None,col=None,msk=None,amb=None,uv=None,extra=None,keepOrder=False,more=None):
        from geo import normals
        v=np.asarray(v,'f4'); f=np.asarray(f,'u4'); n=normals(dict(v=v.astype(float),f=f.astype(int))) if n is None else n; N=len(v); p=f'{s.d}/{name}'
        v.tofile(p+'.pos'); np.asarray(n,'f4').tofile(p+'.nrm'); f.tofile(p+'.idx'); at=[]
        def u8(a): return np.clip(np.round(np.asarray(a)*255),0,255).astype('u1')
        def put(nm,a,k): a.tofile(p+'.'+nm); at.append(dict(name=nm,stride=k,**({'signed':1} if a.dtype==np.int8 else {})))
        if col is not None: put('aCol',u8(np.broadcast_to(col,(N,4))),4)      # sRGB-encoded albedo, roughness
        if msk is not None: put('aMsk',u8(np.broadcast_to(msk,(N,4))),4)
        if amb is not None: put('aAmb',u8(np.sqrt(np.clip(np.broadcast_to(amb,(N,4)),0,4)/4)),4)
        if uv is not None: put('aUV',np.clip(np.round(np.asarray(uv)*4096)+32768,0,65535).astype('<u2'),4)
        if more:
            for k,(a,st) in more.items(): put(k,a,st)
        s.m.append(dict(name=name,mat=mat,attrs=at,extra=extra or {},keepOrder=keepOrder))
    def addInst(s,name,mat,base,pos,q,tint,wind=1.,shadow=True,drop=None,probe=None):
        """instanced mesh: base plant + (x,y,z,scale) + quaternion + tint. ambient light is baked at the instance positions (mesh name+'_pts')"""
        N=len(pos); o=np.random.default_rng(1).permutation(N); pos,q,tint=pos[o],q[o],tint[o]; m=base['m'].copy(); s.add(name,mat,base['v'],base['f'],base['n'],base['c'],m,extra=dict(inst=N,wind=wind,noBake=1,noOcc=1,**({} if shadow else {'noShadow':1}),**({'drop':drop} if drop else {}),**next(({'simp':v} for k,v in SIMP if name.startswith(k)),{})))
        p=f'{s.d}/{name}'; np.concatenate([pos,q,tint],1).astype('f4').tofile(p+'.inst'); pp,pn=(pos[:,:3]+np.array([0,0,.05])*np.minimum(pos[:,3:4],1.5),np.tile(np.array([0,-.25,.97]),(N,1))) if probe is None else (probe[0][o],probe[1][o]); pp.astype('f4').tofile(p+'_pts.pos'); pn.astype('f4').tofile(p+'_pts.nrm'); open(p+'_pts.idx','wb').close(); np.full((N,4),128,'u1').tofile(p+'_pts.aCol'); np.full((N,4),100,'u1').tofile(p+'_pts.aAmb')
    def close(s): json.dump(dict(meshes=s.m,**s.extra),open(s.d+'/manifest.json','w'))
def oklch(L,C,H):
    h=np.radians(H);a=C*np.cos(h);b=C*np.sin(h); l=(L+.3963377774*a+.2158037573*b)**3;m=(L-.1055613458*a-.0638541728*b)**3;s=(L-.0894841775*a-1.291485548*b)**3
    return np.maximum(np.stack(np.broadcast_arrays(4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.707614701*s),-1),0)
def srgb(x): x=np.clip(x,0,1); return np.where(x<.0031308,12.92*x,1.055*x**(1/2.4)-.055)
PAL=json.load(open(os.path.join(os.path.dirname(__file__),'../web/palette.json')))
def pal(n): return oklch(*PAL[n])
