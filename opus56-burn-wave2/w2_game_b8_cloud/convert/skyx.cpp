// 空: 原典の大気計算（単散乱＋多重散乱LUT）を太陽の高さごとに焼き、時刻を連続に動かせるようにする。巻雲は厚さの地図に焼く
#include "../src/volume/sky.h"
#include "../src/core/noise.h"
#include "../src/core/image.h"
#include "../src/core/color.h"
#include <immintrin.h>
#include <zlib.h>
int main(int c,char**v){std::string out=v[1];g_threads=4;const float EL[]={-14,-11,-8.5f,-6.5f,-5,-3.5f,-2.2f,-1,0,1,2,3.3f,4.8f,6.5f,8.4f,11,15,21,30,42,56};const int NE=sizeof(EL)/4,NA=48,NY=64;
  std::vector<uint16_t> H((size_t)NE*NA*NY*4);std::string js="{\"na\":48,\"ny\":64,\"el\":[";auto hf=[](float x){return(uint16_t)_cvtss_sh(x,0);};std::string sE="\"sun\":[",aC="\"amb\":[",dk="\"deck\":[";
  for(int e=0;e<NE;e++){Sky S;S.w=192;S.h=192;float a=radians(EL[e]);V3 sd(0,sinf(a),-cosf(a));S.build(sd,1);
    for(int y=0;y<NY;y++)for(int x=0;x<NA;x++){float q=(y+.5f)/NY*2-1,Y=q*fabsf(q),az=(float)x/(NA-1)*PI,s=sqrtf(1-Y*Y);V3 L=S.rad(V3(s*sinf(az),Y,-s*cosf(az)));size_t i=(((size_t)e*NY+y)*NA+x)*4;for(int k=0;k<3;k++)H[i+k]=hf(L[k]);H[i+3]=hf(1);}
    V3 sun=S.sunE(0);char z[200];snprintf(z,200,"%s%.2f",e?",":"",EL[e]);js+=z;snprintf(z,200,"%s[%.5f,%.5f,%.5f]",e?",":"",sun.x,sun.y,sun.z);sE+=z;
    // 雲海の面の明るさ → 6方向の環境光（太陽を -Z に置いた座標: +x,-x,+y,-y,+z(反太陽),-z(太陽側)）
    V3 up(0,0,0);const int N=1200;for(int i=0;i<N;i++){float yy=(i+.5f)/N,ph=i*2.399963f,s=sqrtf(1-yy*yy);up+=S.rad(V3(s*cosf(ph),yy,s*sinf(ph)))*(yy*2*PI/N);}V3 deck=(sun*std::max(0.f,.26f*smooth(-1.5f,3.f,EL[e])+.62f*sinf(std::max(0.f,a)))+up)*(.86f/PI);snprintf(z,200,"%s[%.5f,%.5f,%.5f]",e?",":"",deck.x,deck.y,deck.z);dk+=z;
    V3 ax[6]={{1,0,0},{-1,0,0},{0,1,0},{0,-1,0},{0,0,1},{0,0,-1}};aC+=e?",[":"[";for(int k=0;k<6;k++){V3 E(0,0,0);const int M=4000;for(int i=0;i<M;i++){float yy=1-2*(i+.5f)/M,ph=i*2.399963f,s=sqrtf(1-yy*yy);V3 d(s*cosf(ph),yy,s*sinf(ph));float w=dot(d,ax[k]);if(w<=0)continue;V3 L=d.y<-.03f?deck*(1.f+.35f*-d.z*std::max(0.f,1+d.y)):S.rad(d);E+=L*(w*4*PI/M);}snprintf(z,200,"%s%.5f,%.5f,%.5f",k?",":"",E.x,E.y,E.z);aC+=z;}aC+="]";
    fprintf(stderr,"el %.1f sun %.2f %.2f %.2f up %.2f %.2f %.2f deck %.2f %.2f %.2f\n",EL[e],sun.x,sun.y,sun.z,up.x,up.y,up.z,deck.x,deck.y,deck.z);}
  js+="],"+sE+"],"+dk+"],"+aC+"]}\n";FILE*f=fopen((out+"/sky.json").c_str(),"w");fputs(js.c_str(),f);fclose(f);std::vector<uint8_t> o(H.size()*2+4096);uLongf n=o.size();z_stream zs{};deflateInit2(&zs,9,Z_DEFLATED,-15,9,Z_DEFAULT_STRATEGY);zs.next_in=(Bytef*)H.data();zs.avail_in=H.size()*2;zs.next_out=o.data();zs.avail_out=n;deflate(&zs,Z_FINISH);f=fopen((out+"/sky.bin").c_str(),"wb");fwrite(o.data(),1,zs.total_out,f);fclose(f);
  const int W=2048,HH=320;std::vector<uint8_t> px((size_t)W*HH*3);uint32_t seed=1;parFor(HH,[&](int j){for(int i=0;i<W;i++){float vv=(HH-1-j+.5f)/HH;float y=std::max(vv*vv,.012f),az=(i+.5f)/W*TAU,s=sqrtf(1-y*y);V3 d(s*sinf(az),y,-s*cosf(az));float tau=0;for(int k=0;k<4;k++){float H=6400+k*260;float t=(-y+sqrtf(y*y+2*H/6.36e6f))*6.36e6f;float x=d.x*t,z=d.z*t;float ca=cosf(.6f),sa=sinf(.6f);float u=(x*ca+z*sa)/1000,v2=(-x*sa+z*ca)/1000;float wu=u+1.6f*gnoise2(u*.11f,v2*.11f,seed+71),wv=v2+1.6f*gnoise2(u*.11f+9,v2*.11f,seed+72);float n=fbm2(wu*.045f,wv*.30f,6,seed+73+k,.55f);float m=smooth(-.18f,.35f,gnoise2(wu*.028f,wv*.05f,seed+79));float cells=1-sat(std::fabs(gnoise2(wu*.55f,wv*.75f,seed+80)*1.9f));n=n*.8f+.16f*(cells-.5f)*m;float dn=smooth(.02f,.42f,n)*m;float path=std::min(260/y,3500.f);tau+=dn*path*.00034f;}float o=(1-expf(-tau))*smooth(.012f,.06f,vv*vv);for(int k=0;k<3;k++)px[((size_t)j*W+i)*3+k]=(uint8_t)clampf(sqrtf(o)*255,0,255);}},2);writePNG((out+"/cirrus.png").c_str(),W,HH,px);}
