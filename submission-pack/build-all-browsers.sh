#!/bin/bash
# Build 3 store zips from ONE source folder — YouTube Bulk Unsubscribe v1.0.0
# Run from the extension folder:  bash submission-pack/build-all-browsers.sh
# Output (in submission-pack/):
#   youtube-bulk-unsubscribe-chrome-edge-v1.0.0.zip  → Chrome Web Store + Edge Add-ons (SAME zip)
#   youtube-bulk-unsubscribe-firefox-v1.0.0.zip     → Firefox Add-ons (AMO) — Firefox manifest only
#   youtube-bulk-unsubscribe-opera-v1.0.0.zip       → Opera Add-ons (same as Chrome zip)
set -e
SRC="$(cd "$(dirname "$0")/.." && pwd)"
OUT="$SRC/submission-pack"
VERSION=$(python3 -c "import json; print(json.load(open('$SRC/manifest.json'))['version'])")
echo "Building v$VERSION from $SRC"

# 1) Chrome + Edge + Opera: the folder as-is (manifest.json at root, no extra files)
cd "$SRC"
zip -r "$OUT/youtube-bulk-unsubscribe-chrome-edge-v1.0.0.zip" \
  manifest.json popup.html popup.css popup.js content.js background.js README.md icons \
  -x "*.DS_Store*" > /dev/null
cp "$OUT/youtube-bulk-unsubscribe-chrome-edge-v1.0.0.zip" "$OUT/youtube-bulk-unsubscribe-opera-v1.0.0.zip"
echo "✓ Chrome/Edge zip + Opera copy done"

# 2) Firefox: same files, but swap in the Firefox manifest
TMP=$(mktemp -d)
cp popup.html popup.css popup.js content.js background.js README.md "$TMP/"
cp -r icons "$TMP/"
cp "$OUT/firefox/manifest.json" "$TMP/manifest.json"
cd "$TMP"
zip -r "$OUT/youtube-bulk-unsubscribe-firefox-v1.0.0.zip" . -x "*.DS_Store*" > /dev/null
cd "$SRC"
rm -rf "$TMP"
echo "✓ Firefox zip done (background.scripts + gecko id + strict_min_version 142.0)"
echo ""
ls -lh "$OUT"/*.zip
echo ""
echo "NEXT: run the Firefox linter before uploading to AMO:"
echo "  npx addons-linter@latest submission-pack/firefox  — or upload the Firefox zip to AMO and fix any error it shows."
echo "  IMPORTANT: the gecko id in firefox/manifest.json can NEVER change after the first upload."
