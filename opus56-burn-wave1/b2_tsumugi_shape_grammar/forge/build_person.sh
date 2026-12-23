#!/bin/bash
# 人物一式を作り直す（肌→毛→衣の下を抜く→髪→飾り）
cd "$(dirname "$0")"; set -e
python3 forge/skin.py; python3 forge/facehair.py; python3 forge/dress.py undress & python3 forge/hair.py ${1:-1.0}; python3 forge/jewel.py; wait
