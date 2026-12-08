#!/usr/bin/env python3
"""Jobs sequentiell (1 node-Prozess, nice 15). Job-Datei: tag diff mods party specidx seed (Tab; mods '-' = keine).
usage: balance_run.py jobs.tsv outdir game.html [botfile]   (vorhandene Ergebnisse werden übersprungen)"""
import sys,os,subprocess
jobs,out,game=sys.argv[1:4]; bot=sys.argv[4] if len(sys.argv)>4 else 'sim_bot2.js'
os.makedirs(out,exist_ok=True); here=os.path.dirname(os.path.abspath(__file__))
for l in open(jobs):
    if not l.strip(): continue
    tag,diff,mods,party,specs,seed=l.rstrip('\n').split('\t'); f=f'{out}/{tag}_{seed}.json'
    if os.path.exists(f): continue
    env=dict(os.environ,SIM_BOT='2',FAST='1',SIM_DIFF=diff,SIM_MODS='' if mods=='-' else mods,SIM_BOT2FILE=bot,SIM_MAX_SEC='420',SIM_MAX_ROOM=os.environ.get('MAXROOM','0'),SIM_B2LOG=f'{out}/log_{tag}',SIM_PROGRESS=f'{out}/progress.log',NODE_PATH=here+'/node_modules')
    subprocess.run(['nice','-n','15','node','sim.js',game,str(seed),'1',party,specs,f+'.tmp'],cwd=here,env=env,stdout=subprocess.DEVNULL,stderr=open(f'{out}/stderr.log','a'))
    if os.path.exists(f+'.tmp'): os.rename(f+'.tmp',f)
