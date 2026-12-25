#!/usr/bin/env bash
# Gets the iPhone and iPad app ready to build: makes the C++ compiler once, copies the game into ios/www, opens Xcode.
# Run it again after every change to the game. Needs node (nodejs.org) and, to build the app, Xcode.
#   ios/setup.sh            --no-open leaves Xcode closed
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"
command -v node >/dev/null || { echo "Node is missing. Install it from https://nodejs.org and run this again." >&2; exit 1; }
[ -f "$root/cpp/dist/manifest.json" ] || "$root/tools/get-cpp.sh"
node "$root/tools/papers.mjs"
node "$root/tools/pack.mjs" "$root/ios/www" --app
echo "ios/www is ready."
if [ "${1:-}" != "--no-open" ] && [ "$(uname)" = Darwin ]; then open "$root/ios/QuackTheCode.xcodeproj"; fi
