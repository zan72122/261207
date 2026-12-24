// 氷の彫刻（ユニコーン・白鳥・睡蓮）: 自作SDF → メッシュ＋溶け用の属性（なめらか版位置・厚み・中軸点・霜・AO）
#include "unicorn.h"
#include "clay.h"
#include <queue>
std::string OUT="build/raw";
static float drum(V3 p,float R,float H){float r=hypotf(p.x,p.z);float d=std::max(r-R,std::fabs(p.y-H*.5f)-H*.5f);float a=atan2f(p.z,p.x);
 d=sdBox({r-R*.5f,p.y-H*.5f,0},{R*.5f*.88f,H*.5f,1},.03f);d=smin(d,sdBox({r-R*.5f,p.y-.07f,0},{R*.5f*1.12f,.07f,1},.025f),.03f);d=smin(d,sdBox({r-R*.5f,p.y-H+.05f,0},{R*.5f*1.06f,.05f,1},.022f),.03f);d=std::min(d,sdBox({r-R*.5f,p.y-H+.13f,0},{R*.5f*.96f,.02f,1},.012f));
 float fl=std::fabs(fmodf(a+10*PI,2*PI/22)-PI/22)*R*.88f;float ye=std::max(std::fabs(p.y-H*.47f)-(H*.5f-.25f),0.f)*.42f;/* 溝の上下の端は、棚を作らずに浅くなって消える（平らな底は、光を集めて閉じたまぶたに見える） */float g=sqrtf(fl*fl+(r-R*.93f)*(r-R*.93f)+ye*ye)-.036f;d=smax(d,-g,.012f);return d;}
// ---------------- ユニコーンの体は unicorn.h
static float uniBase(V3 p){ // 天面 y=PH。原画の台座: 斜めに流れる不ぞろいなひだの岩が、同じ幅の澄んだ角氷の上に載る（レースのような裾は付けない）
 const float hx=1.055f,hz=.545f;V3 b(p.x-.02f,0,p.z-.03f);float s=std::fabs(b.x)-hx>std::fabs(b.z)-hz?(b.x>0?hx+hz-clamp(b.z,-hz,hz):3*hx+3*hz+clamp(b.z,-hz,hz)):(b.z>0?clamp(b.x,-hx,hx):2*hx+2*hz-clamp(b.x,-hx,hx)); // 縁に沿った道のり
 float a=atan2f(p.z*1.7f,p.x),h=PH-p.y,s1=s+h*(.30f+.55f*vnoise({b.x*1.7f+3.f,1.f,b.z*1.7f}));
 float aa=s1*PI*22/(4*(hx+hz))+4.2f*vnoise({b.x*1.7f,5.f,b.z*1.7f}),r0=std::fabs(sinf(aa)),tr=1-std::fabs(2*(aa/PI-floorf(aa/PI))-1),r1=mix(r0,tr,.45f),r2=std::fabs(sinf((s1+h*.35f)*17.3f+3.1f*vnoise({b.x*3.1f,2.f,b.z*3.1f})));float w=fbm({p.x*2.4f,1.f,p.z*2.4f},3),dp=.45f+.9f*vnoise({b.x*3.f+7.f,1,b.z*3.f});
 float dn=sstep(PH-.004f,PH-.085f,p.y);float fold=((powf(r1,.72f)-1)*.070f*dp+(r2-1)*.013f)*dn; // 山は面が立ち、谷は鋭く、深さも幅もそろわない
 float top=sdBox(p-V3(.02f,PH-.12f,.03f),{hx,.12f,hz},.045f)-fold-w*.012f*(1-.5f*dn);
 float bl=sdBox(p-V3(.02f,.285f,.03f),{hx-.004f,.175f,hz-.004f},.016f)+.007f*fbm(p*3.f,2)+.0035f*std::fabs(sinf(a*9+p.y*3));
 float st=sdBox(p-V3(.02f,.055f,.03f),{1.20f,.085f,.68f},.022f)+.004f*fbm(p*5.f,2);
 return std::min(smin(top,bl,.018f),st);}
