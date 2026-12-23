#include "z2.h"
using namespace z2;
extern "C" void zone_build(World&W){
  auto t0=std::chrono::steady_clock::now();auto el=[&]{return std::chrono::duration<double>(std::chrono::steady_clock::now()-t0).count();};
  static Lch C[8]={{.52f,.10f,32},{.74f,.08f,76},{.88f,.035f,88},{.44f,.055f,165},{.56f,.045f,242},{.70f,.06f,18},{.66f,.05f,60},{.80f,.05f,95}};
  const char*tk[8]={"oriel orS wreath carved finial boxes","hoist load gwood drainS","gstone balcony carved doorN band","dentil quoins shutters oriel or2 orwood","quoins patch dentil","ties lintel vane","xgable gstone dentil","deepeave carved shutters boxes gstone"};
  float z=-10;for(int i=0;i<16;i++){HS s;s.seed=i+3;s.w=6+i%4;s.floors=2+(i*7)%3;s.roof=i%8;s.wall=(i*5+1)%6;if(i==2||i==7||i==10)s.wall=TIMBER;if(s.wall==TIMBER)s.jet=.28f;s.col=C[(i*3)%8];s.tok=tk[i%8];s.shop=i%3==0?1+i%2:0;s.dormers=(s.roof==MANSARD||s.roof==EAVES)?2:0;s.lod=i<4?0:1;s.tightS=s.tightN=true;double a=el();Info f;Bin b=house(W,s,&f);printf("h%d roof%d wall%d tris %zu lamps %zu %.3fs\n",i,s.roof,s.wall,b.tris(),b.lamps.size(),el()-a);W.place(W.object(b),at(-9-s.d*.5f,0,z-s.w*.5f,PI/2));z-=s.w+.12f;if(i%4==3)z-=2.4f;}
}
