// pilot_main.cpp — B9 の世界（区画2まで）を組み立て、対象部品を選び、展開・焼き込み・描画を行う
//   pilot --res 2048 --serve DIR   DIR/NAME.job（"mode layers px py pz ax ay az fov w h spp ex"）を順に描く。mode 0=Before 1=After
//   DIR/recompose があれば build/liblayers.so を読み直してテクスチャを合成し直す
#include "pilot.h"
#include "amp.h"
#include "sky.h"
#include "trunk.h"
#include "water.h"
#include "rills.h"
#include <dlfcn.h>
#include <chrono>
#include <fstream>
#include <filesystem>
#include <unistd.h>
#include <malloc.h>
namespace fs=std::filesystem;
extern bool gKeepRenderer;
Pilot*gP=nullptr;
static void dumpTextures(Pilot&K,const std::string&dir,const std::string&tag){fs::create_directories(dir);std::vector<TexSet*> all;for(auto&t:K.T)all.push_back(&t);for(auto&t:K.D)all.push_back(&t);for(auto*tp:all){auto&t=*tp;int R=t.res;for(auto e:{std::make_pair("albedo",&t.alb),std::make_pair("normal",&t.nrm),std::make_pair("orm",&t.orm)}){std::vector<uint8_t> o((size_t)R*R*3);auto&m=e.second->mip[0];for(size_t i=0;i<m.size();i++){o[3*i]=m[i];o[3*i+1]=m[i]>>8;o[3*i+2]=m[i]>>16;}writePNG8(dir+"/"+t.name+"_"+tag+"_"+e.first+".png",R,R,3,o);}}}
void exportViewer(Pilot&K,const std::string&dir);
int main(int argc,char**argv){
  std::string zones="2",serve="",tex="",viewer="",tag="after";int res=2048;unsigned layers=L_ALL;bool terrain=false;for(int i=1;i<argc;i++){std::string a=argv[i];auto nx=[&]{return std::string(argv[++i]);};if(a=="--res")res=atoi(nx().c_str());else if(a=="--serve")serve=nx();else if(a=="--tex")tex=nx();else if(a=="--viewer")viewer=nx();else if(a=="--layers")layers=atoi(nx().c_str());else if(a=="--zones")zones=nx();else if(a=="--terrain")terrain=true;else if(a=="--tag")tag=nx();}
  mallopt(M_MMAP_THRESHOLD,1<<20);gCache="cache";gData="data";fs::create_directories("cache");
  auto*Kp=new Pilot;Pilot&K=*Kp;gP=Kp;World&W=K.W;auto t0=std::chrono::steady_clock::now();auto el=[&]{return std::chrono::duration<double>(std::chrono::steady_clock::now()-t0).count();};
  // B9 main.cpp と同じ光（朝の暖かい太陽＋青い空）
  vec3 sd=normalize(vec3(.66f,.50f,.60f));W.S.sun.dir=sd;W.S.sun.sinA=.0105f;W.S.sun.cosA=std::cos(std::asin(.0105f));W.S.sun.E=lightcol(.062f,76,3.1f);buildSky(W,sd);
  W.T.build();W.H=std::make_shared<Water>();buildTrunk(W);buildRills(W);
  for(char z:zones){if(z<'1'||z>'6')continue;std::string fn=std::string("./build/z")+z+".so";void*h=dlopen(fn.c_str(),RTLD_NOW|RTLD_LOCAL);if(!h){printf("%s\n",dlerror());continue;}auto f=(ZoneFn)dlsym(h,"zone_build");W.curZone=z-'0';W.M.prefix=std::string("z")+z;f(W);W.M.emit(W);W.curZone=0;}
  W.M.emit(W);if(terrain)buildTerrainMeshes(W);printf("world %.1fs\n",el());
  selectPieces(K);unwrap(K,res);printf("unwrap %.1fs\n",el());fflush(stdout);bakeMasks(K,"cache");printf("masks %.1fs\n",el());fflush(stdout);composeSets(K,layers,composeTexel);printf("compose %.1fs\n",el());buildDetail(K,1024);printf("detail %.1fs\n",el());installMaterials(K);
  if(getenv("STRETCH"))checkDetailStretch(K);
  if(tex.size()){dumpTextures(K,tex,tag);printf("textures written %.1fs\n",el());}
  if(viewer.size())exportViewer(K,viewer);
  fflush(stdout);if(serve.empty())_exit(0);
  gKeepRenderer=true;fs::create_directories(serve);unsigned cur=layers;printf("serving\n");fflush(stdout);void(*fn)(const TexIn&,TexOut&,unsigned)=composeTexel;int gen=0;
  while(!fs::exists(serve+"/stop")){
    if(fs::exists(serve+"/recompose")){std::string so="./work_layers_"+std::to_string(getpid())+"_"+std::to_string(gen++)+".so";fs::copy_file("./build/liblayers.so",so,fs::copy_options::overwrite_existing);void*h=dlopen((fs::current_path()/so).c_str(),RTLD_NOW|RTLD_LOCAL);fs::remove(so);if(h)fn=(void(*)(const TexIn&,TexOut&,unsigned))dlsym(h,"compose_texel");else printf("%s\n",dlerror());double a=el();cur=L_ALL;composeSets(K,cur,fn);printf("recomposed %.1fs\n",el()-a);fs::remove(serve+"/recompose");fflush(stdout);}
    fs::path best;for(auto&e:fs::directory_iterator(serve))if(e.path().extension()==".job"&&(best.empty()||e.path().filename()<best.filename()))best=e.path();
    if(best.empty()){usleep(150000);continue;}std::ifstream f(best);int mode=1;unsigned ly=L_ALL;float v[11]={0,0,0,0,0,0,30,1000,800,16,1.3f};f>>mode>>ly;int n=0;while(n<11&&f>>v[n])n++;f.close();std::string b=(best.parent_path()/best.stem()).string();
    if(mode&&ly!=cur){composeSets(K,ly,fn);cur=ly;}K.mode=mode?1:0;K.detail=mode!=3;Camera cm;cm.pos={v[0],v[1],v[2]};cm.at={v[3],v[4],v[5]};cm.fov=v[6];cm.w=v[7];cm.h=v[8];cm.exposure=v[10];RenderOpts o;o.bloom=.045f;o.clamp=8;o.scale=1;o.spp=v[9];o.out=b+".tmp";double a=el();renderScene(W.S,cm,o);for(auto x:{".raw",".alb.raw",".nrm.raw"})fs::remove(b+".tmp"+x);fs::rename(b+".tmp.png",b+".png");fs::rename(best,b+".done");printf("JOB %s %.1fs\n",b.c_str(),el()-a);fflush(stdout);}
  _exit(0);}
