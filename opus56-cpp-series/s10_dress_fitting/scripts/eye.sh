#!/usr/bin/env bash
# face lab close-up of eyes/nose/mouth.  usage: eye.sh out-base [extra]
cd "$(dirname "$0")/.."; o=$1; shift; ./build/fitting --shot labE --parts prin --detail .5 --scale .9 --spp 16 --time 14 --out $o "$@" | grep done
