// build.mjs — one self-contained index.html (no external requests; opens from file:// or any static host)
import {createRequire} from 'module';import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';
const R=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),NM=process.env.NM||path.join(R,'node_modules');const esbuild=createRequire(NM+'/')('esbuild');
const r=await esbuild.build({entryPoints:[R+'/src/main.js'],bundle:true,write:false,minify:true,format:'iife',target:['safari15','chrome100'],loader:{'.bin':'binary','.jpg':'dataurl'},nodePaths:[NM],legalComments:'none',charset:'utf8'});
const js=r.outputFiles[0].text.replace(/<\/script/g,'<\\/script');const h=fs.readFileSync(R+'/index.template.html','utf8').replace('/*GAME*/',()=>js);fs.writeFileSync(R+'/index.html',h);console.log('index.html',(h.length/1e6).toFixed(2)+' MB');
