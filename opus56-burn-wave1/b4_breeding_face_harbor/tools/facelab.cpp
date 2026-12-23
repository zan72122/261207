// facelab.cpp — small, fast face renders for the breeding experiment: every genome becomes one image (front view + three-quarter view, same light as the harbour)
#include "../src/world.h"
#include "../src/face.h"
#include "../src/hair.h"
#include "../src/sky.h"
#include <chrono>
#include <fstream>
#include <sstream>
#include <tbb/global_control.h>
static float hairStep(int k){return -1+2*k/6.f;} // 7 hairline levels grown once on the average head
static const Curves& labHair(int k){static std::map<int,Curves> m;auto i=m.find(k);if(i!=m.end())return i->second;auto g=gFace;gFace.hairline=hairStep(k);Curves c=cachedC("labhair5_"+std::to_string(k),[&]{Curves o;gHairCfg.lab=true;gHairCfg.key="labh5_"+std::to_string(k);gHairCfg.sink=&o;Scene tmp;HW w(tmp);buildHair(w);gHairCfg.sink=nullptr;return o;});gFace=g;return m[k]=c;}
// the average hair is carried to the bred head by the smoothed displacement of the skin below it
struct Warp{vec3 lo;float h=.14f;int nx=30,ny=44,nz=34;std::vector<vec3> d;vec3 at(vec3 q)const{vec3 p=(q-lo)/h;p=vec3(clampf(p.x,0,nx-1.001f),clampf(p.y,0,ny-1.001f),clampf(p.z,0,nz-1.001f));int i=p.x,j=p.y,k=p.z;float a=p.x-i,b=p.y-j,c=p.z-k;auto G=[&](int x,int y,int z){return d[(size_t)(z*ny+y)*nx+x];};return mix(mix(mix(G(i,j,k),G(i+1,j,k),a),mix(G(i,j+1,k),G(i+1,j+1,k),a),b),mix(mix(G(i,j,k+1),G(i+1,j,k+1),a),mix(G(i,j+1,k+1),G(i+1,j+1,k+1),a),b),c);}};
static Warp warpOf(const Human&A,const Human&B){Warp w;w.lo={-2.0f,3.2f,-2.2f};std::vector<std::pair<vec3,vec3>> v;std::vector<char> u(A.P.size(),0);int body=A.gid.at("body");for(auto&f:A.F)if(f.grp==body)for(auto i:f.v)if(!u[i]&&A.P[i].y>4.6f){u[i]=1;if((v.size()&1)==0||true)v.push_back({A.P[i],B.P[i]-A.P[i]});}
  std::vector<std::pair<vec3,vec3>> q;for(size_t i=0;i<v.size();i+=3)q.push_back(v[i]);w.d.resize((size_t)w.nx*w.ny*w.nz);pfor(w.d.size(),[&](size_t c){vec3 p=w.lo+vec3(c%w.nx,(c/w.nx)%w.ny,c/w.nx/w.ny)*w.h;float b=1e9f;for(auto&e:q)b=std::min(b,length2(e.first-p));float s=.18f+.5f*std::sqrt(b);vec3 a(0);float W=0;for(auto&e:q){float l=(length2(e.first-p)-b)/(s*s);if(l>9)continue;float k=std::exp(-l);a+=e.second*k;W+=k;}w.d[c]=a/std::max(W,1e-9f);},256);return w;}
