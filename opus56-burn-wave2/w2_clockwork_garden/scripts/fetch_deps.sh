#!/usr/bin/env bash
# Ubuntu 24.04 + Open Image Denoise 2.3.3 (Apache-2.0, official GitHub release)
set -euo pipefail
cd "$(dirname "$0")/.."
sudo=""; [ "$(id -u)" -ne 0 ] && sudo=sudo
$sudo apt-get update -qq
$sudo apt-get install -y cmake ninja-build g++ libembree-dev libtbb-dev zlib1g-dev nlohmann-json3-dev curl python3-numpy python3-pil
mkdir -p third_party/oidn
curl -fL -o third_party/oidn.tgz https://github.com/RenderKit/oidn/releases/download/v2.3.3/oidn-2.3.3.x86_64.linux.tar.gz
echo "3c385230d9e6f63527ba72f2229594dbac5051674219d72e0044b5d0b841796f  third_party/oidn.tgz" | sha256sum -c -
tar xzf third_party/oidn.tgz -C third_party/oidn --strip-components=1 && rm third_party/oidn.tgz
