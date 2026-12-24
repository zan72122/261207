#!/usr/bin/env python3
"""Make a derived copy of the B4 engine in which every object remembers which line of the generator made it.
usage: patch_tree.py SRC DST      (SRC = extracted b4_breeding_face_harbor, never written; DST = working copy)
Nothing is changed in the look: only bookkeeping (source location, layout row, frames of doors / windows / houses)."""
import sys, os, shutil
src, dst = sys.argv[1:3]
os.makedirs(dst, exist_ok=True)
SKIP = {'build', 'shots', 'cache', 'third_party', '.git'}
T = {}                                   # path -> text; written at the end, only where it differs (keeps incremental builds fast)
for root, ds, fs in os.walk(src):
    ds[:] = [d for d in ds if not (root == src and d in SKIP)]
    for f in fs:
        p = os.path.join(root, f); r = os.path.relpath(p, src)
        if f.endswith(('.cpp', '.h', '.inc', '.txt', '.md')) and r != 'build.log': T[r] = open(p).read()
        elif not os.path.exists(os.path.join(dst, r)):
            os.makedirs(os.path.dirname(os.path.join(dst, r)), exist_ok=True); shutil.copy2(p, os.path.join(dst, r))
for d in ('cache', 'third_party'):
    p = os.path.join(dst, d)
    if not os.path.exists(p): os.symlink(os.path.join(os.path.abspath(src), d), p)
n = 0
def sub(fn, old, new, count=1):
    global n
    s = T[fn]; c = s.count(old)
    if c != count: sys.exit(f'{fn}: expected {count} x, found {c}: {old[:90]}')
    T[fn] = s.replace(old, new); n += 1
