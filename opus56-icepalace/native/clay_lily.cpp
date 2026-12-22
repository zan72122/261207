// 睡蓮の造形の下見（粘土レンダリング）: build/clay_lily [網目の細かさ]
#define main sculpt_main
#include "sculpt.cpp"
#undef main
int main(int c,char**v){float h=c>1?atof(v[1]):.009f;initLily();Mesh m=surfaceNets(lily,{-.80f,-.03f,-.80f},{.80f,1.35f,.80f},h,3);printf("%zu\n",m.i.size()/3);
 clay(m,{{{-1.2f,1.35f,3.3f},{0,.72f,0},24},{{.6f,2.6f,2.4f},{0,.78f,0},24},{{-.6f,1.35f,2.2f},{0,.92f,0},22},{{1.8f,1.05f,2.8f},{0,.72f,0},24}},800,700,2,"build/clay.ppm");}
