#!/bin/sh
# Kartenaudit komplett (ca. 25 Min). Aufruf: GAME_URL=file:///pfad/kopie.html sh tests/cardaudit/run_all.sh [Ausgabeordner]
# 1 Bilder  2 Spielen aller Karten in 4 Varianten (Text gegen Wirkung)  3 Textueberlauf  4 Edelstein-Markierung  5 Edelstein-Dauertest
# Gifts (sf_gift_*) tragen die Variante in sfv, das beruecksichtigt tests/allcards_check.js. Befunde: <out>/findings.json
D=$(cd "$(dirname "$0")/.." && pwd); O=${1:-/tmp/cardaudit}; mkdir -p "$O"; export ACOUT="$O"
python3 "$D/cardaudit/art_audit.py" "$O/art.json"
python3 "$D/allcards_check.py" && python3 "$D/allcards_analyze.py"
python3 "$D/allcards_ovf.py"
python3 "$D/cardaudit/gem_marker.py"
python3 "$D/gem_text_all.py" --sample 200
