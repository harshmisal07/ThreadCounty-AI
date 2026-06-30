#!/bin/bash
# Generate 192x192 icon
convert -size 192x192 \
  gradient:'#0e7490-#1d4ed8' \
  -gravity Center \
  \( -size 192x192 xc:none \
     -fill '#0e7490' \
     -draw "roundrectangle 0,0 191,191 30,30" \
     -fill '#06b6d4' \
     -draw "roundrectangle 0,0 191,191 30,30" \
  \) -composite \
  /tmp/icon_base.png 2>/dev/null || true

# Simpler approach - just a solid rounded square with text
convert -size 192x192 xc:'#0f172a' \
  -fill '#06b6d4' \
  -draw "roundrectangle 16,16 175,175 28,28" \
  -fill white \
  -font DejaVu-Sans-Bold \
  -pointsize 72 \
  -gravity Center \
  -annotate 0 'TC' \
  icon-192.png && echo "DONE_192"

convert -size 512x512 xc:'#0f172a' \
  -fill '#06b6d4' \
  -draw "roundrectangle 40,40 471,471 72,72" \
  -fill white \
  -font DejaVu-Sans-Bold \
  -pointsize 192 \
  -gravity Center \
  -annotate 0 'TC' \
  icon-512.png && echo "DONE_512"

ls -lh icon-192.png icon-512.png 2>/dev/null
