// zone.cpp — Z2: the west shore street and the hillside behind it (B1 B2 B3 B4)
#include "street.h"
using namespace z2;
extern "C" void zone_build(World&W){auto t0=std::chrono::steady_clock::now();auto el=[&]{return std::chrono::duration<double>(std::chrono::steady_clock::now()-t0).count();};
  Zone Z(W);Z.rows=readLayout("zones/z2/layout.txt");for(auto&r:Z.rows)if(r.k=="pal")Z.pal[(int)r[0]]={r[1],r[2],r[3]};Z.G.W=&W;
  auto rep=[&](const char*n){auto&s=W.stat[W.curZone];printf("  z2 %-8s %.1fs tris %.2fM inst %zu lamps %zu\n",n,el(),s[0]*1e-6,s[1],s[2]);};
  const char*sk=getenv("Z2_SKIP");std::string skip=sk?sk:""; /* preview aid: Z2_SKIP=street or hill */Z.noStreet=skip=="street";Z.L.build(W);rep("props");Z.street();rep("street");if(!Z.noStreet)Z.yards();rep("yards");Z.rowTwo();rep("rowtwo");if(skip!="hill")Z.hill();rep("hill");Z.stories();rep("stories");Z.G.emit(W);W.addStatic(std::move(Z.st));rep("ground");if(getenv("Z2_DBG"))for(float x=-26;x>-40;x-=.5f)printf("z x %.1f T %.2f %.2f %.2f base %.2f h %.2f\n",x,W.T.h(x,-20),W.T.h(x,-80),W.T.h(x,20),Z.G.base(x,-20),Z.G.h(x,-20));}
