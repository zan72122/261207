// ユニコーン: 原画（benchmark_unicorn）を横から測った断面をつないで胴・首・頭を作り、面（肩甲骨・腿・頬・こめかみ）を彫る。台の天面を y=0 とする
#pragma once
#include "common.h"
static const float PH=.66f;
// 断面をつないだ立体: u の順に {u, 中心, 半高, 半幅}。z は左右対称
struct Sec{float u,a,b,w;}; // a..b = 断面の下端..上端
static float loft(const std::vector<Sec>&S,float u,float v,float z,float ex=2.f){int n=S.size();float uc=clamp(u,S[0].u,S[n-1].u);int i=0;while(i<n-2&&uc>S[i+1].u)i++;auto g=[&](int k){return S[std::max(0,std::min(n-1,k))];};Sec p=g(i-1),q=g(i),r=g(i+1),s=g(i+2);float L=r.u-q.u,t=(uc-q.u)/L;
 auto H=[&](float Sec::*f){float m0=(r.*f-p.*f)/std::max(r.u-p.u,1e-6f)*L,m1=(s.*f-q.*f)/std::max(s.u-q.u,1e-6f)*L,t2=t*t,t3=t2*t;return (2*t3-3*t2+1)*(q.*f)+(t3-2*t2+t)*m0+(-2*t3+3*t2)*(r.*f)+(t3-t2)*m1;};
 float a=H(&Sec::a),b=H(&Sec::b),w=std::max(H(&Sec::w),.004f),h=std::max((b-a)*.5f,.004f),c=(a+b)*.5f;float x=std::fabs(v-c)/h,y=std::fabs(z)/w;float k=powf(powf(x,ex)+powf(y,ex),1/ex);if(k<1e-4f)return u!=uc?std::fabs(u-uc):-std::min(h,w);float gx=powf(x/k,ex-1)/h,gy=powf(y/k,ex-1)/w;float d=(k-1)/std::max(sqrtf(gx*gx+gy*gy),1e-3f);d=std::max(d,-std::min(h,w));
 float o=std::fabs(u-uc);return o>0?(d>0?sqrtf(d*d+o*o):std::max(d,o)):d;}
