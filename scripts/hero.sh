#!/bin/sh
# Render hero.png (README hero, also usable as the GitHub social preview).
# Needs rsvg-convert and magick (Homebrew: librsvg, imagemagick), macOS fonts.
set -eu
cd "$(dirname "$0")/.."
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
# rsvg-convert only loads images from the SVG's own folder, so stage everything there.
cp scripts/hero.svg "$tmp/"
cp mods/eva-chrome/wallpaper.png "$tmp/wall.png"
magick preview.png -crop 1450x990+0+0 +repage "$tmp/shot-crop.png"
rsvg-convert "$tmp/hero.svg" -o "$tmp/hero.png"
magick "$tmp/hero.png" -strip -define png:compression-level=9 hero.png
echo "wrote hero.png"
