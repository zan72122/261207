"""王女の組み立て：形 → 姿勢 → （後段で）細分・毛穴・色"""
from body import *; import stance
from stance import *
def X(a): return rot([1, 0, 0], a)
def Y(a): return rot([0, 1, 0], a)
def Z(a): return rot([0, 0, 1], a)
# 体座標：+Z が前、+X が本人の左。脊柱の S 字と重心の片寄りで静かな立ち姿にする
SPEC = dict(
 rot={'root': Z(1.5) @ X(2.0), 'spine05': Z(-2.5) @ X(1), 'spine04': Z(-1.5) @ X(-1), 'spine03': X(2) @ Y(1), 'spine02': X(3) @ Y(2) @ Z(1), 'spine01': X(1) @ Y(1), 'neck01': X(8) @ Y(1), 'neck02': X(2) @ Y(1) @ Z(-1), 'neck03': Y(1) @ Z(-1), 'head': X(4) @ Y(3) @ Z(-3.5),
      'clavicle.R': Z(-5) @ Y(8), 'clavicle.L': Z(-3), 'shoulder01.R': Z(-4)},
 arm=dict(
  R=dict(wrist=[-.245, 1.335, .445], pole=[-.75, -1, -.2], point=[-.10, .30, 1.0], back=[-.42, 1, -.25], curl=[(0, 4, 6), (-6, -4, -2), (2, 2, 2), (9, 8, 5), (12, 12, 8)], spread=[42, -5, 0, 5, 11]),
  L=dict(wrist=[.315, .865, .17], pole=[.8, -.2, -1], point=[.15, -.85, .50], back=[.80, .25, .45], curl=[(8, 10, 12), (22, 26, 16), (28, 32, 20), (32, 36, 22), (34, 36, 22)], spread=[-4, -3, 0, 3, 7])))
def posed(spec=SPEC, face=FACE, expr=SMILE):
    V = shape(face, expr); bones, w = rig(); 
    g = V[grp('joint-ground')].mean(0) if 'joint-ground' in groups() else np.array([0, V[:13380, 1].min(), 0]); V = V - np.array([0, V[:13380, 1].min(), 0]) - [0, 0, V[grp('joint-pelvis')].mean(0)[2]]
    V[:, 1] += .55  # 靴底と踵（5.5cm相当は姿勢で吸収）
    R = solve(V, bones, spec); root = np.eye(4); root[:3, :3] = rot([0, 1, 0], stance.YAW); root[:3, 3] = stance.ORIGIN * 10
    Q, M, J, acc = pose(V, bones, w, R, root); B, F, G = base(); F = F[G == 'body']; v, f, u = compact(Q, F)
    P = lambda b, e=0: (M[b] @ np.append(J[b][e], 1))[:3] * .1
    return dict(V=V * .1, Q=Q * .1, v=v * .1, f=f, u=u, M=M, J=J, acc=acc, tip=P('finger2-3.R', 1), tip3=P('finger3-3.R', 1), handL=P('finger3-1.L'), head=P('head') + [0, .07, 0], P=P)
