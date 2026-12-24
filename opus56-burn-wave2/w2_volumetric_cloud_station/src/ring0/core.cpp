#include "../kit.h"
#include "../volume/cloud.h"
void buildCore(Scene&S,World&W,CloudField&C,bool){ S.curZone=0;int m=S.mat("stone0",Mat(oklch(.62f,.03f,70),.8f,Pat::Block));S.begin("platform","station","core");MB b(m);b.box({0,-.6f,-.2f},{28,1.2f,5.6f},.03f);S.addput(b.done()); }
