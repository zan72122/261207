"""copies the CC0 MakeHuman/MPFB2 subset used here out of the anny wheel (pip download anny==0.6.2) into model/assets/mh"""
import sys,gzip,json,os,glob
src,dst=sys.argv[1:3]; m=src+'/mpfb2'; t={}
names='''macrodetails/caucasian-female-young macrodetails/asian-female-young macrodetails/universal-female-young-averagemuscle-averageweight macrodetails/universal-female-young-averagemuscle-minweight'''.split()
for d in 'eyes head nose mouth chin cheek forehead eyebrows neck ears'.split(): names+=[d+'/'+os.path.basename(f)[:-10] for f in glob.glob(f'{m}/targets/{d}/*.target.gz')]
names+=['macrodetails/proportions/'+os.path.basename(f)[:-10] for f in glob.glob(f'{m}/targets/macrodetails/proportions/female-young-averagemuscle-averageweight-*')]+['breast/'+os.path.basename(f)[:-10] for f in glob.glob(f'{m}/targets/breast/female-young-averagemuscle-averageweight-*')]
for n in names:
    f=f'{m}/targets/{n}.target.gz'
    if os.path.exists(f): t[n]=[[int(a[0])]+[round(float(x),4) for x in a[1:4]] for a in (l.split() for l in gzip.open(f,'rt') if l.strip() and l[0]!='#')]
for f in glob.glob(f'{src}/faceunits01/targets/faceunits/*.target'): t['fu/'+os.path.basename(f)[:-7]]=[[int(a[0])]+[round(float(x),4) for x in a[1:4]] for a in (l.split() for l in open(f) if l.strip() and l[0]!='#')]
gzip.open(dst+'/targets.json.gz','wt',9).write(json.dumps(t,separators=(',',':'))); gzip.open(dst+'/base.obj.gz','wt',9).write(open(m+'/3dobjs/base.obj').read())
r=json.load(open(m+'/rigs/standard/rig.default.json')); w=json.load(open(m+'/rigs/standard/weights.default.json'))['weights']; gzip.open(dst+'/rig.json.gz','wt',9).write(json.dumps(dict(bones=r.get('bones',r),weights={k:[[a,round(b,4)] for a,b in v] for k,v in w.items()}),separators=(',',':'))); open(dst+'/LICENSE.md','w').write('Source: MakeHuman / MPFB2 assets (CC0), Face Units by Mika Suominen (CC0), taken from the PyPI wheel anny==0.6.2\n\n'+open(m+'/LICENSE.md').read()); print(len(t))