static float seg2(float x,float y,float ax,float ay,float bx,float by){float px=x-ax,py=y-ay,qx=bx-ax,qy=by-ay,h=clamp((px*qx+py*qy)/(qx*qx+qy*qy));return hypotf(px-qx*h,py-qy*h);}
static float arc2(float x,float y,V3 a,V3 b,V3 c){float d=1e9;V3 p=a;for(int i=1;i<=6;i++){float t=i/6.f;V3 q=a*((1-t)*(1-t))+b*(2*t*(1-t))+c*(t*t);d=std::min(d,seg2(x,y,p.x,p.y,q.x,q.y));p=q;}return d;}
static float bell(float d,float s){return exp(-d*d/(s*s));}
static const V3 HO(-.47f,1.255f,0);static const float HY=.40f; // 頭の付け根と、手前への振り向き
static V3 fromHead(V3 q){return rotY(q-HO,HY)+HO;}static V3 toHead(V3 p){return rotY(p-HO,-HY)+HO;}
// 頭の座標: u=うなじ→鼻先, v=顔の表側, z=左右
static const V3 HA=norm(V3(-.640f,-.768f,0)),HF=V3(HA.y,-HA.x,0);
static V3 hp(float u,float v,float z){return HO+HA*u+HF*v+V3(0,0,z);} // 振り向く前の世界座標
static float uniTorso(V3 p){static const std::vector<Sec> B={{-.435f,.42f,.61f,.085f},{-.41f,.36f,.665f,.122f},{-.36f,.30f,.70f,.150f},{-.22f,.20f,.70f,.183f},{-.06f,.13f,.675f,.192f},{.08f,.10f,.608f,.202f},{.22f,.08f,.540f,.208f},{.36f,.06f,.508f,.210f},{.50f,.05f,.500f,.212f},{.62f,.05f,.455f,.190f},{.71f,.07f,.385f,.145f},{.765f,.10f,.300f,.080f}};
 float d=loft(B,p.x,p.y,p.z,2.15f)*.82f;d=smin(d,sdEll(p-V3(-.325f,.505f,0),{.158f,.185f,.140f}),.050f);/* 胸の前は丸く張る */float z=std::fabs(p.z);
 static const std::vector<Sec> N={{.42f,-.41f,.14f,.165f},{.54f,-.452f,.185f,.158f},{.65f,-.455f,.125f,.136f},{.75f,-.447f,.045f,.118f},{.85f,-.436f,-.030f,.105f},{.95f,-.426f,-.092f,.095f},{1.05f,-.424f,-.148f,.087f},{1.15f,-.440f,-.208f,.079f},{1.24f,-.462f,-.285f,.066f},{1.30f,-.455f,-.360f,.042f}};
 {float cz=.030f*sstep(.75f,1.25f,p.y);d=smin(d,loft(N,p.y,p.x,p.z-cz,2.f)*.80f,.075f);}
 // 腿と肩の塊
 {V3 q(p.x,p.y,z);d=smin(d,sdEll(rotZ(q-V3(.440f,.280f,.140f),.12f),{.300f,.192f,.124f}),.044f);/* 腿: 原画のとおり、腹の半ばから尻まで続く大きな楕円。上の縁は腰へなだらかに、前と下の縁ははっきり */d=smin(d,sdEll(rotZ(q-V3(.500f,.375f,.110f),.35f),{.215f,.115f,.105f}),.070f);d=smin(d,sdEll(rotZ(q-V3(-.215f,.420f,.120f),-.62f),{.110f,.225f,.080f}),.060f);d=smin(d,sdEll(rotZ(q-V3(-.385f,.470f,.075f),.1f),{.075f,.075f,.060f}),.050f);}
 // 面の境を彫る（横から見た線に沿う、なだらかな谷）
 float g=.0165f*bell(arc2(p.x,p.y,{.00f,.61f,0},{-.075f,.44f,0},{-.145f,.25f,0}),.040f)+.006f*bell(arc2(p.x,p.y,{-.385f,.97f,0},{-.345f,.76f,0},{-.375f,.57f,0}),.034f)+.007f*bell(arc2(p.x,p.y,{-.01f,.70f,0},{-.21f,.64f,0},{-.355f,.52f,0}),.042f)
  +.006f*bell(arc2(p.x,p.y,{.270f,.470f,0},{.105f,.420f,0},{.115f,.210f,0}),.036f);
 return d+g*sstep(.035f,.085f,z)*.9f+.0060f*bell(z,.034f)*sstep(-.30f,-.46f,p.x)*sstep(.64f,.50f,p.y);}
