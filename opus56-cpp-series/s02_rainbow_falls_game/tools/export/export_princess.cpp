// export_princess.cpp — turns the path-traced princess of ../../s02_rainbow_falls into real-time assets.
// Everything is taken from the still's own builders (body, gown, hair strands, diadem), moved back into the rest pose of the
// MakeHuman CC0 rig, reduced, painted with the still's own OKLCH materials and written as one small binary for three.js.
#include "world.h"
#include "human.h"
#include "dressdata.h"
#include <map>
#include <set>
#include <algorithm>
static Mesh sweepLow(const std::vector<vec3>&p,const std::function<vec2(float,float)>&f,int nu,int nv,bool c=false,vec3 u=vec3(0,1,0),bool k=true){return sweep(p,f,std::max(c?14:6,nu/6),std::min(nv,5),c,u,k);}
static Mesh gridLow(int nu,int nv,const std::function<vec3(float,float)>&f,bool w=false){return gridMesh(std::max(w?6:3,nu/4),std::max(3,nv/4),f,w);}
static Mesh latheLow(const std::vector<vec2>&p,int n){return lathe(p,std::min(n,40));}
#define sweep sweepLow
#define gridMesh gridLow
#include "ornaments.cpp"
#include "flora.cpp"
#undef sweep
#undef gridMesh
#include "princess.cpp"
#include <embree4/rtcore.h>
const vec3 SUN_DIR=normalize(vec3(-.71f,.37f,.6f));
// colour of the gown along its length (same keys as dress.cpp)
static vec3 gownCol(float v){static const float K[5][4]={{0,.735f,.135f,2},{.30f,.780f,.115f,350},{.58f,.800f,.095f,318},{.80f,.850f,.075f,262},{1.f,.900f,.070f,200}};v=sat(v);int i=0;while(i<3&&v>K[i+1][0])i++;float t=(v-K[i][0])/(K[i+1][0]-K[i][0]);t=t*t*(3-2*t);float h0=K[i][3],h1=K[i+1][3];if(h1-h0>180)h1-=360;if(h0-h1>180)h1+=360;return oklch(mix(K[i][1],K[i+1][1],t),mix(K[i][2],K[i+1][2],t),mix(h0,h1,t));}
// ---------------------------------------------------------------- output container
struct Out{std::string js="{";std::vector<uint8_t> bin;bool first=true;
  void key(const std::string&k){if(!first)js+=",";first=false;js+="\""+k+"\":";}
  std::string blob(const void*p,size_t n){while(bin.size()&3)bin.push_back(0);size_t o=bin.size();bin.insert(bin.end(),(const uint8_t*)p,(const uint8_t*)p+n);return "["+std::to_string(o)+","+std::to_string(n)+"]";}
  void write(const char*fn){js+="}";while(js.size()&3)js+=" ";FILE*f=fopen(fn,"wb");uint32_t n=js.size();fwrite(&n,4,1,f);fwrite(js.data(),1,n,f);fwrite(bin.data(),1,bin.size(),f);fclose(f);printf("wrote %s json %u bin %zu\n",fn,n,bin.size());}} out;
static std::string F3(vec3 v){char b[96];snprintf(b,96,"[%.5f,%.5f,%.5f]",v.x,v.y,v.z);return b;}
// ---------------------------------------------------------------- reduced skeleton
static std::vector<int> RB,mapB; // reduced bone list (indices into H.B), H bone -> reduced index
static bool keep(const std::string&n){for(const char*p:{"spine","neck0","head","clavicle","shoulder01","upperarm","lowerarm","wrist","metacarpal","finger"})if(n.rfind(p,0)==0)return true;return false;}
static void reduceRig(Human&H){mapB.assign(H.B.size(),0);RB.clear();for(size_t i=0;i<H.B.size();i++){int k=i;while(k>=0&&!keep(H.B[k].name))k=H.B[k].parent;if(k==(int)i){mapB[i]=RB.size();RB.push_back(i);}else mapB[i]=k<0?-1:mapB[k];}
  for(auto&m:mapB)if(m<0)m=0;}
