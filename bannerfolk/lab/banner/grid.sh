#!/bin/sh
# Tries settings one after another: sh lab/banner/grid.sh RUNS FROM < lines like "STEP=0.6 PART=0.8 K2=0.8 K3=0.7"
# K1, K2, K3 make all battles of a chapter that much stronger or weaker.
cd "$(dirname "$0")" || exit 1
while read -r line; do
  [ -z "$line" ] && continue
  echo "== $line"
  env $line node many.js "$1" "$2" </dev/null | sed '$d'
done
