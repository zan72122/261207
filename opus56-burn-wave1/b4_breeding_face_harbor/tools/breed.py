#!/usr/bin/env python3
"""選抜育種の世代管理: 生成 / 描画 / 対戦シート / 判定の記録 / 交配。判定（どちらが自然か）だけは人の目の役（親エージェント）が行う。
  breed.py init --n 64 --seed 1            第0世代を作る（平均0・ばらつき sigma の正規乱数）
  breed.py render G                        まだ画像の無い個体だけ描く
  breed.py sheet G                         いまの回戦の対戦シートを wip/breed/ に作る
  breed.py judge G "ABBA..." "理由"        回戦の勝敗（組番号順に A/B）を記録し次の回戦へ
  breed.py next G --pop 32 --elite 4       上位から次世代を交配で作る
  breed.py stats G                         勝った案と負けた案の遺伝子の差（どこがずれて落ちたか）
"""
import sys,os,json,random,subprocess,time,math,argparse
from PIL import Image,ImageDraw,ImageFont
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));os.chdir(ROOT)
D='pdca/breeding';W='wip/breed';os.makedirs(D,exist_ok=True);os.makedirs(W,exist_ok=True)
DEF=[];grp=None
for l in open('params/face_params.txt'):
    if l.startswith('# ----'):grp=l[6:].strip().split(' (')[0]
    if l.strip() and l[0]!='#':
        t=l.split();DEF.append(dict(name=t[0],lo=float(t[5]),hi=float(t[6]),sig=float(t[7]),jp=' '.join(t[8:]),grp=grp))
N=len(DEF);clip=lambda i,x:max(DEF[i]['lo'],min(DEF[i]['hi'],x))
gf=lambda g:f'{D}/g{g:02d}_genomes.txt'
sf=lambda g:f'{D}/g{g:02d}_state.json'
def loadG(g):return {l.split()[0]:[float(x) for x in l.split()[1:]] for l in open(gf(g)) if l.strip() and l[0]!='#'}
def saveG(g,P):
    with open(gf(g),'w') as f:
        f.write('# id '+' '.join(d['name'] for d in DEF)+'\n')
        for k,v in P.items():f.write(k+' '+' '.join('%.4f'%x for x in v)+'\n')
def st(g):return json.load(open(sf(g)))
def sv(g,s):json.dump(s,open(sf(g),'w'),ensure_ascii=False,indent=1)
def log(m):
    t=time.strftime('%m-%d %H:%M:%S',time.gmtime(time.time()+9*3600));open(f'{D}/log.tsv','a').write(t+'\t'+m+'\n');print(t,m)
NEAR=5   # from this generation on: larger pictures at the distance and light of the delivery close-up
FD=['faces']
def img(k):return f'{W}/{FD[0]}/{k}.png'
def font(s):
    try:return ImageFont.load_default(s)
    except TypeError:return ImageFont.load_default()
def init(a):
    r=random.Random(a.seed);P={}
    # stratified normals: every gene is spread evenly over the 64 seeds
    cols=[]
    for i,d in enumerate(DEF):
        q=[(k+r.random())/a.n for k in range(a.n)];r.shuffle(q);import statistics
        cols.append([clip(i,statistics.NormalDist(0,d['sig']).inv_cdf(min(.995,max(.005,x)))) if d['lo']<0 else clip(i,abs(statistics.NormalDist(0,d['sig']).inv_cdf(min(.995,max(.005,x))))) for x in q])
    for k in range(a.n):P[f'g00_{k:02d}']=[cols[i][k] for i in range(N)]
    saveG(0,P);o=list(P);r.shuffle(o);sv(0,dict(gen=0,round=0,alive=o,hist=[],parents={}));log(f'init\tgen0\tn={a.n}\tseed={a.seed}\tgenes={N}')
def render(a):
    P=loadG(a.g);os.makedirs(W+'/'+FD[0],exist_ok=True);todo=[k for k in P if not os.path.exists(img(k))]
    if not todo:print('nothing to render');return
    m=max(1,a.jobs);t0=time.time();ps=[]
    for j in range(m):
        ks=todo[j::m]
        if not ks:continue
        fn=f'{W}/todo_{j}.txt'
        with open(fn,'w') as f:
            for k in ks:f.write(k+' '+' '.join('%.4f'%x for x in P[k])+'\n')
        ps.append(subprocess.Popen(['timeout',str(a.limit),*(['build_dev/facelab_near','--near','--w','290','--h','372'] if a.g>=NEAR else ['build_dev/facelab_run']),'--genomes',fn,'--out',W+'/'+FD[0],'--spp',str(a.spp),'--threads',str(a.threads)],stdout=open(f'{W}/render_{j}.log','w'),stderr=subprocess.STDOUT))
    rc=[p.wait() for p in ps];dn=[k for k in todo if os.path.exists(img(k))];log(f'render\tgen{a.g}\timages={len(dn)}/{len(todo)}\tseconds={time.time()-t0:.0f}\tspp={a.spp}\trc={rc}')
