// export_textures.mjs — 起動時に焼いた3枚組（albedo / normal / roughness）を GPU から読み出して PNG にする。作品はこの画像を使わない（検証と容量比較のための写し）
import {createRequire} from 'module';import fs from 'fs';import path from 'path';import {execSync} from 'child_process';import {fileURLToPath} from 'url';
const H=path.join(path.dirname(fileURLToPath(import.meta.url)),'..'),{chromium}=createRequire(execSync('npm root -g').toString().trim()+'/')('playwright');
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-gpu-watchdog']}),p=await b.newPage();p.setDefaultTimeout(6e5);
await p.goto('file://'+H+'/work/plaza.html?d=4#shot',{timeout:6e5});fs.mkdirSync(H+'/work/tex',{recursive:true});console.log(JSON.stringify(await p.evaluate('app.wear.info')));
for(const n of ['albedo','normal','roughness']){const u=await p.evaluate(n=>{const[S,WM,g]=app.AT();g.bindFramebuffer(36160,WM.f);g.readBuffer(n=='normal'?36065:36064);const a=new Uint8Array(S*S*4);g.readPixels(0,0,S,S,6408,5121,a);const c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d'),I=x.createImageData(S,S),d=I.data;
    for(let i=0;i<a.length;i+=4){if(n=='roughness')d[i]=d[i+1]=d[i+2]=a[i+3];else if(n=='normal'){const X=a[i]/127.5-1,Y=a[i+1]/127.5-1;d[i]=a[i];d[i+1]=a[i+1];d[i+2]=(Math.sqrt(Math.max(0,1-X*X-Y*Y))*.5+.5)*255}
      else for(let k=0;k<3;k++){const v=(a[i+k]/255)**2;d[i+k]=(v<=.0031308?v*12.92:1.055*v**(1/2.4)-.055)*255}d[i+3]=255}
    x.putImageData(I,0,0);return c.toDataURL('image/png')},n);fs.writeFileSync(`${H}/work/tex/${n}.png`,Buffer.from(u.split(',')[1],'base64'));console.log(n,fs.statSync(`${H}/work/tex/${n}.png`).size)}
await b.close();
