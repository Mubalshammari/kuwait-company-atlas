#!/bin/bash
set -euo pipefail

if [[ "$(uname -s)" != Darwin ]]; then
  echo "The macOS build needs Apple's command-line tools on a Mac." >&2
  exit 1
fi

scripts="$(cd "$(dirname "$0")" && pwd)"
root="$(cd "$scripts/../.." && pwd)"
output="${1:-"$root/dist"}"
mkdir -p "$output"
output="$(cd "$output" && pwd)"
work="$(mktemp -d "${TMPDIR:-/tmp}/atlas-macos.XXXXXXXX")"
trap 'rm -rf "$work"' EXIT

bundle="$work/Kuwait Company Atlas.app"
contents="$bundle/Contents"
resources="$contents/Resources"
binary="$contents/MacOS/KuwaitCompanyAtlas"
mkdir -p "$contents/MacOS" "$resources/Site"
cp "$scripts/Info.plist" "$contents/"
cp "$root/desktop/branding/atlas.icns" "$resources/Atlas.icns"
version="$(tr -d '\r\n' < "$root/desktop/VERSION")"
if ! [[ "$version" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]]; then
  echo "desktop/VERSION must contain a three-part release version." >&2
  exit 1
fi
/usr/bin/plutil -replace CFBundleShortVersionString -string "$version" "$contents/Info.plist"
/usr/bin/plutil -replace CFBundleVersion -string "$version" "$contents/Info.plist"
/usr/bin/plutil -lint "$contents/Info.plist"

# Ship only the static application. Desktop build code, docs and release files are excluded.
cp "$root/classic.html" "$resources/Site/index.html"
for file in app.js styles.css data.js; do
  cp "$root/$file" "$resources/Site/"
done
cp -R "$root/assets" "$resources/Site/assets"

sdk="$(xcrun --sdk macosx --show-sdk-path)"
for arch in arm64 x86_64; do
  xcrun --sdk macosx swiftc -swift-version 5 -O -whole-module-optimization \
    -sdk "$sdk" -target "${arch}-apple-macos13.0" \
    "$scripts/main.swift" -framework AppKit -framework WebKit -o "$work/Atlas-$arch"
done
xcrun lipo -create "$work/Atlas-arm64" "$work/Atlas-x86_64" -output "$binary"
chmod 755 "$binary"
xcrun lipo "$binary" -verify_arch arm64 x86_64
/usr/bin/codesign --force --sign - --timestamp=none "$bundle"
/usr/bin/codesign --verify --strict --verbose=2 "$bundle"

if [[ "${ATLAS_SMOKE_TEST:-0}" == 1 ]]; then
  # Launch the signed .app the same way Finder does. LaunchServices may exit 0
  # even when the child failed, so accept only the WebKit-generated PASS.
  python3 "$scripts/smoke.py" "$bundle" "$work"
fi

archive="Kuwait-Company-Atlas-macOS-universal.zip"
/usr/bin/ditto -c -k --sequesterRsrc --keepParent "$bundle" "$work/$archive"
/usr/bin/unzip -tq "$work/$archive"
mv "$work/$archive" "$output/$archive"
echo "Built $output/$archive"
