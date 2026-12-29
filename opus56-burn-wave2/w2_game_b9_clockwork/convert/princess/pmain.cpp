// pmain.cpp — 姫の書き出し。使い方: BIND=1 ./pexport OUTDIR [--threads n] [--detail d] [--tex 1]
#include "pcommon.h"
#include "hero.h"
#include <tbb/global_control.h>
struct HandRest{vec3 fd,pn;};HandRest handRestX(Human&H,const std::string&s);
struct Bead{vec3 p;float r;Infl b;float kind;};extern vector<Bead> gBeads;
extern OM gHead,gBody,gJewel,gKey,gShoe,gHull,gCards,gBraid;extern Mesh gHullM;extern vector<OM> gOut;extern vector<vec3> gCage;extern vector<vec3> gBP;struct Layer{int nu,nv;vector<vec3> P,N;};extern Layer gSat;
void loadMorphs();void buildBodyMeshes();vector<string> morphNames();void bakeSkin(const char*fn,int SW,int SH,vec2 u0,vec2 u1,bool head,World&W);OM buildLashes();void poseBody();Mesh poseBodyMesh();void buildGown(const string&out);void buildTiara();void buildKey();void buildNecklace();void buildShoes();void cullFeet(OM&b);void tuckTorso(OM&b);void gatherStrands();void buildChains();void buildHull();void bakeHairTex(const string&out,int SZ);void buildCards();void buildBraids();void finishHair(vector<OM>&out);
static void aoMesh(OM&m,const Occ&oc,int rays,float dist,float lift){pfor(m.nv(),[&](size_t i){Xf q=blendM(m.B[i]);vec3 n=normalize(q.vec(m.N[i]));m.C[i].x=oc.ao(q.pt(m.P[i])+n*lift,n,rays,dist,(uint32_t)i);},64);}
int main(int argc,char**argv){setenv("BIND","1",1);string out=argc>1?argv[1]:"out";int th=2;gDetail=.7f;bool tex=true;int TS=2048;for(int i=2;i<argc;i++){string a=argv[i];if(a=="--threads")th=atoi(argv[++i]);if(a=="--detail")gDetail=atof(argv[++i]);if(a=="--tex")tex=atoi(argv[++i]);if(a=="--ts")TS=atoi(argv[++i]);}
  tbb::global_control gc(tbb::global_control::max_allowed_parallelism,th);gCache="cache_rt"+std::to_string((int)(gDetail*10));gData="data";if(system(("mkdir -p "+gCache+" "+out).c_str())){}
  static World W;buildHero(W);Human&H=princess().H;setupBones();loadMorphs();Writer wr(out+"/raw");gW=&wr;
  buildBodyMeshes();poseBody();buildGown(out);buildTiara();buildKey();buildNecklace();buildShoes();cullFeet(gBody);tuckTorso(gBody);
  gatherStrands();buildChains();buildHull();bakeHairTex(out,(int)envF("HSZ",2048));buildCards();buildBraids();
  // 頭と体の境の点は動かさない
  {std::set<std::array<int,3>> s;auto k=[](vec3 p){return std::array<int,3>{(int)std::lround(p.x*2e5f),(int)std::lround(p.y*2e5f),(int)std::lround(p.z*2e5f)};};for(auto&p:gBody.P)s.insert(k(p));vector<unsigned char> l1(gHead.nv(),0),l2(gBody.nv(),0);std::set<std::array<int,3>> c;for(size_t i=0;i<gHead.nv();i++)if(s.count(k(gHead.P[i]))){l1[i]=1;c.insert(k(gHead.P[i]));}for(size_t i=0;i<gBody.nv();i++)if(c.count(k(gBody.P[i])))l2[i]=1;printf("neck seam verts %zu\n",c.size());
   // 首の境の法線を両側で同じに
   std::map<std::array<int,3>,vec3> ns;for(size_t i=0;i<gHead.nv();i++)if(l1[i])ns[k(gHead.P[i])]=gHead.N[i];for(size_t i=0;i<gBody.nv();i++)if(l2[i])gBody.N[i]=ns[k(gBody.P[i])];
   simplify(gHead,11000,.004f,.010f,.15f,.02f,&l1);simplify(gBody,7000,.006f,.012f,.2f,.0f,&l2);}
  // 遮蔽
  {Occ ob;ob.add(poseBodyMesh());ob.add(gDress.bodice);for(auto&m:gDress.sleeves)ob.add(m);ob.add(gDress.skirt);ob.done();Occ oh;oh.add(gHullM);oh.done();
   // 髪は揺れるので、髪の遮蔽は弱く、なだらかに（濃く焼くと動いたとき汚れに見える）
   for(OM*m:{&gHead,&gBody}){aoMesh(*m,ob,96,.15f,.0004f);vector<float> h(m->nv());pfor(m->nv(),[&](size_t i){Xf q=blendM(m->B[i]);vec3 n=normalize(q.vec(m->N[i]));h[i]=mix(.62f,1.f,smooth(.0f,.85f,oh.ao(q.pt(m->P[i])+n*.0004f,n,64,.10f,(uint32_t)i)));},64);
     std::map<std::array<int,3>,int> id;vector<int> rm(m->nv());int k=0;for(size_t i=0;i<m->nv();i++){auto&p=m->P[i];auto q=id.emplace(std::array<int,3>{(int)std::lround(p.x*2e5f),(int)std::lround(p.y*2e5f),(int)std::lround(p.z*2e5f)},k);if(q.second)k++;rm[i]=q.first->second;}vector<std::set<int>> nb(k);for(size_t i=0;i<m->I.size();i+=3)for(int a=0;a<3;a++)for(int b=0;b<3;b++)if(a!=b)nb[rm[m->I[i+a]]].insert(rm[m->I[i+b]]);vector<float> w(k);for(size_t i=0;i<h.size();i++)w[rm[i]]=h[i];for(int it=0;it<14;it++){auto z=w;for(int i=0;i<k;i++){float s=0;for(int j:nb[i])s+=z[j];if(nb[i].size())w[i]=z[i]*.4f+.6f*s/nb[i].size();}}for(size_t i=0;i<h.size();i++)m->C[i].x*=w[rm[i]];}
   Occ oc;oc.add(poseBodyMesh());oc.add(gHullM);oc.add(gDress.bodice);for(auto&m:gDress.sleeves)oc.add(m);oc.add(gDress.skirt);oc.done();for(auto&m:gOut)if(m.B.size()&&m.name!="bloomB"){aoMesh(m,oc,64,.12f,m.name=="trim"?.004f:.0012f);}
   Occ o2;o2.add(poseBodyMesh());o2.add(gHullM);for(auto&m:gDress.sleeves)o2.add(m);o2.done();for(OM*m:{&gHull,&gBraid})pfor(m->nv(),[&](size_t i){m->C[i].x=o2.ao(m->P[i]+m->N[i]*.002f,m->N[i],48,.07f,(uint32_t)i);},64);}
  finishHair(gOut);
  wr.mesh(gHead);wr.mesh(gBody);{OM l=buildLashes();wr.mesh(l);}for(auto&m:gOut)wr.mesh(m);gJewel.name="jewel";wr.mesh(gJewel);wr.mesh(gKey);wr.mesh(gShoe);
  {OM b;b.name="beads";for(auto&x:gBeads){b.P.push_back(x.p);b.C.push_back(vec4(x.r,x.kind,0,0));b.B.push_back(x.b);}b.I={0,0,0};wr.mesh(b);}
  wr.raw("cage",&gCage[0].x,gCage.size(),3);wr.meta("cageN","[36,12]");
  {string s="[";for(size_t i=0;i<kB.size();i++)s+=string(i?",":"")+"\n{\"n\":\""+kB[i]+"\",\"p\":"+std::to_string(kPar[i])+",\"h\":"+jv(kH[i])+",\"t\":"+jv(kT[i])+"}";wr.meta("bones",s+"]");}
  {string s="{";bool f0=true;for(string sd:{".L",".R"}){HandRest hr=handRestX(H,sd);s+=string(f0?"":",")+"\""+sd+"\":{\"fd\":"+jv(hr.fd)+",\"pn\":"+jv(hr.pn)+",\"ax\":[";f0=false;for(int f=1;f<=5;f++)for(int k=1;k<=3;k++){auto&b=H.B[H.b("finger"+std::to_string(f)+"-"+std::to_string(k)+sd)];s+=string(f==1&&k==1?"":",")+jv(normalize(cross(normalize(b.t-b.h),hr.pn)));}s+="]}";}wr.meta("hands",s+"}");}
  {Princess&P=princess();string s="[";for(int e=0;e<2;e++){vec3 c=H.world.pt(xfInv(H.B[H.b("head")].G).pt(xfInv(H.world).pt(P.eyeC[e])));s+=string(e?",":"")+jv(c);}wr.meta("eyes",s+"]");wr.meta("eyeR",jf(P.eyeR));}
  {string s="[";auto n=morphNames();for(size_t i=0;i<n.size();i++)s+=string(i?",":"")+"\""+n[i]+"\"";wr.meta("morphs",s+"]");}
  {vec3 lo(1e9f),hi(-1e9f);for(auto&p:gBP){lo=vmin(lo,p);hi=vmax(hi,p);}wr.meta("bodyLo",jv(lo));wr.meta("bodyHi",jv(hi));{float a=1e9f;for(int i=0;i<13380;i++)a=std::min(a,H.P[i].y);vec3 z=H.world.pt(vec3(0,a,0));printf("body y %.3f..%.3f  base min %.4f -> %.4f\n",lo.y,hi.y,a,z.y);}wr.meta("waist",jv(H.world.pt(H.B[H.b("spine04")].G.pt({0,1.45f,.45f}))));}
  wr.close();
  if(tex){vec2 lo(9,9),hi(-9,-9);for(auto&u:gHead.UV){lo.x=std::min(lo.x,u.x);lo.y=std::min(lo.y,u.y);hi.x=std::max(hi.x,u.x);hi.y=std::max(hi.y,u.y);}printf("head uv %.4f %.4f %.4f %.4f\n",lo.x,lo.y,hi.x,hi.y);bakeSkin((out+"/head.rgba").c_str(),1024,1024,vec2(0,0),vec2(1,1),true,W);bakeSkin((out+"/face.rgba").c_str(),TS*11/16,TS*11/16,vec2(.770f,.370f),vec2(.960f,.570f),true,W);bakeSkin((out+"/body.rgba").c_str(),1024,1024,vec2(0,0),vec2(1,1),false,W);}
  printf("ok\n");fflush(stdout);_exit(0);}
