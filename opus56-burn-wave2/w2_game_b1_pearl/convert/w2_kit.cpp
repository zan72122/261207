// w2_kit.cpp — the pieces of the game that move: the two valves of the great clam, fish, jellyfish, turtle, ray, whale. Taken from the shapes of B1 (W2_KIT=folder), written as kit.bin + kit.tsv
#include "world.h"
#include "materials.h"
#include "grammar/asset.h"
#include "w2_ov.h"
#include "w2_simp.h"
using AV=std::vector<std::pair<std::string,double>>;
static std::vector<OPart> K;static std::vector<std::string> KN;static Scene*gS;
struct Built{std::vector<AssetCtx::Part> p;};
static Built make(const char*n,AV num,std::string mat=""){Args a;a.n=num;if(mat.size())a.s.push_back({"mat",mat});AssetCtx c(a,1234);assetTable()[n].fn(c);if(mat.size()&&c.parts.size()){std::string s0=c.parts[0].slot;for(auto&p:c.parts)if(p.slot==s0)p.mat=mat;}return {c.parts};}
static void put(const std::string&name,const Mesh&m,const std::string&mat,float e,size_t cap,vec3 off=vec3(0),bool noPrune=false){int mt=materialId(*gS,mat);vec3 lo,hi;m.bounds(lo,hi);Weld w=weld(m,std::max(1e-6f,length(hi-lo)*2e-6f));std::vector<uint32_t> I=w.I;if(e>0)simp(I,w.P,e);if(cap&&I.size()/3>cap){float er;std::vector<uint32_t> J(I.size());J.resize(meshopt_simplify(J.data(),I.data(),I.size(),&w.P[0].x,w.P.size(),12,cap*3,1.f,0,&er));if(J.size()/3>cap*1.5f){J.resize(I.size());J.resize(meshopt_simplifySloppy(J.data(),I.data(),I.size(),&w.P[0].x,w.P.size(),12,nullptr,cap*3,1.f,&er));}if(J.size()>9)I.swap(J);}std::vector<vec3> P=w.P;std::vector<uint32_t> from;compact(P,I,from);int id=-1;for(size_t i=0;i<KN.size();i++)if(KN[i]==name)id=i;if(id<0){id=KN.size();KN.push_back(name);}
  OPart p{id,0,mt,0,{},{}};shade(p,P,I,from,w,m,*gS,mt,findMatSpec(mat),nullptr,nullptr,false);for(auto&v:p.V)v.p+=off;K.push_back(std::move(p));(void)noPrune;}
static size_t trisN(const std::string&n){size_t t=0;for(auto&p:K)if(KN[p.inst]==n)t+=p.I.size()/3;return t;}
void w2kit(Scene&S,const char*dirc){gS=&S;std::string dir=dirc;
  // the great clam (w 1.55): what stands still when it opens is the lower valve
  {const float w=1.55f;const vec3 hinge(0,.33f*w,-.33f*w);auto a=make("clam",{{"w",w},{"open",0}}),b=make("clam",{{"w",w},{"open",60}});for(size_t i=0;i<a.p.size();i++){auto&A=a.p[i].g->mesh,&B=b.p[i].g->mesh;Mesh lo=A,up=A;lo.F.clear();up.F.clear();for(auto&f:A.F){float d=0;for(int k=0;k<3;k++)d=std::max(d,length(A.P[f[k]]-B.P[f[k]]));vec3 c=(A.P[f[0]]+A.P[f[1]]+A.P[f[2]])/3.f;(d>1e-3f||(d>1e-5f&&length(c-hinge)<.3f)?up:lo).F.push_back(f);}printf("clam part %s %s: lower %zu upper %zu (tris)\n",a.p[i].slot.c_str(),a.p[i].mat.c_str(),lo.F.size(),up.F.size());bool still=a.p[i].slot!="shell"&&a.p[i].slot!="inner";if(lo.F.size())put(a.p[i].slot=="pearl"?"clam_pearl":still?"clam_soft":"clam_lower",lo,a.p[i].mat,a.p[i].slot=="inner"?.0016f:.0022f,0);if(up.F.size()&&!still)put("clam_upper",up,a.p[i].mat,a.p[i].slot=="inner"?.0016f:.0022f,0,-hinge);}}
  const char*fm[]={"fish_gold","fish_blue","fish_silver","fish_coral","fish_violet"};for(int st=0;st<4;st++){for(auto*m:fm){auto a=make("fish",{{"l",1},{"style",st}},m);for(int l=0;l<2;l++){std::string n=std::string("fish")+std::to_string(st)+"_"+(m+5)+(l?"_far":"");put(n,a.p[0].g->mesh,m,l?.0f:.004f,l?44:420);if(!l&&a.p.size()>1)put(n,a.p[1].g->mesh,a.p[1].mat,.002f,24);}}}
  {auto a=make("jellyfish",{{"r",.9},{"h",3},{"n",14}});put("jelly",a.p[0].g->mesh,"jelly",.012f,1700);put("jelly_far",a.p[0].g->mesh,"jelly",.05f,260);}
  for(int l=0;l<2;l++){auto a=make("turtle",{{"l",1}});for(auto&p:a.p)put(l?"turtle_far":"turtle",p.g->mesh,p.mat,l?.02f:.004f,l?90:700);auto b=make("manta",{{"w",1},{"flap",.2}});for(auto&p:b.p)put(l?"manta_far":"manta",p.g->mesh,p.mat,l?.01f:.002f,l?120:700);}
  {auto a=make("e2_whale",{{"l",15},{"arch",.05},{"bend",0}});for(auto&p:a.p)put("whale",p.g->mesh,p.mat,.06f,1600);}
  saveParts(dir+"/kit.bin",K);FILE*f=fopen((dir+"/kit.tsv").c_str(),"w");for(size_t i=0;i<KN.size();i++){fprintf(f,"%zu\t%s\t%zu\n",i,KN[i].c_str(),trisN(KN[i]));if(i<4||KN[i].find("gold")!=std::string::npos||KN[i].find("fish")==std::string::npos)printf("  %s %zu\n",KN[i].c_str(),trisN(KN[i]));}fclose(f);
  f=fopen((dir+"/kitmats.tsv").c_str(),"w");for(size_t i=0;i<S.mats.size();i++)fprintf(f,"%zu\t%s\n",i,S.mats[i].name.c_str());fclose(f);printf("kit: %zu pieces, %zu tris\n",KN.size(),trisOf(K));}
