// 構造色の表を取り出して、別実装(tools/check_struct.py)と突き合わせる
#include "../build/src/bsdf.h"
WL W; JH gJH; Scene S; int gThreads=4; thread_local Rng tlRng;
int main(int c,char**v){StackTab o;o.opal(0.012f,34);StackTab n,ab;n.nacre(0.055f,140);ab.nacre(0.03f,120);auto w=[](const char*f,StackTab&t){FILE*g=fopen(f,"wb");int h[2]={t.nx,t.nc};float q[3]={t.x0,t.x1,t.c0};fwrite(h,4,2,g);fwrite(q,4,3,g);fwrite(t.d.data(),4,t.d.size(),g);fclose(g);};w("out/t_opal.bin",o);w("out/t_nacre.bin",n);w("out/t_abalone.bin",ab);}