static float unicorn(V3 p){float b=uniBase(p);V3 q=p-V3(0,PH+.005f,0);float bb=sdAABB(q,{-1.12f,-.1f,-.45f},{1.12f,1.75f,.60f});if(bb>.3f)return std::min(b,bb+.05f);
 q.y=std::max(q.y,.027f);/* 台に着く所は、下端をまっすぐ下ろして雪で埋める（網目より薄いすき間があると、面がつぶれて穴があく） */float d=uniFig(q);
 return smin(b,d,.030f);}
// ---------------- 白鳥
// 羽根: なめらかな刃と、浮き出た一本の軸だけ（細かい羽枝を彫ると網目の細かさが足りず、しわの寄った葉に見える）。刃は軸を中心に少し傾け、隣の羽根の下へもぐり込ませる
static float feather(V3 p,V3 a,V3 dir,V3 nrm,float L,float w,float th){V3 t=norm(dir),n=norm(nrm-t*dot(nrm,t)),b=cross(n,t);V3 d=p-a;float u=dot(d,t)/L,uc=clamp(u),v=dot(d,b);float tp=clamp((uc-.62f)/.38f),hw=w*mix(.62f,1.f,sstep(0.f,.30f,uc))*sqrtf(std::max(.0004f,1-tp*tp*tp))*mix(.72f,1.f,sstep(-.01f,.14f,uc));
 float z=dot(d,n)-.11f*L*uc*(1-uc)+v*v*2.2f;float vr=std::min(1.f,std::fabs(v)/hw);float s=std::fabs(z)-th*(1-.26f*uc)*(1-.24f*vr*vr)-.0030f*std::max(0.f,1-(v*v)/(.0075f*.0075f))*(1-.6f*uc);float e=std::max(std::fabs(v)-hw,std::max(-u,u-1)*L);return smax(e,s,.0085f);}
struct Fe{V3 a,d,n;float L,w,th;};static std::vector<Fe> WING;static std::vector<V3> ARM,NECK;static std::vector<float> NR;
static V3 bsp(const std::vector<V3>&P,float t){int n=P.size()-3;float f=clamp(t)*n;int i=std::min((int)f,n-1);f-=i;float f2=f*f,f3=f2*f;return P[i]*((1-3*f+3*f2-f3)/6)+P[i+1]*((4-6*f2+3*f3)/6)+P[i+2]*((1+3*f+3*f2-3*f3)/6)+P[i+3]*(f3/6);}
static void initSwan(){ // 左右共通（z>0側）: 肩→ひじ→手首→翼の先へ反る腕の骨に、風切羽・大雨覆・小雨覆の3列を瓦のように重ねる
 const std::vector<V3> A={{-.10f,.17f,.10f},{-.17f,.29f,.150f},{-.195f,.45f,.205f},{-.145f,.63f,.232f},{-.045f,.78f,.228f},{.065f,.905f,.200f},{.17f,1.00f,.165f}};for(int i=0;i<=18;i++)ARM.push_back(bsp(A,i/18.f));
 const int NF[3]={14,13,12};for(int row=0;row<3;row++)for(int i=0;i<NF[row];i++){float t=(i+(row==1?.35f:row==2?.1f:0.f))/(NF[row]-.4f);V3 r0=bsp(A,mix(.02f,.99f,t));float ang=mix(-.02f,1.02f,powf(t,1.05f))+(row==0?0.f:row==1?.05f:.12f);V3 dir(cosf(ang),sinf(ang),mix(.10f,-.20f,t)),nr=norm(V3(-.10f,-.06f-.12f*t,1)),b=norm(cross(nr,dir));
   float L=(row==0?.315f+.165f*sinf(PI*(.10f+.72f*t)):row==1?.215f+.070f*sinf(PI*(.1f+.75f*t)):.125f+.03f*sinf(PI*t)),w=row==0?.056f:row==1?.046f:.038f;WING.push_back({r0+dir*(row==0?0.f:row==1?.006f:.016f)+nr*((row==0?-.008f:row==1?.016f:.034f)*mix(1.f,.55f,t)),dir,norm(nr-b*.27f),L,w,row==0?.0118f:row==1?.0110f:.0110f});}
 const std::vector<V3> K={{-.10f,.13f,0},{-.24f,.17f,0},{-.385f,.265f,0},{-.450f,.42f,0},{-.395f,.575f,0},{-.290f,.705f,0},{-.228f,.835f,0},{-.262f,.965f,0},{-.355f,.985f,0},{-.425f,.925f,0},{-.48f,.90f,0}},R={{.15f,0,0},{.148f,0,0},{.120f,0,0},{.088f,0,0},{.068f,0,0},{.057f,0,0},{.051f,0,0},{.048f,0,0},{.047f,0,0},{.046f,0,0},{.044f,0,0}};
 for(int i=0;i<=44;i++){NECK.push_back(bsp(K,i/44.f));NR.push_back(bsp(R,i/44.f).x);}}
