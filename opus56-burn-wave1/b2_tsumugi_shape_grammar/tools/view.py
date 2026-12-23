"""覗き窓：python3 tools/view.py <カメラ名 | px,py,pz,lx,ly,lz,fov> [--s s1,s2 | all] [--w 960 --h 600 --spp 8] [--clay] [--no-princess] [--crop x0,y0,x1,y1] [--ev 0] [--out 名前] [--water] [--top cx,cz,幅]
 下見は 960x600・8粒で十分。拡大は fov を小さくする（--crop は同じ画のまま一部だけ描く）。画像は out/<名前>.png"""
import sys, os, argparse; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); sys.path.insert(0, os.path.join(sys.path[0], 'world'))
from world.scene import *
def parse():
    if len(sys.argv) > 1 and sys.argv[1].count(',') == 6: sys.argv[1] = ' ' + sys.argv[1]      # 負の座標から始まっても引数と見なす
    a = argparse.ArgumentParser(); a.add_argument('cam'); a.add_argument('--s', default='all'); a.add_argument('--w', type=int, default=960); a.add_argument('--h', type=int, default=600); a.add_argument('--spp', type=int, default=8); a.add_argument('--clay', action='store_true'); a.add_argument('--princess', default='auto'); a.add_argument('--no-princess', action='store_true'); a.add_argument('--crop'); a.add_argument('--ev', type=float, default=0.); a.add_argument('--out'); a.add_argument('--water', action='store_true'); a.add_argument('--ao', type=float, default=0); a.add_argument('--threads', type=int, default=2); a.add_argument('--clamp', type=float, default=8.); return a.parse_args()
if __name__ == '__main__':
    a = parse(); c = a.cam.strip()
    if c in CAMS: k = CAMS[c]; cm = cam(k['pos'], k['look'], k['fov'], up=k.get('up', (0, 1, 0)))
    else: v = [float(x) for x in c.split(',')]; cm = cam(v[:3], v[3:6], v[6], up=(0, 1, 0) if abs(norm(np.subtract(v[3:6], v[:3]))[1]) < .999 else (0, 0, -1))
    S = [x for x in a.s.split(',') if x]; near = np.linalg.norm(np.subtract(cm['pos'], [0, 1.2, 0])) * np.tan(np.radians(cm['fov'] / 2)) < 1.4      # 姫が大きく写る画角では、粗い写しでなく本番の姫を出す
    pr = not a.no_princess and (c in ('hero', 'face') or a.princess == '1' or (a.princess == 'auto' and near)); sc = scene(S if S != ['all'] else None, princess='full' if pr else ('none' if a.no_princess else 'proxy'), water=a.water); d = np.linalg.norm(np.subtract(cm['look'], cm['pos']))
    sc.update(cam=cm, clamp=a.clamp, ao=a.ao or max(.6, d * .05)); n = a.out or f"v_{'-'.join(S)}_{c if c in CAMS else 'x'}"; r = render(sc, n, a.w, a.h, a.spp, crop=[float(x) for x in a.crop.split(',')] if a.crop else None, mode='clay' if a.clay else '', threads=a.threads)
    o = srgb(r[..., :3]) if a.clay else develop(bloom(denoise(r)), ev=a.ev); p = os.path.join(OUT, n + '.png'); save(o, p); print(p)
