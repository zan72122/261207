// 元の main.cpp の場面構築をそのまま使い、renderScene だけを差し替える書き出し器。
//   MODE=dump : 形を <out>.geo に書き出す
//   MODE=bake : <out>.pts の各点へ、元のパストレーサー(render.cpp)で視線を飛ばし、元の現像の階調を掛けた色を <out>.col に書く
#define renderScene renderSceneOriginal
#include "render.cpp"
#undef renderScene
#include "post.cpp"
#include "world.h"
#include "human.h"

static FILE*F;
static void u32(uint32_t v){fwrite(&v,4,1,F);}
static void str(const std::string&s){u32(s.size());fwrite(s.data(),1,s.size(),F);}
template<class T> static void vecw(const std::vector<T>&v){u32(v.size());if(v.size())fwrite(v.data(),sizeof(T),v.size(),F);}

static void dump(Scene&S,const std::string&out){
  F=fopen((out+".geo").c_str(),"wb");
  auto one=[&](Geo&g,const Xf*x){
    const std::string&n=S.mats[g.mat].name;if(n.empty()||n=="crack"||n=="bubble")return; // 結晶内部の割れ目・気泡は省く
    str(n);u32(g.type);
    if(g.type==0){if(g.mesh.N.size()!=g.mesh.P.size())g.mesh.normals();std::vector<vec3> P=g.mesh.P,N=g.mesh.N;auto Fc=g.mesh.F;
      if(x){for(auto&p:P)p=x->pt(p);for(auto&q:N)q=normalize(x->nrm(q));if(dot(x->c0,cross(x->c1,x->c2))<0)for(auto&f:Fc)std::swap(f[1],f[2]);}
      vecw(P);vecw(N);vecw(Fc);}
    else{std::vector<vec4> P=g.type==1?g.cur.P:g.sph.P;if(x){float s=length(x->c0);for(auto&p:P)p=vec4(x->pt(p.xyz()),p.w*s);}vecw(P);if(g.type==1)vecw(g.cur.I);}
  };
  for(auto&g:S.geos)one(*g,nullptr);
  for(auto&I:S.insts)for(auto&g:S.objs[I.obj].g)one(*g,&I.x);
  str("");fclose(F);
  vec3 e0=princess().eyeC[0],e1=princess().eyeC[1];F=fopen((out+".meta").c_str(),"w");fprintf(F,"%f %f %f %f %f %f\n",e0.x,e0.y,e0.z,e1.x,e1.y,e1.z);fclose(F);
}

// 表示色: post.cpp の agx + OKLab の仕上げ(bloom・局所コントラスト・粒子は画面全体の処理なので入らない)
static void tone(vec3 c,float ex,uint8_t*o){
  vec3 r=agx(c*ex);vec3 lab=lin2oklab(r);float L=lab.x,C=std::sqrt(lab.y*lab.y+lab.z*lab.z),H=std::atan2(lab.z,lab.y);
  {const float K=1.7f,P=.58f;L=sat(L);if(L>P)L=P+(1-P)*std::min(1.f,(1-std::exp(-K*(L-P)/(1-P)))/(1-std::exp(-K*.95f)));}
  L=.115f+.868f*L;float sh=1-smooth(.12f,.42f,L);vec2 tint(std::cos(285*PI/180),std::sin(285*PI/180)),cool(std::cos(225*PI/180),std::sin(225*PI/180));
  vec2 ab(C*std::cos(H),C*std::sin(H));ab=ab+tint*(.022f*sh);float c1=length(ab),mn=.0075f;if(c1<mn){vec2 d=c1>1e-4f?ab*(1/c1):cool;d=d*.4f+cool*.6f;ab=d*(mn/std::max(length(d),1e-3f));}
  vec3 q=oklab2lin({L,ab.x,ab.y});float k=1;for(int t=0;t<20&&(maxc(q)>1||minc(q)<0);t++){k*=.93f;q=oklab2lin({L,ab.x*k,ab.y*k});}
  for(int i=0;i<3;i++)o[i]=(uint8_t)clampf(lin2srgb(q[i])*255+.5f,3,253);
}

