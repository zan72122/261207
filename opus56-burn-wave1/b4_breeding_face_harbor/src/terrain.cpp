// terrain.cpp — the shared ground: harbour basin, quays, terraced hill, castle headland, fjord, eroded alpine mountains.
// amplifier: fractal uplift -> hydraulic droplet erosion + thermal creep on a 16 km grid, blended into a 1 m near grid.
#include "world.h"
#include "amp.h"
static float ss(float a,float b,float x){return smooth(a,b,x);}
static float headland(float x,float z){float c=.94f,s=.34f;float dx=x-275,dz=z+250;float u=(dx*c+dz*s)/118,v=(-dx*s+dz*c)/195;float k=std::sqrt(u*u+v*v);float n=.10f*noise(vec3(x*.018f,1,z*.018f))+.05f*noise(vec3(x*.06f,4,z*.06f));return (1-k+n)*118;}
static float farShore(float x,float z){float dx=x-100,dz=z+100;float r=std::sqrt(dx*dx+dz*dz),a=std::atan2(dz,dx)*180/PI;/*0=east,90=south*/float gate=ss(62,30,std::fabs(a-47));/*the fjord mouth where the low sun comes in*/float R=1450+380*noise(vec3(a*.045f,7,0))+150*noise(vec3(a*.16f,9,1));return r-R-gate*5200;}
float Terrain::shore(float x,float z){float dW=5.5f-std::max(0.f,z-200)*.8f-x,dN=-165-std::max(0.f,x-215)*.7f-z;float d=std::max(dW,dN);d=smax(d,headland(x,z),14);return std::max(d,farShore(x,z));}
static float nearH(float x,float z){
  float s=Terrain::shore(x,z);float dW=5.5f-std::max(0.f,z-200)*.8f-x,dN=-165-std::max(0.f,x-215)*.7f-z,dH=headland(x,z);
  if(s<0)return SEA-std::min(14.f,.6f+.35f*-s);
  float tW=dW-33,tN=dN-24;float town=0;{float a=std::max(0.f,tW),b=std::max(0.f,tN);float A=.20f*a+.00025f*a*a,B=.245f*b+.00012f*b*b;town=smax(A,B,9);town+=ss(10,60,std::max(a,b))*(2.6f*noise(vec3(x*.021f,2,z*.021f))+.8f*noise(vec3(x*.07f,5,z*.07f)));town=std::max(0.f,town);}
  // terraces under the old town: soft steps every 5.5 m so that rows of houses can sit on benches
  if(tN>0&&x>-230&&x<330){float msk=ss(-215,-150,x)*ss(320,230,x);float st=5.5f,f=town/st+.35f*noise(vec3(x*.012f,6,z*.012f)),i=std::floor(f),r=f-i;float t=i+ss(.45f,1.f,r);town=mix(town,t*st,.62f*msk*ss(0,30,tN)*ss(330,210,tN));}
  float hd=0;if(dH>0){hd=50*ss(0,95,dH)+7*ss(0,14,dH);hd+=44*std::exp(-(sqr((x-258)/62)+sqr((z+318)/62)));hd*=1+.20f*noise(vec3(x*.024f,3,z*.024f));{float w=ss(6,40,dH);float rd=1-std::fabs(noise(vec3(x*.030f,3.3f,z*.030f)+vec3(.6f*noise(vec3(x*.05f,1,z*.05f)))))*2;float r2=1-std::fabs(noise(vec3(x*.075f,6.3f,z*.075f)))*2;hd+=w*(13*(rd-.45f)+5.5f*(r2-.45f)+2.2f*noise(vec3(x*.2f,8,z*.2f)));float st=8.5f,f=hd/st+.5f*noise(vec3(x*.04f,2,z*.04f)),i=std::floor(f),q=f-i;hd=mix(hd,(i+ss(.30f,.92f,q)-.5f*noise(vec3(x*.04f,2,z*.04f)))*st,.55f*w);}float r=length(vec2(x-258,z+318));{float rr=r+9*noise(vec3(x*.05f,11,z*.05f));hd=mix(hd,92.f+1.2f*noise(vec3(x*.08f,1,z*.08f)),ss(82,40,rr));}
    float rv=length(vec2((x-196)/1.f,(z+196)/1.6f));hd=mix(hd,5+.12f*std::max(0.f,x-180),.85f*ss(60,28,rv));}
  float h=std::max(dW>0||dN>0?town:-1e9f,hd);
  float ch=length(vec2(x-70,z+332));h=mix(h,41.f,ss(40,26,ch));
  if(std::max(dW,dN)>0&&std::max(tW,tN)<=0&&hd<.6f)h=-.35f; // quay apron: the zones lay paving at y=0 over it
  if(std::max(dW,dN)<=0)h=std::min(h,SEA+.9f+dH*1.15f); // natural rocky shore of the headland
  return h;}
