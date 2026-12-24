// mech.h — the kinematic core: involute tooth forms, shafts, spur / internal / bevel meshes, couplings, train solvers, interference checks.
// Conventions: a shaft has a base point p and an axis A. U is a reference direction, V=A x U. Angle a on a gear = the point c+r(U cos a+V sin a).
// Positive rotation = right-handed about +A. The local gear prototype lies in the xz plane with its axis along +Y (x=U, z=-V).
#pragma once
#include "geom.h"
#include <map>
#include <string>
struct World;
constexpr double MPI=3.14159265358979323846, PRESSURE=22.5*MPI/180; // 22.5 deg: no undercut for z >= 14
constexpr double BACKLASH=.10;                                        // circumferential backlash, in modules
struct dvec3{double x=0,y=0,z=0;dvec3(){}dvec3(double a,double b,double c):x(a),y(b),z(c){}dvec3(vec3 v):x(v.x),y(v.y),z(v.z){}vec3 f()const{return {(float)x,(float)y,(float)z};}};
inline dvec3 operator+(dvec3 a,dvec3 b){return {a.x+b.x,a.y+b.y,a.z+b.z};} inline dvec3 operator-(dvec3 a,dvec3 b){return {a.x-b.x,a.y-b.y,a.z-b.z};} inline dvec3 operator*(dvec3 a,double k){return {a.x*k,a.y*k,a.z*k};}
inline double dot(dvec3 a,dvec3 b){return a.x*b.x+a.y*b.y+a.z*b.z;} inline dvec3 cross(dvec3 a,dvec3 b){return {a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};} inline double length(dvec3 a){return std::sqrt(dot(a,a));} inline dvec3 normalize(dvec3 a){double l=length(a);return l>0?a*(1/l):dvec3(0,1,0);}

// ---- (1) tooth form --------------------------------------------------------
struct Tooth { int z; double m; bool internal; double r,ra,rf,rb,psi; // pitch, addendum(tip), dedendum(root), base radius; psi = half tooth angle at the pitch circle
  Tooth(int z,double m,bool internal=false,double j=BACKLASH);
  double half(double rr)const;            // external: half angular thickness of a tooth at radius rr. internal: half angular width of the SPACE at rr
  std::vector<vec2> outline(int flank,double inset=0)const; }; // CCW closed polygon (tooth 0 centred on angle 0); inset shrinks flanks+tip (chamfer)
double involute(double a);

struct GearStyle {                        // looks only; never changes the kinematics
  int body=1;    // 0 solid web, 1 straight arms, 2 curved arms, 3 tracery (rings between arms), 4 flower-bed dish (soil recessed under the rim), 5 guilloche disc, 6 bare ring (rim only)
  int arms=0;    // 0 = automatic
  float width=0; // face width in metres, 0 = 7 modules
  int look=0;    // 0 brass, 1 blued steel, 2 rose copper, 3 painted iron (dark teal), 4 bronze, 5 ivory enamel, 6 wood cog
  float hub=0;   // hub radius, 0 = automatic
  int lod=-1;    // -1 automatic from the distance to the delivery cameras
  bool flat=false;// flush hub and shaft end (gears let into a floor)
  float rim=2.6f;// rim thickness in modules (below the root circle)
};
enum GK{EXT,INTR,BEVEL};
struct Gear { int id; std::string name; int shaft; GK k; int z; double m,b,off; double phi0; double cone=0; int dir=1; GearStyle st; // off: position of the gear centre along the shaft. dir (bevel): +1 when the apex->gear direction is +A
  double ra()const{return k==INTR?m*(z/2.+1.25):m*(z/2.+1);} double r()const{return m*z/2;} float wearP=0,wearM=0,patina=0,oil=0; bool emitted=false,visible=true; };
struct Drive { enum T{ROOT,MESH,COUPLE} t=ROOT; int a=-1,b=-1; /* MESH: driving gear a, driven gear b. COUPLE: driving shaft a */ double lost=0; /* coupling lost motion in rad */ };
struct Shaft { int id; std::string name; dvec3 p,A,U; double w=0,t0=0,phi=0; Drive d; float r=.1f; double lo=0,hi=0; bool emitted=false,visible=true; int look=1; double load=1; int depth=0; double hist=0; };
struct MeshPair { int a,b; bool bevel; dvec3 pitch; double al1,al2; int s; double delay; }; // al = angle of the pitch point seen from each gear; s = sign of the ratio
struct Clear { double minGap=1e9,maxGap=-1e9,contact=0; };

