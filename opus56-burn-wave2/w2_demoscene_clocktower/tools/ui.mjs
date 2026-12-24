// 操作の確認（#shot なしで開き、自動再生・画角ボタン・数字キー・過程の帯・ドラッグ・ホイールが効くか）
// node tools/ui.mjs [html] [出力png]
import {createRequire} from 'module';import {execSync} from 'child_process';import path from 'path';
const {chromium}=createRequire(execSync('npm root -g').toString().trim()+'/')('playwright');
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-gpu-watchdog']});
const p=await b.newPage({viewport:{width:320,height:180}});let err=[];p.on('pageerror',e=>err.push(e.message));p.setDefaultTimeout(90000);
await p.addInitScript(()=>{window.matchMedia=()=>({matches:true})});           // 影の解像度を半分にする側（携帯端末扱い）で確かめる
await p.goto('file://'+path.resolve(process.argv[2]||'dist/index.html'));
const hook=await p.evaluate(()=>{let f=app.cam,v=app.view;window.LOG=[];app.view=i=>{LOG.push('view'+i);v(i)};return[document.querySelectorAll('nav button').length,document.querySelector('input').value]});
const T=()=>p.evaluate(()=>+document.querySelector('input').value),t0=await T();await p.waitForTimeout(3000);const t1=await T();
await p.evaluate(()=>document.querySelectorAll('nav button')[4].click());await p.keyboard.press('3');
await p.evaluate(()=>{let s=document.querySelector('input');s.value=.5;s.oninput();let c=document.querySelector('canvas');c.dispatchEvent(new PointerEvent('pointermove',{buttons:1,movementX:40,movementY:5}));c.dispatchEvent(new WheelEvent('wheel',{deltaY:120}))});
await p.waitForTimeout(3000);const t2=await T(),log=await p.evaluate('LOG');
if(process.argv[3])await p.screenshot({path:process.argv[3]});
const ok=[['画角ボタン8個',hook[0]==8],['自動再生で t が進む',t1>t0],['ボタンと数字キーで画角が変わる',log.join()=='view4,view2'],['帯を動かすと再生が止まり値を保つ',Math.abs(t2-.5)<1e-6],['例外なし',!err.length]];
ok.map(([n,v])=>console.log(v?'OK ':'NG ',n));console.log({t0,t1,t2,log,err});await b.close();process.exit(ok.every(o=>o[1])?0:1);
