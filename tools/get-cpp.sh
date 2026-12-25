#!/usr/bin/env bash
# Builds cpp/dist/: the C++ compiler the game carries. Needs node and npm. Takes about half a minute.
# Without it the page loads the same npm package from a public CDN and does this work in the browser.
#   tools/get-cpp.sh [browsercc-0.1.1.tgz]     the file is optional, for a machine without npm access
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"; tmp="$(mktemp -d)"; trap 'rm -rf "$tmp"' EXIT
sum=a937c2588bef53124ebcb4909248393fdf4b08c9baec254d071a6bf1d3b57d9a
if [ $# -gt 0 ]; then cp "$1" "$tmp/browsercc-0.1.1.tgz"; else (cd "$tmp" && npm pack browsercc@0.1.1 --silent >/dev/null); fi
got="$(node -e 'const c = require("crypto"), f = require("fs"); console.log(c.createHash("sha256").update(f.readFileSync(process.argv[1])).digest("hex"))' "$tmp/browsercc-0.1.1.tgz")"
[ "$got" = "$sum" ] || { echo "browsercc-0.1.1.tgz is not the file this script expects: $got" >&2; exit 1; }
tar xzf "$tmp/browsercc-0.1.1.tgz" -C "$tmp"
node "$root/tools/build-cpp.mjs" "$tmp/package/dist"
