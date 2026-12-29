// 手続きの模様。画像の貼り付けは使わない
#pragma once
#include "scene.h"
inline V3 LC(float L,float C,float h){return oklch(L,C,h);}
inline V3 bumpN(V3 n,V3 g,float k){V3 t=g-n*dot(g,n);return norm(n-t*k);}
template<class F> inline V3 grad(F f,V3 p,float e){float c=f(p);return V3(f(p+V3(e,0,0))-c,f(p+V3(0,e,0))-c,f(p+V3(0,0,e))-c)/e;}
inline V3 dielBump(const Scene&S,const Mat&m,const Hit&h){ if(m.tex==9&&S.hf.nx&&fabsf(h.ng.y)>.5f){V3 n=S.hf.normal(h.p.x,h.p.z);return h.ng.y<0?-n:n;} if(m.bump<=0)return h.ns; auto f=[&](V3 p){return vnoise(p*m.bumpS,5);}; return bumpN(h.ns,grad(f,h.p,.15f/m.bumpS)/m.bumpS,m.bump); }
// 大理石：淡い地に、折れ曲がる細い脈
inline V3 marble(V3 p,V3 base,float s){ V3 q=p*s; V3 w(fbm(q*1.3f,4,1),fbm(q*1.3f,4,2),fbm(q*1.3f,4,3)); float v=fabsf(fbm(q*.9f+w*1.4f,5,9)); float vein=expf(-v*26)*smooth(-.15f,.35f,fbm(q*.7f,3,21)); float v2=fabsf(fbm(q*2.6f+w*.8f,4,31)); vein=max(vein,.45f*expf(-v2*38)*smooth(0,.3f,fbm(q*1.1f,2,41))); float cl=fbm(q*.6f+w*.5f,4,51); V3 c=base*(1+.10f*cl); static const V3 vc=LC(.52f,.035f,50),vw=LC(.76f,.055f,68); c=mix(c,vw,clamp(.22f*smooth(-.1f,.5f,cl))); return mix(c,vc,clamp(vein*.55f)); }
inline void surface(const Scene&S,const Hit&h,const Mat&m,V3 wo,Surf&s){ s.col=m.col;s.trans=m.trans;s.sheen=m.sheen;s.sheenR=m.sheenR;s.spec=m.spec;s.coat=m.coat;s.t=V3(0);s.metal=m.type==M_METAL; float f0=sqr((m.ior-1)/(m.ior+1)); V3 n=h.ns; float rough=m.rough; if(m.vcol)s.col=s.col*h.col; if(m.var>0){float r=hashf(h.seed*37u+3)-.5f,r2=hashf(h.seed*91u+5)-.5f;V3 k(1+m.var*(r+.35f*r2),1+m.var*r,1+m.var*(r-.5f*r2));s.col*=k;s.trans*=k;}
  V3 p=h.p;
  switch(m.tex){
   case 1:{ s.col=marble(p,m.col,m.ts); auto f=[&](V3 q){return fbm(q*m.bumpS,3,61);}; if(m.bump>0)n=bumpN(n,grad(f,p,.2f/m.bumpS)/m.bumpS,m.bump); rough*=1+.35f*fbm(p*9,3,71); break; }
   case 2:{ // 石畳：ずらし目地・一枚ごとの色・角の欠け
     float sx=m.ts,sz=m.ts*.62f; float row=floorf(p.z/sz); float xx=p.x+hashf(int(row)+900)*sx; float col=floorf(xx/sx); float fx=(xx/sx-col)*sx,fz=(p.z/sz-row)*sz; float wob=.0035f*fbm(p*14,3,3); float d=min(min(fx,sx-fx),min(fz,sz-fz))+wob; uint32_t id=hash32(int(row)*7919+int(col)*104729); float r=hashf(id),r2=hashf(id+1); s.col=marble(p+V3(r*31,r2*17,0),m.col*(0.90f+.18f*r),1.7f); s.col*=V3(1+.05f*(r2-.5f),1,1-.09f*(r2-.5f)); s.col*=1+.13f*fbm(p*5,4,13); float j=smooth(.0055f,.0015f,d); s.col=mix(s.col,LC(.52f,.032f,75),j*.85f); auto f=[&](V3 q){return fbm(q*m.bumpS,4,61);}; n=bumpN(n,grad(f,p,.2f/m.bumpS)/m.bumpS,m.bump); n=norm(n+V3(.05f*(r-.5f),0,.05f*(r2-.5f))); float ed=smooth(.011f,.003f,d); if(ed>0){V3 e(0);float m0=min(min(fx,sx-fx),min(fz,sz-fz));if(m0==fx)e.x=-1;else if(m0==sx-fx)e.x=1;else if(m0==fz)e.z=-1;else e.z=1;n=norm(n+e*(.45f*ed*(1-j)));} rough=clamp(rough+.12f*(r-.5f)+j*.3f,.15f,1); break; }
   case 3:{ // 泉の底：小さなガラスモザイク。中央に花の円環
     float g=m.ts; V3 a(fabsf(n.x),fabsf(n.y),fabsf(n.z)); float u,v; if(a.y>=a.x&&a.y>=a.z){u=p.x;v=p.z;}else if(a.x>a.z){u=p.z;v=p.y;}else{u=p.x;v=p.y;} float iu=floorf(u/g),iv=floorf(v/g),fu=u/g-iu,fv=v/g-iv; uint32_t id=hash32(int(iu)*73856093u^int(iv)*19349663u^(a.y>.7f?1u:77u)); float r=hashf(id),r2=hashf(id+1),r3=hashf(id+2);
     static const V3 A=LC(.815f,.078f,210),B=LC(.745f,.105f,217),C=LC(.880f,.044f,192),D=LC(.630f,.122f,234),G=LC(.930f,.060f,82); V3 c=r<.45f?A:r<.71f?B:r<.95f?C:D; 
     if(a.y>.7f){ float cx=(iu+.5f)*g-m.sss.x,cz=(iv+.5f)*g-m.sss.z,R=sqrtf(cx*cx+cz*cz),th=atan2f(cz,cx); float pet=.60f+.13f*cosf(8*th); if(fabsf(R-pet)<g*.62f)c=mix(c,LC(.66f,.100f,246),.85f); else if(R<pet&&R>.40f&&fabsf(sinf(4*th))*R<.10f+.3f*(pet-R))c=mix(c,LC(.82f,.062f,225),.7f); if(fabsf(R-.92f)<g*1.1f)c=mix(c,G,.75f); if(fabsf(R-1.00f)<g*.6f)c=mix(c,LC(.68f,.095f,244),.8f); float bx=m.sss.y-fabsf(p.x),bz=S.radius0*0+m.sheenR-fabsf(p.z); float bd=min(bx,bz); if(bd>.06f&&bd<.06f+g*1.05f)c=mix(c,LC(.66f,.100f,246),.85f); if(bd>.06f+g*2.05f&&bd<.06f+g*3.1f)c=mix(c,G,.7f); }
     c*=.90f+.2f*r2; float jd=min(min(fu,1-fu),min(fv,1-fv)); float j=smooth(.075f,.035f,jd+.012f*vnoise(p*160,3)); s.col=mix(c,LC(.78f,.034f,210),j); rough=mix(.16f,.7f,j); V3 tlt(.035f*(r2-.5f),0,.035f*(r3-.5f)); if(a.y<.7f)tlt=V3(.03f*(r2-.5f),.03f*(r3-.5f),.03f*(r2-r3)); n=norm(n+tlt*(1-j)); break; }
   case 4:{ // 古い漆喰壁
     float a=fbm(p*.9f,5,3),b=fbm(p*6,4,7); s.col=m.col*(1+.16f*a+.07f*b); s.col=mix(s.col,LC(.74f,.055f,62),clamp(.55f*smooth(.12f,.5f,fbm(p*1.7f,5,17)))); auto f=[&](V3 q){return fbm(q*m.bumpS,4,61);}; n=bumpN(n,grad(f,p,.2f/m.bumpS)/m.bumpS,m.bump); break; }
   case 5:{ // 葉：中肋と細脈は aux で渡す
     float v=h.aux; s.col*=.86f+.28f*v; s.trans*=.8f+.4f*v; break; }
   case 6:{ // 絹：型紙の上の位置 (h.col.x, h.col.y)[m] に、真っすぐな糸目を通す。節のある横糸と細い縦糸
     if(len2(h.gv)>1e-6f){ float a=h.col.x,b=h.col.y; auto T=[&](float x,float y,float lx,float ly,int sd){return vnoise(V3(x/lx,y/ly,sd*7.3f),sd);}; // 糸の向きに長い雑音
      auto f=[&](float x,float y){return .50f*T(x,y,.040f,.00120f,5)+.35f*T(x,y,.016f,.00055f,6)+.15f*T(y,x,.030f,.00060f,7);}; float e=.00010f,c=f(a,b),da=(f(a+e,b)-c)/e,db=(f(a,b+e)-c)/e; V3 g=h.gu*da+h.gv*db; n=norm(n-(g-n*dot(g,n))*(m.bump*3e-4f)); s.col*=1+.045f*T(a,b,.09f,.0022f,8)+.045f*T(a,b,.03f,.0009f,9); s.t=h.gv; }
     s.col*=1+.05f*fbm(p*7,3,3);
    if(fabsf(p.x)<1.68f&&fabsf(p.z)<1.18f){ float w=smooth(.034f,.010f,p.y+.010f*fbm(p*17,3,71)); if(w>0){s.col=mix(s.col,s.col*V3(.80f,.66f,.68f),w);rough=mix(rough,.17f,w);n=norm(mix(n,h.ns,w*.7f));} } /* 水を吸った裾：濃く、艶が出る */ break; }
   case 7:{ // 草地・土
     float a=fbm(p*1.3f,5,3); s.col=mix(m.col,m.col*V3(1.2f,1.05f,.8f),clamp(.5f+a)); break; }
   case 8:{ // 肌：毛穴と肌理
     float k=1-smooth(.0f,.9f,h.aux); auto f=[&](V3 q){float a,b;uint32_t i;cell(q*1500,a,b,i);float pore=-smooth(.36f,.12f,a);cell(q*2600,a,b,i,.9f);return pore*.9f+.35f*smooth(.0f,.28f,b-a)+.4f*vnoise(q*900,9);}; if(m.bump>0)n=bumpN(n,grad(f,p,.00006f)*.00035f,m.bump*(.35f+.65f*k)); s.col*=1+.035f*fbm(p*260,3,5); rough=mix(rough,.235f,smooth(1.35f,1.9f,h.aux)); break; }
   default: if(m.bump>0){auto f=[&](V3 q){return fbm(q*m.bumpS,3,61);};n=bumpN(n,grad(f,p,.2f/m.bumpS)/m.bumpS,m.bump);} }
  s.ng=h.ng; if(dot(s.ng,wo)<0){s.ng=-s.ng;n=-n;} if(dot(n,wo)<.02f)n=norm(n+wo*(.03f-dot(n,wo))); s.n=n; s.F0=s.metal?s.col:V3(f0); float a=max(.002f,rough*rough); float an=sqrtf(1-.9f*m.aniso); s.ax=a/an;s.ay=a*an; if(m.tex==6){ if(len2(s.t)>1e-6f)s.t=norm(s.t); else {s.t=V3(0);s.ax=s.ay=a;} s.F0=s.F0*mix(V3(1),s.col/max(maxc(s.col),1e-4f),.55f); } /* 絹の照りは、糸の中を通って布の色に染まる */ else if(m.aniso>0)s.t=h.tang; }
