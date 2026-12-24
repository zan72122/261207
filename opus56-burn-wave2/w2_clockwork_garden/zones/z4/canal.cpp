#include "z4.h"
namespace z4 {
int gCanalLine=-1;std::vector<int> gCanalShafts;
void buildCanalZone(World&W){SemScope s(W,"canal","water");buildCanal(W,0,canalLength(),{.80f,.030f,78});}
}
