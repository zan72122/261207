// detail.cpp — 近くで見たときの細部。1024² で継ぎ目なく繰り返す3枚組（albedo／normal +Y／ORM）を3種類、計算だけで作る
//   turned: 旋盤目・布で磨いた細い線・引っかき傷・小さな打ち傷   coat: 塗膜のゆず肌・刷毛目・細かい傷   crust: 錆・緑青・埃・汚れの粒
#include "pilot.h"
static float pn(float x,float y,int px,int py,int sd){int X=(int)std::floor(x),Y=(int)std::floor(y);float fx=x-X,fy=y-Y;auto g=[&](int i,int j){int a=((X+i)%px+px)%px,b=((Y+j)%py+py)%py;float t=u2f(hashc(hashc(a*73856093u,b*19349663u),sd))*2*PI;return std::cos(t)*(fx-i)+std::sin(t)*(fy-j);};auto q=[](float t){return t*t*t*(t*(t*6-15)+10);};float u=q(fx),v=q(fy);return mix(mix(g(0,0),g(1,0),u),mix(g(0,1),g(1,1),u),v)*1.5f;}
static float pfbm(vec2 p,int f,int o,int sd){float a=1,s=0;for(int i=0;i<o;i++){s+=a*pn(p.x*f,p.y*f,f,f,sd+i*31);f*=2;a*=.55f;}return s;}
static vec3 pwor(vec2 p,int f,int sd){float x=p.x*f,y=p.y*f;int X=std::floor(x),Y=std::floor(y);float a=9,b=9,id=0;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){uint32_t h=hashc(hashc(((X+i)%f+f)%f*73856093u,((Y+j)%f+f)%f*19349663u),sd);float dx=X+i+u2f(h)-x,dy=Y+j+u2f(hash32(h+1))-y,d=std::sqrt(dx*dx+dy*dy);if(d<a){b=a;a=d;id=u2f(hash32(h+2));}else b=std::min(b,d);}return {a,b,id};}
void buildDetail(Pilot&K,int R){
  const char*nm[3]={"turned","coat","crust"};K.D.resize(3);
  for(int d=0;d<3;d++){TexSet&t=K.D[d];t.name=nm[d];t.res=R;size_t N=(size_t)R*R;t.owner.assign(N,0);std::vector<float> H(N,0),L(N,0),Q(N,0),Wm(N,0);float tile=K.detailTile;
    // 傷：線分を1本ずつ描く（端は細く消える）。繰り返しの境をまたいでも切れない
    auto line=[&](std::vector<float>&B,float x,float y,float ang,float len,float wid,float amp,float bow){int n=std::max(8,(int)(len*2));for(int i=0;i<=n;i++){float s=i/(float)n-.5f;float a=ang+bow*s;float px=x+std::cos(a)*s*len,py=y+std::sin(a)*s*len;float w=wid*(.5f+.5f*(1-4*s*s)),A=amp*smooth(.5f,.36f,std::fabs(s));int r=std::ceil(w+1);for(int j=-r;j<=r;j++)for(int k=-r;k<=r;k++){int X=std::floor(px)+k,Y=std::floor(py)+j;float D=std::hypot(X+.5f-px,Y+.5f-py);float v=A*sat(w+.5f-D);float&o=B[(size_t)(((Y%R)+R)%R)*R+(((X%R)+R)%R)];o=std::max(o,v);}}};
    std::vector<float> S(N,0),P(N,0);Rng r(9001+d);
    if(d==0){for(int i=0;i<1500;i++){bool lng=i%9==0;float a=r.f()<.55f?(r.f()-.5f)*.35f:r.f()*PI;line(S,r.f()*R,r.f()*R,a,lng?r.f(120,520):r.f(18,120),lng?.55f:.40f,.18f+.75f*sqr(r.f()),(r.f()-.5f)*.7f);}for(int i=0;i<6;i++)line(S,r.f()*R,r.f()*R,r.f()*PI,r.f(120,380),.85f,.8f,(r.f()-.5f)*.4f);
      for(int i=0;i<420;i++)line(P,r.f()*R,r.f()*R,r.f()*PI,r.f(.5f,6.f),r.f(.5f,1.9f),r.f(.2f,1),0);}
    if(d==1){for(int i=0;i<420;i++)line(S,r.f()*R,r.f()*R,r.f()*PI,r.f(12,160),.45f,.15f+.7f*sqr(r.f()),(r.f()-.5f)*.8f);for(int i=0;i<240;i++)line(P,r.f()*R,r.f()*R,0,.5f,r.f(.5f,1.6f),r.f(.2f,1),0);}
    if(d==2){for(int i=0;i<900;i++)line(P,r.f()*R,r.f()*R,r.f()*PI,r.f(.5f,5.f),r.f(.6f,2.6f),r.f(.2f,1),0);}
    float px=tile/R; // 1画素の長さ[m]
    pfor(R,[&](size_t y){for(int x=0;x<R;x++){size_t k=y*R+x;vec2 p((x+.5f)/R,(y+.5f)/R);float h=0,l=0,q=0,w=0;
      if(d==0){/* 線は u 方向（回転方向）へ伸びる。何度も刃を当てたような強弱 */float a=pn(p.x*2,p.y*110,2,110,1),b=pn(p.x*3,p.y*230,3,230,2),c=pn(p.x*7,p.y*420,7,420,3),band=pn(p.x*2,p.y*9,2,9,4),cl=pfbm(p,4,4,5),gr=pn(p.x*300,p.y*300,300,300,6);float g=(.55f*a+.45f*b+.35f*c)*(.65f+.7f*sat(.5f+band));h=px*(.24f*g+.05f*gr-.42f*S[k]-.75f*P[k]+.50f*cl);l=.018f*g+.012f*cl+.035f*S[k]-.050f*P[k]+.010f*gr;q=.07f*cl+.05f*g+.02f*gr+.09f*S[k]+.08f*P[k];w=.010f*cl;}
      else if(d==1){float pe=pfbm(p+vec2(.013f*pn(p.x*9,p.y*9,9,9,7),0),40,2,11),br=pn(p.x*3,p.y*70,3,70,12)*.6f+pn(p.x*5,p.y*150,5,150,13)*.4f,cl=pfbm(p,3,4,14);h=px*(.60f*pe+.32f*br+.8f*cl-.55f*S[k]-.8f*P[k]);l=.012f*cl+.010f*br+.022f*S[k]-.040f*P[k];q=.05f*cl+.025f*br+.11f*S[k]+.10f*P[k]+.02f*pe;w=.010f*cl;}
      else{vec3 a=pwor(p+vec2(.010f*pn(p.x*24,p.y*24,24,24,20),.010f*pn(p.x*24,p.y*24,24,24,21)),46,22),b=pwor(p,120,23);float n=pfbm(p,16,5,24),fi=pn(p.x*330,p.y*330,330,330,25),lo=pfbm(p,4,3,26);float pit=smooth(.12f,.42f,a.x),gr=smooth(.0f,.5f,b.x);h=px*(2.3f*n+1.3f*pit+.9f*gr*(b.z-.35f)+.50f*fi-1.2f*P[k]);l=.050f*n+.032f*(pit-.7f)+.030f*(b.z-.5f)*(1-gr)+.022f*fi-.045f*P[k]+.022f*lo;q=.04f*n+.03f*fi;w=.05f*n+.035f*(b.z-.5f)+.03f*lo;}
      H[k]=h;L[k]=l;Q[k]=q;Wm[k]=w;}});
    double mL=0,mQ=0;for(size_t i=0;i<N;i++){mL+=L[i];mQ+=Q[i];}mL/=N;mQ/=N;for(Tex*x:{&t.alb,&t.nrm,&t.orm}){x->res=R;x->mip.assign(1,std::vector<uint32_t>(N));}t.alb.srgb=true;auto pk=[](vec3 c){auto q=[](float v){return (uint32_t)clampf(v*255+.5f,0,255);};return q(c.x)|q(c.y)<<8|q(c.z)<<16|0xff000000u;};
    pfor(R,[&](size_t y){for(int x=0;x<R;x++){size_t k=y*R+x;auto h=[&](int X,int Y){return H[(size_t)(((Y%R)+R)%R)*R+(((X%R)+R)%R)];};float dx=(h(x+1,y)-h(x-1,y))/(2*px),dy=(h(x,(int)y+1)-h(x,(int)y-1))/(2*px);vec3 n=normalize(vec3(-dx,dy,1));/* albedo は「中間色に対する比」として使う。中間色 = OKLCH(.70,.020,H) */vec3 c=oklch(clampf(.70f+L[k]-mL,.3f,.93f),.020f+std::fabs(Wm[k])*.25f,d==2?70+Wm[k]*260:75+Wm[k]*300);t.alb.mip[0][k]=pk({lin2srgb(c.x),lin2srgb(c.y),lin2srgb(c.z)});t.nrm.mip[0][k]=pk(n*.5f+vec3(.5f));t.orm.mip[0][k]=pk({1,clampf(.5f+Q[k]-mQ,.05f,.95f),d==0?1.f:0.f});}});
    detailMips(t);}
}
