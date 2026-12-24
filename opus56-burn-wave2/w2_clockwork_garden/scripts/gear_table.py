#!/usr/bin/env python3
"""Tables for METHOD.md from `garden --mech FILE` and `--verify CSV`: counts per district and the ratio along the power path from the mainspring to selected ends."""
import json,sys,csv,collections,math
M=json.load(open(sys.argv[1]));C=list(csv.DictReader(open(sys.argv[2])))
G={g['id']:g for g in M['gears']};S={s['id']:s for s in M['shafts']};by={g['shaft']:[] for g in M['gears']}
for g in M['gears']:by[g['shaft']].append(g)
tot=collections.Counter(r['type'] for r in C)
print('噛み合い %d 組（平 %d・内 %d・かさ %d）、歯車 %d 枚、軸 %d 本、動力源 1（mainspring.barrel）\n'%(len(C),tot['spur'],tot['internal'],tot['bevel'],len(G),len(S)))
ds=collections.defaultdict(list)
for r in C:ds[r['driven'].split('.')[0]].append(r)
f=lambda k,rs:[float(r[k]) for r in rs]
print('| 系（名前の先頭） | 噛み合い | モジュール mm | 歯数 | 最小すきま（モジュール） | 最小かみ合い率 | 始動 秒 |\n|---|---|---|---|---|---|---|')
for k,rs in sorted(ds.items(),key=lambda t:min(f('start_s',t[1]))):
    z=f('z1',rs)+f('z2',rs);m=f('module_mm',rs);print('| %s | %d | %.0f〜%.0f | %d〜%d | %.4f | %.2f | %.1f〜%.1f |'%(k,len(rs),min(m),max(m),min(z),max(z),min(f('min_gap_modules',rs)),min(f('contact_ratio',rs)),min(f('start_s',rs)),max(f('start_s',rs))))
print('\n末端までの経路（比は香箱1回転あたりの回転数）\n\n| 末端の軸 | 噛み合いの段数 | 継手の数 | 計算した比 | 解いた角速度の比 | 始動 秒 | 回転（T=%.0f秒まで） |\n|---|---|---|---|---|---|---|'%M['T'])
root=next(s for s in S.values() if s['drive']==0)
for want in sys.argv[3:]:
    c=[s for s in S.values() if want in s['name']]
    if not c:print('| %s | 見つからない |'%want);continue
    s=c[0];q=s;n=j=0;r=1.0
    while q['drive']!=0:
        if q['drive']==2:p=S[q['a']];j+=1;r*=math.copysign(1,q['w']*p['w'])
        else:
            a=G[q['a']];b=next((x for x in by[q['id']] for t in M['pairs'] if t[0]==a['id'] and t[1]==x['id']),None);p=S[a['shaft']];n+=1;r*=math.copysign(a['z']/b['z'],q['w']*p['w'])
        q=p
    print('| %s | %d | %d | %.6g | %.6g | %.1f | %.3f |'%(s['name'],n,j,r,s['w']/root['w'],s['t0'],abs(s['w'])*max(0,M['T']-s['t0'])/2/math.pi))
