#!/bin/sh
# Bewegung aufnehmen: film.sh <sphinx|bureau> -> bilder/events_neu/<event>.gif
O=/home/claude/dev/bilder/events_neu; cd "$(dirname "$0")"; rm -f /tmp/evB/fr/$1*.jpg
python3 shot.py $1 --gif $O/$1.gif --w 720 --n 50