static float uniLegs(V3 p);
static float eyeLid(V3 q); // 頭の座標（z>0 側）
static const V3 EYE(.158f,.0530f,.0540f);static const float ER=.0270f;static const V3 EO=norm(V3(-.02f,.72f,1.f)),EX=norm(V3(1,.30f,0)-EO*dot(V3(1,.30f,0),EO)); // 目の中心と玉の半径
static float uniSkull(V3 p){V3 r=toHead(p)-HO;float u=dot(r,HA),v=dot(r,HF),z=std::fabs(r.z);V3 q(u,v,z);
 static const std::vector<Sec> S={{-.030f,-.060f,.028f,.030f},{.010f,-.090f,.058f,.056f},{.060f,-.118f,.079f,.067f},{.110f,-.134f,.084f,.071f},{.160f,-.134f,.077f,.069f},{.210f,-.124f,.067f,.0600f},{.260f,-.108f,.060f,.0550f},{.310f,-.092f,.055f,.0505f},{.360f,-.078f,.051f,.0465f},{.405f,-.066f,.048f,.0430f},{.440f,-.056f,.041f,.0370f},{.468f,-.047f,.026f,.0290f},{.484f,-.026f,.006f,.012f}};
 float d=loft(S,u,v,r.z,2.25f)*.86f;
 d=smin(d,sdEll(rotZ(q-V3(.118f,-.052f,.036f),.12f),{.088f,.076f,.034f}),.020f); // 頬の板
 d=smin(d,sdCone(q,{.190f,-.004f,.0560f},{.320f,-.004f,.0300f},.0085f,.0020f),.030f); // 頬骨の稜線
 d=smin(d,sdEll(q-V3(.150f,.0285f,.035f),{.082f,.0330f,.0290f}),.058f); // 眼窩の高まり
 d+=.0090f*bell(hypotf(u-.085f,(v-.036f)*.9f),.026f)*sstep(.02f,.05f,z); // こめかみのくぼみ
 d+=.0075f*bell(seg2(u,v,.225f,-.034f,.330f,-.030f),.020f)*sstep(.015f,.035f,z); // 頬の前のくぼみ
 d+=.0060f*bell(seg2(u,v,.215f,.026f,.355f,.020f),.014f)*sstep(.012f,.030f,z); // 鼻骨のわき
 d-=.0045f*bell(z,.016f)*sstep(.18f,.26f,u)*sstep(.42f,.34f,u)*sstep(0,.03f,v); // 鼻梁の平たい面
 // 鼻先・唇・あご
 d=smin(d,sdEll(q-V3(.452f,-.010f,0),{.034f,.034f,.034f}),.022f);d=smin(d,sdEll(q-V3(.428f,-.050f,0),{.036f,.0175f,.0255f}),.016f);
 d=smin(d,sdEll(rotZ(q-V3(.424f,.020f,.0305f),-.55f),{.027f,.0195f,.0130f}),.014f); // 小鼻
 {V3 a(.4090f,.0275f,.0470f),b(.4350f,.0125f,.0440f),c(.4395f,-.0005f,.0415f);float h=smin(sdCone(q,a,b,.0050f,.0092f),sdCone(q,b,c,.0092f,.0040f),.006f);d-=.0034f*bell(h-.0050f,.0050f)*sstep(.020f,.034f,z);d=smax(d,-h,.0060f);} // 鼻孔とふち
 {float m=v+.0245f+.10f*(.47f-u)-.30f*powf(std::max(0.f,.405f-u),1.0f)*sstep(.42f,.385f,u);d+=.0068f*bell(m,.0062f)*sstep(.372f,.392f,u);/* 口は切れ目ではなく、なめらかな溝で彫る（細い切れ目は網目に乗らず、ぎざぎざになる） */d-=.0022f*bell(m-.0085f,.007f)*sstep(.385f,.42f,u);} // 口: 奥がわずかに上がる
 // 目: 玉のまわりを薄いまぶたが包み、アーモンド形に開く
 {V3 e=q-EYE,Y=cross(EO,EX);if(Y.y<0)Y=-Y;float x=dot(e,EX),y=dot(e,Y),w=dot(e,EO);const float A=.0236f;float t=clamp(x/A,-1,1),up=.0143f*powf(1-t*t,.50f)*(1-.08f*t),lo=.0142f*powf(1-t*t,.50f);
  d=smin(d,len(e)-(ER+.0004f),.034f);float al=std::max(std::max((y-up),(-y-lo))*.8f,std::fabs(x)-A);d-=.0011f*bell(al-.0035f,.0050f)*sstep(0,.010f,w); // まぶたのふちを厚く
  d+=.0010f*bell(y-(up+.0105f),.0034f)*sstep(1.05f,.6f,std::fabs(x)/A)*sstep(0,.012f,w);d=smax(d,-std::max(al,-w),.0030f);} // 二重の溝と、目の開き
 return d;}