LOC = 'const std::source_location&sl=std::source_location::current()'
# ---- bookkeeping types
sub('src/world.h', '#include "geom.h"', '''#include "geom.h"
#include <source_location>
#include <mutex>
struct MarkRec { std::string kind; const char*file; int line,col; const char*fn; float w=0,h=0,d=0; int mat=-1,a=0; int row=-1; std::string s; };
struct Mark { int rec; Xf x; };
struct Prov { const char*file=""; int line=0,col=0; const char*fn=""; int zone=0,row=-1; };
inline std::vector<MarkRec> gMarks; inline std::mutex gMarkMx; inline thread_local int gRow=-1; inline std::vector<std::string> gRows;
inline int newMark(const char*k,const std::source_location&l,float w=0,float h=0,float d=0,int mat=-1,int a=0,std::string s=""){std::lock_guard<std::mutex> g(gMarkMx);gMarks.push_back({k,l.file_name(),(int)l.line(),(int)l.column(),l.function_name(),w,h,d,mat,a,gRow,s});return gMarks.size()-1;}''')
sub('src/world.h', 'std::map<int,Mesh> m; std::map<int,Curves> c; std::vector<PointLight> lamps;', 'std::map<int,Mesh> m; std::map<int,Curves> c; std::vector<PointLight> lamps; std::vector<Mark> marks;\n  void mark(int rec,const Xf&x=Xf()){marks.push_back({rec,x});}')
sub('src/world.h', 'int object(Bin b); ', f'int object(Bin b,{LOC}); ')
sub('src/world.h', 'void place(int obj,const Xf&x,vec4 ia=vec4()); ', f'void place(int obj,const Xf&x,vec4 ia=vec4(),{LOC}); ')
sub('src/world.h', 'void addStatic(Bin b); ', f'void addStatic(Bin b,{LOC}); ')
sub('src/world.h', '  World(){K.W=this;}', '  struct StatRec{Prov p;size_t g0,g1;std::vector<Mark> marks;std::vector<PointLight> lamps;}; std::vector<Prov> oProv,iProv; std::vector<StatRec> sRec; std::vector<std::vector<Mark>> objMarks; std::vector<std::vector<PointLight>> extraLamps; std::vector<std::pair<int,int>> lampOwner; int lampOwn=-1,lampStat=-1;\n  World(){K.W=this;}')
sub('src/world.h', 'struct LRow { std::string k; std::vector<float> v; std::string s; float operator[](size_t i)const{return', 'struct LRow { std::string k; std::vector<float> v; std::string s; int idx=-1; float operator[](size_t i)const{gRow=idx;return')
sub('src/amp.cpp', 'void Bin::merge(const Bin&b,const Xf&x){', 'void Bin::merge(const Bin&b,const Xf&x){for(auto k:b.marks){k.x=x*k.x;marks.push_back(k);}')
sub('src/amp.cpp', 'int World::object(Bin b){', 'int World::object(Bin b,const std::source_location&sl){')
sub('src/amp.cpp', 'int id=S.object(std::move(g));', 'int id=S.object(std::move(g));oProv.resize(id+1);oProv[id]={gName,sl.file_name(),(int)sl.line(),(int)sl.column(),sl.function_name(),curZone,gRow};objMarks.resize(id+1);objMarks[id]=std::move(b.marks);')
sub('src/amp.cpp', 'void World::place(int o,const Xf&x,vec4 ia){S.inst(o,x,ia);', 'void World::place(int o,const Xf&x,vec4 ia,const std::source_location&sl){S.inst(o,x,ia);iProv.resize(S.insts.size());iProv.back()={gName,sl.file_name(),(int)sl.line(),(int)sl.column(),sl.function_name(),curZone,gRow};lampOwn=S.insts.size()-1;struct Z{int&a;~Z(){a=-1;}}zz{lampOwn};')
sub('src/amp.cpp', 'void World::addStatic(Bin b){', 'void World::addStatic(Bin b,const std::source_location&sl){sRec.push_back({{gName,sl.file_name(),(int)sl.line(),(int)sl.column(),sl.function_name(),curZone,gRow},S.geos.size(),0,b.marks,b.lamps});lampStat=sRec.size()-1;struct Z{World*w;~Z(){w->sRec.back().g1=w->S.geos.size();w->lampStat=-1;}}zz{this};')
sub('src/amp.cpp', 'S.pts.push_back({p,r,I,n});', 'S.pts.push_back({p,r,I,n});lampOwner.push_back({lampOwn,lampStat});')
sub('src/amp.cpp', 'o.push_back(r);}return o;}', 'r.idx=gRows.size();{std::string q=fn+"|"+std::to_string(o.size())+"|"+r.k+"|"+r.s;for(float x:r.v)q+="|"+std::to_string(x);gRows.push_back(q);}o.push_back(r);}return o;}')
# ---- frames of doors, windows, houses, lamp posts
sub('src/amp.h', 'Bin makeHouse(World&W,const HouseSpec&s); ', f'Bin makeHouse(World&W,const HouseSpec&s,{LOC}); ')
sub('src/house.cpp', 'Bin makeHouse(World&W,const HouseSpec&s){Kit&K=W.K;Bin b;', 'Bin makeHouse(World&W,const HouseSpec&s,const std::source_location&sl){Kit&K=W.K;Bin b;b.mark(newMark("house",sl,s.w,0,s.d,-1,s.lod,s.shop?"shop":""));')
sub('src/amp.h', 'float power,int seed,bool snowSill=true); // origin', f'float power,int seed,bool snowSill=true,{LOC}); // origin')
sub('src/house.cpp', 'float power,int seed,bool snowSill){Bin b;', 'float power,int seed,bool snowSill,const std::source_location&sl){Bin b;b.mark(newMark("window",sl,w,h,0,-1,lit));')
sub('src/house.cpp', 'int dm=K.paint(s.door,.4f,.15f);d.add(dm,bbox({0,dh*.5f,-.12f},{dw*.5f,dh*.5f,.03f},.006f));', 'int dm=K.paint(s.door,.4f,.15f);d.mark(newMark("door",sl,dw,dh,0,dm,L,"mid"),xfT({0,0,-.12f}));d.add(dm,bbox({0,dh*.5f,-.12f},{dw*.5f,dh*.5f,.03f},.006f));')
sub('src/house.cpp', 'for(auto&q:chm){vec3 c=q+vec3(0,.105f,0);', 'for(auto&q:chm){vec3 c=q+vec3(0,.105f,0);b.mark(newMark("chimney",sl,.6f,.4f,.5f),xfT(q+vec3(0,.45f,0)));')
sub('src/house.cpp', 'if(s.chimneys)b.add(K.brick({.45f,.06f,35},.5f),box({run*.35f,ridge-.1f,-hd*.3f},{.35f,.9f,.35f}));', 'if(s.chimneys){b.add(K.brick({.45f,.06f,35},.5f),box({run*.35f,ridge-.1f,-hd*.3f},{.35f,.9f,.35f}));b.mark(newMark("chimney",sl,.6f,.4f,.5f),xfT({run*.35f,ridge+.85f,-hd*.3f}));}')
sub('src/amp.h', 'Bin makeLampPost(World&W,int seed,float h=3.6f,float power=16,int lod=0);', f'Bin makeLampPost(World&W,int seed,float h=3.6f,float power=16,int lod=0,{LOC});')
sub('src/flora.cpp', 'Bin makeLampPost(World&W,int seed,float h,float pw,int lod){Bin b;', 'Bin makeLampPost(World&W,int seed,float h,float pw,int lod,const std::source_location&sl){Bin b;b.mark(newMark("lamppost",sl,.5f,h,.5f));')
# z2: own house grammar
sub('zones/z2/z2.h', 'Bin house(World&W,const HS&s,Info*inf=nullptr); ', f'Bin house(World&W,const HS&s,Info*inf=nullptr,{LOC}); ')
sub('zones/z2/houses.cpp', 'Bin house(World&W,const HS&s,Info*inf){Kit&K=W.K;Bin b,R;', 'Bin house(World&W,const HS&s,Info*inf,const std::source_location&sl){Kit&K=W.K;Bin b,R;b.mark(newMark("house",sl,s.w,0,s.d,-1,s.lod,(s.shop?"shop ":"")+s.tok));')
sub('zones/z2/houses.cpp', 'd.add(dm,bbox({0,dh*.5f,-.12f},{dw*.5f,dh*.5f,.03f},.006f));', 'd.mark(newMark("door",sl,dw,dh,0,dm,L,"mid"),xfT({0,0,-.12f}));d.add(dm,bbox({0,dh*.5f,-.12f},{dw*.5f,dh*.5f,.03f},.006f));')
sub('zones/z2/z2.h', 'Bin plankDoor(World&W,float w,float h,Lch c,Lch batten,bool back=true,Lch iron={.28f,.02f,260});', f'Bin plankDoor(World&W,float w,float h,Lch c,Lch batten,bool back=true,Lch iron={{.28f,.02f,260}},{LOC});')
sub('zones/z2/parts.cpp', 'Bin plankDoor(World&W,float w,float h,Lch c,Lch bt,bool back,Lch iron){Kit&K=W.K;Bin b;', 'Bin plankDoor(World&W,float w,float h,Lch c,Lch bt,bool back,Lch iron,const std::source_location&sl){Kit&K=W.K;Bin b;b.mark(newMark("door",sl,w,h,.08f,-1,back,"hinge"));')
sub('zones/z2/z2.h', 'void chimney(World&W,Bin&R,Bin&b,vec3 p,float yb,float yt,int type,int seed,float sx=.34f,float sz=.28f);', f'void chimney(World&W,Bin&R,Bin&b,vec3 p,float yb,float yt,int type,int seed,float sx=.34f,float sz=.28f,{LOC});')
sub('zones/z2/parts.cpp', 'void chimney(World&W,Bin&R,Bin&b,vec3 p,float yb,float yt,int type,int seed,float sx,float sz){', 'void chimney(World&W,Bin&R,Bin&b,vec3 p,float yb,float yt,int type,int seed,float sx,float sz,const std::source_location&sl){b.mark(newMark("chimney",sl,sx*2,.4f,sz*2),xfT({p.x,yt+.35f,p.z}));')
# trees (drawn as simpler cones when far away), prop names
sub('src/flora.cpp', 'Bin makeConifer(World&W,int seed,float h,int lod,float snow){Bin b;', 'Bin makeConifer(World&W,int seed,float h,int lod,float snow){Bin b;b.mark(newMark("conifer",std::source_location::current(),h*.42f,h,snow,-1,lod));')
sub('src/flora.cpp', 'Bin makeBareTree(World&W,int seed,float h,int lod,float snow){Bin b;', 'Bin makeBareTree(World&W,int seed,float h,int lod,float snow){Bin b;b.mark(newMark("baretree",std::source_location::current(),h*.6f,h,snow,-1,lod));')
sub('zones/z6/forest.cpp', 'static void spruce(Bin&b,World&W,Rng&r,vec3 o,float h,float R,float snow,int whorls,int nb,int fo){Mesh m;', 'static void spruce(Bin&b,World&W,Rng&r,vec3 o,float h,float R,float snow,int whorls,int nb,int fo){b.mark(newMark("conifer",std::source_location::current(),R*2,h,snow,-1,3),xfT(o));Mesh m;')
sub('src/world.h', 'inline thread_local int gRow=-1;', 'inline thread_local int gRow=-1; inline std::string gName;')
sub('src/world.h', 'struct Prov { const char*file="";', 'struct Prov { std::string name; const char*file="";')
sub('zones/z2/street.h', 'int o=L.get(n,k);if(o>=0)W.place(', 'int o=L.get(n,k);gName=n;struct Z{~Z(){gName.clear();}}zz;if(o>=0)W.place(')
sub('zones/z4/z4.h', 'return memo[k]=W.object(f());', 'gName=k;int q=W.object(f());gName.clear();return memo[k]=q;')
# z3 / z5 chimneys, church bells and portal leaves
sub('zones/z3/kit.cpp', 'void chimney(World&W,Bin&b,vec3 p,float h,int seed,bool soot){', 'void chimney(World&W,Bin&b,vec3 p,float h,int seed,bool soot){b.mark(newMark("chimney",std::source_location::current(),.6f,.4f,.5f),xfT(p+vec3(0,h+.3f,0)));')
sub('zones/z5/common.cpp', 'void chimney(World&W,Mats&M,Bin&b,vec3 p,float w,float h,int seed){', 'void chimney(World&W,Mats&M,Bin&b,vec3 p,float w,float h,int seed){b.mark(newMark("chimney",std::source_location::current(),w,.4f,w),xfT(p+vec3(0,h+.3f,0)));')
sub('zones/z3/church.cpp', 'b.add(bz,bell,xfT({s*1.35f,19.7f,0})*xfS(1.25f));', 'b.mark(newMark("bell",std::source_location::current(),1.55f,1.5f,1.55f,bz),xfT({s*1.35f,19.7f,0}));b.add(bz,bell,xfT({s*1.35f,19.7f,0})*xfS(1.25f));')
sub('zones/z3/church.cpp', 'b.add(M.wd,bbox({s*.92f,1.55f,-.55f},{.34f,1.35f,.05f},.02f),w*xfT({0,0,.1f}));', '{b.mark(newMark("door",std::source_location::current(),.68f,2.7f,.1f,M.wd,s,"portal"),w*xfT({s*.92f,.2f,-.45f}));b.add(M.wd,bbox({s*.92f,1.55f,-.55f},{.34f,1.35f,.05f},.02f),w*xfT({0,0,.1f}));}')
sub('zones/z3/church.cpp', 'b.add(M.wd,bbox({e*.78f,1.5f,-.25f},{.27f,1.3f,.05f},.02f),x*xfT({0,0,L}));', '{b.mark(newMark("door",std::source_location::current(),.54f,2.6f,.1f,M.wd,e,"portal"),x*xfT({0,0,L})*xfT({e*.78f,.2f,-.25f}));b.add(M.wd,bbox({e*.78f,1.5f,-.25f},{.27f,1.3f,.05f},.02f),x*xfT({0,0,L}));}')
# clock faces: the hands are thinner than the simplification allows, so the game draws them again from these frames
sub('zones/z2/grand.cpp', 'float r,float pw,int hh,int mm){Kit&K=W.K;Bin c;', 'float r,float pw,int hh,int mm){Kit&K=W.K;Bin c;b.mark(newMark("clock",std::source_location::current(),r*2,r*2,.17f,-1,hh*60+mm),x*xfT({0,-r,0}));')
sub('zones/z3/church.cpp', 'Mesh dial=cyl({0,0,0},{0,0,.10f},1.12f,1.12f,32);', 'b.mark(newMark("clock",std::source_location::current(),2.24f,2.24f,.17f,-1,610),c*xfT({0,-1.12f,0}));Mesh dial=cyl({0,0,0},{0,0,.10f},1.12f,1.12f,32);')
# panorama camera for the far country (used by pano_main.cpp only; off by default)
sub('src/scene.h', 'struct Aerial {', 'struct PanoCam { bool on=false,noEmit=false; float tmin=340,el0=-6,el1=45,k=.07f; }; inline PanoCam gPano; inline float panoU(float th){return .5f+th/(2*PI)+gPano.k*std::sin(th);} inline float panoTh(float u){float t=(u-.5f)*2*PI/(1+2*PI*gPano.k);for(int i=0;i<24;i++){t-=(panoU(t)-u)/(1/(2*PI)+gPano.k*std::cos(t));}return t;}\nstruct Aerial {')
sub('src/render.cpp', 'if(maxc(s.emit)>0&&!(s.nee&&hadDiff))add(s.emit);', 'if(!gPano.noEmit&&maxc(s.emit)>0&&!(s.nee&&hadDiff))add(s.emit);')
sub('src/render.cpp', 'vec3 org=C.pos;', 'vec3 org=C.pos;float tn=0;if(gPano.on){float a=panoTh((fx+1)*.5f),el=(gPano.el0+(gPano.el1-gPano.el0)*std::pow(std::max(0.f,(fy+1)*.5f),1/.7f))*PI/180;d=vec3(std::sin(a)*std::cos(el),std::sin(el),-std::cos(a)*std::cos(el));tn=gPano.tmin/std::cos(el);for(int q=0;q<60;q++){Hit hb;hb.t=INF;if(!R.isect({org,d,tn},hb,INF,~0u)||hb.t>gPano.tmin/std::cos(el)+120||dot(hb.ng,d)<0)break;tn=hb.t+.02f;}}')
sub('src/render.cpp', 'vec3 c=R.trace({org,d,0},sm,av);int i=y*w+x;', 'vec3 c=R.trace({org,d,tn},sm,av);int i=y*w+x;if(gPano.on)hitA[i]+=maxc(av.sky)>0?0.f:1.f;')
sub('src/render.cpp', 'std::vector<float> cnt(w*h,0),l2(w*h,0);const int T=24;', 'std::vector<float> cnt(w*h,0),l2(w*h,0),hitA(w*h,0);if(gPano.on)R.pixAng=(gPano.el1-gPano.el0)*PI/180/H;const int T=24;')
sub('src/render.cpp', 'writeRaw(o.out+".raw",w,h,d);', 'writeRaw(o.out+".raw",w,h,d);if(gPano.on){std::vector<vec3> q(w*h);for(int i=0;i<w*h;i++)q[i]=vec3(hitA[i]/std::max(1.f,cnt[i]));writeRaw(o.out+".a.raw",w,h,q);}')
T['CMakeLists.txt'] += open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'add_cmake.txt')).read()
for r, t in T.items():
    p = os.path.join(dst, r); os.makedirs(os.path.dirname(p), exist_ok=True)
    if not os.path.exists(p) or open(p).read() != t: open(p, 'w').write(t)
print('patched', n, 'places ->', dst)
