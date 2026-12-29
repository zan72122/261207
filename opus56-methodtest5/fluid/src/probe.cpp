#include "world.h"
int main(){sc::Ground G;G.build();auto top=[&](float x,float z){float y=1.6f;while(y>-1.4f&&std::min(G.eval({x,y,z}),1e9f)>0)y-=.004f;return y;};for(float z=.3f;z<1.7f;z+=.15f){printf("z=%.2f ",z);for(float x=-1.5f;x<1.5f;x+=.15f)printf("%5.2f",top(x,z));puts("");}printf("x:     ");for(float x=-1.5f;x<1.5f;x+=.15f)printf("%5.2f",x);puts("");}