static const float SH=.60f;
// 体の羽: うろこ状に重なる小さな羽の浮き彫り。u=頭から尾へ、v=体のまわり。尾へ向かって厚くなり、先で次の羽へすとんと落ちる
static float scales(float u,float v,float pu,float pv){float best=0;int iu=(int)std::floor(u/pu);for(int k=-1;k<=1;k++){int r=iu+k;float off=(r&1)?.5f:0.f;float c=v/pv+off;float j=std::floor(c),fv=(c-j-.5f)*2.f;float rn=sinf(r*12.9898f+j*78.233f)*43758.5453f;rn-=std::floor(rn);float rm=sinf(r*39.3f+j*11.13f)*24634.63f;rm-=std::floor(rm);/* 一枚ずつ長さ・浮き・ねじれを変える */float tip=(r+1.f)*pu+pu*(.80f*powf(std::max(0.f,1-fv*fv),.8f)-.42f+.34f*(rn-.5f)+.20f*(rm-.5f)*fv);float s=(tip-u)/(1.9f*pu);if(s<0||s>1)continue;float h=powf(1-s,1.25f)*(.62f+.55f*rm)*(1-.28f*fv*fv)*sstep(0.f,.16f,s)+.10f*(1-s)*sstep(.16f,.0f,std::fabs(fv))*sstep(.02f,.2f,s);best=std::max(best,h);}return best;}
static float swan(V3 p){float b=drum(p,.56f,SH-.05f);{float r=hypotf(p.x,p.z);float w=sdBox({r-.24f,p.y-SH+.03f,0},{.24f,.05f,1},.03f)-.010f*sinf(r*46.f)*sstep(.48f,.2f,r);b=smin(b,w,.03f);}
 V3 q=p-V3(.03f,SH-.02f,0);float bb=sdAABB(q,{-.72f,-.1f,-.45f},{.80f,1.32f,.45f});if(bb>.25f)return std::min(b,bb+.05f);
 // 胴: 胸の張った舟形。尾へ向かって細く持ち上がる
 float d=sdEll(q-V3(.02f,.17f,0),{.40f,.185f,.205f});d=smin(d,sdEll(q-V3(-.20f,.185f,0),{.19f,.175f,.168f}),.12f);d=smin(d,sdCone({q.x,q.y,q.z/1.35f},{.28f,.20f,0},{.50f,.285f,0},.105f,.026f)*.85f,.10f);
 // S字の首: 胸から前へふくらみ、後ろへ反ってから、頭を前へ伏せる
 {float best=1e9;for(size_t i=0;i+1<NECK.size();i++)best=std::min(best,sdCone(q,NECK[i],NECK[i+1],NR[i],NR[i+1]));d=smin(d,best,.050f);}
 // 頭・額のこぶ・嘴（付け根は太く、先は平たく、わずかに下を向く）
 d=smin(d,sdEll(rotZ(q-V3(-.405f,.945f,0),.30f),{.074f,.047f,.0440f}),.050f);d=smin(d,sdCone({q.x,q.y,q.z/1.02f},{-.420f,.941f,0},{-.498f,.921f,0},.0430f,.0265f),.030f); // 頬から嘴へ、くさび形に細まる顔
 {/* 嘴: 付け根は顔と同じ高さから始まり、上の線はこぶの前でなだらかにくぼんで、長く平たいへら先へ下りる。わきに細長い鼻孔 */
  float u=clamp((-.470f-q.x)/.150f,0.f,1.35f),us=clamp(u),yt=mix(.9520f,.8840f,us)-.0015f*sinf(us*PI)-.004f*sstep(.80f,1.05f,u),yb=mix(.8940f,.8600f,us)-.0030f*sinf(us*PI)-.005f*sstep(.86f,1.05f,u),yc=(yt+yb)*.5f,hy=std::max(.0050f,(yt-yb)*.5f),wz=mix(.0270f,.0185f,sstep(.0f,.60f,u))+.0050f*sstep(.55f,.84f,u);
  float cap=sqrtf(std::max(0.f,1.f-powf(clamp((u-.78f)/.26f),2.f)));wz*=std::max(cap,.08f);hy*=mix(.55f,1.f,cap);
  float ex=q.z/wz,ey=(q.y-yc)/hy,k=sqrtf(ex*ex+ey*ey);float bk=(k-1)*std::min(hy,wz)*.85f;bk=std::max(bk,(u-1.04f)*.150f);bk=std::max(bk,q.x+.455f);
  d=smin(d,bk,.026f);
  d=smin(d,sdEll(rotZ(q-V3(-.4930f,.9490f,0),.62f),{.0190f,.0125f,.0135f}),.018f);/* 額のこぶ */
  {float g=(-q.x-.4870f)+.42f*(q.y-.930f);d+=.0019f*bell(g/.0070f,1.f)*sstep(-.445f,-.470f,q.x);}/* 顔と嘴の境: 浅い溝 */
  for(float s:{-1.f,1.f}){V3 h=rotZ(q-V3(-.5400f,.9060f,s*.0205f),.45f);d=smax(d,-sdEll(h,{.0120f,.0046f,.0062f}),.0050f);}}
 for(float s:{-1.f,1.f})d=smax(d,-sdSphere(q-V3(-.446f,.955f,s*.0505f),.0082f),.0050f);
 // 翼
 V3 w={q.x,q.y,std::fabs(q.z)};float f=1e9;{for(size_t i=0;i+1<ARM.size();i++)f=std::min(f,sdCone(w,ARM[i],ARM[i+1],mix(.050f,.0135f,i/18.f),mix(.050f,.0135f,(i+1)/18.f)));}for(auto&e:WING){V3 c=e.a+e.d*(e.L*.5f);if(len(w-c)-e.L*.62f>std::min(f,.12f)+.02f)continue;f=smin(f,feather(w,e.a,e.d,e.n,e.L,e.w,e.th)*.8f,.0105f);}/* 羽根と羽根の細いすき間は埋める: 網目より細い溝は、破れた縁になる */
 {/* 胴と胸の羽並み、首のこまかい羽: なめらかな塊のままだと、舟や陶器の器に見える */float ph=atan2f(std::fabs(q.z),q.y-.15f),r=hypotf(q.z,q.y-.15f);float bw=sstep(-.44f,-.30f,q.x)*sstep(.42f,.30f,q.x)*sstep(.40f,.30f,q.y)*sstep(.015f,.06f,q.y);if(bw>.001f&&d<.05f)d-=.0105f*bw*mix(.62f,1.f,sstep(-.30f,.05f,q.x))*scales(q.x+.16f*q.y,ph*.19f+.02f,.074f,.053f);
  float nw=sstep(.30f,.42f,q.y)*sstep(.90f,.80f,q.y)*sstep(-.20f,-.26f,q.x);if(nw>.001f&&d<.03f)d-=.0036f*nw*scales(.95f-q.y+.02f*sinf(ph*2.f),ph*.055f+.3f,.043f,.026f);(void)r;}
 d=smin(d,f,.020f);
 for(int i=0;i<7;i++){float a=(i-3)*.21f;d=smin(d,feather(q,{.34f,.235f-.006f*std::abs(i-3),a*.10f},{cosf(a)*.95f,.40f,sinf(a)},{-.4f,1,.10f*(i-3)},.26f-.012f*std::abs(i-3),.040f,.011f)*.8f,.006f);}
 return smin(b,d,.022f);}