static float mountains(float x,float z){ // uplift before erosion
  float s=Terrain::shore(x,z);float dx=x-60,dz=z+140;float r=std::sqrt(dx*dx+dz*dz);float a=std::atan2(dz,dx)*180/PI;float gate=ss(75,35,std::fabs(a-47));
  if(s<0)return SEA-std::min(160.f,.35f*-s);
  float in=std::min(s,4000.f);float up=ss(560,3900,r)*ss(0,1500,in);float w1=noise(vec3(x*.00033f+3,1.5f,z*.00033f)),w2=noise(vec3(x*.00033f,9.5f,z*.00033f+7));vec3 q(x*.00042f+w1*.55f,.3f,z*.00042f+w2*.55f);
  float rg=0,amp=.55f,f=1,pr=1;for(int o=0;o<8;o++){float n=1-std::fabs(noise(q*f+vec3(o*13.1f,o*3.f,o*7.7f)));n*=n;rg+=n*amp*pr;pr=sat(n*1.4f);f*=2.08f;amp*=.5f;}
  float h=up*(200+2150*std::pow(sat(rg-.14f),1.45f));h*=1-.80f*gate;h+=ss(0,600,in)*70*(1+noise(vec3(x*.002f,4,z*.002f)));h+=ss(0,40,in)*6;return h;}
void erodeHydraulic(std::vector<float>&g,int n,int drops,uint32_t seed){ // classic droplet erosion (inertia/capacity/deposition) with a 3-cell brush
  Rng r(seed);const int R=2;struct B{int dx,dz;float w;};std::vector<B> br;float ws=0;for(int j=-R;j<=R;j++)for(int i=-R;i<=R;i++){float w=std::max(0.f,R+.6f-std::sqrt(float(i*i+j*j)));if(w>0){br.push_back({i,j,w});ws+=w;}}for(auto&b:br)b.w/=ws;
  auto H=[&](float x,float z,vec2&gr){int i=x,j=z;float u=x-i,v=z-j;float a=g[j*n+i],b=g[j*n+i+1],c=g[(j+1)*n+i],d=g[(j+1)*n+i+1];gr={(b-a)*(1-v)+(d-c)*v,(c-a)*(1-u)+(d-b)*u};return a*(1-u)*(1-v)+b*u*(1-v)+c*(1-u)*v+d*u*v;};
  for(int k=0;k<drops;k++){float x=r.f(4,n-6),z=r.f(4,n-6);float dx=0,dz=0,sp=1,wa=1,sed=0;vec2 gr;float h=H(x,z,gr);if(h<2)continue;
    for(int t=0;t<72;t++){int i=x,j=z;float u=x-i,v=z-j;dx=dx*.06f-gr.x*.94f;dz=dz*.06f-gr.y*.94f;float l=std::sqrt(dx*dx+dz*dz);if(l<1e-6f)break;dx/=l;dz/=l;x+=dx;z+=dz;if(x<4||z<4||x>n-6||z>n-6)break;vec2 g2;float h2=H(x,z,g2),dh=h2-h;
      float cap=std::max(-dh,.08f)*sp*wa*3.2f;if(sed>cap||dh>0){float dep=dh>0?std::min(dh,sed):(sed-cap)*.28f;sed-=dep;g[j*n+i]+=dep*(1-u)*(1-v);g[j*n+i+1]+=dep*u*(1-v);g[(j+1)*n+i]+=dep*(1-u)*v;g[(j+1)*n+i+1]+=dep*u*v;}
      else{float er=std::min((cap-sed)*.30f,-dh);for(auto&b:br)g[(j+b.dz)*n+i+b.dx]-=er*b.w;sed+=er;}
      sp=std::sqrt(std::max(.01f,sp*sp-dh*.35f));wa*=.985f;h=h2;gr=g2;if(h<0)break;}}}
