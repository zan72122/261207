#include "snowflake.h"
#include <numeric>
// ---- growth: a = attached, b = quasi-liquid boundary mass, c = ice, d = vapour. Hexagonal lattice in axial coordinates.
FlakeField growFlake(const FlakeSpec&sp){
  const int R=sp.R,N=2*R+3,C=R+1;auto id=[&](int q,int r){return (r+C)*N+(q+C);};auto hexd=[](int q,int r){return std::max(std::abs(q),std::max(std::abs(r),std::abs(q+r)));};
  std::vector<float> d(N*N,0),d2(N*N,0),b(N*N,0),c(N*N,0),k(N*N,0) /*1+attached neighbours, 0 when attached or outside*/;std::vector<uint8_t> a(N*N,0),nb(N*N,0),out(N*N,1),isB(N*N,0);const int O[6]={1,-1,N,-N,-N+1,N-1};
  float rho=sp.ph[0].rho;for(int r=-R;r<=R;r++)for(int q=-R;q<=R;q++)if(hexd(q,r)<=R){int i=id(q,r);d[i]=rho;out[i]=hexd(q,r)>=R-1;k[i]=1;}
  std::vector<int> bd,rim;for(int i=0;i<N*N;i++)if(out[i]&&k[i]>0)rim.push_back(i);int maxr=0;
  auto attach=[&](int i){a[i]=1;isB[i]=0;c[i]+=b[i];b[i]=0;d[i]=0;k[i]=0;int q=i%N-C,r=i/N-C;maxr=std::max(maxr,hexd(q,r));for(int o:O){int j=i+o;if(a[j]||out[j])continue;nb[j]++;k[j]=1+nb[j];if(!isB[j]){isB[j]=1;bd.push_back(j);}}};
  c[id(0,0)]=1;attach(id(0,0));size_t ph=0;int target=int(R*sp.fill);std::vector<int> add;
  for(int t=0;t<120000&&maxr<target;t++){while(ph+1<sp.ph.size()&&maxr>sp.ph[ph].until*target)ph++;const FlakePhase&P=sp.ph[ph];
    // slow drift of the far-field humidity between phases (as a falling crystal meets new air)
    rho+=(P.rho-rho)*.002f;for(int i:rim)d[i]=rho;
    #define ST(y) {const float*D=&d[(y)*N];const float*K=&k[(y)*N];float*E=&d2[(y)*N];for(int x=1;x<N-1;x++){float s=D[x-1]+D[x+1]+D[x-N]+D[x+N]+D[x-N+1]+D[x+N-1];E[x]=K[x]>0?(D[x]*K[x]+s)*(1.f/7.f):0.f;}}
    for(int y=1;y<N-1;y++)ST(y)
    d.swap(d2);add.clear();
    for(int i:bd)if(!a[i]){float v=d[i];b[i]+=(1-P.kappa)*v;c[i]+=P.kappa*v;d[i]=0;}
    size_t m=0;for(size_t j=0;j<bd.size();j++){int i=bd[j];if(a[i])continue;bd[m++]=i;int n=nb[i];bool at=false;if(n<=2)at=b[i]>=P.beta;else if(n==3){at=b[i]>=1;if(!at&&b[i]>=P.alpha){float s=d[i];for(int o:O)s+=d[i+o];at=s<P.theta;}}else at=true;if(at)add.push_back(i);}
    bd.resize(m);for(int i:add)attach(i);
    for(int i:bd)if(!a[i]){d[i]+=P.mu*b[i]+P.gamma*c[i];b[i]*=1-P.mu;c[i]*=1-P.gamma;}}
  // enforce exact D6 symmetry of the mass field (floating point drift) and normalise thickness
  std::vector<float> cs(N*N,0),as(N*N,0);for(int r=-R;r<=R;r++)for(int q=-R;q<=R;q++){if(hexd(q,r)>R)continue;float s=0,u=0;int Q=q,V=r;for(int f=0;f<2;f++){for(int e=0;e<6;e++){int nq=-V,nr=Q+V;Q=nq;V=nr;int i=id(Q,V);s+=a[i]?c[i]:0;u+=a[i];}std::swap(Q,V);}cs[id(q,r)]=s/12;as[id(q,r)]=u/12>.5f;}
  std::vector<float> v;for(int i=0;i<N*N;i++)if(as[i]>0)v.push_back(cs[i]);if(v.size()<10){printf("flake %s failed\n",sp.name.c_str());v.push_back(1);}std::sort(v.begin(),v.end());float lo=v[v.size()*2/100],hi=v[v.size()*97/100];
  // resample to a cartesian grid with a compact kernel: smooth outline, soft ridges
  FlakeField f;f.n=2*int(R*1.15f)+1;float rad=maxr+1.f;f.ext=1.06f;f.in.assign((size_t)f.n*f.n,0);f.th=f.in;f.radius=rad;
  pfor(f.n,[&](size_t y){for(int x=0;x<f.n;x++){float X=(x/float(f.n-1)*2-1)*f.ext*rad,Y=(y/float(f.n-1)*2-1)*f.ext*rad;float rr=Y/.8660254f,qq=X-rr*.5f;int q0=(int)std::floor(qq),r0=(int)std::floor(rr);float s=0,t=0,w=0,wt=0;for(int j=-1;j<=2;j++)for(int i=-1;i<=2;i++){int q=q0+i,r=r0+j;float px=q+r*.5f,py=r*.8660254f;float e2=(px-X)*(px-X)+(py-Y)*(py-Y);if(e2>2.6f)continue;float g=std::exp(-e2*1.25f);w+=g;if(hexd(q,r)>R)continue;int k2=id(q,r);s+=g*as[k2];if(as[k2]>0){wt+=g;t+=g*sat((cs[k2]-lo)/std::max(1e-6f,hi-lo));}}size_t o=y*f.n+x;f.in[o]=w>0?s/w:0;f.th[o]=wt>0?t/wt:0;}});
  return f;}
