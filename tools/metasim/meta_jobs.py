#!/usr/bin/env python3
"""Jobliste fuer die Meta-Sim: python3 meta_jobs.py info.json out_dir  -> jobs_<cfg>.txt (partyS specS seed metaJSON), teams.json
Teams: 1 Tank + 1 Heiler (verschiedene Helden) + 2 weitere, alle aus verschiedenen Ueberklassen."""
import json,sys,random,heapq
info=json.load(open(sys.argv[1])); out=sys.argv[2]
T=info['tree']; ROLES=info['roles']; SP=info['specs']; CLS=['VC','MCR','CCR','SCR']
cls_of={s:c for c,l in SP.items() for s in l}; idx_of={s:i for c,l in SP.items() for i,s in enumerate(l)}
ALL=list(cls_of)
PRIO={'tank':['VC','VHN','VBN2','VBN','VBK','VHN2','MCR','SCR','CCR','VHK'],
 'heal':['SCR','SN2','VC','SNL','VHN','CCR','SK','VHN2','MCR'],
 'dps':['MCR','MNL','MN2','MM3','VC','VHN','MK','CCR','SCR'],
 'support':['SCR','SN2','MNL','CCR','VC','VHN','SNL','MCR']}
def alloc(targets,budget,banned=()):
    have={'start'}; spent=0
    for t in targets:
        if t in have or t in banned: continue
        # Dijkstra: billigster Weg von have nach t (Knotenkosten), ohne verbotene Knoten
        d={n:0 for n in have}; prev={}; pq=[(0,n) for n in have]; heapq.heapify(pq)
        while pq:
            c,n=heapq.heappop(pq)
            if c>d.get(n,1e9): continue
            if n==t: break
            for m in T[n][2]:
                if m in banned: continue
                nc=c+T[m][1]
                if nc<d.get(m,1e9): d[m]=nc; prev[m]=n; heapq.heappush(pq,(nc,m))
        if t not in d or spent+d[t]>budget: continue
        n=t
        while n not in have: have.add(n); n=prev[n]
        spent+=d[t]
    have.discard('start'); return sorted(have)
def role_of(spec,slot):
    if slot in('tank','heal'): return slot
    r=ROLES[spec]; return 'dps' if 'dps' in r else 'support'
def teams(n,seed):
    R=random.Random(seed); out=[]
    tanks=[s for s in ALL if 'tank' in ROLES[s]]; heals=[s for s in ALL if 'heal' in ROLES[s]]
    while len(out)<n:
        t=R.choice(tanks); h=R.choice(heals)
        if t==h or cls_of[t]==cls_of[h]: continue
        rest=[s for s in ALL if cls_of[s] not in(cls_of[t],cls_of[h])]
        a=R.choice(rest); rest=[s for s in rest if cls_of[s]!=cls_of[a]]; b=R.choice(rest)
        out.append([(t,'tank'),(h,'heal'),(a,'o'),(b,'o')])
    return out
def meta_for(team,cfg):
    m={}
    for spec,slot in team:
        role=role_of(spec,slot)
        if cfg=='base': ids=[]
        elif cfg=='mid12': ids=alloc(PRIO[role],12)
        elif cfg=='full25': ids=alloc(PRIO[role],25)
        elif cfg=='general25': ids=alloc(PRIO[role],25,banned=CLS)
        elif cfg=='class': ids=alloc(CLS,25)
        elif cfg.startswith('node:'): ids=cfg[5:].split('+')
        elif cfg.startswith('cls:'): ids=[cfg[4:]]
        if ids: m[cls_of[spec]]=ids
    return m
def line(team,cfg,seed):
    return ' '.join([','.join(cls_of[s] for s,_ in team),','.join(str(idx_of[s]) for s,_ in team),str(seed),json.dumps(meta_for(team,cfg),separators=(',',':'))])
if __name__=='__main__':
    TM=teams(36,4242); NT=24; json.dump(TM,open(out+'/teams.json','w'))
    for cfg in ['base','mid12','full25','general25','class']:
        open(f'{out}/jobs_{cfg}.txt','w').write('\n'.join(line(t,cfg,9000+i) for i,t in enumerate(TM[:NT]))+'\n')
    NODES=['VB1','VHN','VHN2','VBN','VBN2','VHK','VBK','M1','MNL','MM3','MN2','MK','F1','FM3','FN2','C1','CM3','SNL','SM3','SN2','SK','JVM','JCS','JSV']
    for n in NODES+['VC','MCR','SCR','CCR']:
        cfg=('cls:' if n in CLS else 'node:')+n
        # Klassenknoten nur fuer Helden: alle 4 Helden bekommen den Knoten (Klassentext je Subklasse)
        open(f'{out}/jobs_n_{n}.txt','w').write('\n'.join(line(t,cfg,9000+i) for i,t in enumerate(TM[:6] if n not in CLS else TM[:12])  for _ in [0]) .replace('\n','\n')+'\n') if False else None
        lines=[line(t,cfg,9000+i) for i,t in enumerate(TM[:6 if n in CLS else 4])]
        open(f'{out}/jobs_n_{n}.txt','w').write('\n'.join(lines)+'\n')
    for cfg in ['base','mid12','full25','general25','class']:
        L=[line(t,cfg,9000+i) for i,t in enumerate(TM)][:1]
    print(meta_for(TM[0],'full25'),meta_for(TM[0],'class'))
