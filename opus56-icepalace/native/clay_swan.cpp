// 白鳥の造形の下見（粘土レンダリング）: build/clay_swan [網目の細かさ]
#define main sculpt_main
#include "sculpt.cpp"
#undef main
int main(int c,char**v){float h=c>1?atof(v[1]):.009f;initSwan();Mesh m=surfaceNets(swan,{-.80f,.50f,-.55f},{.95f,1.80f,.55f},h,3);printf("%zu\n",m.i.size()/3);
 clay(m,{{{-1.2f,1.45f,3.3f},{0,1.10f,0},24},{{-3.2f,1.5f,.9f},{0,1.10f,0},24},{{-.3f,1.5f,2.4f},{.07f,1.27f,.15f},18},{{1.6f,1.7f,2.6f},{.1f,1.10f,.05f},24}},800,760,2,"build/clay.ppm");}