using W4=std::array<std::pair<int,float>,4>;
static W4 top4(const std::vector<float>&w){std::vector<std::pair<float,int>> s;for(size_t i=0;i<w.size();i++)if(w[i]>1e-4f)s.push_back({w[i],(int)i});std::sort(s.rbegin(),s.rend());W4 r;float t=0;for(int k=0;k<4;k++){r[k]={0,0.f};if(k<(int)s.size()){r[k]={s[k].second,s[k].first};t+=s[k].first;}}for(auto&e:r)e.second/=std::max(t,1e-6f);return r;}
static Xf blend(const W4&w){Human&H=princess().H;Xf r;r.c0=r.c1=r.c2=r.t=vec3(0);for(auto&e:w){Xf g=H.world*H.B[RB[e.first]].G;r.c0+=g.c0*e.second;r.c1+=g.c1*e.second;r.c2+=g.c2*e.second;r.t+=g.t*e.second;}return r;}
struct RMesh{std::vector<vec3> P,N;std::vector<vec3> C;std::vector<float> AO;std::vector<vec2> UV;std::vector<vec4> T;std::vector<vec2> MR;std::vector<W4> W;std::vector<std::array<uint32_t,3>> F;std::vector<std::pair<std::string,std::vector<vec3>>> morph;};
static void toRest(vec3 p,vec3 n,const W4&w,vec3&rp,vec3&rn){Xf I=xfInv(blend(w));rp=I.pt(p);rn=normalize(I.vec(n));}
static void emitMesh(const std::string&name,RMesh&m){size_t n=m.P.size();vec3 lo(1e9f),hi(-1e9f);for(auto&p:m.P){lo=vmin(lo,p);hi=vmax(hi,p);}vec3 e=vmax(hi-lo,vec3(1e-6f));
  std::vector<uint16_t> q;q.reserve(n*4);for(auto&p:m.P){vec3 t=(p-lo)/e;q.push_back(t.x*65535+.5f);q.push_back(t.y*65535+.5f);q.push_back(t.z*65535+.5f);q.push_back(0);}
  auto s8=[](float v){return (int8_t)clampf(std::round(v*127),-127,127);};std::vector<int8_t> nn;for(auto&v:m.N){nn.push_back(s8(v.x));nn.push_back(s8(v.y));nn.push_back(s8(v.z));nn.push_back(0);}
  out.key(name);std::string j="{\"n\":"+std::to_string(n)+",\"lo\":"+F3(lo*.1f)+",\"ext\":"+F3(e*.1f)+",\"pos\":"+out.blob(q.data(),q.size()*2)+",\"nor\":"+out.blob(nn.data(),nn.size());
  if(m.C.size()){std::vector<uint8_t> c;for(size_t i=0;i<n;i++){for(int k=0;k<3;k++)c.push_back((uint8_t)clampf(lin2srgb(m.C[i][k])*255+.5f,0,255));c.push_back((uint8_t)clampf((m.AO.size()?m.AO[i]:1)*255+.5f,0,255));}j+=",\"col\":"+out.blob(c.data(),c.size());}
  if(m.UV.size()){std::vector<uint16_t> c;for(auto&u:m.UV){c.push_back(clampf(u.x,0,1)*65535+.5f);c.push_back(clampf(u.y,0,1)*65535+.5f);}j+=",\"uv\":"+out.blob(c.data(),c.size()*2);}
  if(m.T.size()){std::vector<int8_t> c;for(auto&u:m.T){c.push_back(s8(u.x));c.push_back(s8(u.y));c.push_back(s8(u.z));c.push_back(s8(u.w));}j+=",\"tan\":"+out.blob(c.data(),c.size());}
  if(m.MR.size()){std::vector<uint8_t> c;for(auto&u:m.MR){c.push_back(clampf(u.x,0,1)*255+.5f);c.push_back(clampf(u.y,0,1)*255+.5f);c.push_back(0);c.push_back(0);}j+=",\"mr\":"+out.blob(c.data(),c.size());}
  if(m.W.size()){std::vector<uint8_t> a,b;for(auto&w:m.W){int s=0,big=0;uint8_t v[4];for(int k=0;k<4;k++){a.push_back(w[k].first);v[k]=(uint8_t)std::round(w[k].second*255);s+=v[k];if(v[k]>v[big])big=k;}v[big]+=255-s;for(int k=0;k<4;k++)b.push_back(v[k]);}j+=",\"si\":"+out.blob(a.data(),a.size())+",\"sw\":"+out.blob(b.data(),b.size());}
  if(n<65536){std::vector<uint16_t> f;for(auto&t:m.F)for(int k=0;k<3;k++)f.push_back(t[k]);j+=",\"idx\":"+out.blob(f.data(),f.size()*2)+",\"i16\":1";}else j+=",\"idx\":"+out.blob(m.F.data(),m.F.size()*12)+",\"i16\":0";
  j+=",\"tris\":"+std::to_string(m.F.size());
  if(m.morph.size()){j+=",\"morph\":{";bool fi=true;for(auto&mo:m.morph){float mx=1e-6f;for(auto&d:mo.second)mx=std::max(mx,maxc(vabs(d)));std::vector<uint32_t> id;std::vector<int16_t> v;for(size_t i=0;i<n;i++){vec3 d=mo.second[i];if(maxc(vabs(d))<mx*.002f)continue;id.push_back(i);for(int k=0;k<3;k++)v.push_back((int16_t)std::round(d[k]/mx*32767));}
      if(!fi)j+=",";fi=false;j+="\""+mo.first+"\":{\"s\":"+std::to_string(mx*.1f)+",\"id\":"+out.blob(id.data(),id.size()*4)+",\"d\":"+out.blob(v.data(),v.size()*2)+"}";printf("  morph %s: %zu verts, max %.4f dm\n",mo.first.c_str(),id.size(),mx);}j+="}";}
  j+="}";out.js+=j;printf("%-8s %zu verts %zu tris\n",name.c_str(),n,m.F.size());}
