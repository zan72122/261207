#!/usr/bin/env bash
set -e; cd "$(dirname "$0")"; mkdir -p work/bin
E=work/embree; g++ -std=c++20 -O3 -march=x86-64-v3 -mtune=native -ffast-math -fno-finite-math-only -DNDEBUG -I$E/include src/main.cpp -o work/bin/hikari -L$E/lib -l:libembree4.so.4 -l:libtbb.so.12 -Wl,-rpath,'$ORIGIN/../embree/lib' -lpthread -w
g++ -O3 -march=native -ffast-math -fopenmp -std=c++17 src/cloth.cpp -o work/bin/cloth
