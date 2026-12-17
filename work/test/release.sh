#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p test/muson
npm run build
npm run test:assets
SUITE=1 node build.cjs
bash run test/check_area.py
bash run test/audit_motion.py
bash run test/checkplay.py
bash run test/storyhd.py
bash run test/compare.py
