"""現像だけやり直す：python3 tools/dev.py 名前 [ev]（out/名前.raw → out/名前.png）"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); from amp import *
r = raw(sys.argv[1]); save(develop(bloom(denoise(r)), ev=float(sys.argv[2]) if len(sys.argv) > 2 else 0.), os.path.join(OUT, sys.argv[1] + '.png')); print(r.shape)
