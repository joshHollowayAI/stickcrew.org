#!/bin/sh
# Renders the site icons and the link preview image into public/ from the
# sources next to this script and public/favicon.svg. Needs Google Chrome.
#
#   sh scripts/social/render.sh
#
# Outputs: public/og-image.png (1200x630), public/apple-touch-icon.png
# (180x180) and public/favicon.ico (16 and 32).
set -eu

cd "$(dirname "$0")/../.."
CHROME="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
SRC="file://$PWD/scripts/social"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

# shot WIDTH HEIGHT OUT URL [transparent]
shot() {
  bg=""
  if [ "${5:-}" = "transparent" ]; then
    bg="--default-background-color=00000000"
  fi
  "$CHROME" --headless=new --disable-gpu --hide-scrollbars \
    --force-device-scale-factor=1 --user-data-dir="$TMP/profile" \
    --window-size="$1,$2" --virtual-time-budget=3000 $bg \
    --screenshot="$3" "$4" >/dev/null 2>&1
  case "$3" in public/*) echo "  $3" ;; esac
}

echo "Rendering:"
shot 1200 630 public/og-image.png "$SRC/og-image.html"

# Chrome won't make a window smaller than about 500px, so the icons are
# drawn at 512 and scaled down.
shot 512 512 "$TMP/solid.png" "$SRC/icon.html#solid"
shot 512 512 "$TMP/clear.png" "$SRC/icon.html" transparent
sips -z 180 180 "$TMP/solid.png" --out public/apple-touch-icon.png >/dev/null
echo "  public/apple-touch-icon.png"
sips -z 32 32 "$TMP/clear.png" --out "$TMP/32.png" >/dev/null
sips -z 16 16 "$TMP/clear.png" --out "$TMP/16.png" >/dev/null

# An .ico is a small directory of images; modern ones can just hold PNGs.
python3 - "$TMP/16.png" "$TMP/32.png" public/favicon.ico <<'EOF'
import struct, sys
*sources, out = sys.argv[1:]
images = [open(p, "rb").read() for p in sources]
sizes = [int.from_bytes(img[16:20], "big") for img in images]
offset = 6 + 16 * len(images)
data = struct.pack("<HHH", 0, 1, len(images))
for img, size in zip(images, sizes):
    data += struct.pack("<BBBBHHII", size % 256, size % 256, 0, 0, 1, 32, len(img), offset)
    offset += len(img)
open(out, "wb").write(data + b"".join(images))
print("  " + out)
EOF
