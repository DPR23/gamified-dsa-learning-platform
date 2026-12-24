#!/usr/bin/env bash
# Fetches Pyodide 0.28.3 (Python in the browser) into py/. Without it the game loads the same version from a public CDN.
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"; tmp="$(mktemp -d)"; trap 'rm -rf "$tmp"' EXIT
(cd "$tmp" && npm pack pyodide@0.28.3 --silent >/dev/null && tar xzf pyodide-0.28.3.tgz)
mkdir -p "$root/py"
for f in pyodide.js pyodide.asm.js pyodide.asm.wasm pyodide-lock.json; do cp "$tmp/package/$f" "$root/py/"; done
cp "$root/tools/python-notice.txt" "$root/py/NOTICE.txt"
chmod 644 "$root"/py/*
python3 "$root/tools/stdlib.py" "$tmp/package/python_stdlib.zip"
