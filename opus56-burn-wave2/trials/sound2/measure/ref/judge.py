"""録音を2つに分け、線を引き、作った音がどの素材に入るかを見る（numpy だけの自作）。
split  … 出どころごとに 調整用 tune／検査用 test に分けて split.json に固定（すでにある分は動かさない）
tune   … 調整用だけを使った要約 → results/ref_tune.json（音を直す人が見てよい）
final  … (a)(b) を測る → results/likeness.json（音の調整が終わってから1回だけ）
使い方: python3 -I -B measure/ref/judge.py <split|tune|final> <使い捨て置き場>"""
import sys, os, json, hashlib
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import numpy as np, features as F
CMD, TMP = sys.argv[1], sys.argv[2]; RES = os.path.join(HERE, '../../results/'); SPLIT = HERE + '/split.json'
ORDER = ['wood', 'metal', 'water', 'paper', 'glass', 'drum', 'rubber', 'beans']
R = json.load(open(TMP + '/refs.json')); assert R['names'] == F.NAMES
RX = np.array([r['f'] for r in R['rows']]); RM = np.array([r['mat'] for r in R['rows']]); RI = np.array([r['inst'] for r in R['rows']])


def split():
    """決め方：素材ごとに名前の順にならべ、1つおきに 調整用→検査用。選り好みの余地を残さない。後から来た物も同じ決め方で続きに足す"""
    s = json.load(open(SPLIT)) if os.path.exists(SPLIT) else dict(rule=split.__doc__, sides={})
    for m in ORDER:
        t = s['sides'].setdefault(m, {})
        for i in sorted(set(RI[RM == m]) - set(t)): t[i] = 'tune' if len(t) % 2 == 0 else 'test'
    json.dump(s, open(SPLIT, 'w'), ensure_ascii=False, indent=1); return s


def weights(M, I):
    """素材どうし、その中の出どころどうしを、本数に関係なく同じ重さにする"""
    w = np.zeros(len(M))
    for m in set(M):
        its = sorted(set(I[M == m]))
        for i in its: k = (M == m) & (I == i); w[k] = 1 / len(its) / k.sum()
    return w / w.sum()


def fit(X, M, I, kind):
    w = weights(M, I); mu = w @ X; sd = np.sqrt(w @ (X - mu) ** 2) + 1e-6; Z = np.clip((X - mu) / sd, -4, 4); cl = [m for m in ORDER if m in set(M)]
    if kind[0] == 'lda':                                   # 線形判別。録音が少ないので、ばらつきの行列を単位行列の側へ寄せる
        C = np.array([(w[M == m] @ Z[M == m]) / w[M == m].sum() for m in cl]); D = Z - C[[cl.index(m) for m in M]]
        S = (D * w[:, None]).T @ D; S = (1 - kind[1]) * S + kind[1] * np.eye(S.shape[0]) * np.trace(S) / len(S); A = np.linalg.inv(S)
        score = lambda Q: -np.array([np.einsum('ij,jk,ik->i', Q - c, A, Q - c) for c in C]).T
    else:                                                  # 近い順に票を集める。票は距離で軽くし、本数の多い素材が得をしないよう重みをかける
        def score(Q):
            d = np.sqrt(((Q[:, None] - Z[None]) ** 2).mean(2)); out = np.zeros((len(Q), len(cl)))
            for r in range(len(Q)):
                o = np.argsort(d[r])[:kind[1]]
                for k in o: out[r, cl.index(M[k])] += w[k] ** .5 / (d[r, k] + .1)
            return out
    return lambda Q: (lambda s: (np.array(cl)[s.argmax(1)], s))(score(np.clip((Q - mu) / sd, -4, 4)))


USE = 't20 cyc cent spread flat0 flat1 top3 slope wob crest'.split()   # 線引きに使う特徴。調整用の録音だけの交差検証で、全部（31個）より良かった組
U = [F.NAMES.index(k) for k in USE]
KINDS = [('lda', .1), ('lda', .3), ('lda', .6), ('knn', 3), ('knn', 7)]


def conf(true, pred, cl): return {m: {k: int(((true == m) & (pred == k)).sum()) for k in cl if ((true == m) & (pred == k)).any()} for m in ORDER if (true == m).any()}
def macro(true, pred, w=None):
    """素材ごとの正解率の平均。録音は出どころごとにも同じ重さ"""
    a = {m: float(np.average((pred == true)[true == m], weights=None if w is None else w[true == m])) for m in ORDER if (true == m).any()}
    return float(np.mean(list(a.values()))), {k: round(v, 3) for k, v in a.items()}


