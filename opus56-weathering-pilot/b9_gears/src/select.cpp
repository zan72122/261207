// select.cpp — B9 の世界から対象の部品を抜き出す。組み立て順は B9 の固定コミットで決まるので、材質名と位置で特定する
#include "pilot.h"
#include "trunk.h"
static bool near3(vec3 a,vec3 b,float e){return length(a-b)<e;}
static void box(const Geo&g,const Xf&X,vec3&lo,vec3&hi){lo=vec3(INF);hi=vec3(-INF);for(auto&p:g.mesh.P){vec3 q=X.pt(p);lo=vmin(lo,q);hi=vmax(hi,q);}}
static int clsOf(const std::string&n){if(n.rfind("gear_",0)==0){int k=n[5]-'0';return k<=5?k:-1;}if(n.rfind("gold",0)==0)return GILT;if(n.rfind("metal_0.800_0.020",0)==0)return STEEL;return -1;}
void selectPieces(Pilot&K){World&W=K.W;Scene&S=W.S;Mech&M=W.M;
  auto grp=[&](const char*n,int sh){Group g;g.name=n;g.shaft=sh;if(sh>=0){g.p=M.S[sh].p.f();g.a=M.S[sh].A.f();g.w=M.S[sh].w;}K.G.push_back(g);return (int)K.G.size()-1;};
  grp("static",-1);int gB=grp("barrel",M.G[gTrunk.barrelGear].shaft);
  auto gearId=[&](const std::string&n){for(auto&g:M.G)if(g.name==n)return g.id;printf("gear not found: %s\n",n.c_str());exit(1);};
  std::map<int,int> sg;sg[M.G[gTrunk.barrelGear].shaft]=gB;auto groupOf=[&](int shaft){auto i=sg.find(shaft);if(i!=sg.end())return i->second;return sg[shaft]=grp(M.S[shaft].name.c_str(),shaft);};
  K.T.resize(4);K.T[0].name="wheel";K.T[3].name="shafts";K.T[1].name="drive";K.T[2].name="governor";
  auto add=[&](const std::string&nm,int inst,int slot,std::shared_ptr<Geo> g,const Xf&X,vec4 ia,int set,int group,float sc,float dens,float secR=0){int c=clsOf(S.mats[g->mat].name);if(c<0)return;Piece p;p.name=nm;p.geo=g;p.inst=inst;p.slot=slot;p.X=X;p.inv=xfInv(X);p.S=vec3(length(X.c0),length(X.c1),length(X.c2));p.Xc[0]=X.c0/p.S.x;p.Xc[1]=X.c1/p.S.y;p.Xc[2]=X.c2/p.S.z;p.ia=ia;p.origMat=g->mat;p.cls=(Cls)c;p.set=set;p.group=group;p.sc=sc;p.dens=dens;p.sectorR=secR;K.P.push_back(std::move(p));};
  // 実体（歯車・軸・一点物）は形を複製して専用の材質を与える（B9 は同じ形の歯車を共有しているため。頂点と三角形は同一の写し）
  auto addInst=[&](const std::string&nm,int i,int set,int group,float sc,float dens,float secR=0){auto&I=S.insts[i];auto src=S.objs[I.obj].g;std::vector<std::shared_ptr<Geo>> g;for(auto&q:src)g.push_back(std::make_shared<Geo>(*q));int o=S.object(g);S.insts[i].obj=o;for(size_t k=0;k<g.size();k++)if(g[k]->type==0)add(nm,i,k,g[k],S.insts[i].x,S.insts[i].a,set,group,sc,dens,secR);};
  struct Want{const char*gear;int set;float sc,dens,sec;};
  std::map<int,Want> gw;auto wantGear=[&](const std::string&n,int set,float sc,float dens,float sec){int id=gearId(n);dvec3 c=M.centre(id);for(size_t i=0;i<S.insts.size();i++){auto&I=S.insts[i];if(near3(I.x.t,c.f(),1e-3f)&&S.objs[I.obj].g[0]->type==0&&S.mats[S.objs[I.obj].g[0]->mat].name.rfind("gear_",0)==0){vec3 a=I.x.c1;if(std::fabs(dot(normalize(a),M.S[M.G[id].shaft].A.f()))>.999f&&std::fabs(length(a)-1)<1e-3f){addInst(n,i,set,groupOf(M.G[id].shaft),sc,dens,sec);return;}}}printf("no instance for %s\n",n.c_str());exit(1);};
  auto wantShaft=[&](int s,int set,float sc,float dens){auto&q=M.S[s];vec3 p0=(q.p+q.A*q.lo).f();for(size_t i=0;i<S.insts.size();i++){auto&I=S.insts[i];if(near3(I.x.t,p0,1e-3f)&&std::fabs(dot(normalize(I.x.c1),q.A.f()))>.999f&&std::fabs(length(I.x.c0)-q.r)<1e-3f){addInst(q.name,i,set,groupOf(s),sc,dens);return;}}printf("no shaft %s\n",q.name.c_str());exit(1);};
  wantGear("mainspring.barrel-wheel",0,1.f,1.f,1.6f);
  // 軸線上の一点物：香箱（回る）・ハブ輪・角穴車・真・巻き鍵
  vec3 C(SPRING_X,SPRING_Y,SPRING_Z);int nth=0;for(size_t i=0;i<S.insts.size()&&i<64;i++){auto&I=S.insts[i];if(!near3(I.x.t,C,.02f))continue;auto&g=S.objs[I.obj].g;if(g.empty()||g[0]->type!=0)continue;const std::string&m=S.mats[g[0]->mat].name;if(m.rfind("z2.",0)==0||m.rfind("spring",0)==0)continue;vec3 lo,hi;box(*g[0],I.x,lo,hi);float w=hi.x-lo.x;
    if(w>9)addInst("spring.barrel",i,0,gB,.8f,1.f,1.6f);else if(std::fabs(w-2.12f)<.05f)addInst("spring.barrel-hub",i,0,gB,.5f,1.6f);else if(g.size()==2&&w<.6f&&hi.y>8)addInst("spring.outer-hook",i,0,gB,.4f,1.f);else if(g.size()==3&&g[2]->mesh.P.size()==2190)addInst("spring.arbor",i,1,0,.4f,.8f);else if(std::fabs(w-1.96f)<.05f)addInst("spring.ratchet",i,1,0,.5f,2.2f);else if(g.size()==3)addInst("spring.winding-key",i,1,0,.5f,1.7f);nth++;}
  wantGear("trunk.first-pinion",1,1.f,1.25f,1.3f);wantGear("trunk.parterre-bevel.a",1,.6f,1.5f,0);wantGear("trunk.parterre-bevel.b",1,.6f,1.5f,0);
  int s1=M.G[gTrunk.p1].shaft,v1=M.G[gearId("trunk.parterre-bevel.b")].shaft;wantShaft(s1,3,.5f,1.f);wantShaft(v1,3,.5f,1.f);
  for(auto n:{"spring.governor.wheel.1","spring.governor.pinion.1","spring.governor.wheel.2","spring.governor.pinion.2"})wantGear(n,2,.35f,1.f,0);
  int b1=gearId("spring.governor.bevel.a"),b2=gearId("spring.governor.bevel.b");wantGear(M.G[b1].name,2,.3f,1.1f,0);wantGear(M.G[b2].name,2,.3f,1.1f,0);
  int s2=M.G[gearId("spring.governor.pinion.1")].shaft,s3=M.G[b1].shaft,sv=M.G[b2].shaft;wantShaft(s2,3,.35f,1.f);wantShaft(s3,3,.35f,1.f);wantShaft(sv,3,.35f,1.f);
  vec3 gv=M.S[sv].p.f();for(size_t i=0;i<S.insts.size()&&i<64;i++){auto&I=S.insts[i];if(near3(I.x.t,gv,1e-3f)&&S.objs[I.obj].g.size()==4)addInst("spring.governor.balls",i,2,groupOf(sv),.3f,1.1f);}
  // 静的な部品
  if(getenv("LISTP"))for(auto&g:S.geos){if(g->type!=0)continue;const std::string&n=S.mats[g->mat].name;if(clsOf(n)<0)continue;vec3 lo,hi;box(*g,Xf(),lo,hi);if(hi.x<-30||lo.x>10||hi.z<-60||lo.z>-10)continue;printf("G %s tri %zu lo %.2f %.2f %.2f hi %.2f %.2f %.2f\n",n.substr(0,28).c_str(),g->mesh.F.size(),lo.x,lo.y,lo.z,hi.x,hi.y,hi.z);}
  for(auto&g:S.geos){if(g->type!=0)continue;int c=clsOf(S.mats[g->mat].name);if(c<0)continue;vec3 lo,hi;box(*g,Xf(),lo,hi);vec3 m=(lo+hi)*.5f,d=hi-lo;auto in=[&](float x0,float x1,float y0,float y1,float z0,float z1){return lo.x>x0&&hi.x<x1&&lo.y>y0&&hi.y<y1&&lo.z>z0&&hi.z<z1;};
    if(in(-22.6f,-13.6f,2.6f,6.6f,-28.f,-27.f)&&m.x>-22){add("spring.arm-and-pawl",-1,0,g,Xf(),vec4(),1,0,.55f,d.x>3?1.5f:1.7f);}
    else if(in(-9.f,-7.f,2.6f,7.6f,-31.f,-28.f))add("spring.release-latch",-1,0,g,Xf(),vec4(),1,0,.45f,1.3f);
    else if(c==PAINTED&&std::fabs(m.x+7.88f)<.05f&&in(-9,-6.5f,-1.f,1.f,-34.5f,-26.5f))add("spring.bearing",-1,0,g,Xf(),vec4(),2,0,.55f,1.f);
    else if(c==PAINTED&&g->mesh.F.size()==140&&d.x>.42f&&in(-14.6f,-7.2f,-1.f,1.f,-60.f,-35.f))add("bridge.bearing",-1,0,g,Xf(),vec4(),2,0,.45f,.8f);
    else if(c==GILT&&g->mesh.F.size()==400&&in(-14.6f,-7.2f,0.f,1.f,-60.f,-35.f))add("bridge.oil-cup",-1,0,g,Xf(),vec4(),2,0,.25f,.8f);
    else if(c==BRASS&&in(-9.5f,-6.4f,-1.6f,1.7f,-27.5f,-24.f))add("spring.yoke",-1,0,g,Xf(),vec4(),1,0,.45f,1.7f);
    else if(c==GILT&&std::fabs(m.x+7.88f)<.05f&&d.z>8&&d.z<9.5f)add("spring.oil-cups",-1,0,g,Xf(),vec4(),1,0,.3f,1.8f);
    else if(in(-10.f,-6.f,-2.f,4.6f,-33.6f,-31.2f))add("spring.governor.frame",-1,0,g,Xf(),vec4(),2,0,.35f,1.f);}
  // ねじ頭・鋲の位置（青鋼の小さな連結成分）：錆だれの出どころ
  for(auto&p:K.P){if(p.cls!=BLUED&&p.cls!=STEEL&&p.name.find("spring")==std::string::npos)continue;if(p.cls!=BLUED)continue;if(p.name.find("shaft")!=std::string::npos||p.name.find("pinion")!=std::string::npos)continue;auto&m=p.geo->mesh;std::vector<int> par(m.P.size());for(size_t i=0;i<par.size();i++)par[i]=i;std::function<int(int)> f=[&](int a){while(par[a]!=a)a=par[a]=par[par[a]];return a;};std::map<std::array<int,3>,int> wv;for(size_t i=0;i<m.P.size();i++){std::array<int,3> k{(int)std::lround(m.P[i].x*2e4),(int)std::lround(m.P[i].y*2e4),(int)std::lround(m.P[i].z*2e4)};auto r=wv.emplace(k,(int)i);if(!r.second)par[f(i)]=f(r.first->second);}for(auto&t:m.F){par[f(t[0])]=f(t[1]);par[f(t[2])]=f(t[1]);}
    std::map<int,std::pair<vec3,vec3>> bb;for(size_t i=0;i<m.P.size();i++){auto&b=bb.emplace(f(i),std::make_pair(vec3(INF),vec3(-INF))).first->second;vec3 q=p.X.pt(m.P[i]);b.first=vmin(b.first,q);b.second=vmax(b.second,q);}
    for(auto&b:bb){vec3 d=b.second.second-b.second.first;float r=maxc(d)*.5f;if(r>.13f||r<.008f)continue;vec3 c=(b.second.first+b.second.second)*.5f;K.E.push_back({c,r,p.group,u2f(hashc((uint32_t)K.E.size(),77)),p.cls});}}
  size_t t=0,v=0;for(auto&p:K.P){t+=p.geo->mesh.F.size();v+=p.geo->mesh.P.size();}printf("pieces %zu  triangles %zu  vertices %zu  groups %zu  screws %zu\n",K.P.size(),t,v,K.G.size(),K.E.size());
  if(getenv("LIST"))for(auto&p:K.P)printf("  set%d grp%d cls%d sc%.2f %-28s tri %zu inst %d scale %.3f %.3f %.3f\n",p.set,p.group,p.cls,p.sc,p.name.c_str(),p.geo->mesh.F.size(),p.inst,p.S.x,p.S.y,p.S.z);}
