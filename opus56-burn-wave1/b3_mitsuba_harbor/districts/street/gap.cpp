// 部品どうしのすき間の点検。三角形間の正確な距離が eps 以下の部品を束ね、残った束について一番近い相手までの距離を返す
#include <vector>
#include <cmath>
#include <cstdint>
#include <algorithm>
#include <unordered_map>
using namespace std;struct P{double x,y,z;};
static P operator-(P a,P b){return{a.x-b.x,a.y-b.y,a.z-b.z};}static P operator+(P a,P b){return{a.x+b.x,a.y+b.y,a.z+b.z};}static P operator*(P a,double s){return{a.x*s,a.y*s,a.z*s};}
static double dot(P a,P b){return a.x*b.x+a.y*b.y+a.z*b.z;}static P cr(P a,P b){return{a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}
static double cl(double t){return t<0?0:t>1?1:t;}
static double ss(P p,P d1,P q,P d2){P r=p-q;double a=dot(d1,d1),e=dot(d2,d2),f=dot(d2,r),s,t;if(a<1e-18&&e<1e-18)return dot(r,r);if(a<1e-18){s=0;t=cl(f/e);}else{double c=dot(d1,r);if(e<1e-18){t=0;s=cl(-c/a);}else{double b=dot(d1,d2),den=a*e-b*b;s=den>1e-18?cl((b*f-c*e)/den):0;t=(b*s+f)/e;if(t<0){t=0;s=cl(-c/a);}else if(t>1){t=1;s=cl((b-c)/a);}}}P k=(p+d1*s)-(q+d2*t);return dot(k,k);}
static double pt(P p,const P*T){P ab=T[1]-T[0],ac=T[2]-T[0],n=cr(ab,ac);double nn=dot(n,n);if(nn>1e-24){P ap=p-T[0];double w=dot(cr(ab,ap),n)/nn,v=dot(cr(ap,ac),n)/nn;if(v>=0&&w>=0&&v+w<=1){double d=dot(ap,n);return d*d/nn;}}return 1e30;}
static bool hit(P a,P b,const P*T){P e1=T[1]-T[0],e2=T[2]-T[0],d=b-a,h=cr(d,e2);double k=dot(e1,h);if(fabs(k)<1e-18)return false;P s=a-T[0];double u=dot(s,h)/k;if(u<0||u>1)return false;P q=cr(s,e1);double v=dot(d,q)/k;if(v<0||u+v>1)return false;double t=dot(e2,q)/k;return t>=0&&t<=1;}
static double tt(const P*A,const P*B){for(int i=0;i<3;i++)if(hit(A[i],A[(i+1)%3],B)||hit(B[i],B[(i+1)%3],A))return 0;double m=1e30;for(int i=0;i<3;i++){m=min(m,pt(A[i],B));m=min(m,pt(B[i],A));for(int j=0;j<3;j++)m=min(m,ss(A[i],A[(i+1)%3]-A[i],B[j],B[(j+1)%3]-B[j]));}return m;}
static int fd(vector<int>&p,int a){while(p[a]!=a)a=p[a]=p[p[a]];return a;}
extern "C" void group(const double*V,int64_t n,const int32_t*part,int32_t np,double eps,double h,int32_t*out){
 vector<int>pa(np);for(int i=0;i<np;i++)pa[i]=i;const P*T=(const P*)V;vector<pair<uint64_t,int>>C;double lo[3]={1e30,1e30,1e30};for(int64_t i=0;i<n*3;i++){lo[0]=min(lo[0],T[i].x);lo[1]=min(lo[1],T[i].y);lo[2]=min(lo[2],T[i].z);}
 double rad=h*.8661+eps;for(int64_t i=0;i<n;i++){const P*t=T+3*i;double a[3]={min({t[0].x,t[1].x,t[2].x}),min({t[0].y,t[1].y,t[2].y}),min({t[0].z,t[1].z,t[2].z})},b[3]={max({t[0].x,t[1].x,t[2].x}),max({t[0].y,t[1].y,t[2].y}),max({t[0].z,t[1].z,t[2].z})};int64_t A[3],B[3];for(int k=0;k<3;k++){A[k]=(int64_t)floor((a[k]-eps-lo[k])/h)+1;B[k]=(int64_t)floor((b[k]+eps-lo[k])/h)+1;}P N=cr(t[1]-t[0],t[2]-t[0]);double L=sqrt(dot(N,N));bool big=(B[0]-A[0]+1)*(B[1]-A[1]+1)*(B[2]-A[2]+1)>8&&L>1e-12;
  for(int64_t x=A[0];x<=B[0];x++)for(int64_t y=A[1];y<=B[1];y++)for(int64_t z=A[2];z<=B[2];z++){if(big){P c={lo[0]+(x-.5)*h,lo[1]+(y-.5)*h,lo[2]+(z-.5)*h};if(fabs(dot(c-t[0],N))/L>rad)continue;}C.push_back({(uint64_t)x<<42|(uint64_t)y<<21|(uint64_t)z,(int)i});}}
 sort(C.begin(),C.end());double e2=eps*eps;for(size_t i=0;i<C.size();){size_t j=i;while(j<C.size()&&C[j].first==C[i].first)j++;for(size_t a=i;a<j;a++)for(size_t b=a+1;b<j;b++){int p=C[a].second,q=C[b].second;if(part[p]==part[q])continue;int f=fd(pa,part[p]),g=fd(pa,part[q]);if(f==g)continue;const P*A=T+3*p,*B=T+3*q;bool far=false;for(int k=0;k<3&&!far;k++){auto G=[&](P u){return k==0?u.x:k==1?u.y:u.z;};if(min({G(A[0]),G(A[1]),G(A[2])})>max({G(B[0]),G(B[1]),G(B[2])})+eps||min({G(B[0]),G(B[1]),G(B[2])})>max({G(A[0]),G(A[1]),G(A[2])})+eps)far=true;}if(far)continue;if(tt(A,B)<=e2)pa[f]=g;}i=j;}
 for(int i=0;i<np;i++)out[i]=fd(pa,i);}
// 束 A(三角 na) から B(三角 nb) までの最短距離と、その相手の三角
extern "C" double gap(const double*VA,int64_t na,const double*VB,int64_t nb,double best,int64_t*who){const P*A=(const P*)VA,*B=(const P*)VB;double m=best*best;*who=-1;P lo={1e30,1e30,1e30},hi={-1e30,-1e30,-1e30};for(int64_t i=0;i<na*3;i++){lo={min(lo.x,A[i].x),min(lo.y,A[i].y),min(lo.z,A[i].z)};hi={max(hi.x,A[i].x),max(hi.y,A[i].y),max(hi.z,A[i].z)};}
 auto bd=[](P al,P ah,P bl,P bh){double x=max({0.,al.x-bh.x,bl.x-ah.x}),y=max({0.,al.y-bh.y,bl.y-ah.y}),z=max({0.,al.z-bh.z,bl.z-ah.z});return x*x+y*y+z*z;};auto bb=[](const P*t,P&l,P&h){l={min({t[0].x,t[1].x,t[2].x}),min({t[0].y,t[1].y,t[2].y}),min({t[0].z,t[1].z,t[2].z})};h={max({t[0].x,t[1].x,t[2].x}),max({t[0].y,t[1].y,t[2].y}),max({t[0].z,t[1].z,t[2].z})};};
 for(int64_t j=0;j<nb;j++){P l,h;bb(B+3*j,l,h);if(bd(lo,hi,l,h)>=m)continue;for(int64_t i=0;i<na;i++){P a,b;bb(A+3*i,a,b);if(bd(a,b,l,h)>=m)continue;double d=tt(A+3*i,B+3*j);if(d<m){m=d;*who=j;}}if(m==0)break;}return sqrt(m);}
static double sp(P p,P d1,P q,P d2,P&u,P&w){P r=p-q;double a=dot(d1,d1),e=dot(d2,d2),f=dot(d2,r),s=0,t=0;if(a>1e-18&&e>1e-18){double c=dot(d1,r),b=dot(d1,d2),den=a*e-b*b;s=den>1e-18?cl((b*f-c*e)/den):0;t=(b*s+f)/e;if(t<0){t=0;s=cl(-c/a);}else if(t>1){t=1;s=cl((b-c)/a);}}u=p+d1*s;w=q+d2*t;P k=u-w;return dot(k,k);}
// gap と同じだが、最短の2点 (A 側, B 側) も返す
extern "C" double near2(const double*VA,int64_t na,const double*VB,int64_t nb,double best,int64_t*who,double*pts){double g=gap(VA,na,VB,nb,best,who);if(*who<0)return g;const P*A=(const P*)VA,*T=(const P*)VB+3**who;double m=1e30;P*o=(P*)pts;for(int64_t i=0;i<na;i++){const P*S=A+3*i;if(tt(S,T)>g*g*1.0001+1e-14)continue;for(int a=0;a<3;a++){for(int b=0;b<3;b++){P u,w;double d=sp(S[a],S[(a+1)%3]-S[a],T[b],T[(b+1)%3]-T[b],u,w);if(d<m){m=d;o[0]=u;o[1]=w;}}
  for(int k=0;k<2;k++){P p=k?T[a]:S[a];const P*Q=k?S:T;double d=pt(p,Q);if(d<m){P n=cr(Q[1]-Q[0],Q[2]-Q[0]);P w=p-n*(dot(p-Q[0],n)/dot(n,n));m=d;o[0]=k?w:p;o[1]=k?p:w;}}}break;}return g;}
// 点が立体の内側かを、外向き三角の立体角の和(巻き数)で測る
extern "C" void wind(const double*T_,int64_t n,const double*Q_,int64_t m,double*out){const P*T=(const P*)T_,*Q=(const P*)Q_;for(int64_t j=0;j<m;j++){double s=0;P q=Q[j];for(int64_t i=0;i<n;i++){P a=T[3*i]-q,b=T[3*i+1]-q,c=T[3*i+2]-q;double x=sqrt(dot(a,a)),y=sqrt(dot(b,b)),z=sqrt(dot(c,c));s+=atan2(dot(a,cr(b,c)),x*y*z+dot(a,b)*z+dot(b,c)*x+dot(c,a)*y);}out[j]=s/6.283185307179586;}}
