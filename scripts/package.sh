#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUT="$ROOT/dist"
NAME="lean4-lens-v$(node -p "require('$ROOT/manifest.json').version")"
mkdir -p "$OUT"
rm -f "$OUT/$NAME.zip"
cd "$ROOT"
zip -r "$OUT/$NAME.zip" \
  manifest.json README.md PRIVACY.md \
  assets src \
  -x '*.DS_Store'
echo "Created $OUT/$NAME.zip"
