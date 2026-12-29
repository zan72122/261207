#!/bin/bash
set -e; cd "$(dirname "$0")"; g++ -O3 -march=native -ffast-math -fno-finite-math-only -fopenmp -std=c++17 -Wall -Wno-misleading-indentation rad.cpp -o ${OUT:-rad} -lembree4 -ltbb
