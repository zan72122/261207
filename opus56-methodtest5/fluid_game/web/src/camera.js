// free view around the princess: dragging the scenery turns the camera (all the way round) and tilts it; it stays above the ground
import * as THREE from 'three';
export class Cam{constructor(cam,W){this.c=cam;this.W=W;this.yaw=-Math.PI/2;this.pitch=.62;this.ty=this.yaw;this.tp=this.pitch;this.tgt=new THREE.Vector3(6,5,3.2);this.pos=new THREE.Vector3();this.film=null;this.k=0;this.zoom=1;this.tz=1;}
 dist(p){return(3.0+6.6*Math.min(1,Math.max(0,(p-.12)/1.05)))*this.zoom;}
 drag(dx,dy){this.ty-=dx*.0052;this.tp=Math.min(1.22,Math.max(.14,this.tp+dy*.0038));}
 // a short flight to look at something: list of {at:[x,y,z], yaw, pitch, d, t}. a touch ends it
 fly(l,end){this.film={l,i:0,t:0,end};} stop(){if(this.film){const e=this.film.end;this.film=null;e&&e();}}
 update(dt,focus){const s=1-Math.exp(-dt*7),e=1-Math.exp(-dt*3.2);let yaw=this.ty,pitch=this.tp,tx=focus.x,ty=focus.y,tz=focus.z+.95,d=null,k=s,ke=e;
  if(this.film){const f=this.film,q=f.l[f.i];f.t+=dt;yaw=q.yaw??yaw;pitch=q.pitch??pitch;[tx,ty,tz]=q.at;d=q.d;k=ke=1-Math.exp(-dt*(q.k||1.9));if(f.t>q.t){f.i++;f.t=0;if(f.i>=f.l.length){this.film=null;f.end&&f.end();}}}
  this.zoom+=(this.tz-this.zoom)*e;let dy=yaw-this.yaw;if(this.film){dy=Math.atan2(Math.sin(dy),Math.cos(dy));}this.yaw+=dy*k;this.pitch+=(pitch-this.pitch)*k;this.tgt.x+=(tx-this.tgt.x)*ke;this.tgt.y+=(ty-this.tgt.y)*ke;this.tgt.z+=(tz-this.tgt.z)*ke;const D=d??this.dist(this.pitch);this.D=this.D===undefined?D:this.D+(D-this.D)*k;
  const cp=Math.cos(this.pitch),x=this.tgt.x+Math.cos(this.yaw)*cp*this.D,y=this.tgt.y+Math.sin(this.yaw)*cp*this.D;let z=this.tgt.z+Math.sin(this.pitch)*this.D;const g=this.floor(x,y)+.45;this.lift=(this.lift||0)+(Math.max(0,g-z)-(this.lift||0))*(g-z>(this.lift||0)?1:e);z+=this.lift;this.c.position.set(x,y,z);this.c.lookAt(this.tgt.x,this.tgt.y,this.tgt.z+this.lift*.35);this.pos.set(x,y,z);}
 floor(x,y){const W=this.W;if(this.outer)return Math.max(W.ground(x,y),this.outer(x,y));return W.ground(x,y);}
}
