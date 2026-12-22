#include "volume.h"
#include "geom.h"
vec3 rainbowReflect(float u){ // even OKLCH lightness across the hues so that no band jumps forward; yellow slightly lighter, violet slightly deeper as in the eye
  static const float K[8][3]={{.755f,.158f,13},{.820f,.142f,50},{.892f,.130f,92},{.870f,.128f,150},{.830f,.115f,196},{.755f,.125f,242},{.690f,.140f,284},{.710f,.150f,322}};float x=sat(u)*7;int i=std::min(6,(int)x);float t=x-i;float L=mix(K[i][0],K[i+1][0],t),C=mix(K[i][1],K[i+1][1],t),h=mix(K[i][2],K[i+1][2],t);return oklch(L,C,h);}
vec3 cloudReflect(float u){static const float K[8][3]={{.890f,.118f,2},{.920f,.098f,40},{.955f,.075f,82},{.940f,.066f,165},{.922f,.072f,208},{.902f,.080f,248},{.865f,.112f,295},{.880f,.112f,330}};float x=sat(u)*7;int i=std::min(6,(int)x);float t=x-i;if(i==2){vec3 a=oklch(K[2][0],K[2][1],K[2][2]),b=oklch(K[3][0],K[3][1],K[3][2]);return mix(a,b,t);}return oklch(mix(K[i][0],K[i+1][0],t),mix(K[i][1],K[i+1][1],t),mix(K[i][2],K[i+1][2],t));}
vec3 albedoFromReflect(vec3 A){vec3 r;for(int i=0;i<3;i++){float a=clampf(A[i],.02f,.99f);r[i]=1-std::exp(-5.09406f*a+2.61188f*a*a-4.31805f*a*a*a);}return r;}
void VolGrid::finish(vec3 sun){
  for(int i=0;i<256;i++){lutR[i]=pal?cloudReflect(i/255.f):rainbowReflect(i/255.f);lut[i]=albedoFromReflect(lutR[i]);}
  mx=(nx-1+M-1)/M;my=(ny-1+M-1)/M;mz=(nz-1+M-1)/M;mj.assign((size_t)mx*my*mz,0);
  pfor(mz,[&](size_t c){for(int b=0;b<my;b++)for(int a=0;a<mx;a++){int m=0;for(int k=c*M;k<=std::min(nz-1,(int)c*M+M);k++)for(int j=b*M;j<=std::min(ny-1,b*M+M);j++){const uint8_t*D=&d[id(a*M,j,k)];int n=std::min(nx-1,a*M+M)-a*M;for(int i=0;i<=n;i++)m=std::max(m,(int)D[i]);}mj[((size_t)c*my+b)*mx+a]=m;}});
  sh=2*h;sx=nx/2+2;sy=ny/2+2;sz=nz/2+2;tau.assign((size_t)sx*sy*sz,0);
  pfor(sz,[&](size_t k){for(int j=0;j<sy;j++)for(int i=0;i<sx;i++){vec3 p=lo+vec3(i,j,k)*sh;float T=0;dda(p,sun,0,1e9f,[&](float a,float b,int m){if(!m)return false;float st=1.6f*h;int n=std::max(1,(int)((b-a)/st));float dt=(b-a)/n;for(int q=0;q<n;q++)T+=dens(p+sun*(a+(q+.5f)*dt))*dt;return T*smax>40;});tau[((size_t)k*sy+j)*sx+i]=T*smax;}});
  size_t nzv=0;for(auto x:d)nzv+=x>0;printf("volume %-8s %dx%dx%d  %.1f%% filled\n",name.c_str(),nx,ny,nz,100.*nzv/d.size());}
static std::string vn(const std::string&k){char b[64];snprintf(b,64,"_d%.2f.vol",gDetail);return gCache+"/"+k+b;}
bool loadVol(const std::string&k,VolGrid&v){FILE*f=fopen(vn(k).c_str(),"rb");if(!f)return false;int n[4];bool ok=fread(n,4,4,f)==4&&fread(&v.lo,12,1,f)==1&&fread(&v.h,4,1,f)==1&&fread(&v.smax,4,1,f)==1&&fread(&v.g,4,1,f)==1;if(ok){v.nx=n[0];v.ny=n[1];v.nz=n[2];size_t N=(size_t)n[0]*n[1]*n[2];v.d.resize(N);ok=fread(v.d.data(),1,N,f)==N;if(ok&&n[3]){v.hue.resize(N);v.amt.resize(N);ok=fread(v.hue.data(),1,N,f)==N&&fread(v.amt.data(),1,N,f)==N;}}v.name=k;fclose(f);return ok;}
void saveVol(const std::string&k,const VolGrid&v){FILE*f=fopen(vn(k).c_str(),"wb");if(!f)return;int n[4]={v.nx,v.ny,v.nz,v.amt.empty()?0:1};fwrite(n,4,4,f);fwrite(&v.lo,12,1,f);fwrite(&v.h,4,1,f);fwrite(&v.smax,4,1,f);fwrite(&v.g,4,1,f);fwrite(v.d.data(),1,v.d.size(),f);if(n[3]){fwrite(v.hue.data(),1,v.hue.size(),f);fwrite(v.amt.data(),1,v.amt.size(),f);}fclose(f);}