// 奥の洞窟には、元の描画にある霞と虹の光の筋(render.cpp の trace の最初の区間)を、全景カメラから点までの間で足す
static vec3 hazeTo(Renderer&R,Scene&S,vec3 cam,vec3 p,Sampler&sm,int n){
  vec3 d=p-cam;float TT=std::min(length(d),22.f);d=normalize(d);vec3 L(0);MedStack ms;
  for(int i=0;i<n;i++){float t=(i+sm.r())/n*TT;vec3 x=cam+d*t;float hz=S.haze*std::exp(-std::max(0.f,x.y)/S.hazeTop)*(1+.35f*fbm(x*.55f+vec3(4,0,1),2));
    vec3 T=R.shadow(x,S.sun.dir,200,ms,true,-1);if(maxc(T)>0){float c=dot(d,S.sun.dir),g=.30f;float ph=(1-g*g)/(4*PI*std::pow(1+g*g-2*g*c,1.5f));L+=S.sun.E*T*S.hazeCol*(hz*ph*TT/n);}}
  if(R.vol.size()){float st=S.volCell;for(float q=st*sm.r();q<TT;q+=st){vec3 x=cam+d*q;vec3 v=R.volAt(x);if(maxc(v)>1e-5f)L+=v*std::exp(-std::max(0.f,x.y)/S.hazeTop)*S.hazeCol*(S.beamGain*S.haze*st/(4*PI));}}
  return L;}
struct Pt{vec3 o,d;float pix,ang;uint32_t spp;}; // 点は ang(足跡/距離)ごとにまとめて並んでいる
void renderScene(Scene&S,const Camera&C,const RenderOpts&o){
  const char*mode=getenv("MODE");if(mode&&std::string(mode)=="dump"){dump(S,o.out);printf("dump done\n");return;}
  Renderer R(S);R.clampV=o.clamp;R.maxDepth=o.maxDepth;R.buildPhotons(o.photons,o.photonR);
  FILE*f=fopen((o.out+".pts").c_str(),"rb");if(!f){printf("no pts\n");exit(1);}uint32_t n;if(fread(&n,4,1,f)!=1)exit(1);std::vector<Pt> P(n);if(fread(P.data(),sizeof(Pt),n,f)!=n)exit(1);fclose(f);
  std::vector<uint8_t> col((size_t)n*3);std::atomic<size_t> done{0};auto t0=std::chrono::steady_clock::now();
  for(size_t b0=0;b0<n;){size_t b1=b0+1;while(b1<n&&P[b1].ang==P[b0].ang)b1++;R.pixAng=P[b0].ang;
  pfor(b1-b0,[&](size_t k0){size_t i=b0+k0;const Pt&p=P[i];vec3 sum(0);
      for(uint32_t s=0;s<p.spp;s++){Sampler sm((uint32_t)i,(uint32_t)(i>>16)+7,s,1);Renderer::Aov av;
        // 同じ点の周りを足跡の大きさだけ揺らして、頂点ごとのざらつきを抑える
        vec3 j=uniSphere({sm.r(),sm.r()})*(p.pix*.35f);Frame fr(p.d);j=j-p.d*dot(j,p.d);
        vec3 c=R.trace({p.o+j,p.d,0},sm,av);if(std::isfinite(c.x+c.y+c.z))sum+=c;}
      vec3 c=sum/float(p.spp);float w=smooth(-.5f,-1.4f,p.o.z);
      if(w>0){Sampler sm((uint32_t)i,99,0,3);c+=hazeTo(R,S,C.pos,p.o,sm,12)*w;}
      tone(c,C.exposure,&col[i*3]);
      size_t k=++done;if(k%100000==0){printf("baked %zu/%u %.0fs\n",k,n,std::chrono::duration<double>(std::chrono::steady_clock::now()-t0).count());fflush(stdout);}
    },64);
  b0=b1;}
  f=fopen((o.out+".col").c_str(),"wb");fwrite(col.data(),1,col.size(),f);fclose(f);printf("bake done\n");
}
