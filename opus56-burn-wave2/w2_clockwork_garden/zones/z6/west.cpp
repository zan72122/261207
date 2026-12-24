// west.cpp — F1: the stairs of water wheels above the western village
#include "mill.h"
namespace z6{
static Flight F;static Hub hub;
vector<vec2> lanePts(const string&k,int nth=0);
void terrainWest(){auto o=row("west.origin");F.id="westmills";F.O={(*o)[0],(*o)[1]};F.A={(*o)[2],(*o)[3]};F.A=F.A*(1/length(F.A));F.Bv={F.A.y,-F.A.x};F.stone={.82f,.032f,80};readFlight(F,"west");
  auto h=row("west.hub");gW->T.pad({(*h)[0],(*h)[1]},{5.2f,5.2f},0,(*h)[2]-.05f,3.f);occDisc({(*h)[0],(*h)[1]},6,BLDG);
  int k=0;for(auto t:rows("west.terraces")){TerrSpec T;T.O=F.P((*t)[0],0);T.ax=F.A.x;T.az=F.A.y;T.u0=(*t)[1];T.u1=(*t)[2];T.yTop=(*t)[3];T.n=(int)(*t)[4];T.step=(*t)[5];T.seed=(int)(*t)[6];T.falls=(int)(*t)[7];T.id=k?"westmills.crop-terraces":"westmills.terraces";T.stone={.78f,.034f,78};if(!k)T.cell=[](int k,int c,float){float f=u2f(hashc(k*7+3,c*13+1));if(k<2)return f<.6f?0:2;return f<.28f?0:f<.52f?1:f<.62f?2:f<.73f?3:f<.78f?4:f<.93f?5:9;};else T.cell=[](int k,int c,float){float f=u2f(hashc(k*11+5,c*19+7));return f<.26f?8:f<.52f?5:f<.72f?7:f<.90f?9:6;};terraces(T);k++;}
  flightTerrain(F);}
void buildWest(){World&W=*gW;auto&M=W.M;M.prefix="westmills";lineBearings("west-ridge.westmills",10.5f,{.84f,.03f,80});auto h=row("west.hub");
  auto&s0=F.st[0];vec2 k0=F.P(s0.a-s0.len0,s0.b);vec3 pp=M.S[M.pto["westmills"]].p.f()+M.S[M.pto["westmills"]].A.f()*(*h)[3];hub=gearHub("westmills.gearhouse","westmills",(*h)[3],k0-vec2(pp.x,pp.z),(*h)[2],{.84f,.03f,80},{"west-ridge.tower0"},5.5f,true);
  flightMech(F,hub.v2,hub.off2,{});
  for(auto&s:F.st)for(auto&q:s.built)gView.push_back({q.c.x,q.c.z,q.c.y,q.R});
  for(size_t i=0;i<F.st.size();i++)for(size_t w=0;w<F.st[i].wh.size();w++){auto&ws=F.st[i].wh[w];vector<vec3> via;for(auto r:rows("west.trough."+ws.name))for(size_t j=0;j+2<r->v.size();j+=3)via.push_back(F.P3(r->v[j],r->v[j+1],r->v[j+2]));if(via.size())troughTo(F,F.st[i],w,via,ws.R>5?.95f:.70f,"westmills.channel."+ws.name,true);}
  // workshops of the millers stand on their own levels beside the pools
  int hn=0;for(auto r:rows("west.house")){vec2 c=F.P((*r)[0],(*r)[1]);const HP&h=B.h1[(int)(*r)[3]%15];float yaw=F.yaw()+(*r)[2];float y=gy(c.x,c.y);if(!freeRect(c,{h.w*.5f-.3f,h.d*.5f-.3f},yaw)){printf("z6 west.house %d has no room\n",hn);}W.T.pad(c,{h.w*.5f+1.f,h.d*.5f+1.2f},-yaw,y,2.4f);occRect(c,{h.w*.5f+1,h.d*.5f+1},yaw,BLDG);string id="westmills.mill-house."+std::to_string(hn++);SemScope sc(W,id,"building");sc.s.react="enter";W.place(h.o,xfT({c.x,y+.03f,c.y})*xfR({0,1,0},yaw),vec4(.05f,.1f,.3f,.3f*hn));vec2 f(std::sin(yaw),std::cos(yaw));static const char*pn[8]={"millstone","sacks","bucketrow","logs","spoolrack","barrel","urnflower","cart"};for(int i=0;i<3;i++){vec2 q=c+f*(h.d*.5f+1.1f)+vec2(f.y,-f.x)*((i-1)*h.w*.36f+(i==1?1.4f:0));W.place(prop(pn[(hn*3+i)%8]),at(q.x,q.y,yaw+.2f*i),vec4());}W.note(id+".door","door",{c.x+f.x*h.d*.5f,y+1.1f,c.y+f.y*h.d*.5f},{1,2.1f,.3f}).react="open";}
  // they were told that the big wheel would fill this pool by ten past ten: neighbours with pails wait where the dry aqueduct ends
  for(int i=0;i<7;i++){vec2 p=F.P(56.5f+(i%3)*1.2f,-19.8f-(i/3)*1.3f-(i%2)*.4f);person(p.x,p.y,F.yaw()+(i==2?PI:.3f*(i-3)),i+2,i==3?4:i==5?2:0);}{vec2 p=F.P(55.4f,-22.5f);W.place(prop("bucketrow"),at(p.x,p.y,F.yaw()),vec4());}
  for(auto r:rows("west.person")){vec2 p=F.P((*r)[0],(*r)[1]);person(p.x,p.y,F.yaw()+(*r)[2],(int)(*r)[3],(int)(*r)[4]);}
  int m=0;for(auto r:rows("west.road"))road(lanePts("west.road",m++),(*r)[r->v.size()-1]);
  int n=0;for(auto r:rows("west.village")){(void)r;auto ln=lanePts("west.village",n);village("westmills.village."+std::to_string(n),ln,2.6f,B.h1,40+n,1.4f,1.2f,40,2);n++;}
}
}
