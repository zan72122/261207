'use strict';
function land(scene) {
  const m=group(scene);
  for(let i=-12;i<166;i+=12) {
    const g=group(m),pos=[],ix=[],rgb=[];
    const bands=[-6,-3.12,-3.06,-2.82,-2.73,0,1,1.3,1.7,2.1,2.7,2.94,3,3.06,6];
    for(let j=0;j<=48;j++){
      const x=i+j*.25,w=sin(.84*x)*.066+.031*cos(2.43*x);
      for(let k=0;k<bands.length;k++){
        const z=bands[k]+w,u=Math.abs(bands[k]);
        pos.push(x,ground(x,z)+(u>2.99?.036:0),z);
        const c=col(u>=3?0x97cb46:u>=2.8?0xf3c16b:0xffd389);
        rgb.push(c.r,c.g,c.b);
        if(j&&k){
          const a=j*bands.length+k,b=a-bands.length;
          ix.push(b-1,b,a,a,a-1,b-1);
        }
      }
    }
    const geo=new T.BufferGeometry();
    geo.setIndex(ix);
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
    geo.computeVertexNormals();
    const path=mesh(g,geo,lit,0,0,0);path.castShadow=false;
    for(let x=i;x<i+12;x+=2){
      box(g,wood,x,elevation(x)+.38,-3.47,.162,.89,.19,.041);
      rod(g,honey,[x,elevation(x)+.53,-3.46],[x+2,elevation(x+2)+.53,-3.46],.077);
    }
  }
}
