#!/usr/bin/env python3
"""元作品のソース木（コピー）へ、変換に必要な最小の手入れをする。usage: patch.py TREE
 1. インスタンスと一点物の形に「どの構造物か(sem)・どの歯車か(gear)・どの軸か(shaft)」を付ける
 2. main に --extract DIR（世界を書き出して終わる）を足す"""
import sys,re,shutil,os
T=sys.argv[1]; H=os.path.dirname(os.path.abspath(__file__))
def sub(fn,pairs):
    p=os.path.join(T,fn); s=open(p,encoding='utf-8').read()
    for a,b in pairs:
        if b in s: continue
        n=s.count(a)
        if n!=1: sys.exit(f'{fn}: expected exactly one match, found {n}: {a[:70]}')
        s=s.replace(a,b)
    open(p,'w',encoding='utf-8').write(s)
sub('src/scene.h',[('float glint=1; /*','uint32_t layer=~0u; float glint=1; /*'),('struct Geo { int type=0;','struct Geo { int sem=-1; uint32_t layer=31; int type=0;'),
  ('struct Instance { int obj; Xf x,inv; vec4 a; };','struct Instance { int obj; Xf x,inv; vec4 a; int sem=-1,gear=-1,shaft=-1; uint32_t layer=31; };'),
  ('float exposure=.62f; };','float exposure=.62f; int pano=0,primLayer=0;/* 0: everything; else bit */ float az0=0,az1=360,el0=-30,el1=30; };')])
sub('src/amp.cpp',[('S.inst(o,x,ia);if(semStack.size()){','S.inst(o,x,ia);S.insts.back().sem=semStack.size()?semStack.back():-1;if(semStack.size()){'),
  ('S.add(std::move(k.second),k.first);}','S.add(std::move(k.second),k.first);S.geos.back()->sem=semStack.size()?semStack.back():-1;}'),
  ('S.addC(std::move(k.second),k.first,false);}','S.addC(std::move(k.second),k.first,false);S.geos.back()->sem=semStack.size()?semStack.back():-1;}')])
sub('src/mech.cpp',[('W.place(ob,xf(g.id,T),vec4(g.oil,g.patina,wp,wm));','W.place(ob,xf(g.id,T),vec4(g.oil,g.patina,wp,wm));W.S.insts.back().gear=g.id;W.S.insts.back().shaft=g.shaft;'),
  ('W.place(ob,X,ia);W.end();}drawn','W.place(ob,X,ia);W.S.insts.back().shaft=s.id;W.end();}drawn'),
  ('I=tmp.insts[0];Sem&e','{int k0=I.sem;I=tmp.insts[0];I.sem=k0;I.shaft=s.id;}Sem&e')])
sub('src/main.cpp',[('else if(a=="--no-render")norender=true;','else if(a=="--no-render")norender=true;else if(a=="--extract")extractDir=nx();else if(a=="--bake")bakeDir=nx();else if(a=="--layers")layersDir=nx();'),
  ('std::string serveDir="";','std::string serveDir="",extractDir="",bakeDir="",layersDir="";'),
  ('static std::vector<ViewDef> views(){','void extractWorld(World&W,const std::string&dir);void bakeWorld(World&W,const std::string&dir);void setupLayers(World&W,const std::string&dir);\nstatic std::vector<ViewDef> views(){'),
  ('fflush(stdout);started();if(norender)_exit(0);','fflush(stdout);started();if(extractDir.size())extractWorld(W,extractDir);if(layersDir.size())setupLayers(W,layersDir);if(bakeDir.size())bakeWorld(W,bakeDir);if(norender)_exit(0);')])
