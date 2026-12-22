// shoe.cpp — see shoe.h. All dimensions in metres, taken from women's EU 36-37 lasts (stick length 226 mm, ball girth width ~78 mm).
#include "shoe.h"
Cubic::Cubic(std::vector<std::pair<double,double>> k){int n=k.size();for(auto&p:k){x.push_back(p.first);y.push_back(p.second);}m.assign(n,0);std::vector<double> a(n),b(n),c(n),d(n);for(int i=1;i<n-1;i++){double h0=x[i]-x[i-1],h1=x[i+1]-x[i];a[i]=h0;b[i]=2*(h0+h1);c[i]=h1;d[i]=6*((y[i+1]-y[i])/h1-(y[i]-y[i-1])/h0);}for(int i=2;i<n-1;i++){double w=a[i]/b[i-1];b[i]-=w*c[i-1];d[i]-=w*d[i-1];}for(int i=n-2;i>=1;i--)m[i]=(d[i]-c[i]*m[i+1])/b[i];}
static int seg(const std::vector<double>&x,double t){int i=std::upper_bound(x.begin(),x.end(),t)-x.begin()-1;return std::clamp(i,0,(int)x.size()-2);}
double Cubic::operator()(double t)const{int n=x.size();if(t<=x[0])return y[0]+d(x[0])*(t-x[0]);if(t>=x[n-1])return y[n-1]+d(x[n-1])*(t-x[n-1]);int i=seg(x,t);double h=x[i+1]-x[i],a=(x[i+1]-t)/h,b=1-a;return a*y[i]+b*y[i+1]+((a*a*a-a)*m[i]+(b*b*b-b)*m[i+1])*h*h/6;}
double Cubic::d(double t)const{int n=x.size();t=std::clamp(t,x[0],x[n-1]);int i=seg(x,t);double h=x[i+1]-x[i],a=(x[i+1]-t)/h,b=1-a;return (y[i+1]-y[i])/h+((1-3*a*a)*m[i]+(3*b*b-1)*m[i+1])*h/6;}
static double ss(double a,double b,double x){double t=std::clamp((x-a)/(b-a),0.,1.);return t*t*t*(t*(t*6-15)+10);}
static double dsmin(double a,double b,double k){double h=std::max(k-std::fabs(a-b),0.)/k;return std::min(a,b)-h*h*h*k/6;} static double dsmax(double a,double b,double k){return -dsmin(-a,-b,k);}
static double tri(double x){x-=std::floor(x);return 1-std::fabs(2*x-1);} // 0 at integers, 1 half way

Shoe::Shoe(const ShoeStyle&s):st(s){
  const double g=.0062;/* sole lift: a solid slab of crystal under the ball, the main lens of the shoe */double k=s.heel/.075;auto b=[&](double x,double y)->std::pair<double,double>{return {x,g+.0050+(y-.0050)*(x<.166?k:1)};};
  B=Cubic({b(-.012,.0816),b(.008,.0803),b(.030,.0778),b(.052,.0720),b(.075,.0610),b(.098,.0455),b(.120,.0292),b(.140,.0160),b(.158,.0082),{.176,g+.0052},{.196,g+.0056},{.214,g+.0076},{.232,g+.0112}});
  W=Cubic({{-.01,.0268},{.02,.0276},{.045,.0276},{.075,.0262},{.100,.0268},{.125,.0318},{.148,.0374},{.166,.0390},{.182,.0378},{.200,.0338},{.225,.0265}});
  H=Cubic({{-.01,.170},{.06,.170},{.100,.150},{.120,.105},{.137,.0710},{.152,.0510},{.168,.0390},{.185,.0310},{.205,.0260},{.230,.0230}});
  C=Cubic({{-.01,0},{.05,.0005},{.10,.0015},{.15,.0010},{.18,-.0020},{.205,-.0062},{.230,-.0100}}); // toe swings to the big-toe side
  M=Cubic({{-.01,8},{.08,8},{.115,5},{.140,2.9},{.165,2.25},{.23,2.1}});
  double hb=g+.0050+.0753*k;Top=Cubic({{-.012,hb+.058},{.004,hb+.0555},{.028,hb+.0440},{.055,hb+.0275},{.085,g+.0050+(.0930-.0050)*k+.014*(1-k)},{.115,g+.0050+.0690*(.35+.65*k)+.0030},{.142,g+.0635*(.55+.45*k)+.001},{.165,g+.0530*(.7+.3*k)},{.23,g+.030}});
  Shift=Cubic({{-.01,.0062},{.004,.0030},{.014,.0006},{.024,0},{.040,.0024},{.056,.0072},{.075,.0130}});
  // heel: {height fraction, centre x, radius}; straight segments between keys = flat cut facets
  double q=s.heelK;heelProf={{0,.0225,.0120*q},{.05,.0225,.0120*q},{.11,.0221,.0098*q},{.34,.0213,.0094*q},{.60,.0222,.0124*q},{.80,.0250,.0180*q},{.97,.0290,.0262},{1.25,.0300,.0275}};}

