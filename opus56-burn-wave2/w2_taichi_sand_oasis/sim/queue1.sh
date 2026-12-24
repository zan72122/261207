#!/usr/bin/env bash
# 重い粒状体の計算を順番に回す（L4 の終了を待つ）
source "$(dirname "$0")/../env.sh"; cd "$W2_ROOT"
until [ -f "$W2_CACHE/dunes_L4.npz" ]; do sleep 5; done
P="$W2_VENV/bin/python -m sim.mpm_sand"
$P foot out=foot_wet seed=1 press=.030 coh=.0012 threads=3
$P foot out=foot_dry seed=3 press=.046 threads=3
$P slip out=slip1 seed=2 ang=33.2 phi=31.5 amt=1.7 th=.9 dx=.23 T=3.6 threads=3
$P shore out=shore1 seed=1 threads=3
$P slip out=slip2 seed=5 ang=33.2 phi=31.5 amt=1.9 th=.9 dx=.23 T=3.6 lobes=2 threads=3
$P shore out=shore2 seed=4 threads=3
$P slip out=slip3 seed=11 ang=33.4 phi=31 amt=1.5 th=.9 dx=.23 T=3.6 lobes=5 threads=3
