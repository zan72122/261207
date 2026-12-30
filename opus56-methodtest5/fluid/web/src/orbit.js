import * as THREE from 'three';
// azimuth 0 looks from the front (-y), positive to the right; [az deg, el deg, dist, tx,ty,tz, fov]
export const PRESETS={side:[40,10,6.5,.4,.3,1.2,38],wide:[-13,11,8.8,.05,.35,1.35,36],princess:[-24,7,3.0,1.25,-1.35,.92,30],face:[-32,4,1.25,1.30,-1.285,1.17,24],fall:[-6,6,4.6,-.75,1.6,1.25,34],wheel:[24,19,4.5,1.22,1.0,2.12,38],water:[-16,20,2.4,-.1,-1.2,.2,34],feet:[-30,20,1.7,.75,-1.7,.3,30]};
export class Orbit{constructor(cam,el){this.cam=cam;this.c=[...PRESETS.wide];this.g=[...this.c];this.v=[0,0];this.asp=1;const P=new Map();let pd=0,mid=null;el.style.touchAction='none';
  el.addEventListener('pointerdown',e=>{el.setPointerCapture(e.pointerId);P.set(e.pointerId,[e.clientX,e.clientY]);pd=0;mid=null;this.user=true;});
  const up=e=>{P.delete(e.pointerId);pd=0;mid=null;};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
  el.addEventListener('pointermove',e=>{const p=P.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];p[0]=e.clientX;p[1]=e.clientY;if(P.size===1){this.g[0]-=dx*.22;this.g[1]+=dy*.18;}else if(P.size===2){const[a,b]=[...P.values()];const d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pd)this.g[2]*=pd/d;pd=d;const m=[(a[0]+b[0])/2,(a[1]+b[1])/2];if(mid)this.pan(m[0]-mid[0],m[1]-mid[1]);mid=m;}this.lim();});
  el.addEventListener('wheel',e=>{e.preventDefault();this.g[2]*=Math.exp(e.deltaY*.0011);this.lim();},{passive:false});}
  pan(dx,dy){const k=this.g[2]*.0011,a=this.g[0]*Math.PI/180;this.g[3]-=Math.cos(a)*dx*k;this.g[4]-=Math.sin(a)*dx*k;this.g[5]+=dy*k;}
  lim(){const g=this.g,c=(x,a,b)=>Math.min(b,Math.max(a,x));g[0]=c(g[0],-78,62);g[1]=c(g[1],2,42);g[2]=c(g[2],.9,9.6);g[3]=c(g[3],-2.2,2.4);g[4]=c(g[4],-3,2.2);g[5]=c(g[5],.1,2.8);}
  set(a,now){this.g=[...a];while(this.g.length<7)this.g.push(34);if(now)this.c=[...this.g];this.place();} preset(n,now){this.set(PRESETS[n]||PRESETS.wide,now);}
  fit(a){this.asp=a;this.place();}
  place(){const[az,el,d,x,y,z,f]=this.c;const a=az*Math.PI/180,e=el*Math.PI/180;const k=this.asp<1.3?Math.min(1.55,1.33/Math.max(this.asp,.5)):1,up=this.asp<1?Math.min(.055*d,.5)*(1-this.asp)*3:0;/* upright screens: a step back and a slightly raised view, so that the end of the brook stays out of the picture */this.cam.position.set(x+Math.sin(a)*Math.cos(e)*d*k,y-Math.cos(a)*Math.cos(e)*d*k,Math.max(z+up*.4+Math.sin(e)*d*k,.42));this.cam.up.set(0,0,1);this.cam.lookAt(x,y,z+up);if(this.cam.fov!==f){this.cam.fov=f;this.cam.updateProjectionMatrix();}}
  update(dt){const k=1-Math.exp(-dt*5.5);for(let i=0;i<7;i++)this.c[i]+=(this.g[i]-this.c[i])*k;this.place();}}