double Shoe::G(double x,double y,double z)const{
  double h=y-B(x);double rear=1-ss(.026,.085,x);double xs=x-rear*Shift(std::clamp(h,-.01,.075));double xq=xs<.180?xs:.180+.026*(1-std::exp(-(xs-.180)/.026));/* section stops shrinking ahead of the toes, so the tip closes as one smooth almond */double Wx=W(xq)*(1-rear*1.7*std::clamp(h-.018,0.,.06));
  double Hx=std::max(.012,H(xq)),m=std::max(2.,M(xq));double r=1;const double xa=.031,xb=.150;if(xs<xa){double t=(xa-xs)/xa;r=1-std::pow(t,2.6);}else if(xs>xb){double t=(xs-xb)/(st.toeLen-xb);r=1-std::pow(t,st.toePow);}
  double u=std::fabs(z-C(xq))/Wx;double S=std::pow(u,2.35)+std::pow(std::max(h,0.)/Hx,m)+(1-r);return std::pow(std::max(S,1e-9),1/2.3)-1;} // degree-one gauge: offsets stay parallel all the way round the toe
double Shoe::last(double x,double y,double z)const{const double e=2e-5;double g=G(x,y,z);double gx=(G(x+e,y,z)-G(x-e,y,z))/(2*e),gy=(G(x,y+e,z)-G(x,y-e,z))/(2*e),gz=(G(x,y,z+e)-G(x,y,z-e))/(2*e);
  double side=g/std::max(6.,std::sqrt(gx*gx+gy*gy+gz*gz));double xb=std::min(x,.232);double bp=B.d(xb);double base=(B(xb)-y)/std::sqrt(1+bp*bp);return dsmax(side,base,.0125);}
double Shoe::topCut(double x,double y,double z)const{double zc=z-C(x);double heart=st.heart*std::exp(-zc*zc/(2*.0055*.0055))*ss(.115,.140,x);/* sweetheart dip at the throat */double t=Top(x)-heart;double s=Top.d(x);return (y-t)/std::sqrt(1+s*s);}
double Shoe::sdf(double x,double y,double z)const{
  double L=last(x,y,z),c=topCut(x,y,z),h=y-B(x);
  double w=st.wall+.0030*(1-ss(-.004,.030,h))+(.0030+.0036*ss(.105,.150,x))*(1-ss(-.006,.003,h))+.0022*ss(.198,.226,x); // walls swell towards the sole and the toe: a lens, not a window pane
  w+=.0011*std::exp(-(c+.0024)*(c+.0024)/(2*.0017*.0017));           // fire-polished rolled lip
  // wheel cutting: s runs along the outline (wrapping round the counter), h up the wall
  if(st.cut!=Cut::SMOOTH&&std::fabs(L-w)<.009){double zc=z-C(x);double s=x<.031?.031-.0290*std::atan2(.031-x,std::max(1e-6,std::fabs(zc)))*1.0:x;
    if(st.cut==Cut::DIAMOND){double pit=.0128;double t=std::min(tri((s+h*.86)/pit),tri((s-h*.86)/pit));double up=(.0270-.0135*ss(.02,.15,x)+.0030*std::cos(s*2*M_PI/(2*pit)));double band=ss(-.0005,.0012,h-.0015)*(1-ss(-.0006,.0008,h-up));double toe=1-ss(.176,.186,x);w+=.00195*(t-.35)*band*toe;
      double rim=std::fabs(h-up-.0017);w-=.00055*std::max(0.,1-rim/.0011)*toe*ss(.0,.0012,h);} // single mitre line above the diamonds
    else if(st.cut==Cut::FLUTE){double pit=.0066;double t=tri(s/pit);w+=.0011*(std::sqrt(std::max(0.,1-(1-t)*(1-t)))-.5)*ss(.0005,.0035,h)*(1-ss(-.010,-.004,c));}
    else {double pit=.0125;double t=tri((s+h*1.25)/pit);w+=.0009*(t*t*(3-2*t)-.5)*ss(.0005,.0035,h)*(1-ss(-.008,-.003,c));}}
  double outer=L-w;
  // cut-crystal heel
  double hb=B(.022),yn=y/hb;const auto&P=heelProf;int i=0;while(i+2<(int)P.size()&&yn>P[i+1][0])i++;double t=std::clamp((yn-P[i][0])/(P[i+1][0]-P[i][0]),0.,1.);double cx=P[i][1]+(P[i+1][1]-P[i][1])*t,R=P[i][2]+(P[i+1][2]-P[i][2])*t;double dr=(P[i+1][2]-P[i][2])/((P[i+1][0]-P[i][0])*hb);
  double qx=x-cx,qz=z,hd=-1e9;int N=st.facets;double tw=st.cut==Cut::SWIRL?yn*1.1:0;for(int k=0;k<N;k++){double a=2*M_PI*(k+.5)/N+tw;hd=std::max(hd,qx*std::cos(a)+qz*std::sin(a));}hd=(hd-R)/std::sqrt(1+dr*dr);
  hd=dsmax(hd,y-(B(std::clamp(x,0.,.06))+.002),.001);
  double sld=dsmin(outer,hd,.0085);double d=dsmax(sld,-L,.0006);d=dsmax(d,c,.0030);return dsmax(d,-y,.0010);}