// ---------------- 睡蓮（大きな氷の花）
static const float FH=.62f;struct Pe{float az,tilt,L,W,R,y,c;};static std::vector<Pe> PET;
static void initLily(){Rng r(5);auto ring=[&](int n,float off,float tilt,float L,float W,float R,float y,float c){for(int i=0;i<n;i++)PET.push_back({off+i*2*PI/n+r.r(-.07f,.07f),tilt+r.r(-.055f,.055f),L*r.r(.94f,1.05f),W*r.r(.95f,1.05f),R,y+r.r(-.006f,.006f),c+r.r(-.25f,.25f)});};ring(9,0,.26f,.64f,.150f,.86f,.00f,1.f);ring(8,.35f,.58f,.585f,.146f,.66f,.02f,.55f);ring(7,.1f,.90f,.49f,.128f,.52f,.035f,.15f);ring(5,.5f,1.17f,.375f,.102f,.43f,.05f,-.2f);}
// 蓮の花びら: 根元は細く、六分目で一番ふくらみ、先はすっと細まって小さくとがる。内へ丸く抱え、先だけわずかに外へ返る
static float pw(float u){u=clamp(u,0.f,1.f);return 1.16f*powf(std::max(u,1e-4f)*.97f+.03f,.62f)*powf(std::max(1-powf(u,3.1f),0.f),.74f);}
static float petal(V3 p,const Pe&e){V3 q=rotY(p-V3(0,e.y,0),e.az);q=rotZ(q,-e.tilt);float u=q.x/e.L,v=q.z,uc=clamp(u,0.f,1.f);
 float cup=2.3f*mix(1.f,.55f,sstep(.55f,1.f,uc)),bend=q.y-e.R*(1-sqrtf(std::max(.02f,1-std::min(.96f,(q.x*q.x*.50f+v*v*cup)/(e.R*e.R)))))+.052f*e.c*powf(sstep(.52f,1.f,uc),1.6f);
 float hw=e.W*pw(u),dw=(pw(std::min(uc+.01f,1.f))-pw(std::max(uc-.01f,0.f)))*e.W/(.02f*e.L),sl=1/sqrtf(1+dw*dw);float ed=std::max((std::fabs(v)-hw)*sl,std::max(-q.x,(u-1)*e.L));
 float x=v/std::max(hw,.02f),fl=sstep(.06f,.35f,uc)*sstep(1.f,.80f,uc);float th=mix(.0132f,.0088f,std::min(x*x,1.f))-.0016f*sstep(.7f,1.f,uc);float vein=.0024f*cosf(x*10.5f)*fl*(1-.6f*std::min(x*x,1.f))-.0036f*expf(-x*x*90)*fl; // 縦の筋と、まん中の浅い溝
 return smax(ed*.85f,std::fabs(bend)-th-vein,.0085f);}
