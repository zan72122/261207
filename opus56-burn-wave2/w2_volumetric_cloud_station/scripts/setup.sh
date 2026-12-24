#!/bin/bash
# 環境の用意（Ubuntu 24.04, root）。Embree/TBB/libpng は apt、Open Image Denoise は conda-forge の配布物を /opt/oidn へ展開する。
set -euo pipefail
apt-get install -y -q libembree-dev libtbb-dev libpng-dev zstd unzip curl g++ make python3-pil
W=$(mktemp -d); cd "$W"; mkdir -p pk /opt/oidn/lib /opt/oidn/bin
B=https://conda.anaconda.org/conda-forge/linux-64
# 版は openimagedenoise 2.4.1 / tbb 2021.13。依存の so (libstdc++, libgcc, libhwloc, libgomp) も同じ場所へ置く
for p in openimagedenoise-2.4.1-h9f4c3c8_1 tbb-2021.13.0-haa8c3ee_11 libstdcxx-15.3.0-h934c35e_10 libgcc-15.3.0-h3363355_10 libgomp-15.3.0-he0feb66_10 libhwloc-2.15.0-cuda134_hb98af6d_1; do curl -fsSLO "$B/$p.conda"; (cd pk && unzip -oq "../$p.conda" && for t in pkg-*.tar.zst; do zstd -dc "$t" | tar x; done); done
cp -a pk/lib/lib*.so* /opt/oidn/lib/; cp -a pk/include /opt/oidn/ 
cd - >/dev/null; g++ -std=c++17 -O2 src/tools/denoise.cpp -I/opt/oidn/include -L/opt/oidn/lib -lOpenImageDenoise -Wl,-rpath,/opt/oidn/lib -o /opt/oidn/bin/denoise