// ---------------------------------------------------------------- skin
static vec2 faceUV(vec3 Q){float th=std::atan2(Q.x,Q.z-.25f);return {.5f+th/(2*PI),(Q.y-5.55f)/2.55f};}
struct SkinOut{Mesh m;std::shared_ptr<SkinData> sd;std::vector<W4> W;std::vector<char> head;std::vector<std::vector<vec3>> D;}; // D: morph deltas in rest space
static SkinOut skinAt(int lv,int faceLv,const std::vector<std::vector<vec3>>&morphs){Human&H=princess().H;PolyMesh pm;FVar fv;int nb=RB.size(),nm=morphs.size();pm.P=H.W;int NC=3+nb+nm*3;pm.V.assign(NC,std::vector<float>(H.P.size(),0));
  for(size_t i=0;i<H.P.size();i++){for(int c=0;c<3;c++)pm.V[c][i]=H.P[i][c];float t=0;for(auto&e:H.wt[i])t+=e.second;for(auto&e:H.wt[i])pm.V[3+mapB[e.first]][i]+=e.second/std::max(t,1e-6f);if(t<=0)pm.V[3+mapB[H.b("head")]][i]=1;for(int m=0;m<nm;m++)for(int c=0;c<3;c++)pm.V[3+nb+m*3+c][i]=morphs[m][i][c];}
  int body=H.gid["body"];std::vector<char> armB(H.B.size(),0);for(size_t i=0;i<H.B.size();i++){int k=i;while(k>=0){if(H.B[k].name.rfind("upperarm01",0)==0){armB[i]=1;break;}k=H.B[k].parent;}}
  auto armW=[&](uint32_t v){float a=0,w=0;for(auto&e:H.wt[v]){w+=e.second;if(armB[e.first])a+=e.second;}return w>0?a/w:0.f;};
  for(auto&f:H.F)if(f.grp==body){float a=0;vec3 c(0);for(auto v:f.v){c+=H.P[v]/float(f.v.size());a+=armW(v)/f.v.size();}if(a<.45f&&c.y<topLine(c)-.30f)continue;if(a<.45f&&c.y<4.9f&&c.z<.0f&&c.y<topLine(c)-.2f)continue;pm.F.push_back(f.v);std::vector<vec2> u;for(auto t:f.t)u.push_back(H.VT[t]);fv.uv.push_back(u);}
  for(int l=0;l<lv;l++)pm=catmullClarkFV(pm,fv);
  auto inFace=[&](const PolyMesh&q,const std::vector<uint32_t>&f,float m){vec3 c(0);for(auto v:f)c+=vec3(q.V[0][v],q.V[1][v],q.V[2][v])*.25f;return c.z>.62f-m&&c.y>6.02f-m&&c.y<7.02f+m&&std::fabs(c.x)<.66f+m;};
  auto inEye=[&](const PolyMesh&q,const std::vector<uint32_t>&f,float m){vec3 c(0);for(auto v:f)c+=vec3(q.V[0][v],q.V[1][v],q.V[2][v])*.25f;if(c.y<5.8f||c.z<.5f)return false;const LidLine&L=lidLine(c.x>0?0:1);return std::fabs(std::fabs(c.x)-std::fabs(L.up[64].x))<.25f+m&&c.y>L.up[60].y-.15f-m&&c.y<L.up[60].y+.13f+m;};
  struct Part{PolyMesh pm;FVar fv;std::vector<char> use;};std::vector<Part> parts;parts.push_back({pm,fv,std::vector<char>(pm.F.size(),1)});
  auto refine=[&](int from,auto&&in,float collar,int el){Part&A=parts[from];PolyMesh ep;FVar efv;std::vector<char> core;std::vector<int> re(A.pm.P.size(),-1);ep.V.assign(NC,{});for(size_t f=0;f<A.pm.F.size();f++){bool i0=A.use[f]&&in(A.pm,A.pm.F[f],0.f);if(!in(A.pm,A.pm.F[f],collar))continue;if(i0)A.use[f]=0;std::vector<uint32_t> q;for(auto v:A.pm.F[f]){if(re[v]<0){re[v]=ep.P.size();ep.P.push_back(A.pm.P[v]);for(int c=0;c<NC;c++)ep.V[c].push_back(A.pm.V[c][v]);}q.push_back(re[v]);}ep.F.push_back(q);efv.uv.push_back(A.fv.uv[f]);core.push_back(i0);}
    for(int l=0;l<el;l++)ep=catmullClarkFV(ep,efv);int mul=1<<(2*el);std::vector<char> c2(ep.F.size());for(size_t f=0;f<c2.size();f++)c2[f]=core[f/mul];parts.push_back({ep,efv,c2});};
  if(faceLv>0){refine(0,inFace,.22f,faceLv);refine(1,inEye,.09f,1);}
  SkinOut o;o.sd=std::make_shared<SkinData>();o.D.resize(nm);auto sd=o.sd;std::map<std::array<int,3>,uint32_t> weld;
  for(size_t pi=0;pi<parts.size();pi++){auto&A=parts[pi];auto&q=A.pm;bool fine=pi>0||faceLv<=0;std::vector<vec3> LC(q.P.size(),vec3(9,0,9));Mesh tm=triangulate(q);std::vector<vec3> P2=q.P;for(size_t i=0;i<q.P.size();i++){vec3 Q(q.V[0][i],q.V[1][i],q.V[2][i]);if(Q.y>5.8f&&Q.z>.5f){vec3 lc=lidCoord(Q);LC[i]=lc;if(fine)P2[i]+=tm.N[i]*(lidRelief(lc)*.1f);}}q.P=P2;std::vector<vec3> N=triangulate(q).N;
    std::vector<vec4> M(q.P.size());for(size_t f=0;f<q.F.size();f++)for(size_t k=0;k<4;k++){vec2 u=A.fv.uv[f][k];vec4&m=M[q.F[f][k]];m.x=std::max(m.x,sampleMask(H.mLips,u));m.y=std::max(m.y,sampleMask(H.mNails,u));m.z=std::max(m.z,sampleMask(H.mLids,u));m.w=std::max(m.w,sampleMask(H.mEars,u));}
    std::vector<int> re(q.P.size(),-1);for(size_t f=0;f<q.F.size();f++){if(!A.use[f])continue;std::array<uint32_t,4> id;for(int k=0;k<4;k++){uint32_t v=q.F[f][k];int&r=re[v];if(r<0){r=o.m.P.size();o.m.P.push_back(q.P[v]);o.m.N.push_back(N[v]);sd->Q.push_back(vec3(q.V[0][v],q.V[1][v],q.V[2][v]));sd->M.push_back(M[v]);sd->L.push_back(LC[v]);std::vector<float> w(nb);for(int b=0;b<nb;b++)w[b]=q.V[3+b][v];o.W.push_back(top4(w));for(int m=0;m<nm;m++)o.D[m].push_back(vec3(q.V[3+nb+m*3][v],q.V[3+nb+m*3+1][v],q.V[3+nb+m*3+2][v]));}id[k]=r;}
      o.m.quad(id[0],id[1],id[2],id[3]);}}
  sd->F=o.m.F;return o;}
// ---------------------------------------------------------------- hair: strands -> locks
using Strand=std::vector<vec3>;
static std::vector<std::pair<Strand,float>> strands(const Curves&c,int stride){std::vector<std::pair<Strand,float>> r;Strand s;float tone=0;int cnt=0;auto flush=[&]{if(s.size()>3&&(cnt++%stride)==0)r.push_back({s,tone});s.clear();};for(size_t i=0;i<c.I.size();i++){uint32_t a=c.I[i];if(i==0||a!=c.I[i-1]+1){flush();s.push_back(c.P[a+1].xyz());tone=c.A[i].w;}s.push_back(c.P[a+2].xyz());}flush();return r;}
static Strand resampleS(const Strand&p,int n){std::vector<float> d={0};for(size_t i=1;i<p.size();i++)d.push_back(d.back()+length(p[i]-p[i-1]));Strand r;for(int i=0;i<n;i++){float s=d.back()*i/(n-1);int k=std::upper_bound(d.begin(),d.end(),s)-d.begin()-1;k=std::clamp(k,0,(int)d.size()-2);r.push_back(mix(p[k],p[k+1],(s-d[k])/std::max(1e-9f,d[k+1]-d[k])));}return r;}
static float lenS(const Strand&p){float l=0;for(size_t i=1;i<p.size();i++)l+=length(p[i]-p[i-1]);return l;}
static W4 hairW(vec3 pw){static Xf I=xfInv(princess().H.world*princess().H.B[princess().H.b("head")].G);Human&H=princess().H;vec3 q=I.pt(pw);float k=smooth(6.0f,4.9f,q.y);W4 w;for(auto&e:w)e={0,0.f};w[0]={mapB[H.b("head")],1-k};w[1]={mapB[H.b("spine01")],k};return w;}
static void lock(RMesh&o,const std::vector<const Strand*>&st,int seg,int sides,float tone,float sigma,float rmin,float rmax,float tipTaper,float seed){
  std::vector<vec3> C(seg),T(seg),A(seg),B(seg);for(int i=0;i<seg;i++){vec3 s(0);for(auto*p:st)s+=(*p)[i];C[i]=s/float(st.size());}
  for(int i=0;i<seg;i++)T[i]=normalize(C[std::min(seg-1,i+1)]-C[std::max(0,i-1)]);Frame f(T[0]);A[0]=f.t;for(int i=1;i<seg;i++)A[i]=normalize(A[i-1]-T[i]*dot(A[i-1],T[i]));for(int i=0;i<seg;i++)B[i]=cross(T[i],A[i]);
  std::vector<vec3> cov(seg);for(int i=0;i<seg;i++){float xx=0,xy=0,yy=0;for(auto*p:st){vec3 d=(*p)[i]-C[i];float x=dot(d,A[i]),y=dot(d,B[i]);xx+=x*x;xy+=x*y;yy+=y*y;}float n=st.size();cov[i]={xx/n,xy/n,yy/n};}
  for(int it=0;it<2;it++){auto q=cov;for(int i=1;i+1<seg;i++)cov[i]=(q[i-1]+q[i]*2+q[i+1])*.25f;}
  uint32_t b=o.P.size();vec3 c0=mix(oklch(.47f,.078f,55),oklch(.80f,.098f,78),sat(tone));
  for(int i=0;i<seg;i++){float t=i/float(seg-1);float tp=t>1-tipTaper?std::sqrt(std::max(0.f,(1-t)/tipTaper)):1;vec3 q=cov[i]+vec3(rmin*rmin*.3f,0,rmin*rmin*.3f);float det=q.x*q.z-q.y*q.y;
    for(int j=0;j<=sides;j++){float a=2*PI*j/sides;vec2 d(std::cos(a),std::sin(a));float iv=(q.z*d.x*d.x-2*q.y*d.x*d.y+q.x*d.y*d.y)/std::max(det,1e-16f);float r=clampf(sigma/std::sqrt(iv),rmin,rmax)*tp+.0002f;vec3 p=C[i]+(A[i]*d.x+B[i]*d.y)*r;o.P.push_back(p);vec3 c=mix(oklch(.44f,.070f,55),c0,smooth(0.f,.14f,t));c=mix(c,oklch(.83f,.088f,82),.35f*smooth(.55f,1.f,t));o.C.push_back(c);o.UV.push_back({j/float(sides),t});o.T.push_back(vec4(T[i],seed*2-1));o.N.push_back(A[i]*d.x+B[i]*d.y);}}
  int U=sides+1;for(int i=0;i+1<seg;i++)for(int j=0;j<sides;j++){uint32_t v=b+i*U+j;o.F.push_back({v,v+1,v+1+U});o.F.push_back({v,v+1+U,v+U});}
  // true normals
  for(int i=0;i<seg;i++)for(int j=0;j<=sides;j++){auto P=[&](int a,int c){return o.P[b+std::clamp(a,0,seg-1)*U+((c%sides)+sides)%sides];};vec3 du=P(i,j+1)-P(i,j-1),dv=P(i+1,j)-P(i-1,j);vec3 n=cross(du,dv);float l=length(n);if(l>1e-12f){n=n/l;if(dot(n,o.N[b+i*U+j])<0)n=-n;o.N[b+i*U+j]=n;}}}
