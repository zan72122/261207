// 形の下見: BVH に光線を当てて粘土調で描く（実画面を起動せず数秒で形を直すため）
#pragma once
#include "common.h"
struct Cam{V3 eye,at;float fov;};
static void clay(const Mesh&m,const std::vector<Cam>&C,int w,int h,int cols,const char*file){BVH B;B.build(m);int rows=(C.size()+cols-1)/cols,W=w*cols,H=h*rows;std::vector<uint8_t> px(W*H*3,40);
 for(size_t k=0;k<C.size();k++){V3 f=norm(C[k].at-C[k].eye),r=norm(cross(f,V3(0,1,0))),u=cross(r,f);float t=tanf(C[k].fov*PI/360);int ox=(k%cols)*w,oy=(k/cols)*h;
  parallel(h,[&](int y){Rng g(y*7+k);for(int x=0;x<w;x++){V3 c;for(int s=0;s<4;s++){float sx=(x+(s&1)*.5f+.25f)/w*2-1,sy=1-(y+(s>>1)*.5f+.25f)/h*2;V3 d=norm(f+r*(sx*t*w/h)+u*(sy*t));Hit q;if(!B.hit(C[k].eye,d,50,q)){c+=V3(.62f,.70f,.76f);continue;}
    uint32_t*i=(uint32_t*)&m.i[q.tri*3];V3 n=norm(m.n[i[0]]*(1-q.u-q.v)+m.n[i[1]]*q.u+m.n[i[2]]*q.v),p=C[k].eye+d*q.t;if(dot(n,d)>0)n=-n;V3 L=norm(V3(.55f,.75f,.45f)),L2=norm(V3(-.8f,.25f,.6f));Hit z;float sh=dot(n,L)>0&&!B.hit(p+n*.003f,L,6,z,true)?dot(n,L):0;float ao=0;for(int j=0;j<6;j++){V3 e=cosDir(n,(j+g.f())/6,g.f());ao+=B.hit(p+n*.003f,e,.5f,z)?z.t/.5f*.6f:1;}ao/=6;
    c+=V3(1.f,.93f,.86f)*(sh*.62f)+V3(.62f,.76f,.95f)*(ao*.42f)+V3(.7f,.85f,1.f)*(std::max(0.f,dot(n,L2))*.16f*ao);}c=c/4;for(int j=0;j<3;j++)px[((oy+y)*W+ox+x)*3+j]=clamp(powf(c[j],1/2.0f))*255;}},4);}
 FILE*F=fopen(file,"wb");fprintf(F,"P6 %d %d 255\n",W,H);fwrite(px.data(),1,px.size(),F);fclose(F);}
