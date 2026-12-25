// main.cpp — assembles the world (terrain, trunk train, zone modules, princess), lights, delivery cameras, checks, command line
#include "world.h"
#include "amp.h"
#include "sky.h"
#include "hero.h"
#include "trunk.h"
#include "water.h"
#include "rills.h"
#include <dlfcn.h>
#include <fcntl.h>
#include <unistd.h>
#include <sys/file.h>
#include <sys/stat.h>
#include <chrono>
#include <fstream>
#include <sstream>
#include <tbb/global_control.h>
#include <malloc.h>
#include <filesystem>
#include <unistd.h>
extern bool gKeepRenderer;
// --serve DIR: keep the assembled scene and render every DIR/NAME.job ("px py pz ax ay az fov w h spp") to DIR/NAME.png; DIR/stop ends it.
static void serve(Scene&S,Camera cm,RenderOpts o,const std::string&dir){namespace fs=std::filesystem;gKeepRenderer=true;fs::create_directories(dir);printf("serving %s\n",dir.c_str());fflush(stdout);
  while(!fs::exists(dir+"/stop")){fs::path best;fs::file_time_type bt{};for(auto&e:fs::directory_iterator(dir))if(e.path().extension()==".job"){auto t=e.last_write_time();if(best.empty()||t<bt){best=e.path();bt=t;}}
    if(best.empty()){usleep(250000);continue;}
    std::ifstream f(best);float v[10]={0,0,0,0,0,0,30,1280,720,12};int n=0;while(n<10&&f>>v[n])n++;f.close();std::string base=(best.parent_path()/best.stem()).string();
    if(n>=7){cm.pos={v[0],v[1],v[2]};cm.at={v[3],v[4],v[5]};cm.fov=v[6];cm.w=std::min(1920.f,v[7]);cm.h=std::min(1200.f,v[8]);o.scale=1;o.spp=std::min(48.f,v[9]);o.out=base+".tmp";renderScene(S,cm,o);for(auto x:{".raw",".alb.raw",".nrm.raw"})fs::remove(base+".tmp"+x);fs::rename(base+".tmp.png",base+".png");}
    fs::rename(best,base+".done");fflush(stdout);}}
// plain table of the solved mechanism for the independent checker scripts/verify_gears.py
static void dumpMech(const Mech&M,const std::string&fn){FILE*f=fopen(fn.c_str(),"w");if(!f)return;fprintf(f,"{\"T\":%.6f,\"shafts\":[",M.T);for(auto&s:M.S)fprintf(f,"%s\n{\"id\":%d,\"name\":\"%s\",\"p\":[%.9f,%.9f,%.9f],\"A\":[%.12f,%.12f,%.12f],\"U\":[%.12f,%.12f,%.12f],\"w\":%.12g,\"t0\":%.9g,\"phi\":%.12g,\"drive\":%d,\"a\":%d}",s.id?",":"",s.id,s.name.c_str(),s.p.x,s.p.y,s.p.z,s.A.x,s.A.y,s.A.z,s.U.x,s.U.y,s.U.z,s.w,s.t0,s.phi,(int)s.d.t,s.d.a);
  fprintf(f,"],\n\"gears\":[");for(auto&g:M.G){dvec3 c=M.centre(g.id);fprintf(f,"%s\n{\"id\":%d,\"name\":\"%s\",\"shaft\":%d,\"kind\":%d,\"z\":%d,\"m\":%.9g,\"b\":%.6g,\"phi0\":%.12g,\"dir\":%d,\"cone\":%.9g,\"wear\":%.4f,\"oil\":%.4f,\"patina\":%.4f,\"depth\":%d,\"c\":[%.9f,%.9f,%.9f]}",g.id?",":"",g.id,g.name.c_str(),g.shaft,(int)g.k,g.z,g.m,g.b,g.phi0,g.dir,g.cone,std::max(g.wearP,g.wearM),g.oil,g.patina,M.S[g.shaft].depth,c.x,c.y,c.z);}
  fprintf(f,"],\n\"pairs\":[");for(size_t i=0;i<M.M.size();i++)fprintf(f,"%s[%d,%d,%d]",i?",":"",M.M[i].a,M.M[i].b,(int)M.M[i].bevel);fprintf(f,"]}\n");fclose(f);}
