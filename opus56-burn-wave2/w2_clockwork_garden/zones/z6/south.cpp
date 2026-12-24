// south.cpp — F4: the farmland south and east of the garden, and the meadows of all the zone's own ground
#include "scatter.h"
#include "mills.h"
namespace z6{
void terrainSouth(){}
void buildSouth(){World&W=*gW;int k=0;for(auto r:rows("south.brook")){auto p=lanePts("south.brook",k);brook("outer.brook."+std::to_string(k),p,(*r)[r->v.size()-1],k+3);k++;}
  for(auto r:rows("south.bridge")){vec2 d((*r)[2],(*r)[3]);bridgeSmall({(*r)[0],(*r)[1]},d*(1/length(d)),(*r)[4],(*r)[5]);}
  k=0;for(auto r:rows("south.road"))road(lanePts("south.road",k++),(*r)[r->v.size()-1],1);
  for(auto r:rows("south.mill")){vec2 c={(*r)[0],(*r)[1]};MillSpec m;m.id="outer.mill.south."+std::to_string((int)c.x);m.H=(*r)[2];m.r0=m.H*.33f;m.r1=m.H*.22f;m.sailR=(*r)[3];m.nb=(int)(*r)[4];m.look=(int)(*r)[7];m.face={(*r)[5],(*r)[6]};m.ang=.2f;W.T.pad(c,{m.r0+1,m.r0+1},0,gy(c.x,c.y),2);m.c=gp(c.x,c.y,0);windmill(m);occDisc(c,m.r0+2,BLDG);}
  for(auto r:rows("south.clock")){vec2 c={(*r)[0],(*r)[1]};clockTower("outer.church."+std::to_string((int)c.x),gp(c.x,c.y,0),(*r)[2],(*r)[3],{(*r)[4],(*r)[5]},(int)(*r)[6],1);occDisc(c,(*r)[3]+2,BLDG);}
  k=0;for(auto r:rows("south.village")){village("outer.hamlet."+std::to_string(k),lanePts("south.village",k),2.6f,(*r)[r->v.size()-1]>0?B.h1:B.h2,90+k,1.6f,1.2f,(int)(*r)[r->v.size()-2],2);k++;}
  /* the plough engine ran down in the middle of its field; one half is turned over, the other still stands in clover */for(auto r:rows("south.plough")){vec2 c={(*r)[0],(*r)[1]};float yw=(*r)[2],l=(*r)[3],w=(*r)[4];vec2 d(std::sin(yw),std::cos(yw)),n(d.y,-d.x);auto R=[&](float a0,float a1,float b0,float b1){return vector<vec2>{c+d*a0+n*b0,c+d*a1+n*b0,c+d*a1+n*b1,c+d*a0+n*b1};};Bin b;Rng q(5);SemScope sc(W,"outer.plough-field","field");float ro=std::atan2(d.y,d.x);field(b,{R(-l,l,-w,-1.2f),5,ro},q);field(b,{R(-l,-2.2f,-1.2f,1.2f),5,ro},q);field(b,{R(3.4f,l,-1.2f,1.2f),11,ro},q);field(b,{R(-l,l,1.2f,w),11,ro},q);W.addStatic(std::move(b));{SemScope s2(W,"outer.plough-engine","prop");s2.s.movable="gear";s2.s.axis={n.x,0,n.y};s2.s.pivot=gp(c.x,c.y,1.62f)-vec3(d.x,0,d.y)*.5f;s2.s.amount=360;s2.s.react="turn";W.place(prop("plougher"),at(c.x,c.y,yw),vec4());}vec2 k2=c-d*3.4f;person(k2.x,k2.y,yw,6,3);vec2 k3=c+n*2.6f;person(k3.x,k3.y,yw-1.4f,3,0);occRect(c,{w+1,l+1},yw,FIELD);vec2 g=c-d*(l+2)+n*3.f;W.place(prop("cans"),at(g.x,g.y,yw),vec4());}
  k=0;for(auto r:rows("south.quilt")){size_t n=r->v.size();vector<vec2> p;for(size_t i=0;i+4<n;i+=2)p.push_back({r->v[i],r->v[i+1]});fieldQuilt(p,(*r)[n-3],(int)(*r)[n-1],(*r)[n-2],{0,1,2,3,4,5,6,7,8,9,10,11,3,1},"outer.quilt."+std::to_string(k++));}
  {SemScope s(W,"z6.forest.near","tree");k=0;for(auto r:rows("near.woods"))woods((*r)[0],(*r)[1],(*r)[2],(*r)[3],(*r)[4],300+k++,0);}{SemScope s(W,"z6.meadow","flowerbed");k=0;for(auto r:rows("near.meadow"))meadow((*r)[0],(*r)[1],(*r)[2],(*r)[3],(*r)[4],400+k++,(int)(*r)[5]);}}
}