sub('src/render.cpp',[('std::vector<vec3> c(w*h),a(w*h)','std::vector<vec3> c(w*h),a(w*h)'),('auto e=makeGeo(g.get(),maskOf(g->mat));unsigned id=rtcAttachGeometry(top,e);','auto e=makeGeo(g.get(),maskOf(g->mat)|(unsigned(g->layer)<<4));unsigned id=rtcAttachGeometry(top,e);'),
  ('makeGeo(g.get(),maskOf(g->mat)),k++)','makeGeo(g.get(),maskOf(g->mat)|(S.mats[g->mat].layer<<4)),k++)'),
  ('rtcSetGeometryMask(e,0xffffffff);rtcCommitGeometry(e);unsigned id','rtcSetGeometryMask(e,0x0fu|(unsigned(I.layer)<<4));rtcCommitGeometry(e);unsigned id'),
  ('enum { M_OPAQUE=1, M_TRANS=2, M_LIGHT=4 };','enum { M_OPAQUE=1, M_TRANS=2, M_LIGHT=4 }; static unsigned gPrim=~0u; /* mask of camera rays */'),
  ('bool ok=isect(ray,h,INF,~0u);float tmax','bool ok=isect(ray,h,INF,(depth==0&&spec&&!hadDiff)?gPrim:~0u);float tmax'),
  ('float th=std::tan(C.fov*PI/360);R.pixAng=2*th/H;','float th=std::tan(C.fov*PI/360);R.pixAng=C.pano?(C.el1-C.el0)*PI/180/H:2*th/H;gPrim=C.primLayer?unsigned(C.primLayer)<<4:~0u;'),
  ('vec3 d=normalize(fw+rt*(fx*th*W/H)+up*(fy*th));','vec3 d=normalize(fw+rt*(fx*th*W/H)+up*(fy*th));if(C.pano){float az=(C.az0+(C.az1-C.az0)*(fx*.5f+.5f))*PI/180,el=(C.el0+(C.el1-C.el0)*(fy*.5f+.5f))*PI/180;d=vec3(std::cos(el)*std::sin(az),std::sin(el),-std::cos(el)*std::cos(az));}')])
sub('src/main.cpp',[('float v[10]={0,0,0,0,0,0,30,1280,720,12};int n=0;while(n<10&&f>>v[n])n++;f.close();','std::string kind;std::streampos sp0=f.tellg();f>>kind;if(kind=="pano"){/* pano cx cy cz w h el0 el1 spp layer az0 az1 */float q[11]={0,3,0,2048,512,-30,30,8,0,0,360};int k=0;while(k<11&&f>>q[k])k++;f.close();std::string b=(best.parent_path()/best.stem()).string();Camera c2=cm;c2.pos={q[0],q[1],q[2]};c2.at=c2.pos+vec3(0,0,-1);c2.w=q[3];c2.h=q[4];c2.pano=1;c2.el0=q[5];c2.el1=q[6];c2.primLayer=(int)q[8];c2.az0=q[9];c2.az1=q[10];o.scale=1;o.spp=q[7];o.out=b;renderScene(S,c2,o);fs::rename(best,b+".done");fflush(stdout);continue;}f.clear();f.seekg(sp0);float v[10]={0,0,0,0,0,0,30,1280,720,12};int n=0;while(n<10&&f>>v[n])n++;f.close();')])
# 花壇のカム花の列は、原版では一枚絵のために位相が止めてある。1200 秒の姿をそのままに、軸とともに順に開閉させる
sub('zones/z3/common.h',[('double ph=M.angle(s)-(.15','double ph=M.angle(s,1200.)-(.15')])
# 全周画の光線は「遠景の始まる所」から出す：地形のように近くから遠くまで続く形の、遠い部分だけを写す
sub('src/render.cpp',[('Renderer::Aov av;vec3 c=R.trace({org,d,0},sm,av);int i=y*w+x;','float tn0=0;if(C.pano&&C.primLayer){extern float farStart(vec3 o,vec3 d);tn0=farStart(org,d);}Renderer::Aov av;vec3 c=R.trace({org,d,tn0},sm,av);int i=y*w+x;')])
p=os.path.join(T,'src/render.cpp');t=open(p,encoding='utf-8').read()
if '変換器のための入口' not in t: open(p,'a',encoding='utf-8').write(open(os.path.join(H,'rt_append.inc'),encoding='utf-8').read())
def put(a,b):
    if not os.path.exists(b) or open(a,'rb').read()!=open(b,'rb').read(): shutil.copy(a,b)
for f in ('extract.cpp','bake.cpp','geomio.h'): put(os.path.join(H,f),os.path.join(T,'src',f))
for f in os.listdir(os.path.join(H,'third_party')):
    if f.endswith(('.cpp','.h')): put(os.path.join(H,'third_party',f),os.path.join(T,'src',f))
