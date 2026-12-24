# 地形の作り直し（窪地 → 泉 → 刻印）
set -e; source env.sh; $W2_VENV/bin/python -m sim.basin 340 1.0; rm -f cache/patch_N2raw.npz; $W2_VENV/bin/python -m sim.skin; $W2_VENV/bin/python -m sim.spring; $W2_VENV/bin/python -m sim.stamps; $W2_VENV/bin/python -m sim.blown; echo DONE