def sheet(a):
    s=st(a.g);al=s['alive'];pairs=[(al[i],al[i+1]) for i in range(0,len(al)-1,2)];per=a.per;fs=[]
    im0=Image.open(img(al[0]));w,h=im0.size;z=a.zoom;cw,ch=int(w*z),int(h*z);cols=a.cols
    for p0 in range(0,len(pairs),per):
        ps=pairs[p0:p0+per];rows=math.ceil(len(ps)/cols);S=Image.new('RGB',(cols*(2*cw+22),rows*(ch+30)),(40,44,70));dr=ImageDraw.Draw(S)
        for q,(x,y) in enumerate(ps):
            X=(q%cols)*(2*cw+22);Y=(q//cols)*(ch+30);S.paste(Image.open(img(x)).resize((cw,ch),3),(X+4,Y+26));S.paste(Image.open(img(y)).resize((cw,ch),3),(X+cw+12,Y+26));dr.text((X+8,Y+2),f'#{p0+q+1}  A',fill=(255,225,150),font=font(20));dr.text((X+cw+16,Y+2),'B',fill=(255,225,150),font=font(20))
        fn=f'{W}/g{a.g:02d}_r{s["round"]}_{p0//per}.png';S.save(fn);fs.append(fn)
    print(len(pairs),'pairs',*fs)
def judge(a):
    s=st(a.g);al=s['alive'];pairs=[(al[i],al[i+1]) for i in range(0,len(al)-1,2)];v=a.votes.replace(' ','').upper();assert len(v)==len(pairs),(len(v),len(pairs))
    win=[p[0] if c=='A' else p[1] for p,c in zip(pairs,v)];lose=[p[1] if c=='A' else p[0] for p,c in zip(pairs,v)]
    s['hist'].append(dict(round=s['round'],pairs=pairs,votes=v,win=win,lose=lose,note=a.note));s['round']+=1;s['alive']=win+([al[-1]] if len(al)%2 else []);sv(a.g,s);log(f'judge\tgen{a.g}\tround{s["round"]-1}\tduels={len(pairs)}\t{a.note}');print('alive',len(s['alive']),s['alive'] if len(s['alive'])<9 else '')
def ranks(g):
    s=st(g);r={}
    for h in s['hist']:
        for k in h['lose']:r[k]=h['round']
        for k in h['win']:r[k]=h['round']+1
    return sorted(r.items(),key=lambda x:-x[1])
def nxt(a):
    g=a.g;P=loadG(g);R=[x for x in ranks(g) if x[0] not in a.drop.split(',')];r=random.Random(1000+g*17+a.seed);top=[k for k,_ in R[:a.pool]]
    for q in a.add.split(','):   # veterans of earlier generations called back into the pool
        if q and q not in top:top.append(q);P[q]=loadG(int(q[1:3]))[q] if q in loadG(int(q[1:3])) else P[q]
    n0=min(a.pool,len(R));a.pool=len(top);wt=[(n0-i)/n0 if i<n0 else .6 for i in range(len(top))]   # veterans weigh .6
    Q={};par={}
    for i in range(a.elite):Q[top[i]]=P[top[i]];par[top[i]]=['elite']
    groups=sorted(set(d['grp'] for d in DEF));k=0
    while len(Q)<a.pop:
        x,y=r.choices(top,wt,k=2)
        if x==y:continue
        c=[0]*N;src={q:r.random() for q in groups};alpha=r.random()
        for i,d in enumerate(DEF):
            t=src[d['grp']]
            if t<.40:c[i]=P[x][i]
            elif t<.62:c[i]=P[y][i]
            else:u=r.uniform(-.15,1.15);c[i]=P[x][i]*u+P[y][i]*(1-u)   # blend inside the group
            if r.random()<a.pmut:c[i]+=r.gauss(0,a.mut*d['sig']/.45)
            c[i]=clip(i,c[i])
        n=f'g{g+1:02d}_{k:02d}';k+=1;Q[n]=c;par[n]=[x,y]
    saveG(g+1,Q);o=list(Q);r.shuffle(o);sv(g+1,dict(gen=g+1,round=0,alive=o,hist=[],parents=par));log(f'next\tgen{g+1}\tpop={a.pop}\telite={a.elite}\tpool={a.pool}\tpmut={a.pmut}\tmut={a.mut}\tadd={a.add}\tdrop={a.drop}')
def stats(a):
    P=loadG(a.g);s=st(a.g);R=dict(ranks(a.g));up=[k for k in R if R[k]>=2];dn=[k for k in R if R[k]==0];out=[]
    for i,d in enumerate(DEF):
        mu=lambda L,f=lambda x:x:sum(f(P[k][i]) for k in L)/max(1,len(L))
        ab=mu(dn,abs)-mu(up,abs);df=mu(up)-mu(dn);out.append((abs(df)+max(0,ab),d['name'],d['jp'],mu(dn),mu(up),mu(dn,abs),mu(up,abs)))
    out.sort(reverse=True);print(f'gen{a.g} losers(1回戦敗退)={len(dn)} survivors(2勝以上)={len(up)}');print('gene 平均(敗) 平均(勝) |v|敗 |v|勝')
    for o in out[:a.top]:print('%-13s %-16s %+.2f %+.2f  %.2f %.2f'%o[1:])
def champ(a):
    R=ranks(a.g);P=loadG(a.g);k=R[a.i][0]
    with open(a.out,'w') as f:
        f.write(f'# {k} (gen {a.g}, rank {a.i+1})\n')
        for d,x in zip(DEF,P[k]):f.write('%s %.4f # %s\n'%(d['name'],x,d['jp']))
    print(k,a.out)
def record(a):
    """世代の代表画像 pdca/genNN.png: 上段=上位4案、下段=1回戦敗退のうち勝者平均から最も遠い4案（典型的な失敗）"""
    P=loadG(a.g);R=ranks(a.g);top=[k for k,_ in R[:4]];up=[k for k,v in R if v>=2] or top;dn=[k for k,v in R if v==0];mu=[sum(P[k][i] for k in up)/len(up) for i in range(N)]
    far=lambda k:sum(((P[k][i]-mu[i])/DEF[i]['sig'])**2 for i in range(N));bad=sorted(dn,key=far,reverse=True)[:4]
    im=Image.open(img(top[0]));w,h=im.size;S=Image.new('RGB',(4*(w+8)+8,2*(h+30)+8),(40,44,70));dr=ImageDraw.Draw(S)
    for r,L in enumerate((top,bad)):
        for i,k in enumerate(L):
            X=8+i*(w+8);Y=r*(h+30);S.paste(Image.open(img(k)),(X,Y+28));dr.text((X+4,Y+4),('TOP %d  '%(i+1) if r==0 else 'REJECTED  ')+k,fill=(255,225,150),font=font(18))
    fn=f'pdca/gen{a.g:02d}.png';S.save(fn);print(fn,top,bad)
ap=argparse.ArgumentParser();sp=ap.add_subparsers(dest='c');q=sp.add_parser('init');q.add_argument('--n',type=int,default=64);q.add_argument('--seed',type=int,default=1)
q=sp.add_parser('render');q.add_argument('g',type=int);q.add_argument('--spp',type=int,default=16);q.add_argument('--threads',type=int,default=2);q.add_argument('--jobs',type=int,default=2);q.add_argument('--limit',type=int,default=85)
q=sp.add_parser('sheet');q.add_argument('g',type=int);q.add_argument('--per',type=int,default=8);q.add_argument('--cols',type=int,default=2);q.add_argument('--zoom',type=float,default=1)
q=sp.add_parser('judge');q.add_argument('g',type=int);q.add_argument('votes');q.add_argument('note')
q=sp.add_parser('next');q.add_argument('g',type=int);q.add_argument('--pop',type=int,default=32);q.add_argument('--elite',type=int,default=4);q.add_argument('--pool',type=int,default=16);q.add_argument('--pmut',type=float,default=.30);q.add_argument('--mut',type=float,default=.20);q.add_argument('--seed',type=int,default=0);q.add_argument('--add',default='')
q.add_argument('--drop',default='')   # ids kept out of the parent pool
q=sp.add_parser('stats');q.add_argument('g',type=int);q.add_argument('--top',type=int,default=14)
q=sp.add_parser('champ');q.add_argument('g',type=int);q.add_argument('out');q.add_argument('--i',type=int,default=0)
q=sp.add_parser('record');q.add_argument('g',type=int)
a=ap.parse_args()
if getattr(a,'g',0)>=NEAR:FD[0]='near'
dict(record=record,init=init,render=render,sheet=sheet,judge=judge,next=nxt,stats=stats,champ=champ)[a.c](a)
