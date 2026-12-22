#!/bin/sh
cd "$(dirname "$0")" && cat [0-9]*.glsl > ../world.frag
