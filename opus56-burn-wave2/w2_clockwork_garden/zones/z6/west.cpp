// west.cpp — F1: the stairs of water wheels above the western village
#include "mill.h"
namespace z6{
static Flight F;static Hub hub;
static vector<vec2> lanePts(const string&k,int nth=0){vector<vec2> o;auto r=row(k,nth);if(r)for(size_t i=0;i+1<r->v.size();i+=2)o.push_back({r->v[i],r->v[i+1]});return o;}
void terrainWest(){auto o=row("west.origin");F.id="westmills";F.O={(*o)[0],(*o)[1]};F.A={(*o)[2],(*o)[3]};F.A=F.A*(1/length(F.A));F.Bv={F.A.y,-F.A.x};F.stone={.82f,.032f,80};readFlight(F,"west");
  auto h=row("west.hub");gW->T.pad({(*h)[0],(*h)[1]},{5.2f,5.2f},0,(*h)[2]-.05f,3.f);occDisc({(*h)[0],(*h)[1]},6,BLDG);
  auto t=row("west.terraces");static TerrSpec T;T.O=F.P((*t)[0],0);T.ax=F.A.x;T.az=F.A.y;T.u0=(*t)[1];T.u1=(*t)[2];T.yTop=(*t)[3];T.n=(int)(*t)[4];T.step=(*t)[5];T.seed=(int)(*t)[6];T.id="westmills.terraces";T.stone={.78f,.034f,78};T.cell=[](int k,int c,float u){uint32_t h=hashc(k*7+3,c*13+1);float f=u2f(h);(void)u;if(k<2)return f<.6f?0:2;if(f<.34f)return 0;if(f<.62f)return 1;if(f<.74f)return 2;if(f<.86f)return 3;if(f<.92f)return 4;return 5;};terraces(T);
  flightTerrain(F);}
void buildWest(){World&W=*gW;auto&M=W.M;M.prefix="westmills";lineBearings("west-ridge.westmills",10.5f,{.84f,.03f,80});auto h=row("west.hub");
  auto&s0=F.st[0];vec2 k0=F.P(s0.a-s0.len0,s0.b);vec3 pp=M.S[M.pto["westmills"]].p.f()+M.S[M.pto["westmills"]].A.f()*(*h)[3];hub=gearHub("westmills.gearhouse","westmills",(*h)[3],k0-vec2(pp.x,pp.z),(*h)[2],{.84f,.03f,80},{"west-ridge.tower0"},4.5f,true);
  flightMech(F,hub.v2,hub.off2,{});
  for(size_t i=0;i<F.st.size();i++)for(size_t w=0;w<F.st[i].wh.size();w++){auto&ws=F.st[i].wh[w];vector<vec3> via;for(auto r:rows("west.trough."+ws.name))for(size_t j=0;j+2<r->v.size();j+=3)via.push_back(F.P3(r->v[j],r->v[j+1],r->v[j+2]));if(via.size())troughTo(F,F.st[i],w,via,ws.R>5?.95f:.70f,"westmills.channel."+ws.name,true);}
  int n=0;for(auto r:rows("west.village")){(void)r;auto ln=lanePts("west.village",n);village("westmills.village."+std::to_string(n),ln,2.6f,B.h1,40+n,1.4f,1.2f,40,2);n++;}
}
}
