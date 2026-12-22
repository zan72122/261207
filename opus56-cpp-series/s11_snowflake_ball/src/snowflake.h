// snowflake.h — physically grown snow crystals (Gravner & Griffeath 2008 mesoscopic lattice map) -> relief height field -> solid ice mesh
#pragma once
#include "geom.h"
struct FlakePhase{ float until; /* fraction of target radius at which this phase ends */ float rho,beta,alpha,theta,kappa,mu,gamma; };
struct FlakeSpec{ std::string name; std::vector<FlakePhase> ph; int R=230; float fill=.86f; uint32_t seed=1; };
struct FlakeField{ int n=0; float ext=1; std::vector<float> in,th; // cartesian n x n over [-ext,ext]^2, crystal tip radius = 1. in: smoothed occupancy 0..1, th: relative thickness (ridges)
  float sample(const std::vector<float>&v,float x,float y)const; float radius=1; };
FlakeField growFlake(const FlakeSpec&s);
const std::vector<FlakeSpec>& flakeSpecs(); // the cast of the ball: every hanging crystal has its own growth history
Mesh flakeMesh(const FlakeField&f,float radius,float thick,float cell); // metres; lies in the xy plane, z = thickness axis