static void cloneMoved(Scene&S,size_t g0,size_t i0,const Xf&X){size_t g1=S.geos.size(),i1=S.insts.size();for(size_t i=g0;i<g1;i++){auto g=std::make_shared<Geo>(*S.geos[i]);for(auto&p:g->mesh.P)p=X.pt(p);for(auto&n:g->mesh.N)n=normalize(X.vec(n));auto tr=[&](std::vector<vec4>&V){for(auto&p:V){vec3 q=X.pt(p.xyz());p=vec4(q,p.w);}};tr(g->cur.P);tr(g->sph.P);S.geos.push_back(g);}for(size_t i=i0;i<i1;i++){auto in=S.insts[i];S.inst(in.obj,X*in.x,in.a);}}
int main(int argc,char**argv){std::string gf="",out="wip/lab",one="";int w=204,h=262,threads=0;float spp=24,yaw=38,ex=1.45f,bald=0,lampK=1;gCache="cache";gData="data";gDetail=.5f;gFaceLab=true;bool single=false,nearCam=false;
  for(int i=1;i<argc;i++){std::string a=argv[i];auto nx=[&]{return std::string(argv[++i]);};auto nf=[&]{return (float)atof(argv[++i]);};if(a=="--genomes")gf=nx();else if(a=="--out")out=nx();else if(a=="--one")one=nx();else if(a=="--w")w=nf();else if(a=="--h")h=nf();else if(a=="--spp")spp=nf();else if(a=="--threads")threads=nf();else if(a=="--yaw")yaw=nf();else if(a=="--ex")ex=nf();else if(a=="--bald")bald=1;else if(a=="--lamp")lampK=nf();else if(a=="--detail")gDetail=nf();else if(a=="--single")single=true;else if(a=="--near")nearCam=true;/* late generations: the distance and light of the delivery close-up */else{printf("unknown %s\n",a.c_str());return 1;}}
  std::unique_ptr<tbb::global_control> gc;if(threads>0)gc=std::make_unique<tbb::global_control>(tbb::global_control::max_allowed_parallelism,threads);
  if(system(("mkdir -p cache "+out).c_str())){}
  std::vector<FaceGenome> G;if(one.size())G.push_back(loadGenome(one)),G[0].id="one";if(gf.size()){std::ifstream f(gf);std::string l;while(std::getline(f,l)){if(l.empty()||l[0]=='#')continue;std::istringstream s(l);FaceGenome g;s>>g.id;float x;while(s>>x)g.v.push_back(x);if(g.v.size()!=faceDefs().size()){printf("genome %s has %zu genes, expected %zu\n",g.id.c_str(),g.v.size(),faceDefs().size());return 1;}G.push_back(g);}}
  auto t0=std::chrono::steady_clock::now();auto el=[&]{return std::chrono::duration<double>(std::chrono::steady_clock::now()-t0).count();};
  World W;vec3 sd=normalize(vec3(.66f,.165f,.75f));W.S.sun.dir=sd;W.S.sun.sinA=.030f;W.S.sun.cosA=std::cos(std::asin(.030f));W.S.sun.E=lightcol(.085f,64,1.5f);buildSky(W,sd);
  {Mesh g;float r=60;g.P={{-r,0,-r},{-r,0,r},{r,0,r},{r,0,-r}};g.F={{0,1,2},{0,2,3}};g.normals();Material m;m.name="labsnow";m.eval=[](const Hit&,Surf&s){s.base=oklch(.90f,.018f,250);s.rough=.8f;s.spec=.2f;};int k=W.S.mat(m);W.S.add(g,k);
   Material c;c.name="labcollar";c.eval=[](const Hit&h,Surf&s){s.base=oklch(.88f,.020f,70)*(1+.10f*fbm(h.p*60.f,2));s.rough=.9f;s.spec=.1f;s.sheen=oklch(.95f,.01f,80)*.5f;};W.S.mat(c);}
  if(lampK>0)W.S.pts.push_back({{4.6f,4.4f,2.4f},.12f,World::lampI({.8f,.10f,70},26*1.7f*lampK)});
  W.S.eyeDir=normalize(vec3(.42f,.40f,.90f));W.S.eyeL=lightcol(.05f,75,6.f);
  Human base=baseHuman();base.rig();const float Y0=0;{Human&H=base;H.world=xfT({0,.83f+Y0,0})*xfS(.1f);H.skin();}
  {Princess*b=new Princess;b->H=base;setPrincess(b);gFace=FaceProc();} // hair levels are grown on the average head
  if(!bald)for(int k=0;k<7;k++)labHair(k);printf("lab ready %.1fs, %zu genomes\n",el(),G.size());fflush(stdout);
  vec3 eyeB=base.world.pt((base.jc("joint-l-eye")+base.jc("joint-r-eye"))*.5f);float SEP=.245f;vec3 mid=eyeB+vec3(single?0:SEP*.5f+(nearCam?.012f:0.f),-.004f,0);mid.z=0;Camera cm;cm.at=mid;cm.pos=mid+vec3(0,.12f,3.f);cm.w=single?w:2*w;cm.h=h;cm.fov=2*std::atan(.157f/3.f)*180/PI;cm.exposure=ex;if(nearCam){cm.pos=mid+vec3(0,.10f,1.72f);cm.fov=2*std::atan(.140f/1.72f)*180/PI;W.S.sun.E=lightcol(.085f,64,2.02f);}
  for(auto&g:G){double a=el();Princess P;P.H=base;gFace=FaceProc();{Human&H=P.H;Human b2=baseHuman();H.P=b2.P;H.loc.clear();H.glob.clear();applyFace(H,g);H.rig();H.skin();}setPrincess(&P);
    vec3 fc=vec3(0,0,3.f);placeEyes(P,vec3(0,eyeB.y+.06f,3.f));Scene S=W.S;size_t g0=S.geos.size(),i0=S.insts.size();HW hw(S);buildSkin(hw,4.2f);buildEyes(hw);buildLashes(hw);
    if(!bald){int k=(int)std::round((clampf(gFace.hairline,-1,1)+1)*3);Curves c=labHair(k);Warp wp=warpOf(base,P.H);const Xf&X=P.H.world;for(auto&p:c.P){vec3 q=(p.xyz()-vec3(0,.83f+Y0,0))*10.f;q+=wp.at(q);p=vec4(X.pt(q),p.w);}S.add(c,hairMat(hw));}
    {vec3 nk=P.H.world.pt(P.H.jpos("neck01"));Mesh c=gridMesh(72,20,[&](float u,float v){float t=2*PI*u,q=2*PI*v;vec3 n(std::sin(t),0,std::cos(t));return nk+vec3(0,-.020f-.018f*std::cos(t),.004f)+n*(vec3(.092f,0,.084f)*vec3(1,1,1)).x+n*(.034f*std::cos(q))+vec3(0,.030f*std::sin(q),0);},true);c.normals();S.add(c,1);}
    if(!single){Xf R=xfT({nearCam?SEP-.030f:SEP,0,0})*xfT(vec3(0,0,-.02f))*xfR({0,1,0},yaw*PI/180);cloneMoved(S,g0,i0,R);}
    RenderOpts o;o.spp=spp;o.out=out+"/"+g.id;o.bloom=0;o.clamp=6;o.maxDepth=14;renderScene(S,cm,o);if(system(("rm -f "+o.out+"*.raw").c_str())){}printf("FACE %s %.2fs\n",g.id.c_str(),el()-a);fflush(stdout);(void)fc;}
  printf("all %.1fs\n",el());fflush(stdout);_exit(0);}