static V3 earAx(){return norm(V3(-.70f,.44f,.34f));} // (u,v,z)
static float uniEar(V3 q){V3 b(.022f,.036f,.040f),a=earAx();V3 r=q-b;const float L=.142f;float t=dot(r,a)/L;V3 o=norm(V3(.35f,.62f,.52f));o=norm(o-a*dot(o,a));V3 s=cross(a,o);float x=dot(r,s),y=dot(r,o),tc=clamp(t,-.05f,1.f);
 float W=.0300f*powf(std::max(sinf(PI*clamp(.20f+.80f*powf(std::max(tc,0.f),.86f))),0.f),.80f)+.0050f*sstep(.55f,1.f,tc)+.0012f;x-=.010f*tc*tc;float yy=y+.006f-.018f*tc*tc;float dz=(t-tc)*L;auto el=[&](float X,float Y,float A,float B){float k0=hypotf(X/A,Y/B),k1=hypotf(X/(A*A),Y/(B*B));return k1<1e-6f?-std::min(A,B):k0*(k0-1)/k1;};
 float d=el(x,yy,W,W*.82f);d=dz!=0?sqrtf(std::max(d,0.f)*std::max(d,0.f)+dz*dz):d;float wi=1.f-.86f*sstep(.42f,.93f,tc);float in=el(x,yy-W*.62f,W*.64f*wi,W*.92f*(.45f+.55f*wi));float cut=std::max(in,std::max((.16f-t)*L,(t-.93f)*L)); /* くぼみは先へ向かって細くとがる */return smax(d,-cut,.0070f)*.85f;}
static float uniHorn(V3 r){V3 b=HA*.082f+HF*.070f,a=norm(V3(-.66f,.75f,0));V3 q=r-b;const float L=.400f;float t=dot(q,a)/L,tc=clamp(t);V3 w=q-a*(tc*L);float R=mix(.0262f,.0056f,powf(tc,.95f));V3 u(0,0,1),v=cross(a,u);float an=tc*PI*10.5f+1.8f*tc*tc;float x=dot(w,u),y=dot(w,v),c=cosf(an),s=sinf(an);float X=c*x+s*y,Y=-s*x+c*y,Z=dot(w,a);float o=.33f*R,rr=.76f*R;float d1=sqrtf((X-o)*(X-o)+Y*Y+Z*Z)-rr,d2=sqrtf((X+o)*(X+o)+Y*Y+Z*Z)-rr;return smin(d1,d2,R*.10f)*.72f;}
static float uniHead(V3 p){V3 r=toHead(p)-HO;V3 q(dot(r,HA),dot(r,HF),std::fabs(r.z));float d=uniSkull(p);d=smin(d,uniEar(q),.012f);d=smin(d,uniHorn(r),.0085f);return d;}
// ---- 彫った房: 面に沿う道すじの上に、平たい盛り上がり＋縦の溝。先は細くとがる
struct Tress{std::vector<V3> c,n;float W,H,ph;int rid;float k=.0105f,te=2.4f,rt=.62f/* 根元の幅: 小さいほど細く生えはじめる（切り株に見せない） */;V3 lo,hi;std::vector<V3> P,N,T;};
static const int TN=22;
static float sdAABB(V3 p,V3 lo,V3 hi){V3 c=(lo+hi)*.5f,h=(hi-lo)*.5f;V3 q=vabs(p-c)-h;return len(vmax(q,0));}
static void bake(Tress&l){l.P.resize(TN+1);l.N.resize(TN+1);l.T.resize(TN+1);l.lo=V3(1e9);l.hi=V3(-1e9);for(int i=0;i<=TN;i++){l.P[i]=catmull(l.c,i/(float)TN);l.N[i]=norm(catmull(l.n,i/(float)TN));for(int k=0;k<3;k++){l.lo[k]=std::min(l.lo[k],l.P[i][k]-l.W);l.hi[k]=std::max(l.hi[k],l.P[i][k]+l.W);}}for(int i=0;i<=TN;i++)l.T[i]=norm(l.P[std::min(TN,i+1)]-l.P[std::max(0,i-1)]);for(int it=0;it<3;it++){auto z=l.N;for(int i=0;i<=TN;i++)z[i]=norm(l.N[std::max(0,i-1)]+l.N[i]+l.N[std::min(TN,i+1)]);l.N=z;}}
static float sdTress(V3 p,const Tress&l,float cur){float bb=sdAABB(p,l.lo,l.hi);if(bb>cur+.03f||bb>.12f)return bb+.02f;float best=1e9;int bi=0;float bh=0;for(int i=0;i<TN;i++){V3 a=l.P[i],ba=l.P[i+1]-a;float h=clamp(dot(p-a,ba)/std::max(dot(ba,ba),1e-9f));V3 e=p-a-ba*h;float d=dot(e,e);if(d<best){best=d;bi=i;bh=h;}}
 {V3 e=p-mix(l.P[bi],l.P[bi+1],bh);V3 T=mix(l.T[bi],l.T[bi+1],bh);float c=dot(e,T)/std::max(len(l.P[bi+1]-l.P[bi]),1e-5f);float f=clamp(bi+bh+c,0,TN);bi=std::min((int)f,TN-1);bh=f-bi;}
 float t=(bi+bh)/TN;V3 T=norm(mix(l.T[bi],l.T[bi+1],bh)),n=mix(l.N[bi],l.N[bi+1],bh);n=norm(n-T*dot(n,T));V3 b=cross(T,n),e=p-mix(l.P[bi],l.P[bi+1],bh);float x=dot(e,b),y=dot(e,n),z=(t<=0||t>=1)?dot(e,T):0;
 float pr=(l.rt+(1-l.rt)*sstep(0,.28f+.10f*sstep(.5f,.1f,l.rt),t))*powf(std::max(1e-3f,1-powf(t,l.te)),l.te<2.f?1.05f:.85f);float W=l.W*pr+.0012f,H=l.H*(.55f+.45f*pr)*powf(std::max(1e-3f,1-powf(t,5.f)),.5f)+.0010f;
 float s=x/W;float g=0;if(std::fabs(s)<1.3f){float k=s*l.rid*.5f+.18f*sinf(t*7+l.ph)+l.ph;float f=k-floorf(k)-.5f;g=(.21f*(1+cosf(f*2*PI))-.14f)*H*sstep(.011f,.026f,2*W/l.rid)*sstep(1.05f,.7f,std::fabs(s));} // 山と山のあいだは鋭い谷
 float k0=hypotf(s,y/H),k1=hypotf(x/(W*W),y/(H*H));float d=k1<1e-6f?-std::min(W,H):k0*(k0-1)/k1;d-=g;if(std::fabs(z)>1e-5f)d=sqrtf(std::max(d,0.f)*std::max(d,0.f)+z*z);return d*.80f;}
