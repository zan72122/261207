#!/usr/bin/env bash
# quick build that stops the chain on errors
set -o pipefail; cd "$(dirname "$0")/.."; cmake --build build -j4 2>&1 | grep -E "error|warning: unused" ; exit ${PIPESTATUS[0]}
