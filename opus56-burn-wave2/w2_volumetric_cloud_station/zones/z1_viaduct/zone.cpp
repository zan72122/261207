// Z1: Ring1 西〜北西 — 雲から立ち上がる石と鉄の高架橋、浮島、線路脇の暮らし
#include "z1.h"
#include "rail.h"
#include "viaduct.h"
#include "bridge.h"
using namespace z1;
ZONE(1,"z1_viaduct"){
  Ctx C{S,W,R,*W.track,W.sStation,makeMats(S),W.track->length()};float aE=-W.sStation,aW=C.L-W.sStation;props(S);
  TrackKit TK=trackKit(C);ViaKit VK=viaKit(C);TrestKit RK=trestKit(C);PoleKit PK=poleKit(C);
  layTrack(C,TK,aE,aW);
  // --- 区間割り（西）: 鉄骨 2..75 / 石アーチ 75..452 / トラス 452..596 / 石アーチ 596..756 / 吊り橋 756..1330 / 二層アーチ 1330..2298 / 石アーチ ..塔
  const float A0=2,A1=75,A2=452,A3=596,A4=756,A5=1330,A6=2298;
  trestleRun(C,VK,RK,"trestle_west",A0,A1,5,false);
  archRun(C,VK,"viaduct_west","main",A1,A2,1,3,2);deckTop(C,"viaduct_deck_west",A1,A2,1.5f);parapet(C,VK,"viaduct_parapet_west",A1,A2);
  int tm=trussMesh(C,48,8);trussRun(C,VK,"truss_bridge","main",A2,A3,3,tm,48);
  archRun(C,VK,"viaduct_middle","mid",A3,A4,1,3,2);deckTop(C,"viaduct_deck_middle",A3,A4,1.5f);parapet(C,VK,"viaduct_parapet_middle",A3,A4);
  Susp B{A4,A5,{A4+95,A4+287,A4+479},46.f,3.4f};BridgeKit BK=bridgeKit(C,B.H);suspension(C,VK,BK,B);
  archRun(C,VK,"aqueduct_west","mid",A5,A6,2,5,0);deckTop(C,"viaduct_deck_far",A5,A6,5.f);parapet(C,VK,"viaduct_parapet_far",A5,1800);
  archRun(C,VK,"viaduct_tower_approach","mid",A6,aW-6,1,7,0);deckTop(C,"viaduct_deck_tower",A6,aW-6,6.f);
}
