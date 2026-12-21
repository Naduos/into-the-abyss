#!/usr/bin/env python3
"""Nachmessung: python3 meta_jobs2.py info.json outdir -> outdir/j20 (Ranking Deckel 20: rbase, rfull), outdir/j11 (Klassenknoten je Subklasse cn_<spec>_<node>, Einzelknoten nach).
Teams 12000+i, 36 Teams, jede Subklasse mind. 3x."""
import sys,json,random
sys.argv=[sys.argv[0],sys.argv[1],sys.argv[2]]; src=open(__file__.replace('meta_jobs2','meta_jobs')).read().split("if __name__")[0]
exec(src)
import os
for d in ('j20','j11'): os.makedirs(out+'/'+d,exist_ok=True)
POOL=teams(3000,77); TM=[]; cnt={x:0 for x in ALL}; sd=77
for _ in range(36):
    best=max(POOL,key=lambda t:sum(1.0/(1+cnt[x]) for x,_ in t)); POOL.remove(best); TM.append(best)
    for x,_ in best: cnt[x]+=1
json.dump(TM,open(out+'/teams2.json','w')); print('min',min(cnt.values()))
def w(path,lines): open(path,'w').write('\n'.join(lines)+'\n')
w(out+'/j20/jobs_rbase.txt',[line(t,'base',12000+i) for i,t in enumerate(TM)])
w(out+'/j20/jobs_rfull.txt',[line(t,'full25',12000+i) for i,t in enumerate(TM)])
for s in ALL:
    idx=[i for i,t in enumerate(TM) if any(x==s for x,_ in t)][:3]
    for n in ['VC','MCR','SCR']:
        w(f'{out}/j11/jobs_cn_{s}_{n}.txt',[line(TM[i],'cls:'+n,12000+i).replace(json.dumps(meta_for(TM[i],'cls:'+n),separators=(',',':')),json.dumps({cls_of[s]:[n]},separators=(',',':'))) for i in idx])
# Einzelknoten mit >=8 Laeufen (Teams 9000..): Ambush, Lifebond, Campfire Tales, Bulwark
T1=json.load(open('/tmp/ms/jobs/teams.json'))
for n in ['MK','JSV','SNL','VBN2']:
    w(f'{out}/j11/jobs_n_{n}.txt',[line(t,'node:'+n,9000+i) for i,t in enumerate(T1[:10])])