void erodeThermal(std::vector<float>&g,int n,float cell,float talusDeg,int it){float T=std::tan(talusDeg*PI/180)*cell;std::vector<float> d(g.size());for(int k=0;k<it;k++){std::fill(d.begin(),d.end(),0.f);for(int j=1;j<n-1;j++)for(int i=1;i<n-1;i++){float h=g[j*n+i];const int o[4]={-1,1,-n,n};float mx=0;int b=-1;for(int q=0;q<4;q++){float e=h-g[j*n+i+o[q]];if(e>mx){mx=e;b=q;}}if(b>=0&&mx>T){float m=(mx-T)*.25f;d[j*n+i]-=m;d[j*n+i+o[b]]+=m;}}for(size_t i=0;i<g.size();i++)g[i]+=d[i];}}
static float bil(const std::vector<float>&g,int n,float x0,float z0,float d,float x,float z){float u=clampf((x-x0)/d,0,n-1.001f),v=clampf((z-z0)/d,0,n-1.001f);int i=u,j=v;float a=u-i,b=v-j;return mix(mix(g[j*n+i],g[j*n+i+1],a),mix(g[(j+1)*n+i],g[(j+1)*n+i+1],a),b);}
void Terrain::build(){N=1536;D=10.7f;X0=-N*D*.5f+60;Z0=-N*D*.5f-500;n=1500;d=1;x0=-620;z0=-900;
  std::string fn=gCache+"/terrain_v9.bin";if(FILE*f=fopen(fn.c_str(),"rb")){G.resize((size_t)N*N);g.resize((size_t)n*n);bool ok=fread(G.data(),4,G.size(),f)==G.size()&&fread(g.data(),4,g.size(),f)==g.size();fclose(f);if(ok)return;}
  G.assign((size_t)N*N,0);pfor(N,[&](size_t j){for(int i=0;i<N;i++)G[j*N+i]=mountains(X0+i*D,Z0+j*D);});erodeHydraulic(G,N,1300000,7);erodeThermal(G,N,D,47,14);
  pfor(N,[&](size_t j){for(int i=0;i<N;i++){float x=X0+i*D,z=Z0+j*D;float s=shore(x,z);if(s<0)G[j*N+i]=std::min(G[j*N+i],SEA-1.f);else G[j*N+i]=std::max(G[j*N+i],SEA+.8f+std::min(6.f,s*.2f));}});
  g.assign((size_t)n*n,0);pfor(n,[&](size_t j){for(int i=0;i<n;i++){float x=x0+i*d,z=z0+j*d;float a=nearH(x,z);float r=length(vec2((x-110)/1.f,(z+190)/1.f));float w=ss(400,640,r);float far=bil(G,N,X0,Z0,D,x,z);float s=shore(x,z);g[j*n+i]=s<0?a:mix(a,far+ss(.1f,.6f,w)*2.2f*fbm(vec3(x*.03f,2,z*.03f),4),w);}});
  if(FILE*f=fopen(fn.c_str(),"wb")){fwrite(G.data(),4,G.size(),f);fwrite(g.data(),4,g.size(),f);fclose(f);}}
float Terrain::h(float x,float z)const{float ex=std::min(x-x0,x0+(n-1)*d-x),ez=std::min(z-z0,z0+(n-1)*d-z);float e=std::min(ex,ez);if(e>0){float a=bil(g,n,x0,z0,d,x,z);if(e>60)return a;return mix(bil(G,N,X0,Z0,D,x,z),a,e/60);}return bil(G,N,X0,Z0,D,x,z);}
vec3 Terrain::nrm(float x,float z,float e)const{return normalize(vec3(h(x-e,z)-h(x+e,z),2*e,h(x,z-e)-h(x,z+e)));}

