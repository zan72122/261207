// 首から下の肌（胴の上部・腕・手）と爪
#include "human.h"
#include <unistd.h>
int main(int ac,char**av){if(ac>1&&chdir(av[1]))return 1;Pose P=thePose();auto F=[&](V3 p){return bodySDF(p,P);};Set o;
 auto put=[&](vector<SurfPt> pts,std::function<bool(V3)> keep){for(auto&s:pts){if(!keep(s.p))continue;LCH c{.825f,.061f,47};float n=fbm(s.p*45.f,3),f=fbm(s.p*700.f,2);c.L+=.010f*n+.008f*f;c.h+=3*n;
   for(int a=0;a<2;a++){const Arm&A=a?AL:AR;const auto&Fg=a?FL:FR;V3 h=toHand(A,s.p);if(h.y>-2){for(int i=0;i<5;i++){for(int k=1;k<(i<4?4:3);k++)c=lmix(c,{.77f,.085f,30},.45f*std::exp(-.5f*sq(len(h-Fg[i].j[k])/.75f))*(h.z<Fg[i].j[k].z+.2f?1:.3f));c=lmix(c,{.79f,.085f,27},.35f*std::exp(-.5f*sq(len(h-Fg[i].j[i<4?4:3])/.8f)));}c=lmix(c,{.79f,.075f,32},.35f*sat(h.z-.4f)*(h.y<9));}
    c=lmix(c,{.79f,.075f,32},.4f*gaus(len(s.p-A.E),.03f));}
   c=lmix(c,{.80f,.07f,34},.35f*gaus(len(s.p-V3(0,1.36f,.05f)),.06f));
   G g=disc(s.p,s.n,s.t,s.su*.62f,s.sv*.62f,s.r*.16f,c.lin(),5);g.mat=SKIN;g.spec=.36f;g.rough=.42f;g.fl=F_MIRROR|F_LOD;o.add(g);}};
 auto rT=[](V3 p){return p.y>1.30f&&p.z>-.05f?.0022f:.0034f;};auto rA=[](V3 p){float d=min(len(p-AR.W),len(p-AL.W));return d<.0f?1:mix(.00115f,.0028f,sstep(.13f,.20f,len(p-(p.x<0?AR.W+AR.H.y*.09f:AL.W+AL.H.y*.09f))));};
 auto head=[&](V3 p){return P.toL(p).y>-12.2f;};
 put(implicitPoints(F,V3(-.21f,1.19f,-.12f),V3(.21f,1.50f,.13f),rT,.0036f,5,.012f),[&](V3 p){return !head(p)&&std::fabs(p.x)<.2f&&(p.z<0?p.y>1.25f:p.y>1.272f);});
 auto notT=[&](V3 p){return !(p.y>1.19f&&std::fabs(p.x)<.2f&&p.z<.13f);};
 put(implicitPoints(F,V3(-.36f,1.08f,-.09f),V3(-.20f,1.40f,.46f),rA,.0030f,6,.006f),notT);
 put(implicitPoints(F,V3(.20f,.72f,-.12f),V3(.40f,1.40f,.20f),rA,.0030f,8,.006f),notT);
 for(int a=0;a<2;a++){const Arm&A=a?AL:AR;const auto&Fg=a?FL:FR;for(int i=0;i<5;i++){int e=i<4?4:3;V3 d=nrm(Fg[i].j[e]-Fg[i].j[e-1]);V3 bk=i<4?nrm(V3(0,0,-1)-d*dot(V3(0,0,-1),d)):nrm(cross(d,V3(.35f,.2f,1))*(1.f));if(i==4&&dot(bk,V3(1,0,-.6f))<0)bk=-bk;V3 sd=cross(d,bk);float r=Fg[i].r[3];
   for(float u=-1;u<=1.001f;u+=.10f)for(float v=-1;v<=1.001f;v+=.09f){if(std::pow(std::fabs(u),2.6f)+std::pow(std::fabs(v),2.6f)>1)continue;V3 l=Fg[i].j[e]+d*(v*r*.95f+.02f)+sd*(u*r*.74f);float h=r*std::sqrt(max(0.f,1-sq(u*.74f)))+.080f;float tip=sat(v);l+=bk*(h-.10f*tip*tip);for(int q=0;q<5;q++)l+=bk*((.045f-handSDF(l,Fg))*.8f);V3 n=nrm(bk+sd*(u*.75f)+d*(tip*.25f));LCH c=lmix({.80f,.085f,15},{.91f,.035f,40},sstep(.62f,.85f,v)*.8f);G g=disc(fromHand(A,l),A.H*n,A.H*d,r*.055f*HS,r*.05f*HS,.00006f,c.lin(),4);g.mat=GLOSS;g.spec=.45f;g.rough=.30f;g.fl=F_MIRROR|F_NOSHADOW;o.add(g);}}}
 o.save("body.gs");}
