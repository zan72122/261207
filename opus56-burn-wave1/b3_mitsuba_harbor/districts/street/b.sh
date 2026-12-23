#!/bin/bash
cd "$(dirname "$0")/../..";export OMP_NUM_THREADS=2 OMP_WAIT_POLICY=passive;timeout ${1:-240} /opt/mi3/bin/python districts/street/build.py > wip/street/build.log 2>&1; tail -${2:-8} wip/street/build.log
