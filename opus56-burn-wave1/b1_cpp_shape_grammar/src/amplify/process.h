// process.h — "a pearl is born": source field -> particle motion -> trace. Clams breathe out gas, bubbles rise and grow in a
// swirling current, and along the older streams nacre settles into strings of pearls whose size records the time they had to grow.
#pragma once
#include "../core/core.h"
struct BubbleSpec{ float gap=1.10f,rise=0; /* spacing of the pearls left behind, in sums of neighbouring radii */vec3 src;int n=200;float height=12,r0=.012f,r1=.05f,spread=.25f,swirl=.6f,follow=.5f;vec3 drift{0};int trails=0;uint64_t seed=1;};
struct BubbleResult{std::vector<vec4> bubbles,pearls;std::vector<std::vector<vec3>> tracks;};
BubbleResult simulateBubbles(const BubbleSpec&b);
