// 岩と地面の陰関数（src/scene.h）を、布の当たり用の格子へ写す。出力: 3i4f + float[nx*ny*nz]（x が一番外、z が一番内）
#include "../../src/world.h"
#include <cstdio>
int main(int c,char**v){sc::Ground G;G.build();float lo[3]={-1.75f,-.35f,.05f},hi[3]={.75f,.75f,1.85f},h=.0125f;int n[3];for(int k=0;k<3;k++)n[k]=(int)std::ceil((hi[k]-lo[k])/h)+1;std::vector<float> d((size_t)n[0]*n[1]*n[2]);
#pragma omp parallel for
 for(int i=0;i<n[0];i++)for(int j=0;j<n[1];j++)for(int k=0;k<n[2];k++)d[((size_t)i*n[1]+j)*n[2]+k]=G.eval({lo[0]+i*h,lo[1]+j*h,lo[2]+k*h});
 FILE*f=fopen(v[1],"wb");fwrite(n,4,3,f);fwrite(lo,4,3,f);fwrite(&h,4,1,f);fwrite(d.data(),4,d.size(),f);fclose(f);printf("岩の格子 %dx%dx%d\n",n[0],n[1],n[2]);}