void buildTerrainMeshes(World&W){auto&T=W.T;int mt=W.K.terrain();
  auto grid=[&](float ax,float az,float bx,float bz,float c,std::function<bool(float,float)> skip,float sink){Mesh m;int nx=std::ceil((bx-ax)/c),nz=std::ceil((bz-az)/c);std::vector<uint8_t> use((size_t)nx*nz,1);std::vector<int> id((size_t)(nx+1)*(nz+1),-1);
    std::vector<float> hh((size_t)(nx+1)*(nz+1));pfor(nz+1,[&](size_t j){for(int i=0;i<=nx;i++)hh[j*(nx+1)+i]=T.h(ax+i*c,az+j*c);});
    for(int j=0;j<nz;j++)for(int i=0;i<nx;i++){float x=ax+(i+.5f)*c,z=az+(j+.5f)*c;bool sk=skip&&skip(x,z);float hm=std::max(std::max(hh[j*(nx+1)+i],hh[j*(nx+1)+i+1]),std::max(hh[(j+1)*(nx+1)+i],hh[(j+1)*(nx+1)+i+1]));if(hm<SEA-4)sk=true;if(sk)use[j*nx+i]=0;}
    auto v=[&](int i,int j){int&q=id[(size_t)j*(nx+1)+i];if(q<0){q=m.P.size();float y=hh[(size_t)j*(nx+1)+i]-sink;m.P.push_back({ax+i*c,y,az+j*c});m.N.push_back(T.nrm(ax+i*c,az+j*c,c));}return q;};
    for(int j=0;j<nz;j++)for(int i=0;i<nx;i++)if(use[(size_t)j*nx+i]){uint32_t a=v(i,j),b=v(i+1,j),e=v(i+1,j+1),f=v(i,j+1);m.F.push_back({a,f,e});m.F.push_back({a,e,b});}
    return m;};
  float ax=-300,az=-640,bx=560,bz=300;W.S.add(grid(ax,az,bx,bz,1,nullptr,0),mt);
  float cx=-620,cz=-900,dx=880,dz=600;W.S.add(grid(cx,cz,dx,dz,3,[=](float x,float z){return x>ax+4&&x<bx-4&&z>az+4&&z<bz-4;},.25f),mt);
  float D=T.D,X1=T.X0+(T.N-1)*D,Z1=T.Z0+(T.N-1)*D;W.S.add(grid(T.X0,T.Z0,X1,Z1,D,[=](float x,float z){return x>cx+14&&x<dx-14&&z>cz+14&&z<dz-14;},1.2f),mt);
  Mesh s;const float c0=64;int n=36;for(int j=0;j<=n;j++)for(int i=0;i<=n;i++)s.P.push_back({(i-n/2)*c0,SEA,(j-n/2)*c0-100});for(int j=0;j<n;j++)for(int i=0;i<n;i++){float x=(i-n/2+.5f)*c0,z=(j-n/2+.5f)*c0-100;bool wet=false;for(int q=-2;q<=2&&!wet;q++)for(int p=-2;p<=2;p++)if(Terrain::shore(x+p*18,z+q*18)<4){wet=true;break;}if(wet)s.quad(j*(n+1)+i,(j+1)*(n+1)+i,(j+1)*(n+1)+i+1,j*(n+1)+i+1);}
  float e=c0*n/2,R=26000;uint32_t o=s.P.size();for(vec2 q:{vec2(-e,-e),vec2(e,-e),vec2(e,e),vec2(-e,e)})s.P.push_back({q.x,SEA,q.y-100});for(vec2 q:{vec2(-R,-R),vec2(R,-R),vec2(R,R),vec2(-R,R)})s.P.push_back({q.x,SEA,q.y-100});for(uint32_t k=0;k<4;k++){uint32_t k1=(k+1)%4;s.quad(o+k1,o+k,o+4+k,o+4+k1);}
  s.N.assign(s.P.size(),vec3(0,1,0));W.S.add(std::move(s),W.K.water());}