static std::vector<ViewDef> views(){return {
#include "views.inc"
};}
// Several builders share one machine: whole-garden runs take turns (two slots), small ones wait for free memory. The lock is released when the process ends.
static int startFd=-1;static void started(){if(startFd>=0){close(startFd);startFd=-1;}} // scene is in memory: the next one may start building
static void waitTurn(int heavy){if(getenv("GARDEN_NOWAIT"))return;mkdir("wip",0755);static int fd=-1;auto avail=[]{std::ifstream f("/proc/meminfo");std::string k;double v;std::string u;while(f>>k>>v){std::getline(f,u);if(k=="MemAvailable:")return v/1048576.;}return 99.;};auto t0=std::chrono::steady_clock::now();bool said=false;
  for(;;){bool got=!heavy;if(heavy)for(int i=0;i<2&&!got;i++){fd=open(("wip/.slot"+std::to_string(i)).c_str(),O_CREAT|O_RDWR,0644);if(fd<0)return;if(flock(fd,LOCK_EX|LOCK_NB)==0)got=true;else{close(fd);fd=-1;}}if(got){startFd=open("wip/.start",O_CREAT|O_RDWR,0644);if(startFd<0)break;if(flock(startFd,LOCK_EX|LOCK_NB)==0&&avail()>(heavy?5.6:3.2))break;close(startFd);startFd=-1;}if(fd>=0){close(fd);fd=-1;}if(!said){said=true;printf("waiting for memory / a free slot ...\n");fflush(stdout);}usleep(400000+(getpid()%7)*60000);if(std::chrono::duration<double>(std::chrono::steady_clock::now()-t0).count()>900)break;}
  if(said){printf("started after %.0f s of waiting\n",std::chrono::duration<double>(std::chrono::steady_clock::now()-t0).count());fflush(stdout);}}
