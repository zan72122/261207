# 地形の作り直し（窪地 → 泉 → 刻印）
set -e; source env.sh; $W2_VENV/bin/python -m sim.basin 340 1.0; $W2_VENV/bin/python -m sim.spring; $W2_VENV/bin/python -m sim.shoulder; $W2_VENV/bin/python -m sim.stamps; $W2_VENV/bin/python -m sim.blown; echo DONE