static float lily(V3 p){float r=hypotf(p.x,p.z);float b=drum(p,.44f,.20f);float a=atan2f(p.z,p.x);/* 茎は下から花の付け根まで、くびれのない一本の杯形に広がる（ふくらみ＋くびれは、氷の屈折で「目と鼻」に見える） */float ty=clamp((p.y-.12f)/(FH-.06f),0.f,1.f),sr=.056f+.030f*(1-ty)*(1-ty)*(1-ty)+.105f*ty*ty*ty*ty;float st=std::max((r-sr)*.88f,p.y-(FH+.03f));st+=.0048f*sinf(a*7+p.y*11)*(1-ty*ty);b=smin(b,st,.05f);
 V3 q=p-V3(0,FH,0);if(sdAABB(q,{-.72f,-.12f,-.72f},{.72f,.66f,.72f})>.25f)return std::min(b,std::max(.2f,sdAABB(q,{-.72f,-.12f,-.72f},{.72f,.66f,.72f})));
 float d=1e9;for(auto&e:PET)d=smin(d,petal(q,e)*.72f,.006f);
 float c=sdEll(q-V3(0,.10f,0),{.075f,.060f,.075f});for(int i=0;i<16;i++){float t=i*2.399f,k=.028f+.0042f*i;c=smin(c,sdCone(q,{k*.6f*cosf(t),.12f,k*.6f*sinf(t)},{k*1.35f*cosf(t),.235f-.003f*i,k*1.35f*sinf(t)},.0075f,.0105f),.008f);}
 // 葉の皿
 float lf=1e9;{/* 花を受ける一枚の大きな丸い葉: 縁がゆるく波打って反り、放射の葉脈と一つの切れ込み。ばらばらの葉は、低い目線から舌のように見える */float rr=hypotf(q.x,q.z),an=atan2f(q.z,q.x),R=.455f*(1+.022f*sinf(an*3+.6f)+.014f*sinf(an*7+1.1f)),k=std::min(rr/R,1.15f);
  float y=q.y+.205f-.120f*powf(k,3.0f)*(.80f+.34f*sinf(an*5+.8f)+.16f*sinf(an*3+2.f));float vn=std::fabs(sinf(an*6.5f+.25f*sinf(rr*14)));float th=.0110f+.0062f*sstep(.0165f,.0f,vn*std::max(rr,.05f)/6.5f)*sstep(.07f,.16f,rr)*sstep(R,R*.80f,rr);float da=atan2f(sinf(an-2.0f),cosf(an-2.0f));float cut=std::fabs(da)*rr-(.012f+.16f*std::max(rr-.12f,0.f));float l1=smax(rr-R,std::fabs(y)-th,.012f);l1=smax(l1,-cut*.8f,.014f);lf=l1*.72f;}
 return smin(b,smin(std::min(d,c),lf,.02f),.025f);}
