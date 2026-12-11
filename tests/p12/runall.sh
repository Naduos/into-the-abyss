#!/bin/sh
export GAME=/tmp/p12/game.html
cd /home/claude/dev/tests
r(){ n=$1; shift; echo "$(date +%T) start $n" >> /tmp/p12/stand.md; timeout 1500 "$@" > /tmp/p12/log/$n.log 2>&1; echo "$(date +%T) done $n rc=$? OK=$(grep -c '^OK' /tmp/p12/log/$n.log) FAIL=$(grep -c '^FAIL' /tmp/p12/log/$n.log)" >> /tmp/p12/stand.md; }
r fin5 python3 fin5_memory_t.py
r p7c python3 p7c_echo_t.py
r p7c_coop python3 p7c_echo_coop_t.py
r p7c_coop_hard python3 p7c_echo_coop_t.py hard
r p7c_coop_lock python3 p7c_echo_coop_t.py lock
r omglitch python3 fin_omglitch_t.py novid
r fin12_solo python3 fin12_flow.py solo
r fin12_coop python3 fin12_flow.py coop
for k in 1 2 3 4; do r omt_p1_$k python3 omt/t_p1.py $k; done
r omt_p1_2h python3 omt/t_p1.py 2 hard
r omt_misc python3 omt/t_misc.py
r omt_vaelor python3 omt/t_vaelor.py
r omt_resume python3 omt/t_resume.py
r omt_end_win python3 omt/t_end.py win
r omt_end_hard python3 omt/t_end.py hard
r omt_end_lose python3 omt/t_end.py lose
r omt_coop python3 omt/t_coop.py
echo ALLDONE >> /tmp/p12/stand.md
