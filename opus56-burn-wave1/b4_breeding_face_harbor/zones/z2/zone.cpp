#include "z2.h"
using namespace z2;
extern "C" void zone_build(World&W){
  struct{Bin(*f)(World&);float x;const char*n;}L[5]={{marketHall,0,"hall"},{oldInn,20,"inn"},{fireHouse,42,"fire"},{chapel,62,"chapel"},{windTower,80,"mill"}};
  for(auto&l:L){Bin b=l.f(W);printf("%s tris %zu lamps %zu\n",l.n,b.tris(),b.lamps.size());W.place(W.object(b),at(-200+l.x,60,0,0));}
}
