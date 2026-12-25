#!/usr/bin/env python3
"""Fill docs/METHOD.in.md with the measured tables -> METHOD.md. Needs wip/mech.json, wip/verify.csv, wip/chk.log, wip/indep.txt, critique/color_audit.txt (see the reproduction section)."""
import subprocess,re,os
R=lambda p:open(p,encoding='utf-8').read().strip() if os.path.exists(p) else '（未計測）'
run=lambda *a:subprocess.run(['python3',*a],capture_output=True,text=True).stdout.strip()
ends=[l.split()[0] for l in open('docs/ends.txt') if l.strip() and l[0]!='#']
v=next((l for l in R('wip/chk.log').splitlines() if l.startswith('verify')),'（未計測）')
gears='\n'.join([R('docs/gears.md').replace('@@VERIFY@@',v).replace('@@INDEP@@',R('wip/indep.txt').splitlines()[-1]),'',run('scripts/gear_table.py','wip/mech.json','wip/verify.csv',*ends)])
col=R('docs/color.md')+'\n\n```\n'+R('critique/color_audit.txt')+'\n```'
t=R('docs/METHOD.in.md')
for k,x in dict(GEARS=gears,AMP=R('docs/amp.md').replace('@@SEEDS@@',R('wip/seeds.txt')),COLOR=col,PIX=run('scripts/pixel_size.py')+'\n\n'+R('docs/pix.md'),WORKED=R('docs/worked.md'),FAIL=R('docs/fail.md'),WEAK=R('docs/weak.md')).items():t=t.replace('@@%s@@'%k,x)
open('METHOD.md','w',encoding='utf-8').write(t+'\n');print('METHOD.md',len(t.splitlines()),'lines; left:',re.findall(r'@@\w+@@|（未計測）',t))
