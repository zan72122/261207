// OIDN ラッパ（別プロセス）。入出力は生 float の .raw（ヘッダ: int32 w,h,c）。
// usage: denoise color.raw [albedo.raw normal.raw] out.raw [hdr=1]
#include <OpenImageDenoise/oidn.h>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <vector>
#include <string>
struct Img { int w=0,h=0,c=0; std::vector<float> d; };
static bool rd(const char* f, Img& m){ FILE* p=fopen(f,"rb"); if(!p) return false; int h[3]; if(fread(h,4,3,p)!=3) return false; m.w=h[0];m.h=h[1];m.c=h[2]; m.d.resize((size_t)m.w*m.h*m.c); size_t n=fread(m.d.data(),4,m.d.size(),p); fclose(p); return n==m.d.size(); }
static void wr(const char* f,const Img&m){ FILE* p=fopen(f,"wb"); int h[3]={m.w,m.h,m.c}; fwrite(h,4,3,p); fwrite(m.d.data(),4,m.d.size(),p); fclose(p);}    
int main(int a,char**v){
  if(a<3){fprintf(stderr,"usage\n");return 1;}
  Img c,al,no,out; if(!rd(v[1],c)){fprintf(stderr,"read fail\n");return 1;}
  bool aux = a>=5; const char* of = aux? v[4]:v[2];
  if(aux){ if(!rd(v[2],al)||!rd(v[3],no)){fprintf(stderr,"aux fail\n");return 1;} }
  OIDNDevice d=oidnNewDevice(OIDN_DEVICE_TYPE_CPU); oidnCommitDevice(d);
  out=c; size_t bytes=c.d.size()*4;
  auto mk=[&](Img&m){ OIDNBuffer b=oidnNewBuffer(d,m.d.size()*4); oidnWriteBuffer(b,0,m.d.size()*4,m.d.data()); return b; };
  OIDNBuffer bc=mk(c), bo=oidnNewBuffer(d,bytes), ba=nullptr,bn=nullptr;
  auto run=[&](OIDNFilter f){ oidnCommitFilter(f); oidnExecuteFilter(f); const char* e; if(oidnGetDeviceError(d,&e)!=OIDN_ERROR_NONE){fprintf(stderr,"oidn: %s\n",e);exit(2);} oidnReleaseFilter(f);};    
  if(aux){ ba=mk(al); bn=mk(no);
    for(int k=0;k<2;k++){ OIDNFilter f=oidnNewFilter(d,"RT"); const char* n=k?"normal":"albedo"; OIDNBuffer b=k?bn:ba; oidnSetFilterImage(f,n,b,OIDN_FORMAT_FLOAT3,c.w,c.h,0,0,0); oidnSetFilterImage(f,"output",b,OIDN_FORMAT_FLOAT3,c.w,c.h,0,0,0); run(f);} }
  OIDNFilter f=oidnNewFilter(d,"RT"); oidnSetFilterImage(f,"color",bc,OIDN_FORMAT_FLOAT3,c.w,c.h,0,0,0);
  if(aux){ oidnSetFilterImage(f,"albedo",ba,OIDN_FORMAT_FLOAT3,c.w,c.h,0,0,0); oidnSetFilterImage(f,"normal",bn,OIDN_FORMAT_FLOAT3,c.w,c.h,0,0,0); oidnSetFilterBool(f,"cleanAux",true);}    
  oidnSetFilterImage(f,"output",bo,OIDN_FORMAT_FLOAT3,c.w,c.h,0,0,0); oidnSetFilterBool(f,"hdr",true); run(f);
  oidnReadBuffer(bo,0,bytes,out.d.data()); wr(of,out); return 0; }
