#!/usr/bin/env python3
"""usage: meta_run.py jobsdir outdir game.html [workers=10]  -- zerlegt jobs_*.txt in 3-Zeilen-Stuecke, Pool von node-Prozessen (nice 15), ueberspringt vorhandene Ergebnisse."""
import sys,os,glob,subprocess,time
jd,out,game=sys.argv[1:4]; W=int(sys.argv[4]) if len(sys.argv)>4 else 10
os.makedirs(out,exist_ok=True); here=os.path.dirname(os.path.abspath(__file__))+'/..'
CH=int(os.environ.get('CHUNK','1'))   # Laeufe je Prozess: 1, sonst sammelt sich Speicher an (2 GB je Prozess, Auslagern macht alles zehnmal langsamer)
order=['base','mid12','full25','general25','class']
files=sorted(glob.glob(jd+'/jobs_*.txt'),key=lambda f:(0,order.index(f[len(jd)+6:-4])) if f[len(jd)+6:-4] in order else (1,f))
tasks=[]; import json
done=set()
for fn in glob.glob(out+'/*.json')+glob.glob(out+'/*.json.tmp'):
    try:
        for r in json.load(open(fn)): done.add((os.path.basename(fn).split('__')[0],r['seed']))
    except Exception: pass
for f in files:
    cfg=os.path.basename(f)[5:-4]; L=[l for l in open(f).read().split('\n') if l.strip() and (cfg,int(l.split()[2])) not in done]
    for i in range(0,len(L),CH):
        o=f'{out}/{cfg}__r{int(time.time())%100000}_{i//CH:02d}.json'
        jf=o[:-5]+'.jobs'; open(jf,'w').write('\n'.join(L[i:i+CH])+'\n'); tasks.append((jf,o))
env=dict(os.environ,SIM_BOT='2',FAST='1',SIM_MAX_SEC=os.environ.get('MAXSEC','600'),SIM_MAX_ROOM=os.environ.get('MAXROOM','12'),SIM_METARAW=os.environ.get('SIM_METARAW','0'),SIM_PROGRESS=out+'/progress.log',NODE_PATH=here+'/node_modules',NODE_OPTIONS='--max-old-space-size=1600')
run=[]
while tasks or run:
    run=[(p,o) for p,o in run if p.poll() is None or (os.path.exists(o+'.tmp') and os.rename(o+'.tmp',o) and False)]
    while tasks and len(run)<W:
        jf,o=tasks.pop(0); run.append((subprocess.Popen(['nice','-n','15','node','sim.js',game,'jobs',jf,'-','x',o+'.tmp'],cwd=here,env=env,stdout=subprocess.DEVNULL,stderr=open(out+'/stderr.log','a')),o))
    time.sleep(3)
    for fn in glob.glob(out+'/*.json.tmp'):
        pass
# fertige .tmp -> .json
for fn in glob.glob(out+'/*.json.tmp'): os.rename(fn,fn[:-4])
print('done')