static std::vector<Tress> TR;
static float uniTorsoHead(V3 p){return smin(uniTorso(p),uniSkull(p),.050f);}
static void initUni(){Rng r(11);TR.clear();SDF f=uniTorsoHead;auto hug=[&](V3 p,float off){for(int k=0;k<9;k++){float d=f(p);V3 g=grad(f,p,.006f);float l=dot(g,g);p+=g*((off-d)/std::max(l,.4f))*.85f;}return p;};
 static const std::vector<V3> CR={{-.418f,1.312f,0},{-.340f,1.290f,0},{-.250f,1.215f,0},{-.178f,1.105f,0},{-.112f,.985f,0},{-.045f,.870f,0},{.030f,.775f,0},{.120f,.700f,0}};
 auto add=[&](std::vector<V3> pts,float o0,float o1,float W,float H,int rid,bool hugIt=true,V3 up=V3()){Tress l;l.W=W;l.H=H;l.rid=rid;l.ph=r.f()*6;for(size_t k=0;k<pts.size();k++){float t=k/(pts.size()-1.f);V3 q=hugIt?hug(pts[k],mix(o0,o1,t)):pts[k];l.c.push_back(q);l.n.push_back(hugIt?norm(grad(f,q,.012f)):up);}bake(l);TR.push_back(l);};
 // たてがみ: 根元を首すじに置き、重さで縦に落ちながら大きくうねる。隣どうしの波をそろえ、長さと太さだけ変える
 for(int side=0;side<2;side++){float s=side?-1.f:1.f;for(int lay=0;lay<2;lay++){int n=lay?11:10;for(int i=0;i<n;i++){float t=clamp((i+(lay?.15f:.65f)+r.r(-.12f,.12f))/(n-.2f),.0f,1.f);V3 a=catmull(CR,t);float L=mix(.46f,.27f,t)*(lay?1.f:.86f)*r.r(.70f,1.22f)*(side?.8f:1.f);std::vector<V3> c;float ph=t*2.6f+r.r(-.55f,.55f),am=.026f+.026f*r.f();/* 耳のうしろの房は、まっすぐ下げると前の縁がカーテンのように切れる: 首に沿って後ろへ流し、長さも大きく変えて縁をほどく */float fr=sstep(.30f,.02f,t),bk=fr*(.030f+.105f*r.f());L*=mix(1.f,.52f+.62f*r.f(),fr);for(int k=0;k<=7;k++){float u=k/7.f;V3 q=a+V3(bk*powf(u,1.35f)-.030f*sinf(u*2.2f)*(1-t)*(1-fr)+am*sinf(ph+u*5.6f)*sstep(0,.40f,u)+.030f*u*u,-L*u,s*(.004f+.080f*sstep(0,.32f,u)));q=q+V3(.014f,.012f,0)*((1-u)*(1-u));c.push_back(q);}
   add(c,mix(lay?.012f:.003f,-.022f,fr)/* うなじの房は首の中から生え、面に沿ってなめらかに持ち上がる */,lay?.007f:.001f,(lay?.044f:.048f)*r.r(.66f,1.34f)*mix(1.f,.85f,t),lay?.0285f:.0190f,lay?2:3);TR.back().rt=mix(.62f,.10f,fr);}}}
 // 前髪: 両耳のあいだから角の両わきへ、長さの違う細い房が額に沿って流れる
 for(int i=0;i<8;i++){static const float Z0[8]={-.024f,-.015f,-.008f,-.003f,.025f,.016f,.009f,.003f},Z1[8]={-.056f,-.044f,-.038f,-.035f,.058f,.047f,.040f,.036f},Z2[8]={-.060f,-.041f,-.034f,-.030f,.062f,.044f,.036f,.032f},LN[8]={.105f,.140f,.118f,.082f,.092f,.146f,.126f,.088f},OF[8]={.003f,.005f,.006f,.003f,.003f,.005f,.006f,.003f};std::vector<V3> c;for(int k=0;k<=9;k++){float u=k/9.f,uu=-.022f+LN[i]*u;float z=mix(mix(Z0[i],Z1[i],sstep(-.02f,.060f,uu)),Z2[i],sstep(.095f,.165f,uu))+.0045f*sinf(u*7.f+i*1.1f)*sstep(.4f,.8f,u);float v=.150f;for(int it=0;it<60;it++){float d=uniTorsoHead(fromHead(hp(uu,v,z)))-mix(OF[i],OF[i]*.35f,u);if(d<.0004f)break;v-=std::max(d*.7f,.0002f);}c.push_back(fromHead(hp(uu,v,z)));}Tress l;l.W=(i%4==2?.0190f:.0165f);l.H=.0105f;l.rid=2;l.rt=.40f;l.ph=r.f()*6;l.k=.0075f;l.c=c;for(auto&q:c){V3 g=norm(grad(uniTorsoHead,q,.016f));l.n.push_back(g);}bake(l);TR.push_back(l);}
 // 尾: たてがみと同じ大きな房。付け根から持ち上がって落ち、ゆるいS字を描いて台に着き、先は長さの違う数本に分かれて外へ返る
 {static const std::vector<V3> TC={{.680f,.375f,0},{.750f,.432f,.006f},{.842f,.412f,.030f},{.902f,.318f,.075f},{.906f,.210f,.130f},{.888f,.120f,.195f},{.866f,.056f,.280f},{.868f,.034f,.365f},{.935f,.024f,.430f}};static const std::vector<V3> TB={{.20f,.96f,.10f},{.50f,.84f,.16f},{.92f,.34f,.22f},{.97f,.10f,.26f},{.92f,.16f,.40f},{.72f,.50f,.50f},{.28f,.88f,.38f},{.02f,1,.10f},{0,1,.02f}};
 static const float SL[11]={-.44f,.42f,-.24f,.22f,0.f, -.36f,.34f,-.13f,.15f, .02f,-.28f},LL[11]={.90f,.93f,.97f,1.0f,.95f, .86f,.94f,1.0f,.90f, .84f,.80f};
 for(int i=0;i<11;i++){int lay=i<5?0:i<9?1:2;float sd=SL[i],L=LL[i],ph=sd*2.2f+lay*.9f;std::vector<V3> c,un;Tress l;l.te=2.4f;l.W=(lay==0?.048f:lay==1?.040f:.030f)*r.r(.92f,1.10f);l.H=lay==0?.034f:lay==1?.029f:.022f;l.rid=lay==2?1:2;l.ph=r.f()*6;for(int k=0;k<=9;k++){float u=k/9.f,q=u*L;V3 a=catmull(TC,q),T=norm(catmull(TC,std::min(q+.03f,1.f))-catmull(TC,std::max(q-.03f,0.f))),N=norm(catmull(TB,q));N=norm(N-T*dot(N,T));V3 B=cross(T,N);
   float wd=mix(.050f,.185f,sstep(.04f,.52f,q))*mix(1.f,.92f,sstep(.7f,1.f,q));float side=sd*wd*(1-.74f*sstep(.58f,1.f,q))+.022f*sinf(ph+q*8.5f)*sstep(.10f,.42f,q)*(1-.7f*sstep(.70f,1.f,q));/* 先は筆のように一つへ集まる（広げると指に見える） */float up=(lay==0?.002f:lay==1?.020f:.034f)*(.5f+.5f*sstep(0,.2f,q))-.9f*sd*sd*wd*sstep(0,.3f,q)+.010f*sinf(ph*1.3f+q*7.f)*sstep(.15f,.5f,q)-.010f*lay*sstep(.70f,1.f,q);V3 p=a+B*side+N*up;p.y=std::max(p.y,.014f+l.H*.55f*(1-.6f*u)+.014f*lay);p.y-=.010f*sstep(.70f,1.f,q);/* 先は台の雪へ沈める */c.push_back(p);un.push_back(norm(N+B*(sd*1.3f)));}l.c=c;l.n=un;bake(l);TR.push_back(l);}}}