struct Mech {
  std::vector<Shaft> S; std::vector<Gear> G; std::vector<MeshPair> M; std::map<std::string,int> pto; // pto: named power take-off shafts
  double T=0;                              // the represented instant, seconds after the click of the mainspring was released
  std::string prefix="trunk";              // names of new gears/shafts start with this; each zone sets its own
  dvec3 V(int s)const{return cross(S[s].A,S[s].U);} dvec3 centre(int g)const{return S[G[g].shaft].p+S[G[g].shaft].A*G[g].off;}
  double angle(int shaft,double t)const;   // solved shaft angle at time t (0 before its start time)
  double angle(int shaft)const{return angle(shaft,T);} double gearAngle(int g,double t)const{return G[g].phi0+angle(G[g].shaft,t);}
  double revs(int shaft)const{return std::fabs(angle(shaft))/(2*MPI);} bool running(int shaft)const{return S[shaft].t0<T;}
  // ---- building the train
  int root(vec3 p,vec3 axis,double omega,const std::string&name);          // the one and only prime mover
  int gear(int shaft,double m,int z,double off,GearStyle st=GearStyle(),GK k=EXT,const std::string&name="");
  int mesh(int g,int z2,double ang,GearStyle st=GearStyle(),const std::string&name=""); // new parallel shaft whose gear (z2) meshes with g at direction angle ang (rad, in g's U,V plane). returns the new gear
  int meshAt(int g,int z2,vec3 toward,GearStyle st=GearStyle(),const std::string&name=""); // same, direction given by a world point
  int ring(int g,int zRing,double ang,GearStyle st=GearStyle(),const std::string&name=""); // g drives an internal ring gear (z=zRing) whose centre lies at direction ang+pi
  void also(int g1,int g2); // g1 also meshes with g2 (closed loop: planetary sets). changes nothing, only registers the pair for the clearance check
  int bevel(int shaft,double off,int z1,int z2,double m,vec3 axis2,int sideOut,GearStyle s1=GearStyle(),GearStyle s2=GearStyle(),const std::string&name=""); // right/any-angle bevel box. off = apex position on the shaft; gear 1 sits on the -A side when sideOut<0. returns the NEW shaft (p at the apex, axis2 pointing away from the apex)
  int couple(int shaft,double offFrom,double lostTurns,const std::string&name=""); // coaxial shaft continuing from offFrom behind a dog clutch with lost motion
  int joint(int shaft,double off,vec3 dir,const std::string&name=""); // coaxial-to-inclined shaft through a double Hooke joint
  std::vector<int> line(int shaft,double apexOff,const std::vector<vec3>&path,double m,int z,const std::string&name,float r=.07f); // line shafting: bevel boxes at every corner of the polyline (path[0] = the apex on the first shaft). returns the shafts
  bool chain(int g,vec3 target,int zLast,int seed,std::vector<int>&out,GearStyle st=GearStyle(),int zmin=18,int zmax=44,const std::function<bool(vec3,double)>&ok=nullptr,double wander=.35,int maxGears=40); // idler train in g's plane whose LAST gear centre is exactly at target (projected into the plane)
  std::vector<int> grow(int g,int n,int seed,const std::function<bool(vec3,double)>&ok,const std::function<GearStyle(int,int)>&st,int zmin,int zmax,double gap=.4); // growth rule: fill a region with a tree of meshing gears; ok(centre, tip radius) tests the region
  // ---- checks
  bool freeDisc(dvec3 c,dvec3 A,double ra,double b,double gap,int ignore=-1)const; // may a gear body occupy this place?
  Clear pairClear(int pair,double t,int samples=5)const;                    // signed clearance of a meshing pair at time t (>=0: no interference)
  double contactRatio(int pair)const;
  void finish();                                                           // wear, oil and patina from the solved running history
  void emit(World&W);                                                      // geometry + semantics of everything not yet emitted
  Xf xf(int g,double t)const;                                              // prototype -> world at time t
private: int add(Shaft s); void link(int pair); };
Mesh gearMesh(const Tooth&t,double b,const GearStyle&st,int lod); Mesh gearSoil(const Tooth&t,double b,const GearStyle&st); // vertex attribute A=(signed flank polish, face-width weight, region id, radius/ra)
Mesh bevelMesh(int z,double m,double b,double cone,const GearStyle&st,int lod); // pitch-circle plane at y=0, apex towards -Y, back cone at the large end
Mesh shaftMesh(double L,double r,int lod);
struct VerifyReport{int spur=0,intr=0,bev=0,phases=0,bad=0,collide=0,shaftHits=0;double minGap=1e9,maxActive=0,minCR=1e9,maxRatioErr=0,maxCentreErr=0;std::vector<std::string> notes;};
VerifyReport verifyMech(const Mech&M,int phases,int randomTimes,FILE*csv);

// ---- (2) cams and linkages ---------------------------------------------------
struct Cam { double base=.12,lift=.06,roller=.02; double rise=2.0,dwell=1.4,fall=1.6; /* rad; the rest is the low dwell */ double phase=0;
  double s(double th)const; double ds(double th)const;                       // cycloidal motion law (zero velocity and acceleration at the ends)
  std::vector<vec2> profile(int n)const; };                                  // true cam curve = inner envelope of the roller for an in-line follower along +x at th=0
Mesh camMesh(const Cam&c,double b,int n=120);                                // axis +Y, attribute A.x = polish from the contact pressure (highest on the rise)
struct FourBar { double a,b,c,d; bool solve(double th,vec2&B,vec2&C,int sign=1)const; }; // crank a at the origin, coupler b, rocker c pivoting at (d,0)
struct Slider { double r,l,e=0; double x(double th)const{double q=r*std::sin(th)-e;return r*std::cos(th)+std::sqrt(std::max(0.,l*l-q*q));} };                    // crank r, rod l, offset e
struct Pendulum { double L=1,amp=.09; int teeth=30; double T()const{return 2*MPI*std::sqrt(L/9.81);} double ang(double t)const{return amp*std::sin(2*MPI*t/T());} double wheel(double t)const{return 2*MPI/teeth*std::floor(2*t/T())/2;} }; // anchor escapement: the wheel advances half a tooth per swing
// ---- (3) mainspring ----------------------------------------------------------
struct Spring { double Rarbor=.55,Rbarrel=5.2,h=.055,gap=.006,turnsFree=0,L=0; // strip thickness h
  void fit(double fill){L=fill*MPI*(Rbarrel*Rbarrel-Rarbor*Rarbor)/(h+gap);} // strip length from the filled area
  double wound()const,released()const;                                     // number of coils fully wound / fully released
  std::vector<vec2> curve(double w,int per=96)const; };                    // w=0 released .. 1 fully wound: arbor pack + bridge + wall pack with conserved length
