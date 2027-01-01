#!/bin/sh
# Bewegung aufnehmen: film.sh <derby|bureau> -> bilder/events_neu/<event>.gif; Rennen: shot.py derby --race --dur 3.8 --gif ... --w 720 --n 54
O=/home/claude/dev/bilder/events_neu; cd "$(dirname "$0")"; rm -f /tmp/evB/fr/$1*.jpg
python3 shot.py $1 --gif $O/$1.gif --w 720 --n 50
