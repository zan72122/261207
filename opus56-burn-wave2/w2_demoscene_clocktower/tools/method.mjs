// METHOD.md の §9（サイズ配分）と §10（画素の実寸）を、report.mjs の実測値で差し替える
import {readFileSync as R,writeFileSync as W} from 'fs';import {execSync} from 'child_process';
const o=execSync('node tools/report.mjs',{encoding:'utf8'}).trim().split('\n\n');
let s=R('METHOD.md','utf8');
for(const [k,v] of [['S9',o[0]],['S10',o[1]]])s=s.replace(new RegExp(`<!--${k}-->[^]*?<!--/${k}-->`),()=>`<!--${k}-->\n${v}\n<!--/${k}-->`);
W('METHOD.md',s);
