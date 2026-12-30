import * as THREE from 'three';
// azimuth 0 looks from the front (-y), positive to the right; [az deg, el deg, dist, tx,ty,tz, fov]
export const PRESETS={side:[40,10,6.5,.4,.3,1.2,38],wide:[-13,11,8.8,.05,.35,1.35,36],princess:[-1,9,3.05,.58,-.62,.60,40],face:[-32,4,1.25,1.30,-1.285,1.17,24],fall:[-6,6,4.6,-.75,1.6,1.25,34],wheel:[24,19,4.5,1.22,1.0,2.12,38],water:[-16,20,2.4,-.1,-1.2,.2,34],feet:[-46,15,1.5,.70,-1.62,.20,33]};
export class Orbit{constructor(cam,el){this.cam=cam;this.c=[...PRESETS.wide];this.g=[...this.c];this.v=[0,0];this.asp=1;const P=new Map();let pd=0,mid=null;el.style.touchAction='none';
  el.addEventListener('pointerdown',e=>{el.setPointerCapture(e.pointerId);P.set(e.pointerId,[e.clientX,e.clientY]);pd=0;mid=null;this.user=true;});
  const up=e=>{P.delete(e.pointerId);pd=0;mid=null;};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
  el.addEventListener('pointermove',e=>{const p=P.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];p[0]=e.clientX;p[1]=e.clientY;if(P.size===1){this.g[0]-=dx*.22;this.g[1]+=dy*.18;}else if(P.size===2){const[a,b]=[...P.values()];const d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pd)this.g[2]*=pd/d;pd=d;const m=[(a[0]+b[0])/2,(a[1]+b[1])/2];if(mid)this.pan(m[0]-mid[0],m[1]-mid[1]);mid=m;}this.lim();});
  el.addEventListener('wheel',e=>{e.preventDefault();this.g[2]*=Math.exp(e.deltaY*.0011);this.lim();},{passive:false});}
  pan(dx,dy){const k=this.g[2]*.0011,a=this.g[0]*Math.PI/180;this.g[3]-=Math.cos(a)*dx*k;this.g[4]-=Math.sin(a)*dx*k;this.g[5]+=dy*k;}
  lim(){const g=this.g,c=(x,a,b)=>Math.min(b,Math.max(a,x));g[0]=c(g[0],-78,62);g[1]=c(g[1],2,42);g[2]=c(g[2],.9,9.4);g[3]=c(g[3],-2.2,2.4);g[4]=c(g[4],-3,2.2);g[5]=c(g[5],.1,2.8);}
  set(a,now){this.g=[...a];while(this.g.length<7)this.g.push(34);if(now)this.c=[...this.g];this.place();} preset(n,now){this.set(PRESETS[n]||PRESETS.wide,now);}
  fit(a){this.asp=a;this.place();}
  ground(x,y){const m=this.map;if(!m)return -9;const u=Math.min(m.w-1.001,Math.max(0,(x-m.x)/m.s-.5)),v=Math.min(m.h-1.001,Math.max(0,(y-m.y)/m.s-.5)),i=u|0,j=v|0,f=u-i,g=v-j,d=m.data,o=j*m.w+i;return (d[o]*(1-f)+d[o+1]*f)*(1-g)+(d[o+m.w]*(1-f)+d[o+m.w+1]*f)*g;}
  place(){const[az,el,d,x,y,z,f]=this.c;const a=az*Math.PI/180,e=el*Math.PI/180;
    // upright screens: partly a step back, partly a wider lens; the camera never leaves the modelled ground and never goes below it
    const nar=this.asp<1.3?Math.min(2.,1.33/Math.max(this.asp,.45)):1,k=Math.min(Math.pow(nar,.62),Math.max(1,11.2/d)),fv=2*Math.atan(Math.tan(f*Math.PI/360)*nar/k)*180/Math.PI,up=this.asp<1?Math.min(.055*d,.5)*(1-this.asp)*2.2:0;
    const px=x+Math.sin(a)*Math.cos(e)*d*k,py=y-Math.cos(a)*Math.cos(e)*d*k,far=Math.max(0,d*k-4)*.12;this.cam.position.set(px,py,Math.max(z+up*.4+Math.sin(e)*d*k,.42,this.ground(px,py)+.32+far));this.cam.up.set(0,0,1);this.cam.lookAt(x,y,z+up);if(this.cam.fov!==fv){this.cam.fov=fv;this.cam.updateProjectionMatrix();}}
  update(dt){const k=1-Math.exp(-dt*5.5);for(let i=0;i<7;i++)this.c[i]+=(this.g[i]-this.c[i])*k;this.place();}}
