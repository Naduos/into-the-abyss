#!/bin/sh
# Baut alle Artefakte zum Spiel aus einer gebauten HTML neu. usage: sh tools/artefakte.sh <spiel.html>   Danach pruefen und hochladen: docs/projekt/artefakte.md
set -e
cd "$(dirname "$0")/.."; G=$(realpath "$1"); B=$(pwd)/bilder; mkdir -p "$B/talentbaum" "$B/codes" "$B/hub/seite" "$B/kartenschau" "$B/skinschau"
python3 tools/talentbaum_artefakt/bau.py "$G" "$B/talentbaum/index.html"
python3 tools/codes_artefakt/bau.py "$G" "$B/codes/index.html"
python3 tools/hub_artefakt/bau.py "$G" "$B/hub/seite" "$B/talentbaum/index.html"
GAME=$G python3 tools/anim_viewer.py "$B/kartenschau"
GAME=$G python3 tools/skin_schau.py "$B/skinschau"
echo "artefakte ok"
