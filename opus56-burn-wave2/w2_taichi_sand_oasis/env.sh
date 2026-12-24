# 共通の環境。VENV は requirements.txt を入れた Python 3.13 の仮想環境を指す
export W2_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
export W2_VENV="${W2_VENV:-/tmp/claude-0/s/033024070295/scratchpad/venv}"
export W2_CACHE="${W2_CACHE:-$W2_ROOT/cache}"
export PYTHONPATH="$W2_ROOT"
export TI_LOG_LEVEL=error
mkdir -p "$W2_CACHE"
py(){ "$W2_VENV/bin/python" "$@"; }
