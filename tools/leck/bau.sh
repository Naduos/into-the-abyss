#!/bin/sh
# Baut mit Sperre und legt eine private Kopie ab: sh tools/leck/bau.sh /tmp/bt/G1.html
flock /tmp/build.lock sh -c "cd /home/claude/dev && sh tools/build.sh > $1.log 2>&1; tail -4 $1.log; cp /home/claude/src/game.html $1"
