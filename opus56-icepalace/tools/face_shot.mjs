// 顔の点検撮影: node tools/face_shot.mjs 出力の接頭辞 [kind]   kind= look(3方向) / eye(目の拡大) / play(通常距離)
import { execFileSync } from 'child_process'; const [o, kind = 'look'] = process.argv.slice(2);
const cam = (yaw, d, f, y = 1.445, h = 1.47, x = 0) => ({ js: `{const a=__game.dev.G.actor,b=a.yaw+${yaw};__game.dev.cam([a.x+Math.sin(b)*${d}+Math.cos(b)*${x},${h}+a.y,a.z+Math.cos(b)*${d}-Math.sin(b)*${x}],[a.x+Math.cos(b)*${x},${y}+a.y,a.z-Math.sin(b)*${x}],${f})}` });
const hold = `{const a=__game.dev.G.actor;a.path.length=0;a.act='idle';a.tAct=-99;a.watch=null;a.lookHold=99;const y=a.yaw;a.lookT.set(a.x+Math.sin(y+LOOK)*5,1.47,a.z+Math.cos(y+LOOK)*5);a.smileT=.5}`;
const set = { look: [[0, 1.5, 15], [.62, 1.5, 15], [-1.1, 1.5, 15]], eye: [[.35, .8, 9.5], [.62, .8, 9.5]], play: [[.2, 5.2, 8, 1.1, 1.8]], body: [[0, 4.2, 26, .86, 1.2], [1.57, 4.2, 26, .86, 1.2], [3.14, 4.2, 26, .86, 1.2]], hand: [[-.35, 1.6, 17, .84, .95, -.25], [.9, 1.6, 17, .84, .95, .2]] }[kind];
const steps = [{ adv: .3 }]; set.forEach((s, i) => { steps.push({ js: hold.replace(/LOOK/g, s[0] * .55) }, { adv: 1.1 }, cam(...s), { shot: `${o}${i}.png` }); });
console.log(execFileSync('node', ['tools/shoot.mjs', '-', JSON.stringify({ w: kind == 'play' || kind == 'body' ? 520 : 760, h: kind == 'play' || kind == 'body' ? 760 : 680, aa: 4, steps })], { encoding: 'utf8' }));