def cv(X, M, I, kind):
    """出どころを1つずつ抜いて、残りで線を引き、抜いた録音を当てる。残りにその素材が無くなる物は測れないので除く"""
    P = np.array([''] * len(M), dtype='U10'); ok = np.zeros(len(M), bool)
    for m, i in sorted(set(zip(M, I))):
        k = (M == m) & (I == i)
        if not ((M == m) & ~k).any(): continue
        P[k] = fit(X[~k], M[~k], I[~k], kind)(X[k])[0]; ok |= k
    return P, ok


def syn():
    m = json.load(open(TMP + '/syn/syn.json')); X = np.memmap(TMP + '/syn/syn.i16', np.int16, 'r').reshape(-1, m['len']); k = m['len'] * F.SR // m['sr']; out = []
    for x in X: S = np.fft.rfft(x.astype(float)); out.append(F.features(np.fft.irfft(S[:k // 2 + 1], k)))
    if CMD == 'tune': k = [i for i, q in enumerate(m['items']) if not q.get('busy')]; m['items'] = [m['items'][i] for i in k]; out = [out[i] for i in k]
    return m, np.array(out), np.array([q['mat'] for q in m['items']])


def side(s): return np.array([split_d['sides'][m][i] == s for m, i in zip(RM, RI)])


split_d = split()
if CMD == 'split':
    for m in ORDER: print(m, {s: [k for k, v in split_d['sides'][m].items() if v == s] for s in ('tune', 'test')})
if CMD == 'tune':
    t = side('tune'); X, M, I = RX[t], RM[t], RI[t]; meta, SX, SM = syn(); res = {}; XA, SA = X, SX; X, SX = X[:, U], SX[:, U]
    for k in KINDS: P, ok = cv(X, M, I, k); w = weights(M, I); res['%s %s' % k] = round(macro(M[ok], P[ok], w[ok])[0], 3)
    best = max(KINDS, key=lambda k: res['%s %s' % k]); split_d.setdefault('judge', dict(kind=best, use=USE, why='調整用の録音だけの交差検証で一番良かった物。検査用を見る前に固定', tried=res)); json.dump(split_d, open(SPLIT, 'w'), ensure_ascii=False, indent=1)
    kind = tuple(split_d['judge']['kind']); P, ok = cv(X, M, I, kind); judge = fit(X, M, I, kind); SP, _ = judge(SX); w = weights(M, I); cl = [m for m in ORDER if m in set(M)]
    care = ['線引きの力は弱い（録音だけの交差検証で約6割。cv を見よ）。1つの数字に合わせこまず、向きの目安にする', 'glass の本物は1〜2か所の短い録音（0.1〜0.2秒で切れている）。消える時間と雑音らしさは、録音の側の癖を含む', 'water の本物は録音の場の雑音や響きを含むので、「雑音らしさ」「広がり」は割り引いて見る', 'paper・rubber に録音が無い時は、行き先（synth_into）は正解の無い数字']
    out = dict(care=care, note='調整用の録音だけ。検査用の録音の数字は入っていない。gap＝(作った音の中央値−本物の中央値)÷本物の幅。幅は四分位の幅/1.35（ただし全素材のばらつきの2割を下限）', made=meta['at'],
               judge=dict(kind=kind, tried=res, cv_ok=macro(M[ok], P[ok], w[ok]), cv_confusion=conf(M[ok], P[ok], cl)), synth_into=conf(SM, SP, cl), features=F.JP, materials={})
    allsd = np.sqrt(weights(M, I) @ (XA - weights(M, I) @ XA) ** 2)

    def wq(v, w, q): o = np.argsort(v); c = np.cumsum(w[o]) / w.sum(); return float(v[o][min(len(v) - 1, np.searchsorted(c, q))])
    for m in ORDER:
        s = SA[SM == m]; k = M == m; e = dict(sources=sorted(set(I[k])), clips=int(k.sum())); rows = []
        for j, n in enumerate(F.NAMES):
            r = dict(f=n, used=n in USE, synth=[round(float(z), 3) for z in np.percentile(s[:, j], [25, 50, 75])])
            if k.any():
                r['real'] = [round(wq(XA[k, j], w[k], q), 3) for q in (.25, .5, .75)]; sp = max((r['real'][2] - r['real'][0]) / 1.35, .2 * allsd[j]); r['gap'] = round((r['synth'][1] - r['real'][1]) / sp, 2)
                r['by'] = {i.split(' ', 1)[1]: round(float(np.median(XA[k & (I == i), j])), 2) for i in sorted(set(I[k]))} if len(set(I[k])) < 8 else None
            rows.append(r)
        if k.any(): rows.sort(key=lambda r: (not r['used'], -abs(r['gap']))); e['worst'] = ['%s（%s）%+.1f' % (r['f'], F.JP[r['f']], r['gap']) for r in rows if r['used']][:7]; e['worst_other'] = ['%s（%s）%+.1f' % (r['f'], F.JP[r['f']], r['gap']) for r in sorted(rows, key=lambda r: -abs(r['gap'])) if not r['used']][:5]
        else: e['note'] = '照合できる録音が無い'
        e['rows'] = rows; out['materials'][m] = e
    json.dump(out, open(RES + 'ref_tune.json', 'w'), ensure_ascii=False, indent=1)
    print(res, kind); print('cv', out['judge']['cv_ok']); print(json.dumps(out['judge']['cv_confusion'])); print('作った音の行き先', json.dumps(out['synth_into']))
    for m in ORDER: print(m, out['materials'][m].get('worst'))
if CMD == 'final':
    meta, SA, SM = syn(); it = meta['items']; kind = tuple(split_d['judge']['kind']); SX = SA[:, U]; RU = RX[:, U]; cl = [m for m in ORDER if (RM == m).any()]; t, h = side('tune'), side('test'); W = lambda k: weights(RM[k], RI[k])
    busy = np.array([bool(q.get('busy')) for q in it]); even = np.array([q['k'] % 2 == 0 for q in it]); strong = np.array([q['vi'] % 2 == 0 for q in it]); tr, te = ~busy & even & strong, ~busy & ~even & ~strong
    # (a) 作った音どうし。線引きと検査で、高さ・強さ・種がどれも重ならない
    a = {}
    for nm, k in (('同じ10特徴', U), ('全特徴', list(range(len(F.NAMES))))):
        j = fit(SA[tr][:, k], SM[tr], SM[tr], kind); P = j(SA[te][:, k])[0]; B = j(SA[busy][:, k])[0]
        a[nm] = dict(acc=round(float((P == SM[te]).mean()), 3), confusion=conf(SM[te], P, ORDER), 連打中=dict(acc=round(float((B == SM[busy]).mean()), 3), confusion=conf(SM[busy], B, ORDER)))
    # (b) 録音だけで引いた線に、作った音を入れる。録音の無い素材は数えない
    one = ~busy & np.isin(SM, cl); b = {}
    for nm, k in (('検査用の録音だけ', h), ('調整用の録音だけ', t), ('全部の録音', t | h)):
        P, sc = fit(RU[k], RM[k], RI[k], kind)(SX); c2 = [m for m in ORDER if m in set(RM[k])]; second = np.array([SM[i] in [c2[z] for z in np.argsort(-sc[i])[:2]] for i in range(len(SM))])
        acc, by = macro(SM[one], P[one]); jack = []
        for m, i in sorted(set(zip(RM[k], RI[k]))):
            kk = k & ~((RM == m) & (RI == i))
            if (kk & (RM == m)).any(): jack.append(macro(SM[one], fit(RU[kk], RM[kk], RI[kk], kind)(SX[one])[0])[0])
        L, ok = cv(RU[k], RM[k], RI[k], kind); ca, cb = macro(RM[k][ok], L[ok], W(k)[ok])
        b[nm] = dict(acc=round(acc, 3), by=by, second=round(float(np.mean([second[one & (SM == m)].mean() for m in cl])), 3), confusion=conf(SM[~busy], P[~busy], c2), 出どころを1つ抜いた時の幅=[round(min(jack), 3), round(max(jack), 3)],
                     線引きの力=dict(交差検証=round(ca, 3), by=cb, confusion=conf(RM[k][ok], L[ok], c2)))
    cross = {}
    for nm, x, y in (('調整用で引いて検査用の録音を当てる', t, h), ('検査用で引いて調整用の録音を当てる', h, t)):
        P = fit(RU[x], RM[x], RI[x], kind)(RU[y])[0]; ac, by = macro(RM[y], P, W(y)); cross[nm] = dict(acc=round(ac, 3), by=by, confusion=conf(RM[y], P, cl))
    why = {}
    for m in ORDER:
        s = SA[~busy & (SM == m)]; why[m] = {}
        for nm, k in (('検査用', h), ('調整用', t)):
            r = RX[k & (RM == m)]
            if not len(r): continue
            w = weights(RM[k & (RM == m)], RI[k & (RM == m)]); mu = w @ r; sd = np.maximum(np.sqrt(w @ (r - mu) ** 2), .2 * RX.std(0)); g = (s.mean(0) - mu) / sd
            why[m][nm] = ['%s %+.1f（本物%.2f・作った音%.2f）' % (F.JP[F.NAMES[j]], g[j], mu[j], s.mean(0)[j]) for j in sorted(U, key=lambda j: -abs(g[j]))[:5]]
    main = b['検査用の録音だけ']; count = {m: dict(出どころ=len(set(RI[RM == m])), 本数=int((RM == m).sum()), 検査用の出どころ=sorted(set(RI[h & (RM == m)]))) for m in ORDER}
    out = dict(問い='物の種類ごとに「らしい音」を手続き生成だけで作り分けられるか（測定による代わりの答え）', 作った音=dict(書き出し=meta['at'], 本数=int((~busy).sum()), 連打中=int(busy.sum())), 判定=dict(方法=kind, 特徴=USE, 決めた時='調整用の録音だけで'),
               合格の線=dict(a=.9, b=.6, 主な数字='検査用の録音だけで引いた線（音の調整に使っていない録音）', でたらめ=round(1 / len(set(RM[h])), 3)),
               a=a, b=b, 録音どうし=cross, 録音の数=count, 照合できなかった素材=[m for m in ORDER if m not in cl], 本物とのちがい=why,
               間違いの多い組={nm: sorted(([m, k, n, round(n / sum(r.values()), 2)] for m, r in b[nm]['confusion'].items() if m in cl for k, n in r.items() if k != m), key=lambda z: -z[2])[:5] for nm in b},
               音の表の指紋={f: hashlib.md5(open(HERE + '/../../js/snd/' + f, 'rb').read()).hexdigest() for f in ('material.js', 'core.js')},
               読み方=['主な数字は「検査用の録音だけ」。この選び方は、検査用の線に作った音を入れた結果を見る前に judge.py に書いた（調整用の線での行き先は、その前に見ていた）。ほかの2つの線の数字が高くても、合否には使わない',
                    '「調整用の録音だけ」の高い数字は、音を直す時に見た録音との照合なので、よく出て当たり前。「全部の録音」にもそれが混ざる',
                    '判定の方法と10個の特徴は、調整用の録音の交差検証で、特徴7組×方法6つを比べて選んだ。だから調整用の側の「線引きの力」は少し高めに出ている。検査用の側と、録音どうしの数字のほうが確か',
                    '線引きの力が弱い（録音だけでも4〜6割しか当たらない）ので、(b) の合否はどちらに転んでも弱い証拠。出どころを1つ抜くだけで幅の分だけ動く',
                    'ガラスの検査用は1か所・3本だけ。ガラスの数字は、1つの録音の癖とほぼ区別できない',
                    '紙とゴムは録音が手に入らず、照合していない。confusion の paper・rubber の行は正解の無い参考',
                    '(a) は作った音どうしの見分け。1つの素材の中のばらつきが小さいので高く出やすく、人の耳で聞き分けられる証拠にはならない'],
               合否=dict(a=a['同じ10特徴']['acc'] >= .9, b=main['acc'] >= .6))
    json.dump(out, open(sys.argv[3] if len(sys.argv) > 3 else RES + 'likeness.json', 'w'), ensure_ascii=False, indent=1)
    for k, v in a.items(): print('(a)', k, v['acc'], v['confusion'], '連打中', v['連打中']['acc'], v['連打中']['confusion'])
    for k, v in b.items(): print('(b)', k, v['acc'], v['出どころを1つ抜いた時の幅'], '2番目まで', v['second'], v['by'], '力', v['線引きの力']['交差検証'], v['線引きの力']['by']); print('   ', v['confusion'])
    for k, v in cross.items(): print(k, v['acc'], v['by'])
    for m in ORDER: print(m, why[m])