float FlakeField::sample(const std::vector<float>&v,float x,float y)const{float u=(x/ext*.5f+.5f)*(n-1),w=(y/ext*.5f+.5f)*(n-1);if(u<1||w<1||u>=n-2||w>=n-2)return 0;int i=u,j=w;float a=u-i,b=w-j;auto cub=[](float t,float*k){float t2=t*t,t3=t2*t;k[0]=(1-3*t+3*t2-t3)/6;k[1]=(4-6*t2+3*t3)/6;k[2]=(1+3*t+3*t2-3*t3)/6;k[3]=t3/6;};float A[4],B[4];cub(a,A);cub(b,B);float s=0;for(int q=0;q<4;q++){float r=0;for(int p=0;p<4;p++)r+=A[p]*v[(size_t)(j+q-1)*n+i+p-1];s+=r*B[q];}return s;}
Mesh flakeMesh(const FlakeField&f,float R,float T,float h){ // solid: |z| < H(x,y); bevelled rim, ridged faces
  auto H=[&](float x,float y){float in=f.sample(f.in,x/R,y/R);float e=sat((in-.46f)/.40f);float rim=std::sqrt(std::max(0.f,1-(1-e)*(1-e)));float th=f.sample(f.th,x/R,y/R)/std::max(.35f,in);float rel=.34f+.66f*std::pow(sat(th),.8f);return in<.46f?(in-.46f)*T*2.2f:.5f*T*rim*rel;};
  float g=R*1.05f;auto sdf=[&](vec3 p){return (std::fabs(p.z)-H(p.x,p.y))*.6f;};return meshSDF(sdf,{-g,-g,-.55f*T-2*h},{g,g,.55f*T+2*h},h,1.0f,true);}
const std::vector<FlakeSpec>& flakeSpecs(){static std::vector<FlakeSpec> S;if(!S.empty())return S;
  #include "flake_cast.inc"
  return S;}
