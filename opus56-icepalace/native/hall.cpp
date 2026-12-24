// 広間のメッシュ化 + AO/GI 焼き込み（自作C++）
#include "hall_def.h"
#include "clay.h"
std::string OUT="build/raw";
static void bevelBox(Mesh&m,V3 c,V3 h,float b,Rng&r,float jit,float ax=0,int skip=-1,float lump=0){ // 面取り箱（わずかに不揃い）
 const int N=6;V3 tw(r.r(-1,1)*jit*.6f,r.r(-1,1)*jit*.6f,r.r(-1,1)*jit*.6f);float sd=r.f()*100;
 for(int f=0;f<6;f++){if(f==skip)continue;int a=f/2,u=(a+1)%3,v=(a+2)%3;float s=f&1?1:-1;uint32_t o=m.p.size();
  for(int j=0;j<=N;j++)for(int i=0;i<=N;i++){static const float G[7]={-1,-.86f,-.5f,0,.5f,.86f,1};V3 q;q[a]=s*h[a];float gu=G[i],gv=G[j];q[u]=gu==-1?-h[u]:gu==1?h[u]:std::fabs(gu)>.8f?(gu>0?1:-1)*(h[u]-b*1.0f):gu*h[u];q[v]=gv==-1?-h[v]:gv==1?h[v]:std::fabs(gv)>.8f?(gv>0?1:-1)*(h[v]-b*1.0f):gv*h[v];
   V3 k;for(int e=0;e<3;e++)k[e]=clamp(q[e],-(h[e]-b),h[e]-b);V3 n=norm(q-k);V3 p=k+n*b;p+=n*(.010f*fbm(p*3.f+V3(sd),2)+lump*fbm(p*11.f+V3(sd*3),2));p+=cross(tw,p);m.p.push_back(c+p);m.n.push_back(n);}
  for(int j=0;j<N;j++)for(int i=0;i<N;i++){uint32_t A=o+j*(N+1)+i,B=A+1,C=A+N+2,D=A+N+1;if(s>0)for(uint32_t k:{A,B,C,A,C,D})m.i.push_back(k);else for(uint32_t k:{A,C,B,A,D,C})m.i.push_back(k);}}
}
static float arcade(V3 p){ // 左壁の氷のアーケード（原画左奥の透かしアーチ）
 float X=-4.62f;V3 q={p.z,p.y,p.x-X};float d=1e9;const float P=2.5f,z0=-4.9f;
 for(int i=0;i<4;i++){float c=z0+i*P;V3 r={q.x-c,q.y,q.z};if(std::fabs(r.x)>.7f)continue;float col=sdBox(r-V3(0,1.1f,0),{.17f,1.1f,.17f},.035f);float g=std::max(std::fabs(fmodf(std::fabs(r.x)+.0f,.11f)-.055f),0.f);(void)g;
  float fl=1e9;for(float o:{-.10f,0.f,.10f}){fl=std::min(fl,std::min(hypotf(r.x-o,r.z-.18f),hypotf(r.z-o,std::fabs(r.x)-.18f))-.028f);}col=smax(col,-std::max(fl,std::fabs(r.y-1.15f)-.78f),.02f);
  float cap=sdBox(r-V3(0,2.24f,0),{.27f,.07f,.27f},.02f);cap=std::min(cap,sdBox(r-V3(0,2.12f,0),{.22f,.05f,.22f},.03f));{V3 t={std::fabs(r.x),r.y,r.z};cap=std::min(cap,sdBox(t-V3(.37f,.10f,0),{.13f,.16f,.13f},.025f));cap=std::min(cap,sdBox(t-V3(.36f,2.235f,0),{.13f,.060f,.20f},.02f));cap=std::min(cap,sdBox(t-V3(.345f,2.135f,0),{.10f,.045f,.155f},.028f));cap=std::min(cap,sdBox(t-V3(.345f,.31f,0),{.095f,.05f,.12f},.025f));cap=smin(cap,std::max(hypotf(t.x-.345f,t.z)-.072f,std::fabs(r.y-1.2f)-.95f),.02f);/* 細柱にも同じ高さの小さな柱頭と台を付け、柱頭を突き抜けて見えないようにする */}cap=std::min(cap,sdBox(r-V3(0,.16f,0),{.28f,.17f,.28f},.03f));cap=std::min(cap,sdBox(r-V3(0,.38f,0),{.22f,.05f,.22f},.025f));d=std::min(d,smin(col,cap,.03f));}
 for(int i=0;i<3;i++){float c=z0+(i+.5f)*P;V3 r={q.x-c,q.y,q.z};if(std::fabs(r.x)>1.6f)continue;float a=arch2(r.x,r.y,1.02f,2.3f,.42f);
  float ar=std::max(sdBox({a-.13f,r.z,0},{.13f,.14f,1},.03f),2.26f-r.y);ar=std::min(ar,std::max(sdBox({a-.25f,r.z,0},{.04f,.17f,1},.02f),2.26f-r.y));ar=std::min(ar,std::max(sdBox({a-.015f,r.z,0},{.035f,.17f,1},.02f),2.26f-r.y));if(!(i==0&&r.x<0)&&!(i==2&&r.x>0))ar=smax(ar,std::fabs(r.x)-P*.5f,.01f); // 隣のアーチとは柱の芯で接する。列の端は迫持の厚みぶん外へ残す
  float kn=std::max(knot({r.x,r.y-2.30f,r.z},1.02f,1.31f,-2.2f,.078f,.060f,.046f),a+.0f);kn=std::max(kn,2.27f-r.y);d=std::min(d,smin(ar,kn,.02f));}
 return d+.004f*fbm(p*7.f,2);}
