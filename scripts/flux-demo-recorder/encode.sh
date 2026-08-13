#!/bin/bash
# Encode raw webm takes → portfolio mp4s (1280x800 h264 yuv420p 30fps) + posters.
set -euo pipefail
RAW="$(dirname "$0")/raw"
PROBE="$(dirname "$0")/raw-probe"
OUT="/Users/ahmadallaou/Documents/Github Repos/ahmad_portfolio/public/media/flux-dealer-os"
mkdir -p "$OUT"

enc() { # in, out, speed (PTS divisor), extra-in-args...
  local in="$1" out="$2" speed="$3"; shift 3
  ffmpeg -v error -y "$@" -i "$in" \
    -vf "setpts=PTS/${speed},fps=30,scale=1280:800:flags=lanczos" \
    -c:v libx264 -preset slow -crf 23 -pix_fmt yuv420p -movflags +faststart -an \
    "$OUT/$out"
  echo "encoded $out ($(ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT/$out")s)"
}

# Onboarding: 57s wizard run → 3x
enc "$RAW/page@917aafedafe70a7123f55ac07bf6e3bd.webm" flux-onboarding.mp4 3.0

# Today / Money / Import / Titles / Sales: light timelapse
enc "$RAW/today.webm"  flux-today.mp4  1.15
enc "$RAW/money.webm"  flux-money.mp4  1.10
enc "$RAW/import.webm" flux-auction-import.mp4 1.10
enc "$RAW/titles.webm" flux-titles.mp4 1.25
enc "$RAW/sales.webm"  flux-sales-close.mp4 1.20

# Inventory: list-half of the take + the landed-drag probe segment.
ffmpeg -v error -y \
  -t 13.5 -i "$RAW/inventory.webm" \
  -ss 2.6 -i "$PROBE/page@9bf07fc4b3c6727327ba6436f516adac.webm" \
  -filter_complex "[0:v]setpts=PTS/1.2,fps=30,scale=1280:800:flags=lanczos[a];[1:v]setpts=PTS/1.2,fps=30,scale=1280:800:flags=lanczos[b];[a][b]concat=n=2:v=1:a=0[v]" \
  -map "[v]" -c:v libx264 -preset slow -crf 23 -pix_fmt yuv420p -movflags +faststart -an \
  "$OUT/flux-inventory-board.mp4"
echo "encoded flux-inventory-board.mp4 ($(ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT/flux-inventory-board.mp4")s)"

# Posters: a representative frame from each (~35% in).
for f in "$OUT"/*.mp4; do
  base="${f%.mp4}"
  d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$f")
  t=$(python3 -c "print(f'{$d * 0.35:.2f}')")
  ffmpeg -v error -y -ss "$t" -i "$f" -frames:v 1 -q:v 3 "${base}-poster.jpg"
done
ls -la "$OUT" | awk '{print $5, $9}'
