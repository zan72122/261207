// 網目の間引き: decim in.bin out.bin target maxE maxL band
// in: u32 nv,nt / f32 p[3nv] n[3nv] w[nv] / u32 i[3nt]   out: u32 nk,nt / u32 keep[nk] / u32 i[3nt]
// 残すのは元の頂点だけなので、骨の重みや表情の差分などの値はそのまま引き継げる
#include "common.h"
std::string OUT="build";
int main(int c,char**v){FILE*f=fopen(v[1],"rb");uint32_t h[2];if(fread(h,4,2,f)!=2)return 1;Mesh m;m.p.resize(h[0]);m.n.resize(h[0]);m.i.resize(h[1]*3);std::vector<float> w(h[0]),t(h[0]*3);size_t r=fread(t.data(),4,h[0]*3,f);for(uint32_t i=0;i<h[0];i++)m.p[i]=V3(t[i*3],t[i*3+1],t[i*3+2]);r+=fread(t.data(),4,h[0]*3,f);for(uint32_t i=0;i<h[0];i++)m.n[i]=V3(t[i*3],t[i*3+1],t[i*3+2]);r+=fread(w.data(),4,h[0],f);r+=fread(m.i.data(),4,h[1]*3,f);fclose(f);
 auto k=decimate(m,atoi(v[3]),atof(v[4]),atof(v[5]),atoi(v[6]),&w,3.f);f=fopen(v[2],"wb");h[0]=k.size();h[1]=m.i.size()/3;fwrite(h,4,2,f);fwrite(k.data(),4,k.size(),f);fwrite(m.i.data(),4,m.i.size(),f);fclose(f);printf("%u v %u t\n",h[0],h[1]);}