vec3 Shoe::vampPoint(double x,double z,vec3&n)const{double y=.12;for(int i=0;i<400;i++){double d=last(x,y,z)-st.wall;if(d<1e-6)break;y-=std::max(2e-5,d*.5);}auto f=[&](double a,double b,double c){return last(a,b,c);};const double e=2e-4;n=normalize(vec3(f(x+e,y,z)-f(x-e,y,z),f(x,y+e,z)-f(x,y-e,z),f(x,y,z+e)-f(x,y,z-e)));return vec3(x,y,z);}
Mesh Shoe::mesh(float h)const{return meshSDF([this](vec3 p){return sdf(p);},vec3(-.016f,-.003f,-.056f),vec3(.244f,.0086f+.0753f*float(st.heel/.075)+.068f,.056f),h,2.6f);}

Mesh brilliant(float r){ // table 56 %, crown 15 %, pavilion 43 %; 57 facets with exact flat normals
  Mesh m;auto tri3=[&](vec3 a,vec3 b,vec3 c){vec3 k=cross(b-a,c-a);if(length2(k)<1e-20f)return;vec3 g=(a+b+c)/3.f+vec3(0,.06f*r,0);if(dot(k,g)<0)std::swap(b,c);k=normalize(cross(b-a,c-a));uint32_t o=m.P.size();for(vec3 v:{a,b,c}){m.P.push_back(v);m.N.push_back(k);}m.F.push_back({o,o+1,o+2});};
  auto P=[&](float R,float y,float i){float a=2*PI*i/16;return vec3(r*R*std::cos(a),r*y,r*R*std::sin(a));};const float gt=.022f,ct=.33f,cu=-.86f;
  for(int k=0;k<8;k++){float i=2*k;vec3 T0=P(.58f,ct,i),T1=P(.58f,ct,i+2);tri3({0,r*ct,0},T0,T1);vec3 S=P(.795f,.185f,i+1);tri3(T0,T1,S);vec3 S0=P(.795f,.185f,i-1),G0=P(1,gt,i),G1=P(1,gt,i+1),Gm=P(1,gt,i-1),G2=P(1,gt,i+2);
    tri3(T0,S,G0);tri3(T0,G0,S0);tri3(S,G0,G1);tri3(S,G1,G2);(void)Gm;
    for(int q=0;q<2;q++){vec3 a=P(1,gt,i+q),b=P(1,gt,i+q+1),c=P(1,-gt,i+q),d=P(1,-gt,i+q+1);tri3(a,b,c);tri3(b,c,d);}
    vec3 B0=P(1,-gt,i),B1=P(1,-gt,i+1),B2=P(1,-gt,i+2);vec3 L=P(.20f,cu*.80f,i+1);vec3 cul(0,r*cu,0);vec3 Lm=P(.20f,cu*.80f,i-1);tri3(B0,B1,L);tri3(B1,B2,L);tri3(B0,L,Lm);tri3(L,Lm,cul);}
  return m;}
