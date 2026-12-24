"""S4 真珠宮殿：骨格（棟と塔の位置）を文法へ渡して一式を建てる。python3 world/s4_palace/gen.py → cache/s4.json"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import wings as WG
from site4 import *
# 塔の骨格：(x, z, 半径, 総高, 屋根, 屋根色, 壁色, その他)
TOWERS = [
 (-11.6, 25.5, 3.1, 34, 'spire', ROSE_R, WP, dict(crest='shell', fin=3, tur=4, ban=0, bana=22.5)), (11.6, 25.5, 3.1, 34, 'spire', ROSE_R, WP, dict(crest='shell', fin=3, tur=4, ban=0, bana=-22.5)),
 (21, 2, 4.6, 57, 'onion', MAUVE_R, WL, dict(ribs=10, fin=0, mode='廊の段')), (30.5, 13, 3.4, 43, 'conch', PEACH_R, WC, dict(crest='bal')), (39.5, -13, 3.0, 54, 'hat', TEAL_R, WA, dict(mode='廊の段', bell=1, flag=1)), (45, 5, 4.4, 39, 'bulb', ROSE_R, WR, dict(ribs=8, tur=4)), (54, -11, 2.7, 46, 'spire', SKY_R, WL, dict(flag=1)), (62, 8, 4.0, 31, 'onion', TEAL_R, WA, dict(ribs=8)), (70, -8, 2.7, 37, 'hat', MAUVE_R, WP, dict(flag=1)),
 (-20, 4, 4.0, 48, 'conch', ROSE_R, WC, dict(crest='shell')), (-28, -6, 5.0, 61, 'spire', TEAL_R, WA, dict(tur=4, flag=1)), (-36.5, 13, 3.3, 37, 'onion', PEACH_R, WP, dict(mode='廊の段', ribs=8)), (-44, -5, 3.7, 47, 'bulb', MAUVE_R, WL, dict(ribs=8)), (-54, 8, 4.3, 31, 'conch', SKY_R, WA, dict()), (-62, -9, 2.7, 38, 'hat', ROSE_R, WP, dict(flag=1)), (-69, 6, 3.1, 26, 'bell', TEAL_R, WC, dict(ribs=8)),
 (17.5, -30, 3.7, 66, 'spire', ROSE_R, WC, dict(tur=4, flag=1)), (-16, -34, 3.7, 60, 'bulb', TEAL_R, WR, dict(ribs=8, mode='廊の段')), (33, -34, 3.4, 45, 'spire', MAUVE_R, WL, dict()), (-32, -31, 4.0, 45, 'onion', PEACH_R, WA, dict(ribs=10)),
]
def towers():
    for x, z, R, H, kd, rc, wc, kw in TOWERS: G('塔', ORG.sub(x, 0, z, yaw=0), R=R, H=H, roof=kd, rcol=rc, col=wc, **{'mode': '窓の段', **kw})
def halls():
    G('棟', ORG.sub(0, Y1, 16, w=64, h=14.5, d=16), col=W0, butt=1, bw=4.27, skip=()); G('寄棟', ORG.sub(0, Y1 + 14.6, 16, w=62.4, h=7.2, d=14.4), rcol=ROSE_R)
def check():
    """一点物（変換なしで置かれる網）が丘の敷地にあるかを、保存した現物から確かめる。外れたら書き出さずに止める"""
    from kit import load
    for o in B.objs:
        D = load(os.path.basename(o['file']).replace('.tsg', '')); X = D['P'] if 'P' in D else D['CP'][:, :3]; lo, hi = X.min(0), X.max(0); c = (lo + hi) / 2; r = np.hypot(c[0] - O[0], c[2] - O[2]); far = np.hypot(X[:, 0] - O[0], X[:, 2] - O[2]).max(); print('一点物', os.path.basename(o['file']), '中心', c.round(1), '寸法', (hi - lo).round(1), '最遠半径', round(float(far), 1)); assert r < 112 and far < 116, '一点物が宮殿の敷地の外にある'
def main():
    G('主塔', ORG, r1=ROSE_R, r2=TEAL_R); towers(); halls(); court(); WG.wings(); WG._TW[:] = TOWERS; WG.bridges(); cliff(); harbour(); gardens(); site(); G.done(); print('街に掛かるため外した散布', DROP[0]); check(); return B.write()
if __name__ == '__main__': main()
