#!/bin/bash
# Finaler 2K-Render (1440x2560) in 4 parallelen Prozessen mit je 1 Tab.
# --concurrency > 1 in EINEM Prozess liefert hier weiße Bilder (SwiftShader); 4 Prozesse à 1 Tab funktionieren.
# Nutzung: scripts/render-2k.sh <CompositionId> <Gesamtframes> <out-ordner>
set -e
cd "$(dirname "$0")/.."
COMP=${1:-PostzugShort}; TOTAL=${2:-1950}; OUT=${3:-out/final}
mkdir -p "$OUT" /tmp/rt
export TEMP=/tmp/rt TMP=/tmp/rt TMPDIR=/tmp/rt   # kurzer Pfad: Chromium bricht bei zu langem Socket-Pfad ab
CH=$(( (TOTAL + 3) / 4 ))
: > "$OUT/list.txt"
for i in 0 1 2 3; do
  A=$(( i * CH )); B=$(( (i + 1) * CH - 1 )); [ $B -ge $TOTAL ] && B=$(( TOTAL - 1 ))
  npx remotion render src/index.ts "$COMP" "$OUT/part$i.mp4" --codec h264 --crf 16 --scale=1.3333333333333333 \
    --frames=$A-$B --gl=angle --browser-executable=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome --concurrency=1 \
    > "$OUT/part$i.log" 2>&1 &
  echo "file 'part$i.mp4'" >> "$OUT/list.txt"
  sleep 20
done
wait
echo RENDER_DONE
