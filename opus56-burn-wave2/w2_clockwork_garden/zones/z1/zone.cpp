// zone.cpp — 区画1：広場と台地。入口、水路の持ち上げ、地面、各部の呼び出し
#include "z1.h"
using namespace z1;
#ifndef Z1_STAGE
#define Z1_STAGE 9
#endif
extern "C" void zone_build(World&W){Ctx C{W};C.lay=readLayout("zones/z1/layout.txt");C.seed=(int)C.val("seed",0,41);W.M.prefix="plaza";
  // 環状水路：幅を広げ、水面が床のすぐ下に見えるよう底を持ち上げてから解き直す（末端の枝なので他の水路には影響しない）
  {Reach&R=W.H->R[gRills.plaza];R.width=C.val("rill_width",0,.44f);float up=C.val("rill_lift",0,.14f);for(auto&p:R.c)p.y+=up;for(auto&p:R.path)p.y+=up;W.H->solve(W.M.T);C.rl=&R;C.hw=R.width*.5f;Path p(R.c,1);C.frontA=angOf(p.at(R.front));if(C.frontA<0)C.frontA+=2*PI;vec3 e=R.c.back(),d=p.dir(p.L);d.y=0;C.rillEnd=e+normalize(d)*.40f;C.rillEnd.y=0;printf("z1 rill: depth %.3f v %.2f front %.1f/%.1f m at azimuth %.0f deg\n",R.depth,R.v,R.front,R.L,C.frontA/D2R);}
  makeMaterials(C);ground(C);floorA1(C);celestial(C);terraceA2(C);sleevesA3(C);forecourtA4(C);traces(C);
}
