"""姫をひとつに組み、work/princess.bin へ書く。 使い方: python3 princess/make.py [出力]"""
import sys,os,time;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from human import *;from face import *
OUT=[a for a in sys.argv[1:] if not a.startswith('--')];OUT=OUT[0] if OUT else 'work/princess.bin';T0=time.time();log=lambda *a:print(round(time.time()-T0,1),*a,flush=True)
B=build();R=B['R'];rng=np.random.default_rng(11);A={};meta={}
q8=lambda a:np.clip(np.round(np.asarray(a)*127),-127,127);i16=lambda a,s:np.clip(np.round(np.asarray(a)/s*32767),-32767,32767)
def bones4(W):
    W=np.asarray(W);o=np.argsort(-W,1)[:,:4];w=np.take_along_axis(W,o,1);w/=np.maximum(w.sum(1,keepdims=True),1e-9);w=np.round(w*255);w[:,0]+=255-w.sum(1);return o,w
def put(k,a,t):A[k]=(a,t)
MS=.03  # 表情の変形量の尺度(m)
# ---- 目 ----
hq,ht=R.G['head'];eyes=[];B['eyeR']=[]
for s in 'lr':i=np.unique(B['Fg'][f'helper-{s}-eye']);e=B['V'][i];c=(e.max(0)+e.min(0))/2;r=(e[:,0].max()-e[:,0].min())/2*.985;B['eyeR'].append(c);eyes.append(dict(c=(qrot(hq,c)+ht).round(5).tolist(),r=float(r)))
fr=B['V'][:13380];k=(np.abs(fr[:,0])<.004)&(fr[:,1]<B['eyeR'][0][1]-.01)&(fr[:,1]>B['ml'](0)+.008);B['noseR']=fr[k][np.argmax(fr[k][:,2])]
log('目',eyes,'鼻先',B['noseR'].round(4),'口',float(B['ml'](0)))
# ---- 肌：頭と首・胸元は細かく、腕と手も同じ段。服に隠れる所は持たない ----
Fb=B['G']=='body';fc=B['V'][B['F']].mean(1);arm=B['GW'][B['F']].mean(1)[:,[5,6,7,8,9,10,11,12]].sum(1);vis=Fb&((fc[:,1]>1.30)|(arm>.35))
for s in 'LR': # 袖の中の腕は持たない（付け根のすき間から肌がのぞくのを防ぐ）
    c_=B['P'][B['F']].mean(1);S0,E0,W0=(R.pt(b+s) for b in('upperarm01.','lowerarm01.','wrist.'));w_=B['GW'][B['F']].mean(1);o_=6 if s=='L' else 10;u=((c_-S0)@nrm(E0-S0));f=((c_-E0)@nrm(W0-E0))/np.linalg.norm(W0-E0);vis&=~((w_[:,o_]+w_[:,o_+1]>.6)&(u>.035)&(f<.72))
_a=np.arctan2(fc[:,0],fc[:,2]-.045);_nk=1.318+.020*np.abs(np.sin(_a))**2-.030*np.cos(_a)-.010*np.cos(2*_a) # 襟ぐり（dress.py の NECK と同じ式）より下の胴と上腕も持たない
vis&=~((fc[:,1]<_nk-.022)&(B['GW'][B['F']].mean(1)[:,[7,8,11,12]].sum(1)<.3))
S=part(B,vis,2);log('肌',len(S['P']),'頂点',len(S['F']),'三角');SF=Surf(S)
S1=part(B,vis,1);log('粗い肌',len(S1['P']),len(S1['F']))
HL=np.array([[0,1.6225],[18,1.6225],[34,1.619],[47,1.611],[57,1.602],[67,1.592],[76,1.586],[84,1.587],[92,1.589],[102,1.580],[113,1.558],[130,1.530],[155,1.512],[181,1.506]])
def scalp(p):# 髪の下の地肌：生え際から内側へ暗く
    a=np.abs(np.degrees(np.arctan2(p[:,0],p[:,2]-.045)));e=p[:,1]-np.interp(a,HL[:,0],HL[:,1]);return ss(.003,.024,e)*(1-((np.abs(p[:,0])>.0772)&(p[:,1]<1.589)))
def skinout(S,k):
    N=normals(S['P'],S['F']);j,w=bones4(S['W']);put('sk_p'+k,S['P'],'f4');put('sk_n'+k,np.c_[q8(N),np.round(127*(1-.80*scalp(S['R'])))],'i1');put('sk_r'+k,np.c_[i16(S['R'],2.),i16(browmask(S,B),1.)],'i2');put('sk_j'+k,j,'u1');put('sk_w'+k,w,'u1');put('sk_m'+k,np.round(np.clip(nails(S,B),0,1)*255),'u1');put('sk_i'+k,S['F'].ravel(),'u4')
    for m in S['M']:put(f'sk_{m}{k}',np.c_[i16(S['M'][m],MS),0*N[:,0]],'i2')
skinout(S,'0');skinout(S1,'1')
# ---- まつ毛と眉 ----
Z=Fuzz();brows(SF,B,Z,rng);lashes(B,Z,rng);z=Z.done();j,w=bones4(z['W']);put('fz_p',z['P'],'f4');put('fz_o',np.c_[q8(z['O']),np.clip(z['w']/.0002*127,0,127)],'i1');put('fz_t',np.c_[q8(z['T']),z['k'][:,0]],'i1');put('fz_u',np.round(np.c_[z['k'][:,1:],0*z['w'],0*z['w']]*255),'u1');put('fz_j',j,'u1');put('fz_w',w,'u1');put('fz_blink',np.c_[i16(z['M'],MS),0*z['w']],'i2');put('fz_i',z['F'].ravel(),'u4');log('まつ毛と眉',len(z['P']),len(z['F']))
meta.update(eyes=eyes,eyeR=[c.round(5).tolist() for c in B['eyeR']],mouthR=float(B['ml'](0)),noseR=B['noseR'].round(5).tolist(),MS=MS,headq=hq.round(6).tolist(),bones=[dict(name=g,parent=GROUP.index(PAR[g]) if PAR[g] else -1,p=R.pt(PIV[g]).round(5).tolist()) for g in GROUP],perch=dict(a=R.pt('finger2-2.L').round(5).tolist(),b=R.pt('finger2-3.L').round(5).tolist()))
for f in('dress.py','wear.py','hair.py','adorn.py'):
    p=os.path.join(os.path.dirname(os.path.abspath(__file__)),f)
    if os.path.exists(p) and '--no'+f[:-3] not in sys.argv:exec(compile(open(p).read(),f,'exec'))
log('書き出し',round(save(OUT,A,meta)/1e6,2),'MB')
