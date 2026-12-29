"""場面ぜんぶ：中庭と小道具。scene.py <出力名>"""
from kit import *
from light import light
import court
if __name__ == '__main__':
    name = sys.argv[1]; S = Scene(); S.light = light(); court.build(S)
    import props; props.build(S)
    for s in court.SLOTS: S.light[f"slot{s['id']}"] = [*s['c'], *s['d'], *s['n'], s['y0'], court.YS2, court.RA2]
    S.light['nslot'] = len(court.SLOTS); r = S.write(f'{BUILD}/{name}', 1024, float(os.environ.get('DENS', 30.))); T = 0
    json.dump(S.probe, open(f'{BUILD}/{name}/probe.json', 'w')); json.dump(S.sem, open(f'{BUILD}/{name}/sem.json', 'w'), ensure_ascii=False)
    for m in r: k = len(m['inst']) if m.get('inst') is not None else 1; T += len(m['I']) * k; print(f"{m['name']}: {len(m['I'])}×{k} = {len(m['I']) * k} 三角, 頂点 {len(m['V']) * k}", end=' | ')
    print('\n三角形', T, '意味', len(S.sem))
