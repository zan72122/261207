#!/usr/bin/env bash
# Ubuntu 24.04: system packages + Open Image Denoise 2.5.1 (Apache-2.0, conda-forge binary)
set -euo pipefail
cd "$(dirname "$0")/.."
sudo=""; [ "$(id -u)" -ne 0 ] && sudo=sudo
$sudo apt-get update -qq
$sudo apt-get install -y cmake g++ libembree-dev libtbb-dev zlib1g-dev nlohmann-json3-dev zstd unzip curl
mkdir -p third_party/oidn
f=openimagedenoise-2.5.1-h99b224f_0.conda
curl -fL -o third_party/$f https://conda.anaconda.org/conda-forge/linux-64/$f
(cd third_party/oidn && unzip -qo ../$f && zstd -dqc pkg-*.tar.zst | tar x && rm -f ./*.zst metadata.json)
rm third_party/$f
