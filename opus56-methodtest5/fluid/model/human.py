"""CC0 MakeHuman base mesh -> morph -> pose (numpy). Units metres, z up, character faces -y, x>0 is the character's left."""
import numpy as np, gzip, json, os
D=os.path.join(os.path.dirname(__file__),'assets/mh')
class Human:
    def __init__(s):
        V=[];F={};g=None;UV=[];FU={}
        for l in gzip.open(D+'/base.obj.gz','rt'):
            if l[:2]=='v ': V.append([float(x) for x in l.split()[1:4]])
            elif l[:3]=='vt ': UV.append([float(x) for x in l.split()[1:3]])
            elif l[:2]=='g ': g=l.split()[1]
            elif l[:2]=='f ': q=[x.split('/') for x in l.split()[1:]]; F.setdefault(g,[]).append([int(x[0])-1 for x in q]); FU.setdefault(g,[]).append([int(x[1])-1 if len(x)>1 and x[1] else 0 for x in q])
        s.raw=np.array(V); s.F={k:np.array(v) for k,v in F.items()}; s.UV=np.array(UV); s.FU={k:np.array(v) for k,v in FU.items()}; s.T=json.load(gzip.open(D+'/targets.json.gz','rt')); r=json.load(gzip.open(D+'/rig.json.gz','rt')); s.bones=r['bones']; s.W=r['weights']; s.v=s.raw.copy()
    def morph(s,d,sym=True):
        for k,w in d.items():
            ks=[k]
            if '/l-' in k and sym: ks.append(k.replace('/l-','/r-'))
            if k.startswith('fu/') and k.endswith('Left') and sym: ks.append(k[:-4]+'Right')
            for q in ks:
                if not s.T[q]: continue
                a=np.array(s.T[q]); s.v[a[:,0].astype(int)]+=a[:,1:]*w
        return s
    def world(s):  # dm, y up, +z front -> metres, z up, -y front
        v=s.v*.1; return np.stack([v[:,0],-v[:,2],v[:,1]],1)
    def joints(s,v):
        J={}
        for b,q in s.bones.items():
            o=[]
            for e in ('head','tail'):
                p=q[e]; st=p.get('strategy')
                if st=='CUBE': o.append(v[np.unique(s.F[p['cube_name']])].mean(0))
                elif st=='VERTEX': o.append(v[p['vertex_index']])
                elif st=='MEAN': o.append(v[p['vertex_indices']].mean(0))
                else: o.append(np.array(p['default_position']))
            J[b]=np.array(o)
        return J
    def matrices(s,v,rot,J=None):
        """rot: bone -> 3x3 rotation in world axes of the rest pose, applied about the bone head, chained down the hierarchy"""
        J=J or s.joints(v); G={}
        def get(b):
            if b in G: return G[b]
            p=s.bones[b].get('parent'); P=get(p) if p else np.eye(4); M=np.eye(4)
            if b in rot: h=J[b][0]; R=rot[b]; M[:3,:3]=R; M[:3,3]=h-R@h
            G[b]=P@M; return G[b]
        for b in s.bones: get(b)
        return G,J
    def skin(s,v,G):
        o=np.zeros((len(v),3)); w=np.zeros(len(v)); h=np.concatenate([v,np.ones((len(v),1))],1)
        for b,l in s.W.items():
            if not l or b not in G: continue
            a=np.array(l); i=a[:,0].astype(int); k=i<len(v); i=i[k]; q=a[k,1]; o[i]+=(h[i]@G[b][:3].T)*q[:,None]; w[i]+=q
        m=w>1e-6; o[m]/=w[m][:,None]; o[~m]=v[~m]; return o
def euler(x=0,y=0,z=0):
    x,y,z=np.radians([x,y,z]); c,s=np.cos,np.sin; return np.array([[c(z),-s(z),0],[s(z),c(z),0],[0,0,1]])@np.array([[c(y),0,s(y)],[0,1,0],[-s(y),0,c(y)]])@np.array([[1,0,0],[0,c(x),-s(x)],[0,s(x),c(x)]])
MACRO={'macrodetails/caucasian-female-young':.55,'macrodetails/asian-female-young':.45,'macrodetails/universal-female-young-averagemuscle-averageweight':.62,'macrodetails/universal-female-young-averagemuscle-minweight':.38,'macrodetails/proportions/female-young-averagemuscle-averageweight-idealproportions':.8,'breast/female-young-averagemuscle-averageweight-mincup-averagefirmness':.75}