int main(int argc,char**argv){float q=argc>1?atof(argv[1]):1.f;std::string only=argc>2?argv[2]:"";initUni();initSwan();initLily();
 struct J{const char*n;SDF f;V3 lo,hi;float h,h0;int tri;}js[]={{"unicorn",unicorn,{-1.35f,-.06f,-.80f},{1.35f,2.45f,.90f},.0080f,.0130f,160000},{"swan",swan,{-.80f,-.06f,-.72f},{.95f,1.90f,.72f},.0070f,.0110f,120000},{"lily",lily,{-.80f,-.06f,-.80f},{.80f,1.35f,.80f},.0070f,.0103f,80000}};
 for(auto&j:js){if(only.size()&&only!=j.n)continue;Timer T;const bool uni=std::string(j.n)=="unicorn";j.h*=q;Mesh m=uni?surfaceNetsAx(j.f,axis(j.lo.x,j.hi.x,j.h,-.84f,.10f,j.h*.58f),axis(j.lo.y,j.hi.y,j.h,PH+.56f,PH+1.42f,j.h*.58f),axis(j.lo.z,j.hi.z,j.h,-.12f,.24f,j.h*.58f),3):surfaceNets(j.f,j.lo,j.hi,j.h,3);const float IT=(j.h0/j.h)*(j.h0/j.h);auto its=[&](int k){return (int)(k*IT)/2*2;};
  {Mesh o=m;o.i.clear();for(size_t t=0;t<m.i.size();t+=3){V3 c=(m.p[m.i[t]]+m.p[m.i[t+1]]+m.p[m.i[t+2]])/3;if(c.y>-.03f)for(int k=0;k<3;k++)o.i.push_back(m.i[t+k]);}compact(o);m=o;}
  // 最大連結成分だけ残す
  {std::vector<int> pa(m.p.size());for(size_t i=0;i<pa.size();i++)pa[i]=i;std::function<int(int)> F=[&](int x){while(pa[x]!=x)x=pa[x]=pa[pa[x]];return x;};for(size_t t=0;t<m.i.size();t+=3){int a=F(m.i[t]);pa[F(m.i[t+1])]=a;pa[F(m.i[t+2])]=a;}std::vector<int> c(m.p.size());for(size_t i=0;i<pa.size();i++)c[F(i)]++;int b=std::max_element(c.begin(),c.end())-c.begin();Mesh o=m;o.i.clear();for(size_t t=0;t<m.i.size();t+=3)if(F(m.i[t])==b)for(int k=0;k<3;k++)o.i.push_back(m.i[t+k]);printf("%s comps kept %zu/%zu\n",j.n,o.i.size(),m.i.size());compact(o);m=o;}
  size_t N=m.p.size();std::vector<std::vector<int>> nb(N);for(size_t t=0;t<m.i.size();t+=3)for(int k=0;k<3;k++){nb[m.i[t+k]].push_back(m.i[t+(k+1)%3]);}
  // 体積を保つ平滑（λ|μ, Taubin 1995）: 彫り溝だけ消え、角・耳・脚の太さは残る
  std::vector<V3> ps=m.p;for(int it=0;it<its(72);it++){std::vector<V3> z=ps;const float kf=it&1?-.575f:.55f;parallel(N,[&](int i){V3 s;for(int a:nb[i])s+=ps[a];if(nb[i].size()&&m.p[i].y>.0f)z[i]=ps[i]+(s/nb[i].size()-ps[i])*kf;},2048);ps=z;}
  BVH B;B.build(m);std::vector<float> D(N),A(N),fr(N);parallel(N,[&](int i){V3 n=m.n[i],p=m.p[i];Rng r(i+3);float s=0,w=0;for(int k=0;k<10;k++){V3 d=k?cosDir(-n,.22f*k/10.f,k*.618f+r.f()):-n;Hit h;float c=std::max(.2f,dot(d,-n));if(B.hit(p-n*.002f,d,2,h)){s+=std::min(h.t,.9f)*.5f*c;w+=1;}}D[i]=w>0?s/w:.01f;
   float a=0;for(int k=0;k<40;k++){V3 d=cosDir(n,(k+.5f)/40,k*.61803f+r.f()*.1f);Hit h;if(p.y+d.y*.5f<0){a+=.5f;continue;}a+=B.hit(p+n*.003f,d,.45f,h)?h.t/.45f*.7f:1;}A[i]=a/40;
   // 霜: 凸の稜線と細い溝（彫り跡）ほど白い
   V3 s2;for(int q:nb[i])s2+=m.p[q]-p;float el=1e-6f;for(int q:nb[i])el+=len(m.p[q]-p);el/=std::max<size_t>(nb[i].size(),1);float cv=nb[i].size()?dot(s2/nb[i].size(),n)*j.h/(el*el):0;fr[i]=cv;},64);
  for(int it=0;it<4;it++){auto z=D;auto y=A;auto x=fr;for(size_t i=0;i<N;i++){float s=D[i],a=A[i],f=fr[i];for(int q:nb[i]){s+=D[q];a+=A[q];f+=fr[q];}float k=nb[i].size()+1;z[i]=s/k;y[i]=a/k;if(it<2)x[i]=f/k;}D=z;A=y;fr=x;}
  // 溶けの行き先: 表面を「より厚く・より低い」方へ登った先の芯。先端は細い棘にならず、形を保ったまま根元へ縮む
  std::vector<float> Db(N),Tm(N);for(size_t i=0;i<N;i++){Db[i]=D[i];Tm[i]=std::max(D[i],.055f);}for(int it=0;it<its(40);it++){auto z=Db;auto y=Tm;for(size_t i=0;i<N;i++){float s=Db[i],t=Tm[i];for(int q:nb[i]){s+=Db[q];t+=Tm[q];}float k=nb[i].size()+1;z[i]=s/k;y[i]=t/k;}Db=z;Tm=y;}
  {double a=0;for(float t:Tm)a+=t;a/=N;const float BY=std::string(j.n)=="unicorn"?PH+.80f:std::string(j.n)=="swan"?SH+.62f:9.f;for(size_t i=0;i<N;i++){float hd=sstep(BY,BY+.25f,m.p[i].y);Tm[i]=std::max((float)a*.80f+Tm[i]*.20f,Tm[i])*(1+.30f*hd);}} // 細い所も全体と同じ割合で痩せる。頭と角は最後まで残る
  // 台座から網目をたどった道のり（最短路木）を根元側へ戻り、十分に太い所（胴の芯）に着いたら止まる
  std::vector<int> pa(N,-1),qu;std::vector<float> ds(N,1e9f);const float BT=std::string(j.n)=="unicorn"?PH-.02f:std::string(j.n)=="swan"?SH-.03f:.17f;const float TH=std::string(j.n)=="unicorn"?.150f:std::string(j.n)=="swan"?.120f:9.f;
  {std::vector<std::vector<int>> n2(N);for(size_t i=0;i<N;i++)for(int q:nb[i]){n2[i].push_back(q);n2[q].push_back(i);}typedef std::pair<float,int> PI2;std::priority_queue<PI2,std::vector<PI2>,std::greater<PI2>> Q;for(size_t i=0;i<N;i++)if(m.p[i].y<BT){ds[i]=0;pa[i]=i;Q.push({0,(int)i});}while(!Q.empty()){auto [d,i]=Q.top();Q.pop();if(d>ds[i])continue;for(int q:n2[i]){float e=d+len(m.p[q]-m.p[i]);if(e<ds[q]){ds[q]=e;pa[q]=i;Q.push({e,q});}}}}
  std::vector<int> go(N);for(size_t i=0;i<N;i++){int g=i,k=0;if(pa[i]>=0)while(m.p[g].y>=BT&&Db[g]<TH&&k++<600)g=pa[g];go[i]=g;}
  std::vector<float> ey(N,0);
  std::vector<V3> C(N);for(size_t i=0;i<N;i++){int g=go[i];C[i]=m.p[g]-m.n[g]*D[g];} // 像の芯は実行時に台の下へ沈める（sim.cpp の floorY）
  for(int it=0;it<its(90);it++){auto z=C;for(size_t i=0;i<N;i++){V3 s=C[i];for(int q:nb[i])s+=C[q];z[i]=s/(nb[i].size()+1.f);}C=z;}
  {std::vector<V3> a=m.p,b=m.n;for(int it=0;it<4;it++){const float kf=it&1?-.52f:.50f;auto z=a;auto y=b;parallel(N,[&](int i){V3 s,t;for(int q:nb[i]){s+=a[q];t+=b[q];}if(nb[i].size()){z[i]=a[i]+(s/nb[i].size()-a[i])*kf;y[i]=norm(b[i]+t*.5f/nb[i].size());}},2048);a=z;b=y;}m.p=a;m.n=b;} // 格子の細かいざらつきを取る
  // 間引き: 値はすべて細かい網目で求めてから、平らな所の頂点だけ減らす（残した頂点の値はそのまま）
  std::vector<float> wt(N,1.f);/* 細く、輪郭が背景にくっきり出る所（白鳥の首と頭、ユニコーンの頭とすね）は面を多く残す */for(size_t i=0;i<N;i++){V3 p=m.p[i];if(std::string(j.n)=="swan"&&p.x<-.10f&&p.y>SH+.24f&&std::fabs(p.z)<.13f)wt[i]=14.f;if(uni&&((p.y>PH+1.12f&&p.x<-.40f)||(p.x<-.54f&&p.y<PH+.46f)))wt[i]=4.f;}
  auto kp=decimate(m,j.tri,1e9f,.045f,false,&wt);auto pk=[&](auto&a){auto o=a;o.resize(kp.size());for(size_t i=0;i<kp.size();i++)o[i]=a[kp[i]];a=o;};pk(ps);pk(C);pk(D);pk(A);pk(fr);pk(Tm);pk(ey);
  printf("%s 向きの直し %d面\n",j.n,fixNormals(m));std::string n=j.n;saveMesh(n,m);save(n+"@s","f4",ps,3);save(n+"@c","f4",C,3);save(n+"@d","f4",D,1);save(n+"@o","f4",A,1);save(n+"@f","f4",fr,1);save(n+"@t","f4",Tm,1);save(n+"@y","f4",ey,1);
  if(uni){std::vector<V3> e;for(float s:{1.f,-1.f}){auto g=[&](V3 a){V3 w=HA*a.x+HF*a.y+V3(0,0,a.z*s);return rotY(w,HY);};V3 c=fromHead(hp(EYE.x,EYE.y,EYE.z*s))+V3(0,PH+.005f,0);V3 Y=cross(EO,EX);if(Y.y<0)Y=-Y;e.push_back(c);e.push_back(g(EO));e.push_back(g(Y));e.push_back(V3(ER));}save("eyes@e","f4",e,3);}
  if(argc>3){std::vector<Cam> V;if(uni)V={{{0,1.35f,5.4f},{0,1.15f,0},24},{{-1.6f,1.86f,2.0f},{-.58f,1.84f,.05f},15},{{-2.6f,1.7f,3.6f},{-.1f,1.2f,0},26},{{-1.25f,1.91f,1.5f},{-.60f,1.81f,.10f},8}};else V={{{-1.2f,1.2f,3.2f},{0,.85f,0},26},{{-1.2f,1.7f,1.9f},{-.1f,1.0f,0},24}};clay(m,V,900,700,2,"build/clay.ppm");}
  printf("  %.1fs\n",T.s());}
}