static void clusterHair(RMesh&o,const std::vector<std::pair<Strand,float>>&src,int K,int seg,int sides,float sigma,float rmin,float rmax,float tip,uint32_t seed){
  std::vector<Strand> S;std::vector<float> tone;for(auto&s:src){Strand q=resampleS(s.first,seg);bool ok=true;for(int i=0;i<seg;i++){if(!(std::fabs(q[i].x)<4.f&&std::fabs(q[i].y)<20.f&&std::fabs(q[i].z)<20.f)||(i&&length(q[i]-q[i-1])>.9f))ok=false;}if(!ok){printf("  skipped a stray strand\n");continue;}S.push_back(q);tone.push_back(s.second);}int n=S.size();if(!n)return;K=std::min(K,n);Rng r(seed);std::vector<Strand> C;std::vector<float> dd(n,1e9f);int cur=r.i(n);
  auto D=[&](const Strand&a,const Strand&b){float d=0;for(int i=0;i<seg;i+=2)d+=length2(a[i]-b[i]);return d;};
  for(int k=0;k<K;k++){C.push_back(S[cur]);pfor(n,[&](size_t i){dd[i]=std::min(dd[i],D(S[i],C[k]));},256);float tot=0;for(auto d:dd)tot+=d;float x=r.f()*tot;cur=n-1;for(int i=0;i<n;i++){x-=dd[i];if(x<=0){cur=i;break;}}}
  std::vector<int> as(n);for(int it=0;it<14;it++){pfor(n,[&](size_t i){float b=1e9f;for(int k=0;k<K;k++){float d=D(S[i],C[k]);if(d<b){b=d;as[i]=k;}}},64);std::vector<int> cn(K,0);std::vector<Strand> N(K,Strand(seg,vec3(0)));for(int i=0;i<n;i++){cn[as[i]]++;for(int j=0;j<seg;j++)N[as[i]][j]+=S[i][j];}for(int k=0;k<K;k++)if(cn[k])for(int j=0;j<seg;j++)C[k][j]=N[k][j]/float(cn[k]);}
  std::vector<std::vector<const Strand*>> g(K);std::vector<float> tn(K,0);for(int i=0;i<n;i++){g[as[i]].push_back(&S[i]);tn[as[i]]+=tone[i];}int used=0;for(int k=0;k<K;k++)if(g[k].size()>=3){lock(o,g[k],seg,sides,tn[k]/g[k].size(),sigma,rmin,rmax,tip,r.f());used++;}printf("  %d locks from %d strands\n",used,n);}
