// rills.cpp — discharge from the solved wheel speed and bucket geometry, then depth, velocity and the position of the wet front of every reach at time T
#include "rills.h"
#include "trunk.h"
Rills gRills;
void buildRills(World&W){Water&H=*W.H;const Shaft&S=W.M.S[W.M.pto["wheel"]];double R=WHEEL_R;
  double vol=(.095+.075)*.5*R*(.125*R)*WHEEL_W*.94*.80; /* wedge of water a rising bucket keeps when it is tilted, 80 % full */
  H.Qwheel=WHEEL_BUCKETS*std::fabs(S.w)/(2*MPI)*vol; H.tStart=S.t0+.47*2*MPI/std::fabs(S.w); /* first bucket reaches the spill point after .47 turn */
  // the trough stands on the north face of the wheel, crosses the canal on arches east of it and runs south along the edge of the garden
  gRills.headA=H.add("aqueduct.north",{{13.4f,6.16f,-32.75f},{19.f,6.14f,-32.75f},{22.6f,6.12f,-31.4f},{23.6f,6.10f,-27.f},{22.8f,6.06f,-21.8f},{21.2f,6.03f,-17.8f}},.70f,-1,1);
  gRills.headB=H.add("aqueduct.south",{{21.2f,6.03f,-17.8f},{18.6f,6.00f,-13.f},{15.6f,5.97f,-8.8f},{13.6f,5.95f,-6.2f}},.50f,gRills.headA,.55);
  gRills.gardenFall=H.add("garden.cascade",{{21.2f,5.9f,-17.8f},{19.4f,1.5f,-17.8f},{17.4f,-2.66f,-17.7f}},.80f,gRills.headA,.45);
  gRills.parterre=H.add("parterre.rill",{{17.0f,-2.68f,-17.7f},{10.5f,-2.70f,-18.3f},{5.6f,-2.72f,-19.2f},{2.9f,-2.73f,-19.6f},{-.6f,-2.74f,-19.5f},{-4.6f,-2.76f,-18.6f},{-9.2f,-2.78f,-17.6f},{-14.f,-2.80f,-16.2f}},.46f,gRills.gardenFall,1);
  gRills.terraceFall=H.add("terrace.cascade",{{13.6f,5.85f,-6.2f},{12.1f,2.4f,-5.0f},{10.5f,-.30f,-3.9f}},.70f,gRills.headB,1);
  {std::vector<vec3> p={{10.3f,-.300f,-3.75f},{8.2f,-.305f,-3.15f}};for(int i=0;i<=26;i++){float a=(30+i*6.8f)*PI/180,t=i/26.f;p.push_back({PLAZA_RILL_R*std::cos(a),-.312f-.055f*t,-PLAZA_RILL_R*std::sin(a)});}gRills.plaza=H.add("plaza.rill",p,.30f,gRills.terraceFall,1);}
  H.solve(W.M.T);printf("water: wheel lifts %.1f l/s from t=%.0f s\n",H.Qwheel*1000,H.tStart);for(auto&r:H.R)printf("  %-16s L %5.1f m Q %5.1f l/s depth %.3f v %.2f m/s front %5.1f m (in %.0f s, out %.0f s)\n",r.name.c_str(),r.L,r.Q*1000,r.depth,r.v,r.front,r.tIn,r.tOut);}
