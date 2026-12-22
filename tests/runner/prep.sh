#!/bin/bash
# legt die festen Testpfade als Links auf die private Kopie an
G=$1; cd "$(dirname "$0")/.."
for p in $(grep -ohE "/tmp/[A-Za-z0-9_/-]+\.html" *.py | sort -u); do [ "$p" = "$G" ] && continue; mkdir -p $(dirname $p); [ -e "$p" ] && [ ! -L "$p" ] && continue; ln -sfn $G $p; done
for f in *.py *.js; do [ -e /tmp/$f ] || cp $f /tmp/$f; done; cp load_into_room.py /tmp/load_into_room_src.py
mkdir -p /tmp/bt/shots /tmp/soulforger /tmp/ga /tmp/allcards /tmp/conductor /tmp/c0912 /tmp/gems5 /tmp/valfx /tmp/achtest /tmp/achnew /tmp/elitebanner /tmp/wolft /tmp/fin4_vid
