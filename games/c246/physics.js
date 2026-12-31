// Distances are in tray units. +z points toward the player.
const Sorting = (() => {
  const R = .62, Z = 2.28, RIM = 1.52, G = 19, GOAL = -2.94, RACK = -5.78;
  const PULL_SCALE=.135;
  const clamp = (x,a,b) => Math.max(a,Math.min(b,x));
  const waves = [[0,1,1,0,1,0], [2,0,1,2,1,0,0,2,1], [1,2,0,1,0,2,2,1,0]];
  const count = waves.flat().length;
  const rackX = (id,first,end) => (id-(first+end-1)*.5)*.965;
  const seat = (bin,i) => {
    const row = Math.floor(i/3);
    return {x:bin.x+[0,-1,1][i%3]*.79,
      y:1.06+row*.346, z:GOAL+.52-row*.705};
  };
  // Predict the same contact surface as the solver, up to the first wall.
  function shot(u,v) {
    const len = Math.hypot(u,v) || .0001, power = Math.min(1.65,len);
    return {vx:7*power*u/len, vy:3.15+5.1*power, vz:-7*power*v/len, power};
  }
  function aimed(x,z) {
    const d = Math.hypot(x,z) || .001;
    let lo = .06, hi = 1.65;
    for (let i=0;i<14;i++) {
      const p = (lo+hi)/2, vy = shot(0,p).vy;
      const t = (vy+Math.sqrt(Math.max(0,vy*vy-2*G*(RIM+.42-R))))/G;
      if (7*p*t < d) lo=p; else hi=p;
    }
    return [x*hi/d,-z*hi/d];
  }
  function stepTo(b, target, speed, dt) {
    const dx=target.x-b.x, dy=target.y-b.y, dz=target.z-b.z;
    const k=Math.min(1,speed*dt/Math.max(.00001,Math.hypot(dx,dy,dz)));
    b.x+=k*dx; b.y+=k*dy; b.z+=k*dz;
    return k===1;
  }
  function integrate(b,dt) {
    b.x += b.vx*dt; b.z += b.vz*dt;
    b.y += (b.vy-.5*G*dt)*dt; b.vy -= G*dt;
  }
  class Game {
    constructor(emit=()=>{}) {
      this.emit=emit;
      this.reset();
    }
    reset() {
      this.stage=0; this.score=0; this.time=0; this.idx=0;
      this.bins=[0,1,2].map((color)=>({color,x:[-3.08,3.08,0][color],balls:[],pulse:0}));
      this.balls=waves.flat().map((color,id)=>({id,color,x:0,y:R,z:Z,r:R,mode:'reserve',spin:0}));
      this.result=null; this.chain=null; this.next=null; this.target=null; this.side=1;
      this.bend=0; this.dBend=0; this.twist=0; this.dTwist=0;
      this.prepare();
    }
    prepare() {
      this.end=[6,15,24][this.stage];
      this.active=this.balls[this.idx];
      this.phase='READY'; this.homeX=0;
      Object.assign(this.active,{x:0,y:R,z:Z,r:R,mode:'bar'});
      for(let i=this.idx+1;i<this.end;i++) {
        Object.assign(this.balls[i],{mode:'rack',x:rackX(i,this.idx+1,this.end),y:.52,z:RACK,r:.435});
      }
    }
    get open() { return this.stage===0?2:3; }
    get playable() { return ['READY','SHORT','REJECTED','BANK'].includes(this.phase); }
    begin() {
      if(!this.playable) return false;
      this.prior={phase:this.phase,...this.active};
      this.phase='DRAW'; this.active.mode='loaded';
      this.draw(0,0); this.dBend=this.dTwist=0;
      return true;
    }
    draw(u,v) {
      if(this.phase!=='DRAW') return;
      const p=shot(u,v);
      this.force=p;
      this.bend=-p.vz*.213; this.twist=clamp(-p.vx*.20,-3.62-this.homeX,3.62-this.homeX);
      Object.assign(this.active,{x:this.homeX+this.twist,y:R,z:Z+this.bend});
    }
    cancel() {
      if(this.phase!=='DRAW') return;
      const {phase,...b}=this.prior;
      this.phase=phase; Object.assign(this.active,b);
      this.bend=this.twist=0;
    }
    // u and v come from the signed drag or from a ray through the tap.
    release(u,v) {
      if(this.phase!=='DRAW') return;
      if (v<.035 && Math.abs(u)<.035) { this.cancel(); return; }
      this.draw(u,v);
      this.phase='SNAP'; this.result=null; this.chain=null;
      // A pull below the gravitational threshold cannot clear the rim.
      this.canClear=Math.hypot(u,v)>=(Math.sqrt(2*G*(RIM+.42-R))-3.15)/5.1;
      this.walls=0; this.bounces=0;
      this.emit('pluck',this.active,this.force.power);
    }
    recall() {
      if(!['REJECTED','SHORT','BANK'].includes(this.phase)) return;
      this.phase='RETURN'; this.active.mode='return'; this.active.y=Math.max(R,this.active.y);
    }
    finishShot(state) {
      this.phase=this.result=state;
      this.active.mode=state==='REJECTED'?'held':'loose';
      this.active.vx=this.active.vy=this.active.vz=0;
      this.emit('miss',this.active);
    }
    capture(bin) {
      const b=this.active;
      this.phase='SINK'; this.result='SORTED'; this.target=bin;
      b.mode='caught'; b.impact=Math.min(10,Math.abs(b.vy));
      this.score++; bin.balls.push(b); bin.pulse=1;
      // The following marble can only enter the feeder once a pocket is occupied.
      this.next=this.idx+1<this.end ? this.balls[this.idx+1] : null;
      if (this.next) this.next.mode='feeding';
      this.chain={source:b.id,receiver:this.next?.id,contact:false};
      this.emit('catch',b);
    }
    fly(dt) {
      const b=this.active, prevY=b.y;
      integrate(b,dt);
      b.spin+=b.vz*dt/R;
      const wall=(axis,vel,limit,sign)=>{
        if((b[axis]-limit)*sign>0 && b[vel]*sign>0) {
          b[axis]=limit; b[vel]*=-.78; this.walls++;
          this.emit('wall',b);
        }
      };
      wall('x','vx',6.22,1); wall('x','vx',-6.22,-1);
      wall('z','vz',-4.78,-1); wall('z','vz',4.92,1);
      if(b.mode!=='low' && b.vy<0 && prevY>=RIM+.42 && b.y<=RIM+.42) {
        for (const bin of this.bins.slice(0,this.open)) {
          const d2=((b.x-bin.x)/1.9)**2+((b.z-GOAL)/1.57)**2;
          if(d2>1) continue;
          if(bin.color===b.color) this.capture(bin);
          else {
            this.phase='BLOCK'; this.target=bin; b.mode='blocked';
            bin.pulse=.65; this.emit('block',b);
          }
          return;
        }
      }
      // A low miss strikes the outside of the bowl instead of rolling through it.
      if(b.y<RIM+.42) for(const bin of this.bins.slice(0,this.open)) {
        const dx=b.x-bin.x,dz=(b.z-GOAL)*1.12,d=Math.hypot(dx,dz);
        if(d>=2.3||d===0) continue;
        const nx=dx/d,nz=dz/d;
        b.x=clamp(bin.x+2.3*nx,-6.22,6.22);
        b.z=Math.max(-4.78,GOAL+2.3*nz/1.12);
        const incoming=b.vx*nx+b.vz*nz;
        if(incoming<0) {
          b.vx-=1.45*incoming*nx;b.vz-=1.45*incoming*nz;
          this.emit('block',b);
        }
      }
      if(b.y<=R) {
        b.y=R;
        if (b.vy<-.95) {
          b.vy*=-.36; b.vx*=.49; b.vz*=.49;
          this.bounces++; this.emit('floor',b,Math.abs(b.vy));
        } else {
          b.vy=0; b.vx*=Math.exp(-7*dt); b.vz*=Math.exp(-7*dt);
          if(Math.hypot(b.vx,b.vz)<.12) this.finishShot(this.walls?'BANK':'SHORT');
        }
      }
    }
    relay(dt) {
      const b=this.active, bin=this.target, n=this.next;
      if(n) for(let i=n.id+1;i<this.end;i++) {
        const q=this.balls[i], goal=rackX(i,n.id+1,this.end);
        q.x+=clamp(goal-q.x,-6*dt,6*dt);
      }
      if(this.phase==='SINK') {
        const down=stepTo(b,{x:bin.x,y:1.51,z:GOAL-.86},8,dt);
        b.r=Math.max(.39,b.r-dt*1.8);
        if(n) {
          n.spin+=dt*10;
          if(stepTo(n,{x:bin.x,y:2.92,z:GOAL-.39},8.7,dt)) n.mode='onLip';
        }
        if(down && (!n || n.mode==='onLip')) {
          this.phase='KICK'; b.mode='springing';
          b.vy=6.34+.27*b.impact; bin.pulse=.72; this.emit('spring',b);
        }
      } else if(this.phase==='KICK') {
        b.vy-=G*dt; b.y+=b.vy*dt;
        if(n) {
          // Transfer the upward impulse only on actual sphere contact.
          const dist=Math.hypot(n.x-b.x,n.z-b.z,n.y-b.y);
          if(n.mode!=='onLip'||b.vy<=0||dist>b.r+n.r) return;
          this.chain.contact=true; this.chain.speed=b.vy;
          n.mode='kicked'; n.vy=.72*b.vy;
          const t=(n.vy+Math.sqrt(n.vy*n.vy+2*G*(n.y-R)))/G;
          n.vx=-n.x/(t+.26); n.vz=(Z-n.z)/(t+.26);
          this.emit('kick',n);
        } else if(b.vy>0) return;
        b.mode='settling'; this.phase='SETTLE';
      } else {
        if(stepTo(b,seat(bin,bin.balls.indexOf(b)),6.2,dt)) b.mode='stack';
        if(n) {
          if(n.mode==='kicked') {
            integrate(n,dt); n.r=Math.min(R,n.r+.55*dt); n.spin+=dt*9;
            if(n.y<=R) { n.y=R; n.mode='rolling'; this.emit('floor',n,2); }
          } else if(n.mode==='rolling') {
            n.spin+=dt*8;
            if(stepTo(n,{x:0,y:R,z:Z},Math.hypot(n.vx,n.vz),dt)) {
              n.mode='bar'; this.dBend=3; this.emit('load',n);
            }
          }
        }
        if(b.mode!=='stack'||(n&&n.mode!=='bar')) return;
        this.idx++;
        if(n) {
          this.active=n; this.homeX=0; this.phase='READY';
        } else if(this.score===count) {
          this.phase='COMPLETE'; this.emit('win',b);
        } else {
          this.phase='EXPAND'; this.stage++; this.emit('stage',b);
        }
      }
    }
    tick(dt) {
      this.time+=dt;
      for(const bin of this.bins) bin.pulse*=Math.exp(-4.5*dt);
      const b=this.active;
      if(this.phase!=='DRAW') {
        const damping=this.phase==='SNAP'?4:12;
        this.dBend+=dt*(-405*this.bend-damping*this.dBend);
        this.dTwist+=dt*(-405*this.twist-damping*this.dTwist);
        this.bend+=dt*this.dBend; this.twist+=dt*this.dTwist;
      }
      switch(this.phase) {
        case 'READY':
          if(this.stage===2) {
            b.x+=dt*this.side*3.55; b.spin+=dt*this.side*4.2;
            if(Math.abs(b.x)>2.65) this.side=-Math.sign(b.x);
            this.homeX=b.x;
          }
          break;
        case 'SNAP':
          b.z=Z+this.bend; b.x=this.homeX+this.twist;
          if(this.bend*this.force.vz+this.twist*this.force.vx>=0) {
            const {vx,vy,vz}=this.force;
            Object.assign(b,{x:this.homeX,y:R,z:Z,vx,vy,vz,mode:this.canClear?'flying':'low'});
            this.dBend*=.4; this.dTwist*=.4;
            this.phase='FLIGHT'; this.emit('launch',b);
          }
          break;
        case 'FLIGHT': this.fly(dt); break;
        case 'BLOCK':
          if(stepTo(b,{x:this.target.x,y:R+.04,z:GOAL+2.13},7.2,dt)) this.finishShot('REJECTED');
          break;
        case 'RETURN':
          if(stepTo(b,{x:this.homeX,y:R,z:Z},9,dt)) {
            b.mode='bar'; this.phase='READY'; this.emit('load',b);
          }
          break;
        case 'SINK': case 'KICK': case 'SETTLE': this.relay(dt); break;
        case 'EXPAND': {
          const dx=Math.min(4.28-this.bins[1].x,dt*2.1);
          this.bins[0].x-=dx; this.bins[1].x+=dx;
          for (const bin of this.bins) bin.balls.forEach((ball,i)=>Object.assign(ball,seat(bin,i)));
          if(dx<=.00001) this.prepare();
          break;
        }
      }
    }
  }
  return {Game,shot,aimed,R,Z,RIM,G,GOAL,RACK,PULL_SCALE,clamp,count};
})();
if(typeof module!=='undefined') module.exports=Sorting;