static void restAll(RMesh&o,const std::function<W4(vec3)>&wf,size_t from=0){o.W.resize(o.P.size());for(size_t i=from;i<o.P.size();i++){o.W[i]=wf(o.P[i]);Xf I=xfInv(blend(o.W[i]));o.P[i]=I.pt(o.P[i]);o.N[i]=normalize(I.vec(o.N[i]));if(o.T.size()){vec3 t=normalize(I.vec(o.T[i].xyz()));o.T[i]=vec4(t,o.T[i].w);}}}
int main(int argc,char**argv){std::string dst=argc>1?argv[1]:"princess.bin",png=argc>2?argv[2]:"face.ppm";gDetail=.5f;gData=argc>3?argv[3]:"data";gCache=argc>4?argv[4]:"cache";
  Princess&P=princess();Human&H=P.H;reduceRig(H);printf("bones %zu -> %zu\n",H.B.size(),RB.size());
  World w;buildMaterials(w);
  // --- skeleton
  {out.key("bones");std::string j="[";for(size_t i=0;i<RB.size();i++){auto&b=H.B[RB[i]];int k=b.parent;while(k>=0&&!keep(H.B[k].name))k=H.B[k].parent;j+=(i?",":"")+std::string("{\"n\":\"")+b.name+"\",\"p\":"+std::to_string(k<0?-1:mapB[k])+",\"h\":"+F3(b.h*.1f)+",\"t\":"+F3(b.t*.1f)+"}";}out.js+=j+"]";
   // the still's own pose (hands forming a cup), as rotation matrices in rest axes
   out.key("cup");j="[";for(size_t i=0;i<RB.size();i++){Xf g=H.B[RB[i]].G;char b[300];snprintf(b,300,"%s[%.4f,%.4f,%.4f,%.4f,%.4f,%.4f,%.4f,%.4f,%.4f]",i?",":"",g.c0.x,g.c0.y,g.c0.z,g.c1.x,g.c1.y,g.c1.z,g.c2.x,g.c2.y,g.c2.z);j+=b;}out.js+=j+"]";
   float ymin=1e9f;for(auto i:H.joint["body"])ymin=std::min(ymin,H.P[i].y);out.key("foot");out.js+=std::to_string(ymin*.1f);
   Xf wi=xfInv(H.world);vec3 c=wi.pt(handCup().c);out.key("cupPos");out.js+=F3(c*.1f);out.key("cupR");out.js+=std::to_string(handCup().r);
   out.key("eyes");j="[";for(int e=0;e<2;e++){const char*g=e?"helper-r-eye":"helper-l-eye";vec3 lo(1e9f),hi(-1e9f);for(auto&f:H.F)if(f.grp==H.gid[g])for(auto v:f.v){lo=vmin(lo,H.P[v]);hi=vmax(hi,H.P[v]);}j+=(e?",":"")+F3((lo+hi)*.05f);}out.js+=j+"]";out.key("eyeR");out.js+=std::to_string(P.eyeR);}
  // --- expression targets (deltas on the base mesh, rest space)
  auto tgt=[&](std::vector<std::pair<const char*,float>> l){std::vector<vec3> save=H.P;auto ut=H.usedTargets;std::vector<vec3> d(H.P.size());for(auto&e:l)H.target(e.first,e.second);for(size_t i=0;i<d.size();i++)d[i]=H.P[i]-save[i];H.P=save;H.usedTargets=ut;return d;};
  std::vector<std::string> mn={"blink","lookUp","smile","joy","brow"};
  std::vector<std::vector<vec3>> mo={tgt({{"face/eyeBlinkLeft",1.f},{"face/eyeBlinkRight",1.f}}),tgt({{"face/eyeLookDownLeft",-.34f},{"face/eyeLookDownRight",-.34f},{"face/eyeWideLeft",-.10f},{"face/eyeWideRight",-.10f}}),tgt({{"face/mouthSmileLeft",.45f},{"face/mouthSmileRight",.45f},{"face/cheekSquintLeft",.35f},{"face/cheekSquintRight",.35f}}),tgt({{"face/jawOpen",.30f},{"face/mouthSmileLeft",.55f},{"face/mouthSmileRight",.55f},{"face/mouthUpperUpLeft",.25f},{"face/mouthUpperUpRight",.25f}}),tgt({{"face/browInnerUp",.7f},{"face/browOuterUpLeft",.6f},{"face/browOuterUpRight",.6f}})};
  // --- the still's builders
  buildDress(w);size_t gD=w.s.geos.size();size_t iD=w.s.insts.size();buildOrnaments(w);size_t gO=w.s.geos.size();buildHair(w);size_t gH=w.s.geos.size();buildLashes(w);
  // --- hair
  RMesh hair;{std::vector<Curves*> C;for(size_t i=gO;i<gH;i++)if(w.s.geos[i]->type==1)C.push_back(&w.s.geos[i]->cur);printf("hair sets %zu\n",C.size());// main, braids, front locks, wisps, crown layer
    clusterHair(hair,strands(*C[0],5),560,36,5,1.55f,.0011f,.0105f,.30f,3);
    {auto b=strands(*C[1],6);int per=b.size()/6;for(int k=0;k<6;k++){std::vector<Strand> s;for(int i=0;i<per;i++)s.push_back(resampleS(b[k*per+i].first,84));std::vector<const Strand*> p;for(auto&q:s)p.push_back(&q);lock(hair,p,90,7,.5f,1.9f,.0012f,.012f,.03f,.2f+.1f*k);}}
    clusterHair(hair,strands(*C[2],2),150,38,5,1.60f,.0010f,.0080f,.30f,4);
    clusterHair(hair,strands(*C[4],3),110,12,5,1.8f,.0014f,.0110f,.12f,6);
    {auto f=strands(*C[0],97);std::vector<std::pair<Strand,float>> g;for(auto&s:f)if(lenS(s.first)>.2f&&g.size()<170)g.push_back(s);for(auto&s:g){Strand q=resampleS(s.first,10);std::vector<const Strand*> p={&q};lock(hair,p,10,3,sat(s.second+.15f),1.f,.00045f,.0005f,.5f,.5f);}}
    restAll(hair,hairW);}
  // --- body surface
  SkinOut sk=skinAt(1,1,mo);int mat;buildSkinMat(w,sk.sd,mat);
  std::vector<vec3> bp=sk.m.P;auto nearW=[&](vec3 p){std::vector<std::pair<float,int>> best;for(size_t i=0;i<bp.size();i++){float d=length2(bp[i]-p);if(best.size()<5||d<best.back().first){best.push_back({d,(int)i});std::sort(best.begin(),best.end());if(best.size()>5)best.pop_back();}}std::vector<float> ww(RB.size(),0);for(auto&b:best){float k=1/(b.first+1e-5f);for(auto&e:sk.W[b.second])ww[e.first]+=e.second*k;}return top4(ww);};
  // torso weights for the gown come from the full posed body
  std::vector<vec3> hp;std::vector<int> hi;for(size_t i=0;i<H.P.size();i++)if(H.P[i].y>-1&&H.P[i].y<6&&H.wt[i].size()){hp.push_back(H.W[i]);hi.push_back(i);}
  auto bodyW=[&](vec3 p,bool noArm){std::vector<std::pair<float,int>> best;for(size_t i=0;i<hp.size();i++){float d=length2(hp[i]-p);if(best.size()<6||d<best.back().first){best.push_back({d,hi[i]});std::sort(best.begin(),best.end());if(best.size()>6)best.pop_back();}}std::vector<float> ww(RB.size(),0);for(auto&b:best){float k=1/(b.first+2e-5f);for(auto&e:H.wt[b.second]){int m=mapB[e.first];const std::string&n=H.B[RB[m]].name;if(noArm&&(n.rfind("upperarm",0)==0||n.rfind("shoulder",0)==0||n.rfind("clavicle",0)==0))m=mapB[H.b("spine01")];ww[m]+=e.second*k;}}return top4(ww);};
  auto armRigid=[&](bool L){W4 r;for(auto&e:r)e={0,0.f};r[0]={mapB[H.b(L?"upperarm01.L":"upperarm01.R")],1.f};return r;};
  RMesh gown;{const Mesh&b=gDress.bodice;std::vector<int> re(b.P.size(),-1);for(auto&f:b.F){std::array<uint32_t,3> t;for(int k=0;k<3;k++){int&r=re[f[k]];if(r<0){r=gown.P.size();gown.P.push_back(b.P[f[k]]);gown.N.push_back(b.N[f[k]]);gown.C.push_back(oklch(.735f,.130f,2));gown.UV.push_back({0,0});}t[k]=r;}gown.F.push_back(t);}size_t nb=gown.P.size();printf("bodice %zu\n",nb);
    std::vector<W4> W(nb);pfor(nb,[&](size_t i){W[i]=bodyW(gown.P[i],true);},64);gown.W=W;for(size_t i=0;i<nb;i++){vec3 p,n;toRest(gown.P[i],gown.N[i],W[i],p,n);gown.P[i]=p;gown.N[i]=n;}
    int si=0;for(auto&s:gDress.sleeves){int U=0;while(U<(int)s.UV.size()&&s.UV[U].y==0)U++;int V=s.P.size()/U;int su=4,sv=std::max(1,(V-1)/30);W4 aw=armRigid(si==0);Xf I=xfInv(blend(aw));uint32_t o=gown.P.size();int nu=(U-1)/su,nv=(V-1)/sv;printf("sleeve %d x %d -> %d x %d\n",U,V,nu,nv);for(int j=0;j<=nv;j++)for(int i=0;i<=nu;i++){int k=std::min(V-1,j*sv)*U+std::min(U-1,i*su);gown.P.push_back(I.pt(s.P[k]));gown.N.push_back(normalize(I.vec(s.N[k])));float v=j/float(nv);gown.C.push_back(gownCol(v*.62f));gown.UV.push_back({i/float(nu),v});gown.W.push_back(aw);}for(int j=0;j<nv;j++)for(int i=0;i<nu;i++){uint32_t a=o+j*(nu+1)+i;gown.F.push_back({a,a+1,a+nu+2});gown.F.push_back({a,a+nu+2,a+nu+1});}si++;}}
  // waist line in rest space of spine05 (the skirt itself is simulated in the game)
  {std::vector<vec3> wl;float by=1e9f;for(auto&l:gDress.loops){vec3 c(0);for(auto&p:l)c+=p/float(l.size());if(c.y<by){by=c.y;wl=l;}}std::vector<vec3> rs;int n=96;{auto cl=wl;cl.push_back(wl[0]);rs=resampleS(cl,n+1);}auto&q=rs;std::string j="[";for(int i=0;i<n;i++){W4 ww=bodyW(q[i],true);vec3 p,nn;toRest(q[i],vec3(0,1,0),ww,p,nn);j+=(i?",":"")+F3(p*.1f);}out.key("waist");out.js+=j+"]";}
  // --- ornaments: everything the still puts on her above the waist
  RMesh orn;{Scene&S=w.s;float cut=gDress.botY+.006f;std::vector<std::vector<vec3>> slP;for(auto&s:gDress.sleeves){std::vector<vec3> v;for(size_t i=0;i<s.P.size();i+=7)v.push_back(s.P[i]);slP.push_back(v);}
    Xf hI=xfInv(H.world*H.B[H.b("head")].G);std::vector<vec3> bs;for(size_t i=0;i<gDress.bodice.P.size();i+=5)bs.push_back(gDress.bodice.P[i]);
    auto owner=[&](vec3 p)->W4{vec3 q=hI.pt(p);if(q.y>5.95f){W4 r;for(auto&e:r)e={0,0.f};r[0]={mapB[H.b("head")],1.f};return r;}float d0=1e9f,d1=1e9f,db=1e9f;for(auto&v:slP[0])d0=std::min(d0,length2(v-p));for(auto&v:slP[1])d1=std::min(d1,length2(v-p));for(auto&v:bs)db=std::min(db,length2(v-p));if(std::min(d0,d1)<db&&std::min(d0,d1)<sqr(.012f))return armRigid(d0<d1);return bodyW(p,true);};
    std::map<std::string,int> cnt;auto add=[&](const Geo&g,const Xf&x,vec4 ia){const Material&m=S.mats[g.mat];static const std::set<std::string> ok={"silkblossom","petal","leaf","stamen","gold","silver","diadem gem","gem","crystal","pearl","piping"};if(!ok.count(m.name))return;
      vec2 mr=m.name=="gold"?vec2(1,.24f):m.name=="silver"?vec2(1,.2f):m.name=="diadem gem"||m.name=="gem"?vec2(.5f,.06f):m.name=="crystal"?vec2(.5f,.05f):m.name=="pearl"?vec2(0,.22f):vec2(0,.55f);
      if(g.type==2){for(auto&s:g.sph.P){vec3 c=x.pt(s.xyz());float r=s.w*length(x.c0);if(c.y<cut||r<.00085f)continue;W4 ow=owner(c);Xf I=xfInv(blend(ow));uint32_t o=orn.P.size();if(r<.0020f){static const vec3 O[6]={{1,0,0},{-1,0,0},{0,1,0},{0,-1,0},{0,0,1},{0,0,-1}};static const int G[8][3]={{2,4,0},{2,0,5},{2,5,1},{2,1,4},{3,0,4},{3,5,0},{3,1,5},{3,4,1}};for(auto&v:O){orn.P.push_back(I.pt(c+v*r*1.15f));orn.N.push_back(normalize(I.vec(v)));orn.C.push_back(oklch(.92f,.028f,20));orn.MR.push_back(mr);orn.W.push_back(ow);}for(auto&f:G)orn.F.push_back({o+f[0],o+f[1],o+f[2]});cnt["pearl"]+=8;continue;}static const float t=.5257f,u=.8507f;vec3 V[12]={{-t,u,0},{t,u,0},{-t,-u,0},{t,-u,0},{0,-t,u},{0,t,u},{0,-t,-u},{0,t,-u},{u,0,-t},{u,0,t},{-u,0,-t},{-u,0,t}};static const int F[20][3]={{0,11,5},{0,5,1},{0,1,7},{0,7,10},{0,10,11},{1,5,9},{5,11,4},{11,10,2},{10,7,6},{7,1,8},{3,9,4},{3,4,2},{3,2,6},{3,6,8},{3,8,9},{4,9,5},{2,4,11},{6,2,10},{8,6,7},{9,8,1}};for(auto&v:V){orn.P.push_back(I.pt(c+v*r*1.05f));orn.N.push_back(normalize(I.vec(v)));orn.C.push_back(oklch(.92f,.028f,20));orn.MR.push_back(mr);orn.W.push_back(ow);}for(auto&f:F)orn.F.push_back({o+f[0],o+f[1],o+f[2]});cnt["pearl"]+=20;}return;}
      if(g.type!=0)return;const Mesh&M=g.mesh;vec3 c(0);for(auto&p:M.P)c+=x.pt(p)/float(M.P.size());if(c.y<cut)return;W4 ow=owner(c);bool big=m.name=="gold"||m.name=="silver"||m.name=="piping";if(m.name=="piping"&&c.y<gDress.midY)return;Xf I=xfInv(blend(ow));uint32_t o=orn.P.size();vec3 gemC(1);if(m.medium>=0){vec3 sa=S.media[m.medium].sigA;float d=m.name=="diadem gem"?.0055f:m.name=="gem"?.009f:.01f;gemC={std::exp(-sa.x*d),std::exp(-sa.y*d),std::exp(-sa.z*d)};}
      vec3 cc=vec3(0);for(size_t i=0;i<M.P.size();i++){vec3 p=x.pt(M.P[i]),n=normalize(x.nrm(M.N[i]));Hit h;h.p=p;h.po=M.P[i];h.ns=h.ng=n;h.wo=n;h.uv=i<M.UV.size()?M.UV[i]:vec2(.5f,.5f);h.ia=ia;h.A=i<M.A.size()?M.A[i]:vec4();h.T=vec3(1,0,0);h.bary=vec3(1,0,0);h.pix=.01f;h.prim=0;Surf s;vec3 col;if(m.kind==MK::DIELECTRIC)col=gemC;else{m.eval(h,s);col=vmin(s.base*(m.name=="petal"||m.name=="leaf"||m.name=="silkblossom"?1.25f:1.f),vec3(.95f));}(void)cc;
        W4 vw=ow;Xf vi=I;if(big&&length(p-c)>.02f){vw=owner(p);vi=xfInv(blend(vw));}orn.P.push_back(vi.pt(p));orn.N.push_back(normalize(vi.vec(n)));orn.C.push_back(col);orn.MR.push_back(mr);orn.W.push_back(vw);}
      for(auto f:M.F)orn.F.push_back({f[0]+o,f[1]+o,f[2]+o});cnt[m.name]+=M.F.size();};
    for(size_t i=gD;i<gO;i++)add(*S.geos[i],Xf(),vec4());for(size_t i=0;i<S.insts.size();i++)for(auto&g:S.objs[S.insts[i].obj].g)add(*g,S.insts[i].x,S.insts[i].a);for(auto&c:cnt)printf("  orn %s %d tris\n",c.first.c_str(),c.second);}
  // --- lashes: 3-sided tapered tubes that follow the lids
  RMesh lash;std::vector<std::vector<vec3>> lashD(mn.size());{Curves*L=nullptr;for(size_t i=gH;i<w.s.geos.size();i++)if(w.s.geos[i]->type==1&&w.s.mats[w.s.geos[i]->mat].name=="lash")L=&w.s.geos[i]->cur;W4 hw;for(auto&e:hw)e={0,0.f};hw[0]={mapB[H.b("head")],1.f};Xf I=xfInv(blend(hw));std::vector<vec3> rp;for(auto&q:sk.sd->Q)rp.push_back(q);
    for(auto&s:strands(*L,1)){Strand q=resampleS(s.first,5);float ln=lenS(q);bool upper=true;for(auto&p:q)p=I.pt(p);upper=q.back().y>q[0].y-.02f&&ln>.0038f;int bi=0;float bd=1e9f;for(size_t i=0;i<rp.size();i++){float d=length2(rp[i]-q[0]);if(d<bd){bd=d;bi=i;}}
      uint32_t o=lash.P.size();for(int i=0;i<5;i++){vec3 T=normalize(q[std::min(4,i+1)]-q[std::max(0,i-1)]);Frame f(T);float r=(upper?.0021f:.0010f)*(1-.92f*i/4.f);for(int k=0;k<3;k++){float a=2*PI*k/3;vec3 d=f.t*std::cos(a)+f.b*std::sin(a);vec3 p=q[i]+d*r;lash.P.push_back(p);lash.N.push_back(d);lash.C.push_back(oklch(.26f,.035f,45));lash.W.push_back(hw);for(size_t m=0;m<mn.size();m++){vec3 dl=sk.D[m][bi];if(mn[m]=="blink"&&upper){Xf R=xfR({1,0,0},62*PI/180);dl+=R.vec(p-q[0])-(p-q[0]);}lashD[m].push_back(dl);}}}
      for(int i=0;i<4;i++)for(int k=0;k<3;k++){uint32_t a=o+i*3+k,b=o+i*3+(k+1)%3;lash.F.push_back({a,b,b+3});lash.F.push_back({a,b+3,a+3});}}
    for(size_t m=0;m<mn.size();m++)lash.morph.push_back({mn[m],lashD[m]});}
  // --- ambient occlusion in the rest pose (arms away from the body), body + hair
  RTCDevice dv=rtcNewDevice(nullptr);RTCScene sc=rtcNewScene(dv);auto attach=[&](const std::vector<vec3>&PP,const std::vector<std::array<uint32_t,3>>&F){RTCGeometry g=rtcNewGeometry(dv,RTC_GEOMETRY_TYPE_TRIANGLE);auto*v=(float*)rtcSetNewGeometryBuffer(g,RTC_BUFFER_TYPE_VERTEX,0,RTC_FORMAT_FLOAT3,12,PP.size());for(size_t i=0;i<PP.size();i++){v[i*3]=PP[i].x;v[i*3+1]=PP[i].y;v[i*3+2]=PP[i].z;}auto*f=(unsigned*)rtcSetNewGeometryBuffer(g,RTC_BUFFER_TYPE_INDEX,0,RTC_FORMAT_UINT3,12,F.size());memcpy(f,F.data(),F.size()*12);rtcCommitGeometry(g);rtcAttachGeometry(sc,g);rtcReleaseGeometry(g);};
  attach(sk.sd->Q,sk.m.F);attach(hair.P,hair.F);attach(gown.P,gown.F);rtcCommitScene(sc);
  auto ao=[&](vec3 p,vec3 n,int N,float dist,uint32_t sd){Rng r(sd*7919u+13);Frame f(n);int hit=0;for(int i=0;i<N;i++){vec2 d=uniDisk({r.f(),r.f()});float z=std::sqrt(std::max(0.f,1-d.x*d.x-d.y*d.y));vec3 w2=normalize(f.t*d.x+f.b*d.y+n*z);RTCRay q{};vec3 o=p+n*.012f;q.org_x=o.x;q.org_y=o.y;q.org_z=o.z;q.dir_x=w2.x;q.dir_y=w2.y;q.dir_z=w2.z;q.tnear=.001f;q.tfar=dist;q.mask=~0u;rtcOccluded1(sc,&q);if(q.tfar<0)hit++;}return 1-hit/float(N);};
  auto fillAO=[&](RMesh&m,int N,float dist,float pw){m.AO.resize(m.P.size());pfor(m.P.size(),[&](size_t i){m.AO[i]=std::pow(ao(m.P[i],m.N[i],N,dist,i),pw);},64);};
  // --- skin mesh: rest space, painted
  RMesh skin;{size_t n=sk.m.P.size();skin.P.resize(n);skin.N.resize(n);skin.C.resize(n);skin.W=sk.W;std::vector<int> fa(n,-1);for(size_t f=0;f<sk.m.F.size();f++)for(int k=0;k<3;k++)fa[sk.m.F[f][k]]=f*3+k;auto&ev=w.s.mats[mat].eval;
    pfor(n,[&](size_t i){Xf I=xfInv(blend(sk.W[i]));skin.P[i]=I.pt(sk.m.P[i]);skin.N[i]=normalize(I.vec(sk.m.N[i]));Hit h;h.prim=fa[i]/3;int k=fa[i]%3;h.bary=vec3(k==0,k==1,k==2);h.ns=h.ng=sk.m.N[i];h.p=sk.m.P[i];h.pix=.002f;Surf s;ev(h,s);skin.C[i]=s.base;},64);
    skin.F=sk.m.F;for(auto&q:sk.sd->Q)skin.UV.push_back(faceUV(q));for(size_t m=0;m<mn.size();m++)skin.morph.push_back({mn[m],sk.D[m]});fillAO(skin,96,3.2f,.9f);}
  fillAO(gown,48,3.f,.8f);fillAO(hair,40,1.6f,.8f);
  for(auto*m:{&skin,&gown,&hair,&orn,&lash}){size_t w0=0,n0=m->F.size();auto bad=[&](vec3 p){return !(std::fabs(p.x)<1e4f&&std::fabs(p.y)<1e4f&&std::fabs(p.z)<1e4f);};for(auto&f:m->F){if(bad(m->P[f[0]])||bad(m->P[f[1]])||bad(m->P[f[2]]))continue;if(m==&orn&&(length(m->P[f[0]]-m->P[f[1]])>.45f||length(m->P[f[1]]-m->P[f[2]])>.45f||length(m->P[f[2]]-m->P[f[0]])>.45f))continue;m->F[w0++]=f;}m->F.resize(w0);if(w0<n0)printf("  dropped %zu faces\n",n0-w0);for(auto&p:m->P)if(bad(p))p=vec3(0,6,0);}
  emitMesh("skin",skin);emitMesh("gown",gown);emitMesh("hair",hair);emitMesh("orn",orn);emitMesh("lash",lash);out.write(dst.c_str());
  // --- face texture: cylindrical unwrap of the finely subdivided head, painted by the still's skin material, brows drawn hair by hair
  {const int TW=2048,TH=1024;SkinOut hi2=skinAt(3,0,{});int m2;buildSkinMat(w,hi2.sd,m2);auto&ev=w.s.mats[m2].eval;std::vector<vec3> img((size_t)TW*TH,oklch(.60f,.09f,50));std::vector<float> zb((size_t)TW*TH,-1);auto&Q=hi2.sd->Q;
    pfor(64,[&](size_t band){int y0=TH*band/64,y1=TH*(band+1)/64;for(size_t f=0;f<hi2.m.F.size();f++){auto&t=hi2.m.F[f];vec2 a=faceUV(Q[t[0]]),b=faceUV(Q[t[1]]),c=faceUV(Q[t[2]]);if(std::max({a.y,b.y,c.y})<0||std::min({a.y,b.y,c.y})>1)continue;if(std::max({a.x,b.x,c.x})-std::min({a.x,b.x,c.x})>.5f)continue;
        float ax=a.x*TW-.5f,ay=(1-a.y)*TH-.5f,bx=b.x*TW-.5f,by=(1-b.y)*TH-.5f,cx=c.x*TW-.5f,cy=(1-c.y)*TH-.5f;int ya=std::max(y0,(int)std::floor(std::min({ay,by,cy}))-1),yb=std::min(y1-1,(int)std::ceil(std::max({ay,by,cy}))+1);if(ya>yb)continue;int xa=std::max(0,(int)std::floor(std::min({ax,bx,cx}))-1),xb=std::min(TW-1,(int)std::ceil(std::max({ax,bx,cx}))+1);float d=(bx-ax)*(cy-ay)-(cx-ax)*(by-ay);if(std::fabs(d)<1e-9f)continue;
        for(int y=ya;y<=yb;y++)for(int x=xa;x<=xb;x++){float u=((x-ax)*(cy-ay)-(cx-ax)*(y-ay))/d,v=((bx-ax)*(y-ay)-(x-ax)*(by-ay))/d;if(u<-.03f||v<-.03f||u+v>1.03f)continue;vec3 bb(1-u-v,u,v);vec3 q=Q[t[0]]*bb.x+Q[t[1]]*bb.y+Q[t[2]]*bb.z;float rr=length(vec2(q.x,q.z-.25f));size_t w0=(size_t)y*TW+x;if(rr<=zb[w0])continue;zb[w0]=rr;Hit h;h.prim=f;h.bary=bb;h.ns=h.ng=normalize(hi2.m.N[t[0]]*bb.x+hi2.m.N[t[1]]*bb.y+hi2.m.N[t[2]]*bb.z);h.p=q;h.pix=.00036f;Surf s;ev(h,s);img[w0]=s.base;}}});
    // brows
    Curves*Bc=nullptr;for(size_t i=gH;i<w.s.geos.size();i++)if(w.s.geos[i]->type==1&&w.s.mats[w.s.geos[i]->mat].name=="brow")Bc=&w.s.geos[i]->cur;Xf hI=xfInv(H.world*H.B[H.b("head")].G);vec3 bc=oklch(.40f,.062f,52);
    if(Bc)for(auto&s:strands(*Bc,1)){Strand q=resampleS(s.first,24);for(int i=0;i<24;i++){vec2 u=faceUV(hI.pt(q[i]));float px=u.x*TW-.5f,py=(1-u.y)*TH-.5f;float al=.27f*(1-.6f*i/23.f),r=.62f;for(int y=(int)py-1;y<=(int)py+2;y++)for(int x=(int)px-1;x<=(int)px+2;x++)if(x>=0&&y>=0&&x<TW&&y<TH){float d=(sqr(x-px)+sqr(y-py))/(r*r);float k=al*std::exp(-d);vec3&c=img[(size_t)y*TW+x];c=mix(c,bc,k);}}}
    FILE*f=fopen(png.c_str(),"wb");fprintf(f,"P6\n%d %d\n255\n",TW,TH);for(auto&c:img)for(int k=0;k<3;k++){uint8_t v=(uint8_t)clampf(lin2srgb(c[k])*255+.5f,0,255);fwrite(&v,1,1,f);}fclose(f);printf("face texture %s\n",png.c_str());}
  return 0;}
