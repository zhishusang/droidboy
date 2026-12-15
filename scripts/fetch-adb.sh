#!/usr/bin/env bash
# Fetch the official Google platform-tools adb for macOS into vendor/adb/.
# The adb binary is NOT committed to git (19 MB); release builds run this
# script first (npm run dist does it automatically via predist).
set -euo pipefail

cd "$(dirname "$0")/.."
DEST="vendor/adb"
URL="https://dl.google.com/android/repository/platform-tools-latest-darwin.zip"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

echo "Downloading platform-tools from Google…"
curl -fSL "$URL" -o "$TMP/platform-tools.zip"
unzip -q "$TMP/platform-tools.zip" -d "$TMP"

mkdir -p "$DEST"
cp "$TMP/platform-tools/adb" "$DEST/adb"
cp "$TMP/platform-tools/NOTICE.txt" "$DEST/NOTICE.txt"
cp "$TMP/platform-tools/source.properties" "$DEST/source.properties"
if [ -d "$TMP/platform-tools/lib64" ]; then
  rm -rf "$DEST/lib64"
  cp -R "$TMP/platform-tools/lib64" "$DEST/lib64"
fi
chmod +x "$DEST/adb"

echo "adb ready: $DEST/adb"
grep -m1 'Pkg.Revision' "$DEST/source.properties" || true
