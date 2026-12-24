// rills.h — (b) the trunk of the water: scoop wheel -> aqueduct -> divider -> parterre rill / terrace cascade -> plaza rill. Solved once by the parent; zones build the masonry.
#pragma once
#include "water.h"
struct Rills { int headA=-1,headB=-1,gardenFall=-1,parterre=-1,terraceFall=-1,plaza=-1; }; // indices into W.H->R
extern Rills gRills;
constexpr float WHEEL_W=1.9f; constexpr int WHEEL_BUCKETS=24;
constexpr float PLAZA_RILL_R=6.4f; // radius of the ring rill in the plaza floor
void buildRills(World&W); // after buildTrunk, before the zones
