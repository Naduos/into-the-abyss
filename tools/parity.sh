#!/bin/bash
# Paritätslauf: seed party specIdx steps
s=$1; p=$2; i=$3; n=$4; tag="${s}_${p//,/-}_$i"
timeout 900 node /home/claude/tools/bot_js.js /home/claude/src/game.html $s $p $i $n /tmp/par/js_$tag.txt > /dev/null 2>&1
(cd /home/claude/abyss && timeout 300 godot --headless --path . -s tests/bot.gd -- $s $p $i $n /tmp/par/gd_$tag.txt > /tmp/par/gdlog_$tag.txt 2>&1)
if cmp -s /tmp/par/js_$tag.txt /tmp/par/gd_$tag.txt; then echo "OK   $tag $(wc -l < /tmp/par/js_$tag.txt) steps, $(tail -1 /tmp/par/js_$tag.txt | cut -c1-30)"
else l=$(diff <(cat /tmp/par/js_$tag.txt) <(cat /tmp/par/gd_$tag.txt) | head -1); echo "DIFF $tag at $l (js $(wc -l < /tmp/par/js_$tag.txt), gd $(wc -l < /tmp/par/gd_$tag.txt))"; fi
