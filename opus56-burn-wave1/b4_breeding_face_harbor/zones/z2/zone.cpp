// zone.cpp — Z2: the west shore street and the hillside behind it (B1 B2 B3 B4)
#include "street.h"
using namespace z2;
extern "C" void zone_build(World&W){auto t0=std::chrono::steady_clock::now();auto el=[&]{return std::chrono::duration<double>(std::chrono::steady_clock::now()-t0).count();};
  Zone Z(W);Z.rows=readLayout("zones/z2/layout.txt");for(auto&r:Z.rows)if(r.k=="pal")Z.pal[(int)r[0]]={r[1],r[2],r[3]};Z.G.W=&W;
  auto rep=[&](const char*n){auto&s=W.stat[W.curZone];printf("  z2 %-8s %.1fs tris %.2fM inst %zu lamps %zu\n",n,el(),s[0]*1e-6,s[1],s[2]);};
  const char*sk=getenv("Z2_SKIP");std::string skip=sk?sk:""; /* preview aid: Z2_SKIP=street or hill */Z.noStreet=skip=="street";Z.L.build(W);rep("props");Z.street();rep("street");if(!Z.noStreet)Z.yards();rep("yards");Z.rowTwo();rep("rowtwo");if(skip!="hill")Z.hill();rep("hill");Z.stories();rep("stories");Z.G.emit(W);W.addStatic(std::move(Z.st));rep("ground");
  if(const char*pt=getenv("Z2_PTS")){float x,z;int n;while(std::sscanf(pt,"%f %f%n",&x,&z,&n)==2){printf("height %.1f %.1f = %.2f\n",x,z,W.T.h(x,z));pt+=n;}} // aid: terrain heights at x z x z ...
  if(getenv("Z2_DBG")){static const char*bn[4]={"B1","B2","B3","B4"};for(auto&c:Z.census)printf("census %s %s n=%d first(%.1f,%.1f,%.1f)\n",bn[c.first.first],c.first.second.c_str(),c.second.first,c.second.second.x,c.second.second.y,c.second.second.z);}}
