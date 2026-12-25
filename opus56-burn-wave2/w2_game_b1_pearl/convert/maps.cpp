// maps.cpp DIR — the net of light on the floor (two sizes) and the field of the light shafts, as B1 computes them, as float pictures
#include "amplify/caustics.h"
#include <cstdio>
static void w(const std::string&f,int n,const std::vector<float>&v){FILE*o=fopen(f.c_str(),"wb");fwrite(&n,4,1,o);fwrite(&n,4,1,o);fwrite(v.data(),4,v.size(),o);fclose(o);}
int main(int,char**a){std::string d=a[1];vec3 sd=normalize(vec3(-.55f,.78f,.28f));CausticMap f,b;f.build(1024,11.f,3.6f,.105f,3,26,34,11,sd);b.build(512,150.f,58.f,.060f,3,22,26,29,sd);w(d+"/caustic_fine.f32",f.n,f.v);w(d+"/caustic_big.f32",b.n,b.v);
  // shaft field: 1024 m wide square around the projection of the hall, value 0..1.45
  const int N=512;const float R=256;std::vector<float> s(N*N);pfor(N,[&](size_t j){for(int i=0;i<N;i++){vec2 q((i+.5f)/N*2*R-R,(j+.5f)/N*2*R-R-128);q=q+vec2(72,90);float a=noise(vec3(q.x/30,3.7f,q.y/30));a=smooth(.27f,.48f,a);s[j*N+i]=a<=0?0.f:a*(.35f+1.1f*smooth(-.25f,.45f,noise(vec3(q.x/5.5f,8.1f,q.y/5.5f))));}});w(d+"/shaft.f32",N,s);printf("maps ok\n");}
