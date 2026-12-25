#!/bin/sh
# Installs what the renderer links against (Ubuntu 24.04; run as root). Embree / TBB / zlib come from apt, Open Image Denoise from its GitHub release.
set -e
cd "$(dirname "$0")/.."
apt-get install -y libembree-dev libtbb-dev zlib1g-dev cmake g++ ninja-build curl python3-numpy python3-pil
mkdir -p third_party/dl && cd third_party
[ -d oidn ] || { curl -fL -o dl/oidn.tgz https://github.com/RenderKit/oidn/releases/download/v2.3.3/oidn-2.3.3.x86_64.linux.tar.gz; tar xzf dl/oidn.tgz; mv oidn-2.3.3.x86_64.linux oidn; }
