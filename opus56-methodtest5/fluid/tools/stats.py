"""stats.py log.jsonl... out.md : measured particle counts and time per solver stage, taken from the solver's own log"""
import json,sys
o=open(sys.argv[-1],'w'); w=lambda s:(o.write(s+'\n'),print(s))
w('ソルバが書いた記録（sim_log.jsonl）から `tools/stats.py` で集計した実測値。手入力の数字はない。\n')
for f in sys.argv[1:-1]:
    L=[json.loads(l) for l in open(f)]; h=[l for l in L if l['type']=='header'][0]; T=[l for l in L if l['type']=='tick']; n=[t['fluid'] for t in T]; m=lambda k:sum(t[k] for t in T)/len(T); st={}
    for t in T:
        for k,v in t['stage_ms'].items(): st[k]=st.get(k,0)+v/len(T)
    s=sum(st.values()); steps=T[-1]['step']-T[0]['step']; dts=T[-1]['t']-T[0]['t']
    w(f"### {f.split('/')[-1]}（粒子間隔 {h['d']*1000:.0f} mm）\n"); w('| 項目 | 実測 |\n|---|---|')
    w(f"| 流体の粒子数（最小〜最大） | {min(n):,} 〜 {max(n):,} |"); w(f"| 粒子1個の質量 | {h['particle_mass_kg']*1000:.2f} g |"); w(f"| 動かない境界の粒子（岩・樋・足） | {h['boundary']:,} |"); w(f"| 水車の境界の粒子 | {h['wheel_boundary']:,} |")
    w(f"| 記録した範囲 | {dts:.2f} 秒ぶん／{steps:,} ステップ（平均 {dts/steps*1000:.2f} ms 刻み） |"); w(f"| 近傍粒子の数（平均） | {m('avg_neighbours'):.1f} |"); w(f"| 密度の誤差（平均） | {m('density_err_avg_pct'):.4f} %（最大の記録 {max(t['density_err_avg_pct'] for t in T):.4f} %） |"); w(f"| 反復回数 密度／発散 | {m('iterD'):.2f}／{m('iterV'):.2f} |")
    w(f"| 水車の角速度（後半の平均） | {sum(t['wheel_rad_s'] for t in T[len(T)//2:])/len(T[len(T)//2:]):.3f} rad/s |"); w(f"| 水が水車を回す力の大きさ（後半の平均） | {sum(t['wheel_torque_Nm'] for t in T[len(T)//2:])/len(T[len(T)//2:]):.0f} N·m |"); w(f"| 1ステップの実時間 | {m('ms_per_step'):.0f} ms（{h['threads']}スレッド） |"); w(f"| 総実時間 | {T[-1]['wall_s']/60:.1f} 分 |\n")
    w('| 1ステップの内訳 | ms | 割合 |\n|---|---|---|'); nm={'sort+grid':'並べ替えと格子','neighbours':'近傍探索と核の値','boundary':'境界粒子','divergence_solve':'発散ゼロの反復','forces+air':'粘性・表面張力・空気','density_solve':'密度一定の反復','advect+io':'移動・水車・書き出し','emit':'水源'}
    for k,v in st.items(): w(f"| {nm.get(k,k)} | {v:.1f} | {v/s*100:.1f} % |")
    w('')
