// contact sheet of grown crystals (2-D relief preview): flake_sheet out.png
#include "../src/snowflake.h"
#include <chrono>
void writePNG(const std::string&fn,int w,int h,const std::vector<uint8_t>&rgb);
int main(int c,char**v){auto&S=flakeSpecs();int n=S.size(),W=8,H=(n+W-1)/W,Z=230;std::vector<uint8_t> im((size_t)W*Z*H*Z*3,30);auto t0=std::chrono::steady_clock::now();pfor(n,[&](size_t k){FlakeField f=growFlake(S[k]);int ox=(k%W)*Z,oy=(k/W)*Z;for(int y=0;y<Z;y++)for(int x=0;x<Z;x++){float X=(x+.5f)/Z*2.1f-1.05f,Y=(y+.5f)/Z*2.1f-1.05f;float in=f.sample(f.in,X,Y),th=f.sample(f.th,X,Y)/std::max(.35f,in),e=.008f;float gx=(f.sample(f.th,X+e,Y)-f.sample(f.th,X-e,Y)),gy=(f.sample(f.th,X,Y+e)-f.sample(f.th,X,Y-e));float s=smooth(.35f,.6f,in);float L=.28f+s*(.22f+.38f*sat(th)+.3f*(gx+gy));vec3 q=oklch(sat(L),.05f,240);uint8_t*o=&im[((size_t)(oy+y)*W*Z+ox+x)*3];for(int j=0;j<3;j++)o[j]=lin2srgb(q[j])*255;}});
  printf("%d flakes %.1fs\n",n,std::chrono::duration<double>(std::chrono::steady_clock::now()-t0).count());writePNG(c>1?v[1]:"wip/flakes.png",W*Z,H*Z,im);}