struct Part{std::string name;Mesh m;std::vector<V3> E;std::vector<float> ao;V3 alb;bool out;};
int main(int argc,char**argv){int RAYS=argc>1?atoi(argv[1]):128;const float ARCH=.016f;const size_t DEC=130000;Timer T;
 std::vector<Part> P;
 auto snowNet=[&](V3 lo,V3 hi,float h,size_t tgt=0){SDF f=[](V3 p){return hallSnow(p);};Mesh m=dualContour(f,lo,hi,h,.87f,true);
  Mesh o;o.p=m.p;o.n=m.n;for(size_t t=0;t<m.i.size();t+=3){V3 c=(m.p[m.i[t]]+m.p[m.i[t+1]]+m.p[m.i[t+2]])/3;if(c.y<-.10f||c.x>7.0f||c.z<-8.2f||c.z>10.4f)continue;for(int k=0;k<3;k++)o.i.push_back(m.i[t+k]);}compact(o);size_t n0=o.i.size()/3;std::vector<float> wt(o.p.size(),1.f);for(size_t i=0;i<wt.size();i++){V3 p=o.p[i];if(p.z<-6.5f||p.y>5.6f)wt[i]=.45f;else if(p.z<-5.3f){/* アーチの繰形は輪郭がくっきり見える: 弦の折れが見えないよう細かく残す */float a=arch2(p.x,p.y,2.25f,1.45f,.9f),b=arch2(std::fabs(p.x)-3.93f,p.y,.92f,1.55f,.42f);if((a>-.10f&&a<.40f)||(b>-.10f&&b<.32f))wt[i]=9.f;}}if(tgt)decimate(o,tgt,4e-6f,.20f,true,&wt,12.f);printf("snow %zu -> %zu  %.1fs\n",n0,o.i.size()/3,T.s());return o;};
 P.push_back({"hallBack",snowNet({-5.9f,-.25f,-8.3f},{5.9f,7.6f,-5.35f},.020f,250000),{}, {},V3(),true});
 P.push_back({"hallSide",snowNet({-6.0f,-.25f,-5.45f},{7.1f,7.8f,4.4f},.033f,200000),{}, {},V3(),true});
 P.push_back({"hallFront",snowNet({-6.0f,-.25f,4.2f},{7.1f,7.8f,10.5f},.16f),{}, {},V3(),false});
 {/* 柱頭と組紐: 角の立つ細かい網目 */ auto fine=[&](const char*nm,SDF f,std::vector<std::array<V3,2>> bx,float h,size_t tgt){Mesh a;for(auto&b:bx){Mesh m=dualContour(f,b[0],b[1],h,.87f,true);size_t n0=m.i.size()/3;decimate(m,tgt,6e-7f,.30f,true);printf("%s %zu -> %zu\n",nm,n0,m.i.size()/3);append(a,m);}P.push_back({nm,a,{}, {},V3(),true});};
  std::vector<std::array<V3,2>> cb,kb;for(float s:{-1.f,1.f}){for(float c:{2.45f,2.91f,4.95f}){float hw=c==2.45f?.42f:.25f;cb.push_back({V3(s*c-hw,1.18f,-6.24f),V3(s*c+hw,1.60f,-5.52f)});}kb.push_back({V3(s*3.93f-1.06f,.74f,-6.34f),V3(s*3.93f+1.06f,2.92f,-5.86f)});}
  cb[1][0].x=std::max(cb[1][0].x,-9.f);fine("caps",[](V3 p){return capsF(p);},cb,.0085f,12000);fine("knots",[](V3 p){return knotsF(p);},kb,.0090f,46000);}
 // 床
 const int FX=320,FZ=400;const float X0=-6.4f,X1=6.4f,Z0=-7.6f,Z1=8.4f;{Mesh m;for(int j=0;j<FZ;j++)for(int i=0;i<FX;i++){float x=mix(X0,X1,i/(FX-1.f)),z=mix(Z0,Z1,j/(FZ-1.f)),e=.02f;m.p.push_back({x,floorH(x,z),z});m.n.push_back(norm(V3(floorH(x-e,z)-floorH(x+e,z),2*e,floorH(x,z-e)-floorH(x,z+e))));}
  for(int j=0;j<FZ-1;j++)for(int i=0;i<FX-1;i++){uint32_t a=j*FX+i,b=a+1,c=a+FX,d=c+1;for(uint32_t k:{a,c,b,b,c,d})m.i.push_back(k);}P.push_back({"floor",m,{}, {},V3(),true});}
 {SDF f=[](V3 p){return arcade(p);};Mesh m=dualContour(f,{-5.0047f,-.0563f,-5.6041f},{-4.15f,4.6f,3.4f},ARCH);/* 面が升目の境とぴったり重なると裏返る面が出るので、升目をわずかにずらす */auto flips=[&]{size_t k=0;for(size_t t=0;t<m.i.size();t+=3){V3 a=m.p[m.i[t]],b=m.p[m.i[t+1]],c=m.p[m.i[t+2]];if(dot(cross(b-a,c-a),m.n[m.i[t]]+m.n[m.i[t+1]]+m.n[m.i[t+2]])<0)k++;}return k;};size_t f0=flips(),t0=m.i.size()/3;if(DEC)decimate(m,DEC,1e-5f,.12f,true,nullptr,4.f);printf("arcade %zu(flip %zu) -> %zu(flip %zu)\n",t0,f0,m.i.size()/3,flips());P.push_back({"arcade",m,{}, {},V3(),true});}
 if(argc>2){Mesh c;for(auto&p:P)if(p.name=="arcade"||p.name=="hallBack"||p.name=="caps"||p.name=="knots")append(c,p.m);clay(c,{{{-.6f,1.6f,1.2f},{-4.6f,2.0f,-1.8f},50},{{-2.4f,2.0f,-.2f},{-4.6f,2.6f,-2.4f},44},{{-3.3f,1.6f,-3.4f},{-3.5f,1.4f,-6.f},50},{{-2.0f,1.6f,2.4f},{-4.6f,1.6f,1.4f},58}},800,640,2,"build/clay.ppm");printf("%.1fs\n",T.s());return 0;}
 // 氷ブロックの柱（原画ユニコーンの前景の角柱）と台の段
 std::vector<float> pid;{/* 高さの違う大きな塊を積む。角は所々で欠け、面は切り出したままのゆるい波 */ Rng r(7);Mesh m;const float HS[2][6]={{.62f,.25f,.80f,.46f,.72f,.66f},{.38f,.86f,.31f,.68f,.58f,.70f}};int id=0;for(int s=0;s<2;s++){float y=-.05f;for(int k=0;k<6;k++,id++){float hh=HS[s][k];V3 c((s?1:-1)*2.98f+r.r(-.017f,.017f),y+hh,-4.75f+r.r(-.017f,.017f)),h(.352f+r.r(-.008f,.008f),hh+.001f,.352f);float sd=r.f()*90,tw=r.r(-.018f,.018f);
   SDF f=[=](V3 p){V3 q=p-c;q=V3(q.x+tw*q.z,q.y,q.z-tw*q.x);float d=sdBox(q,h,.007f);if(d>.05f||d<-.10f)return d;V3 e(h.x-std::fabs(q.x),h.y-std::fabs(q.y),h.z-std::fabs(q.z));float a=std::min(e.x,std::min(e.y,e.z)),g=std::max(e.x,std::max(e.y,e.z)),md=e.x+e.y+e.z-a-g;/* md: いちばん近い稜線までの遠さ */
     float n1=vnoise(p*5.3f+V3(sd)),n2=vnoise(p*9.5f+V3(sd*2));float n3_=vnoise(V3(p.x*2.1f,p.y*1.3f,p.z*2.1f)+V3(sd*3)),ch=sstep(.54f,.80f,n1)*.046f*(.35f+.65f*sstep(.40f,.62f,n3_))+sstep(.55f,.85f,n2)*.015f+.004f*vnoise(p*21.f+V3(sd));/* 欠け: 稜線を斜めにそいだ貝殻状の面 */float cut=(a+md)*.7071f-ch;d=smax(d,-cut,.003f);return d+.0045f*fbm(p*2.3f+V3(sd),2)+.0012f*(n2-.5f);};
   /* 整った格子を箱の表面に張り、形（欠け・波）へ押しつける。稜線に沿って点が並ぶので、縁が三角のギザギザにならない */
   Mesh t;const float R[7]={0,.005f,.013f,.025f,.044f,.085f,.17f};auto ax=[&](float H,float step){std::vector<float> a;for(int i=0;i<7;i++)if(R[i]<H*.9f)a.push_back(-H+R[i]);float s0=a.back();int m=std::max(1,(int)std::ceil(-2*s0/step));for(int i=1;i<m;i++)a.push_back(s0-2*s0*i/m);for(int i=6;i>=0;i--)if(R[i]<H*.9f)a.push_back(H-R[i]);return a;};
   const auto X=ax(h.x,.12f),Y=ax(h.y,.030f),Z=ax(h.z,.12f);auto put=[&](V3 q){const float r=.06f;V3 in(std::clamp(q.x,-h.x+r,h.x-r),std::clamp(q.y,-h.y+r,h.y-r),std::clamp(q.z,-h.z+r,h.z-r));V3 d=norm(q-in);auto W=[&](V3 a){return V3(c.x+a.x-tw*a.z,c.y+a.y,c.z+a.z+tw*a.x);};V3 dw=norm(W(d)-W(V3(0.f)));V3 p=W(q)+dw*.012f;for(int i=0;i<24;i++)p=p-dw*(f(p)*.8f);const float e=.0035f;V3 g=norm(V3(f(p+V3(e,0,0))-f(p-V3(e,0,0)),f(p+V3(0,e,0))-f(p-V3(0,e,0)),f(p+V3(0,0,e))-f(p-V3(0,0,e))));t.p.push_back(p);t.n.push_back(g);};
   auto face=[&](const std::vector<float>&A,const std::vector<float>&B,auto pt,bool flip){uint32_t o=t.p.size(),na=A.size(),nb=B.size();for(float b:B)for(float a:A)put(pt(a,b));for(uint32_t j=0;j+1<nb;j++)for(uint32_t i=0;i+1<na;i++){uint32_t a=o+j*na+i,b=a+1,c_=a+na,d=c_+1;if(flip)for(uint32_t k:{a,c_,b,b,c_,d})t.i.push_back(k);else for(uint32_t k:{a,b,c_,b,d,c_})t.i.push_back(k);}};
   face(X,Y,[&](float a,float b){return V3(a,b,h.z);},false);face(X,Y,[&](float a,float b){return V3(a,b,-h.z);},true);face(Z,Y,[&](float a,float b){return V3(h.x,b,a);},true);face(Z,Y,[&](float a,float b){return V3(-h.x,b,a);},false);face(X,Z,[&](float a,float b){return V3(a,h.y,b);},true);face(X,Z,[&](float a,float b){return V3(a,-h.y,b);},false);printf("pillar %d %zu\n",id,t.i.size()/3);pid.resize(pid.size()+t.p.size(),(float)id);append(m,t);y+=hh*2;}}P.push_back({"pillars",m,{}, {},V3(),true});}
 // 窓の氷レンガ
 std::vector<float> wid;Mesh W;std::vector<float> wa;{Rng r(21);for(int w=0;w<3;w++){const Win&q=WINS[w];float y=-.05f;int row=0;while(y<5.0f){float h=r.r(.108f,.186f);float u=-2.7f-(row&1?.38f:0)-r.r(0,.3f);while(u<2.7f){float hw=r.f()<.22f?r.r(.13f,.22f):r.r(.26f,.66f);float cu=u+hw;float cy=y+h;if(arch2(cu,cy-h,q.w+.12f+hw*.5f,q.spring,q.k)<.1f){size_t o=W.p.size();V3 c=q.axis==0?V3(q.at+r.r(-.030f,.030f),cy,q.c+cu):V3(q.c+cu,cy,q.at+r.r(-.030f,.030f));V3 hh=q.axis==0?V3(.13f,h-.0035f,hw-.004f):V3(hw-.004f,h-.0035f,.13f);
     Mesh t;bevelBox(t,c,hh,.020f,r,.022f,0,q.axis==0?1:4,.0065f);append(W,t);float id=r.f();float tl=r.r(-.006f,.006f);for(size_t k=o;k<W.p.size();k++){wa.push_back(id);wa.push_back(q.axis==0?(W.p[k].z-c.z)/hw:(W.p[k].x-c.x)/hw);wa.push_back((W.p[k].y-cy)/h);wa.push_back(w+hw*.9f);/* 手積みの段: ゆるく波打ち、わずかに傾く */float uu=q.axis==0?W.p[k].z-q.c:W.p[k].x-q.c;W.p[k].y+=.020f*sinf(uu*1.25f+w*2.1f+cy*.9f)+.009f*sinf(uu*3.7f+row*1.3f*0.f+cy*2.3f)-uu*.012f+tl*(uu-cu)/hw;}}u+=hw*2;}y+=h*2;row++;}
   {/* れんがの目地の奥を埋める氷の板: すき間から外や壁の裏が見えないように */size_t o=W.p.size();float d=q.at-q.dir*.078f,ex=q.w+.35f;V3 n;if(q.axis==0)n.x=-q.dir;else n.z=-q.dir;const int M=8;for(int j=0;j<=M;j++)for(int i=0;i<=M;i++){float u=q.c+mix(-ex,ex,i/(float)M),v=mix(-.05f,q.spring+q.w*2.2f,j/(float)M);W.p.push_back(q.axis==0?V3(d,v,u):V3(u,v,d));W.n.push_back(n);wa.push_back(.5f);wa.push_back(0);wa.push_back(0);wa.push_back(w);}bool fl=(q.axis==0?-1.f:1.f)*(-q.dir)<0;for(int j=0;j<M;j++)for(int i=0;i<M;i++){uint32_t A=o+j*(M+1)+i,B=A+1,C=A+M+2,D=A+M+1;if(!fl)for(uint32_t k:{A,B,C,A,C,D})W.i.push_back(k);else for(uint32_t k:{A,C,B,A,D,C})W.i.push_back(k);}}}}
 // ---- 光
 const V3 SUN=norm(V3(.90f,.36f,.24f));const V3 sunE=oklch(.90f,.085f,72)*5.2f; // 暖色キー（窓を抜けた後の直射）
 const V3 skyR=oklch(.90f,.038f,236)*2.1f,warmR=oklch(.90f,.07f,74)*2.0f,skyB=oklch(.90f,.045f,240)*2.3f,skyF=oklch(.85f,.045f,252)*1.0f;
 const V3 aSnow=oklch(.955f,.018f,236),aFloor=oklch(.965f,.014f,240),aIce=oklch(.86f,.055f,228);
 for(auto&p:P)p.alb=p.name=="floor"?aFloor:(p.name=="arcade"||p.name=="pillars")?aIce:aSnow;
 Mesh all;std::vector<int> base;for(auto&p:P){base.push_back(all.p.size());append(all,p.m);}size_t N=all.p.size();std::vector<V3> alb(N);{size_t k=0;for(auto&p:P)for(size_t i=0;i<p.m.p.size();i++)alb[k++]=p.alb;}
 BVH B;B.build(all);printf("bvh %zu tris %.1fs\n",all.i.size()/3,T.s());
 auto window=[&](V3 o,V3 d,float&t)->int{t=1e9;int w=-1;for(int i=0;i<4;i++){const Win&q=WINS[i];float dn=q.axis==0?d.x:d.z,on=q.axis==0?o.x:o.z;if(dn*q.dir<=1e-5f)continue;float s=(q.at-q.dir*.12f-on)/dn;if(s<=0||s>=t)continue;V3 p=o+d*s;float u=(q.axis==0?p.z:p.x)-q.c;if(p.y>-.2f&&arch2(u,p.y,q.w+.05f,q.spring,q.k)<0){t=s;w=i;}}return w;};
 auto winL=[&](int w,V3 d)->V3{if(w==3)return skyF;if(w==2)return skyB*(.85f+.3f*clamp(d.y*1.5f+.5f));float s=std::max(dot(d,SUN),0.f);return skyR*(.8f+.35f*clamp(d.y+.4f))+warmR*(.35f*powf(s,3)+1.1f*powf(s,14));};
 auto sunVis=[&](V3 p,V3 n)->float{float c=dot(n,SUN);if(c<=0)return 0;float t;int w=window(p,SUN,t);if(w!=0&&w!=1)return 0;Hit h;return B.hit(p+n*.01f,SUN,t,h,true)?0:c;};
 std::vector<V3> sun(N),Bv(N),E(N);std::vector<float> ao(N);parallel(N,[&](int k){float a=0;Rng r(k+5);V3 t,b;basis(SUN,t,b);sun[k]=sunE*sunVis(all.p[k],all.n[k]);Bv[k]=sun[k]*alb[k]*(1/PI);},256);
 for(int it=0;it<4;it++){int R=it==3?RAYS:std::max(32,RAYS/4);std::vector<V3> e(N);parallel(N,[&](int k){V3 n=all.n[k],o=all.p[k]+n*.012f;Rng r(k*7+it*131+1);float ru=r.f(),rv=r.f();V3 s;float a=0;
   for(int j=0;j<R;j++){float u=fmodf((j+ru)/R,1),v=fmodf(j*.61803398875f+rv,1);V3 d=cosDir(n,u,v);Hit h;float t;int w=window(o,d,t);if(B.hit(o,d,w>=0?t:60,h)){V3 L=(Bv[all.i[h.tri*3]]+Bv[all.i[h.tri*3+1]]+Bv[all.i[h.tri*3+2]])/3;s+=L;a+=h.t<.7f?h.t/.7f:1;}else{a+=1;if(w>=0)s+=winL(w,d);}}
   e[k]=s*(PI/R);ao[k]=a/R;},64);
  E=e;for(size_t k=0;k<N;k++)Bv[k]=(E[k]+sun[k])*alb[k]*(1/PI);printf("bounce %d %.1fs\n",it,T.s());fflush(stdout);}
 // 隣接平滑（ノイズ除去, 法線考慮）
 for(int it=0;it<3;it++){std::vector<V3> s(N);std::vector<float> w(N,0),a(N,0);for(size_t t=0;t<all.i.size();t+=3)for(int k=0;k<3;k++){int A=all.i[t+k],C=all.i[t+(k+1)%3];float q=std::max(0.f,dot(all.n[A],all.n[C]));q=q*q*q*q;s[A]+=E[C]*q;w[A]+=q;a[A]+=ao[C]*q;s[C]+=E[A]*q;w[C]+=q;a[C]+=ao[A]*q;}for(size_t k=0;k<N;k++)if(w[k]>0){E[k]=mix(E[k],s[k]/w[k],.6f);ao[k]=mix(ao[k],a[k]/w[k],.6f);}}
 // 出力: E/π（拡散放射照度）+AO
 for(size_t q=0;q<P.size();q++){auto&p=P[q];std::vector<float> l;for(size_t i=0;i<p.m.p.size();i++){V3 e=E[base[q]+i]*(1/PI);l.push_back(e.x);l.push_back(e.y);l.push_back(e.z);l.push_back(ao[base[q]+i]);}
  if(p.name=="hallFront")continue;saveMesh(p.name,p.m);save(p.name+"@l","f4",l,4);
  if(p.name=="arcade"){size_t n=p.m.p.size();std::vector<float> e(n,0),w(n,0);for(size_t t=0;t<p.m.i.size();t+=3)for(int k=0;k<3;k++){int a=p.m.i[t+k],b=p.m.i[t+(k+1)%3];V3 d=p.m.p[b]-p.m.p[a];float l=std::max(dot(d,d),1e-7f),c=dot(p.m.n[b]-p.m.n[a],d)/l,q=1/sqrtf(l);e[a]+=c*q;w[a]+=q;e[b]+=c*q;w[b]+=q;}for(size_t i=0;i<n;i++)e[i]=clamp(e[i]/std::max(w[i],1e-6f)/40.f,-1.f,1.f)*.5f+.5f;save("arcade@e","f4",e,1);}} // 稜線の丸み
 {std::vector<float> h;for(auto&p:P)if(p.name=="floor")for(auto&v:p.m.p)h.push_back(v.y);save("floor@h","f4",h,1);}
 save("pillars@a","f4",pid,1);saveMesh("windows",W);save("windows@a","f4",wa,4);
 // プローブ格子（SH L1）
 const int GX=20,GY=9,GZ=24;V3 G0(-5.0f,.12f,-6.6f),G1(5.2f,4.2f,6.4f);std::vector<float> sh((size_t)GX*GY*GZ*12);parallel(GX*GY*GZ,[&](int k){V3 o(mix(G0.x,G1.x,(k%GX)/(GX-1.f)),mix(G0.y,G1.y,(k/GX%GY)/(GY-1.f)),mix(G0.z,G1.z,(k/GX/GY)/(GZ-1.f)));int R=2048;V3 c[4];
   for(int j=0;j<R;j++){float z=1-2*(j+.5f)/R,a=2*PI*fmodf(j*.61803398875f,1),r=sqrtf(1-z*z);V3 d(r*cosf(a),r*sinf(a),z);Hit h;float t;int w=window(o,d,t);V3 L;if(B.hit(o,d,w>=0?t:60,h)){L=(Bv[all.i[h.tri*3]]+Bv[all.i[h.tri*3+1]]+Bv[all.i[h.tri*3+2]])/3;}else if(w>=0)L=winL(w,d);
    c[0]+=L;c[1]+=L*d.x;c[2]+=L*d.y;c[3]+=L*d.z;}
   for(int i=0;i<4;i++)for(int q=0;q<3;q++)sh[k*12+i*3+q]=c[i][q]/R;},8);save("probe@sh","f4",sh,12);
 printf("done %.1fs verts=%zu\n",T.s(),N);}
