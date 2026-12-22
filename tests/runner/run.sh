#!/bin/bash
# Alle Tests aus jobs.txt parallel: tests/runner/run.sh /tmp/x/g.html /tmp/x/res [parallel=5] [jobs.txt]
R=$(cd "$(dirname "$0")" && pwd); G=$1; O=$2; P=${3:-5}; J=${4:-$R/jobs.txt}
mkdir -p $O; bash $R/prep.sh $G; : > $O/_sum.txt
tr '\n' '\0' < $J | xargs -0 -P $P -I{} bash $R/one.sh $G $O '{}'
echo "fertig: $(grep -c '^0 ' $O/_sum.txt) gruen von $(wc -l < $O/_sum.txt)"; grep -v '^0 ' $O/_sum.txt