int main(int argc,char**argv){
  float hazeK=1;RenderOpts o;o.spp=16;o.scale=.4f;o.bloom=.045f;o.clamp=8;int infill=-1;void buildInfill(World&,int);void prunePlants(World&);std::string mechOut="",shot="full",zones="auto";bool hero=true,terrain=true,list=false,verify=false,norender=false;int threads=0;float ex=-1,sunMul=1,skyMul=1;std::string post="",semOut="",csv="";World W;gCache="cache";gData="data";bool aerial=false;std::vector<float> C;float ap=0,fd=0;double tm=-1;std::string serveDir="";
  for(int i=1;i<argc;i++){std::string a=argv[i];auto nx=[&]{return std::string(argv[++i]);};auto nf=[&]{return (float)atof(argv[++i]);};
    if(a=="--shot")shot=nx();else if(a=="--seed")gSeed=atoi(nx().c_str());else if(a=="--mech")mechOut=nx();else if(a=="--infill")infill=atoi(nx().c_str());else if(a=="--zones")zones=nx();else if(a=="--spp")o.spp=nf();else if(a=="--scale")o.scale=nf();else if(a=="--out")o.out=nx();else if(a=="--no-hero")hero=false;else if(a=="--no-terrain")terrain=false;else if(a=="--time")o.timeLimit=nf();else if(a=="--t")tm=nf();/* represented instant of the mechanism */else if(a=="--threads")threads=nf();else if(a=="--ex")ex=nf();else if(a=="--cam"){for(int k=0;k<9;k++)C.push_back(nf());}/*px py pz ax ay az fov w h*/
    else if(a=="--crop"){o.cx0=nf();o.cy0=nf();o.cx1=nf();o.cy1=nf();}else if(a=="--adapt")o.adaptive=nf();else if(a=="--cache")gCache=nx();else if(a=="--detail")gDetail=nf();else if(a=="--sun")sunMul=nf();else if(a=="--sky")skyMul=nf();else if(a=="--haze"){aerial=true;hazeK=nf();}else if(a=="--dof"){ap=nf();fd=nf();}else if(a=="--no-lamps")W.lampsOn=false;else if(a=="--no-denoise")o.denoise=false;else if(a=="--clamp")o.clamp=nf();else if(a=="--post")post=nx();else if(a=="--bloom")o.bloom=nf();else if(a=="--list")list=true;else if(a=="--serve")serveDir=nx();else if(a=="--verify"){verify=true;csv=nx();}else if(a=="--sem")semOut=nx();else if(a=="--no-render")norender=true;else{printf("unknown option %s\n",a.c_str());return 1;}}
  std::unique_ptr<tbb::global_control> gc;if(threads>0)gc=std::make_unique<tbb::global_control>(tbb::global_control::max_allowed_parallelism,threads);
  mallopt(M_MMAP_THRESHOLD,1<<20);if(system(("mkdir -p "+gCache).c_str())){}
  Camera cm;bool found=false;for(auto&v:views()){if(list)printf("%s\n",v.name);if(shot==v.name){cm.pos=v.pos;cm.at=v.at;cm.fov=v.fov;cm.w=v.w;cm.h=v.h;cm.exposure=v.exposure;if(!v.hero)hero=false;found=true;}}if(list)return 0;
  if(C.size()==9){cm.pos={C[0],C[1],C[2]};cm.at={C[3],C[4],C[5]};cm.fov=C[6];cm.w=C[7];cm.h=C[8];cm.exposure=1.f;found=true;}if(!found){printf("no such shot %s\n",shot.c_str());return 1;}if(ex>0)cm.exposure=ex;cm.aperture=ap;cm.focus=fd;
  if(post.size()){postProcess(post,cm.exposure,o.bloom,o.out+".png");return 0;}
  auto t0=std::chrono::steady_clock::now();auto el=[&]{return std::chrono::duration<double>(std::chrono::steady_clock::now()-t0).count();};
  // key: a warm morning sun behind the viewer's right shoulder. fill: the blue sky dome and the green ground.
  vec3 sd=normalize(vec3(.66f,.50f,.60f));W.S.sun.dir=sd;W.S.sun.sinA=.0105f;W.S.sun.cosA=std::cos(std::asin(.0105f));W.S.sun.E=lightcol(.062f,76,3.1f*sunMul);buildSky(W,sd);if(skyMul!=1){auto e=W.S.env,s=W.S.envSmooth;W.S.env=[=](vec3 d){return e(d)*skyMul;};W.S.envSmooth=[=](vec3 d){return s(d)*skyMul;};}
  W.T.build();W.H=std::make_shared<Water>();printf("terrain+sky %.1fs\n",el());buildTrunk(W);if(tm>=0)W.M.T=tm;buildRills(W);printf("trunk %.1fs: %zu gears %zu shafts %zu meshes\n",el(),W.M.G.size(),W.M.S.size(),W.M.M.size());
  std::vector<int> zl;if(zones=="auto"){for(int z=1;z<=6;z++)zl.push_back(z);}else{std::stringstream s(zones);std::string t;while(std::getline(s,t,','))if(t.size())zl.push_back(atoi(t.c_str()));}waitTurn(zl.size()>=3);
  for(int z:zl){if(z<=0)continue;std::string fn="./build/z"+std::to_string(z)+".so";void*h=dlopen(fn.c_str(),RTLD_NOW|RTLD_LOCAL);if(!h){if(zones!="auto"||access(fn.c_str(),F_OK)==0)printf("zone %d not loaded: %s\n",z,dlerror());continue;}auto f=(ZoneFn)dlsym(h,"zone_build");if(!f){printf("zone %d: no zone_build\n",z);continue;}W.curZone=z;W.M.prefix="z"+std::to_string(z);double a=el();f(W);W.M.emit(W);auto&s=W.stat[z];printf("zone %d built %.1fs  unique tris %.2fM  instances %zu  lamps %zu  prototypes %zu  named %zu\n",z,el()-a,s[0]*1e-6,s[1],s[2],s[3],W.sem.size());W.curZone=0;}
  W.M.emit(W);if(infill<0)infill=zones=="auto"?3:0;if(terrain&&infill)buildInfill(W,infill);if(terrain)buildTerrainMeshes(W);if(zl.size()>=3)prunePlants(W);
  if(hero){W.curZone=0;buildHero(W);}
  if(verify&&zones=="0"){for(auto&k:W.M.pto){auto&s=W.M.S[k.second];printf("pto %-10s p(%.2f %.2f %.2f) axis(%.3f %.3f %.3f) rpm %.4f t0 %.1f r %.3f lo %.2f hi %.2f\n",k.first.c_str(),s.p.x,s.p.y,s.p.z,s.A.x,s.A.y,s.A.z,s.w*60/(2*MPI),s.t0,s.r,s.lo,s.hi);}for(auto&g:W.M.G){auto c=W.M.centre(g.id);auto A=W.M.S[g.shaft].A;printf("gear %-34s c(%.2f %.2f %.2f) ra %.2f b %.2f m %.3f z %d axis(%.2f %.2f %.2f) rpm %.4f shaft#%d\n",g.name.c_str(),c.x,c.y,c.z,g.ra(),g.b,g.m,g.z,A.x,A.y,A.z,W.M.S[g.shaft].w*60/(2*MPI),g.shaft);}}if(verify){FILE*f=csv=="-"?nullptr:fopen(csv.c_str(),"w");auto R=verifyMech(W.M,64,16,f);if(f)fclose(f);printf("verify: spur %d internal %d bevel %d meshes x %d phases | overlapping pairs %d | min clearance %.4f modules | worst loaded-flank gap %.4f modules | min contact ratio %.3f | ratio error %.1e | centre error %.1e | body collisions %d | shafts through bodies %d\n",R.spur,R.intr,R.bev,R.phases,R.bad,R.minGap,R.maxActive,R.minCR,R.maxRatioErr,R.maxCentreErr,R.collide,R.shaftHits);for(auto&n:R.notes)printf("  %s\n",n.c_str());}
  if(mechOut.size())dumpMech(W.M,mechOut);
  if(semOut.size()){int n=writeSemantics(W,semOut,semOut+".built.txt");printf("semantics: %d entries written, %zu structures announced by the generators\n",n,W.built.size());}
  if(aerial){auto es=W.S.envSmooth;W.S.aerial.beta=hazeK/5200;W.S.aerial.H=1100;W.S.aerial.start=60;W.S.aerial.skyDist=0;W.S.aerial.tint=vec3(.80f,1.f,1.28f);W.S.aerial.col=[es](vec3 d){vec3 q=normalize(vec3(d.x,std::max(.035f,d.y*.35f+.03f),d.z));return es(q)*.92f;};}
  printf("scene %.1fs\n",el());fflush(stdout);started();if(norender)_exit(0);if(serveDir.size()){serve(W.S,cm,o,serveDir);_exit(0);}renderScene(W.S,cm,o);printf("total %.1fs\n",el());fflush(stdout);_exit(0);}
