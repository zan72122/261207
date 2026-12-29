// 雲海: 原典の雲の場(符号つき距離 D)をそのまま3段の3次元格子に写す。細かい瘤は原典と同じ瘤ノイズを実行時に重ねる
#include "../src/render/render.h"
#include "../src/kit.h"
#include "game_path.h"
#include <zlib.h>
#include <sys/stat.h>
#include <chrono>
static std::vector<uint8_t> defl(const std::vector<uint8_t>&b){std::vector<uint8_t> o(compressBound(b.size()));z_stream z{};deflateInit2(&z,9,Z_DEFLATED,-15,9,Z_DEFAULT_STRATEGY);z.next_in=(Bytef*)b.data();z.avail_in=b.size();z.next_out=o.data();z.avail_out=o.size();deflate(&z,Z_FINISH);o.resize(z.total_out);deflateEnd(&z);return o;}
static void wf(const std::string&p,const std::vector<uint8_t>&b){FILE*f=fopen(p.c_str(),"wb");fwrite(b.data(),1,b.size(),f);fclose(f);}
int main(int c,char**v){auto T0=std::chrono::steady_clock::now();auto el=[&]{return std::chrono::duration<double>(std::chrono::steady_clock::now()-T0).count();};g_threads=4;std::string cache=v[1],out=v[2];mkdir(out.c_str(),0755);World W;W.build(1,cache);Sky sky;sky.build(W.sunDir,1);CloudField C;C.build(W,sky,cache,false);C.hasWake=false;C.puffs.clear();fprintf(stderr,"[field] %.1f\n",el());
  struct Gd{const char*n;int nx,ny,nz;V3 lo,ce;float fp,q;bool b16;};Gd gs[3]={{"c0",180,52,212,{-820,-190,-1230},{8,5,8},7.f,1/16.f,true},{"c1",384,44,384,{-24*191.5f,-200,-24*191.5f},{24,15,24},13.f,1,false},{"c2",384,44,384,{-72*191.5f,-220,-72*191.5f},{72,48,72},30.f,3,false}};
  std::string js="{\"grids\":[";for(int g=0;g<3;g++){Gd&k=gs[g];size_t n=(size_t)k.nx*k.ny*k.nz;std::vector<float> d(n);parFor(k.nz,[&](int z){for(int y=0;y<k.ny;y++)for(int x=0;x<k.nx;x++){V3 p(k.lo.x+x*k.ce.x,k.lo.y+y*k.ce.y,k.lo.z+z*k.ce.z);float sk;d[((size_t)z*k.ny+y)*k.nx+x]=C.D(p,k.fp,sk);}});
    std::vector<uint8_t> b;if(k.b16){std::vector<uint8_t> lo(n),hi(n);int pr=0;for(size_t i=0;i<n;i++){if(i%k.nx==0)pr=i>=(size_t)k.nx?(int)lrintf(clampf(d[i-k.nx],-90,60)/k.q):0;int q=(int)lrintf(clampf(d[i],-90,60)/k.q);int e=q-pr;pr=q;uint16_t z=(uint16_t)((e<<1)^(e>>31));lo[i]=z&255;hi[i]=z>>8;}b=lo;b.insert(b.end(),hi.begin(),hi.end());}
    else{b.resize(n);std::vector<uint8_t> q(n);for(size_t i=0;i<n;i++)q[i]=(uint8_t)clampf(lrintf(d[i]/k.q)+150,0,255);for(size_t i=0;i<n;i++){int p=i%k.nx?q[i-1]:(i>=(size_t)k.nx?q[i-k.nx]:0);int e=(int8_t)(q[i]-p);b[i]=(uint8_t)((e<<1)^(e>>7));}}
    auto o=defl(b);wf(out+"/"+k.n+".bin",o);char z[400];snprintf(z,400,"%s{\"f\":\"%s.bin\",\"n\":[%d,%d,%d],\"lo\":[%.2f,%.2f,%.2f],\"ce\":[%.2f,%.2f,%.2f],\"q\":%.5f,\"b16\":%d,\"raw\":%zu}",g?",":"",k.n,k.nx,k.ny,k.nz,k.lo.x,k.lo.y,k.lo.z,k.ce.x,k.ce.y,k.ce.z,k.q,(int)k.b16,b.size());js+=z;printf("%s raw %.2fMB -> %.2fMB  %.1fs\n",k.n,b.size()*1e-6,o.size()*1e-6,el());}
  // 瘤ノイズ(原典の表をそのまま) 128^3
  {const auto&n=C.bil;std::vector<uint8_t> b(n.d.size());for(size_t i=0;i<b.size();i++){int p=i%n.n?n.d[i-1]:(i>=(size_t)n.n?n.d[i-n.n]:0);int e=(int8_t)(n.d[i]-p);b[i]=(uint8_t)((e<<1)^(e>>7));}auto o=defl(b);wf(out+"/bil.bin",o);printf("bil n=%d %.2fMB\n",n.n,o.size()*1e-6);js+="],\"bil\":"+std::to_string(n.n)+"}\n";}
  FILE*f=fopen((out+"/cloud.json").c_str(),"w");fputs(js.c_str(),f);fclose(f);
  // 検査: 線路の上に雲がかぶっていないか
  {Spline L=gameLoop(W);std::string s;for(float a=0;a<L.length();a+=60){V3 p=L.at(a)+V3(0,3,0);float sk;char z[64];snprintf(z,64,"%.0f:%.0f ",a,C.D(p,3,sk));s+=z;}printf("D along loop: %s\n",s.c_str());}fprintf(stderr,"done %.1f\n",el());}
