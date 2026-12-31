'use strict';
const clamp = (n,a,b)=> Math.max(a,Math.min(n,b));
const mix = (a,b,u)=>a+(b-a)*u;
const {sin,cos,PI,hypot}=Math;
const TOTAL=36, SECTIONS=[0,38,90,144], END=SECTIONS[3];
function smooth(t) { t=clamp(t,0,1); return t*t*(3-2*t); }
function elevation(x) {
  const s=clamp(x,0,END);
  return -.041*s - .15*clamp(s-38,0,52)
      + .13*sin(x*.54) * (1-smooth((x-34)/6))
      + smooth((x-87)/6)*smooth((142-x)/6) * (.39*sin((x-90)*.84)+.115*sin((x-92)*1.54));
}
function tilt(x) { return Math.atan((elevation(x+.74)-elevation(x-.74))/1.48); }
// The shallow scalloped gutter next to the wheels catches rolling fruit.
const lane = 2.35;
function trough(x) { return .09*(cos(PI*x/1.4)-1); }
function ground(x,z) { return elevation(x)+smooth((z-1)/1.1)*trough(x); }
function slots() {
  const layout=[];
  for(const [nx,nz,y] of [[5,4,1.06],[4,3,1.408],[3,1,1.759],[1,1,2.108]])
    for(let i=0;i<nx;i++) for(let j=0;j<nz;j++)
      layout.push([(i-(nx-1)/2)*.438,y,(j-(nz-1)/2)*.435]);
  return layout;
}
const stack=slots();
