#!/bin/bash
# one.sh GAME AUSGABEORDNER "test.py argumente": ein Test auf privater Kopie; Ergebnis als Zeile in _sum.txt (Code Dauer Name). @G = Pfad der Kopie
G=$1; O=$2; set -f; L=${3//@G/$G}; N=$(echo "$3" | tr -c 'A-Za-z0-9\n' _ | cut -c1-60); R=$(cd "$(dirname "$0")" && pwd)
cd "$R/../.."; export GAME=$G GAME_URL=file://$G PYTHONDONTWRITEBYTECODE=1 PYTHONPATH=$R
case "$3" in tutorial_*) export NOTUT=0;; esac
t=$(date +%s); timeout -k 10 ${TMO:-900} python3 tests/$L > $O/$N.log 2>&1; rc=$?
grep -vE 'FAIL:? ?(\[\]|0)$|net::ERR_FAILED' $O/$N.log | grep -qE '(^|[^A-Za-z])(FAIL|FEHLER: [1-9]|DIFF)([^A-Za-z]|$)' && [ $rc = 0 ] && rc=F
echo "$rc $(( $(date +%s)-t ))s $3" >> $O/_sum.txt