static float uniLegs(V3 p){float d=1e9;auto seg=[&](V3 a,V3 b,float r1,float r2,float k){d=smin(d,sdCone(p,a,b,r1,r2),k);};auto hoof=[&](V3 q,V3 a,V3 dir,V3 toe,float r,float ly=0){/* ly=1: 横たわった足。底は後ろ下を向くので、つま先が前へ長く、かかとへ斜めに切れ上がる *//* つま先が長く、裏は斜めに平ら。冠（毛ぎわ）に細い段 */toe=norm(toe-dir*dot(toe,dir));V3 c=q-a;float t=dot(c,dir)/r,y=dot(c,toe)/r;float h=sdCone(q,a-dir*(r*.10f)-toe*(r*.02f),a+dir*(r*1.95f)+toe*(r*.10f),r*.99f,r*(1.22f-.12f*ly));h=smax(h,((t-1.40f+.04f*ly)*(.88f-.06f*ly)-y*(.47f-.19f*ly))*r,.0052f+.0085f*ly);{/* 裏の中くぼみと、かかとの割れ目（蹄叉） */float s_=dot(c,cross(dir,toe))/r;h=smax(h,-(len(V3(t-1.62f-y*.40f,(y-.10f)*.9f,s_))-.52f)*r*.55f,.006f);h=smax(h,-std::max(std::fabs(s_)*r-.0022f,(y+.62f)*r),.004f);}h-=.0022f*bell(t-.06f-y*.18f,.13f);h+=.0030f*bell(t+.24f-y*.18f,.10f);h=smax(h,-((t+.42f)*r),.004f);return h;};auto foot=[&](V3 a,V3 dir,V3 toe,float r,float ly=0){d=smin(d,hoof(p,a,dir,toe,r,ly),.0045f);};
 // 手前の前脚: ひざを高く立て、すねを内へ折る（原画）
 seg({-.235f,.335f,.140f},{-.420f,.345f,.166f},.112f,.080f,.04f);seg({-.420f,.345f,.166f},{-.680f,.390f,.170f},.084f,.0490f,.03f);seg({-.690f,.390f,.170f},{-.716f,.366f,.170f},.0450f,.0430f,.018f);seg({-.722f,.352f,.170f},{-.622f,.140f,.172f},.0400f,.0305f,.030f);/* ひざの前の角ばった骨と、後ろへ出る小さな骨 */seg({-.728f,.385f,.158f},{-.728f,.385f,.182f},.0285f,.0285f,.012f);seg({-.672f,.352f,.170f},{-.660f,.366f,.170f},.0175f,.0150f,.010f);seg({-.678f,.340f,.170f},{-.584f,.150f,.172f},.0150f,.0165f,.008f);/* すねの後ろの腱: 骨とのあいだに浅い溝が残る */seg({-.622f,.140f,.160f},{-.622f,.140f,.184f},.0330f,.0330f,.026f);seg({-.596f,.128f,.172f},{-.594f,.124f,.172f},.0210f,.0190f,.020f);seg({-.620f,.120f,.172f},{-.649f,.060f,.172f},.0305f,.0325f,.022f);foot({-.655f,.044f,.172f},norm(V3(-.42f,-.90f,0)),V3(-1,.3f,0),.0360f);
 // 奥の前脚: 前へ伸ばす
 seg({-.260f,.295f,-.125f},{-.415f,.222f,-.148f},.104f,.074f,.04f);seg({-.415f,.222f,-.148f},{-.655f,.135f,-.135f},.072f,.0420f,.03f);seg({-.660f,.135f,-.135f},{-.690f,.125f,-.133f},.0430f,.0400f,.018f);seg({-.695f,.122f,-.133f},{-.880f,.054f,-.120f},.0385f,.0305f,.016f);seg({-.682f,.150f,-.145f},{-.682f,.150f,-.121f},.0230f,.0230f,.012f);seg({-.700f,.084f,-.133f},{-.872f,.024f,-.120f},.0145f,.0160f,.008f);seg({-.888f,.052f,-.132f},{-.888f,.052f,-.108f},.0320f,.0320f,.020f);seg({-.900f,.049f,-.119f},{-.950f,.036f,-.116f},.0300f,.0315f,.014f);foot({-.965f,.034f,-.115f},norm(V3(-1,-.05f,.05f)),V3(0,1,0),.0340f,1.f);
 for(float s:{-1.f,1.f}){V3 q={p.x,p.y,p.z*s};/* 奥の足は手前の足の陰へたたむ（腹の下から、ひづめだけがのぞくと切れた脚に見える） */auto X=[&](float x){return s>0||x>.56f?x:.56f-(.56f-x)*.50f;};float e=sdCone(q,{.47f,.24f,.170f},{.205f,.190f,.205f},.135f,.092f);e=smin(e,sdCone(q,{.205f,.180f,.215f},{.560f,.096f,.275f},.084f,.0600f),.075f);e=smin(e,sdCone(q,{.560f,.086f,.292f},{.632f,.078f,.300f},.0540f,.0400f),.022f);e=smin(e,sdCone(q,{.575f,.062f,.300f},{X(.150f),.046f,.345f},.0480f,.0330f),.040f);e=smin(e,sdCone(q,{X(.138f),.046f,.345f},{X(.118f),.046f,.347f},.0445f,.0430f),.022f);e=smin(e,sdCone(q,{X(.105f),.045f,.348f},{X(.045f),.043f,.352f},.0300f,.0305f),.020f);
  e=smin(e,hoof(q,V3(X(.030f),.040f,.353f),norm(V3(-1,-.02f,.06f)),V3(0,.98f,.20f),.0380f,1.f),.0045f);d=std::min(d,e);}
 return d;}
static float uniHair(V3 p,float cur){float d=1e9;for(auto&l:TR)d=smin(d,sdTress(p,l,std::min(d,cur)),l.k);return d;}
static float uniFig(V3 p){float d=smin(uniTorso(p),uniLegs(p),.045f+.045f*sstep(.05f,.30f,p.x));d=smin(d,uniHead(p),.040f*sstep(1.36f,1.26f,p.y)+.004f);float h=uniHair(p,d);return smin(d,h,.0110f);}
