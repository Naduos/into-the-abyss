#!/usr/bin/env python3
"""Auswertung der Nachmessung. usage: meta_an2.py > Markdown. Quellen: /tmp/ms/out_r20 (rbase/rfull, Deckel 20), out_c11 (cn_*, n_*), out_main (base fuer n_*), jobs2/teams2.json"""
import json,glob,os,math,collections
TM=json.load(open('/tmp/ms/jobs2/teams2.json'))
def load(d):
    R=collections.defaultdict(dict)
    for f in glob.glob(d+'/*.json')+glob.glob(d+'/*.json.tmp'):
        cfg=os.path.basename(f).split('__')[0]
        try:
            for r in json.load(open(f)): R[cfg][r['seed']]=r
        except Exception: pass
    return R
A=load('/tmp/ms/out_r20'); C=load('/tmp/ms/out_c11'); M=load('/tmp/ms/out_main')
mean=lambda x:sum(x)/len(x) if x else float('nan')
def se(x):
    n=len(x); m=mean(x); return math.sqrt(sum((a-m)**2 for a in x)/(n-1)/n) if n>1 else float('nan')
tk=lambda r:sum(h['taken'] for h in r['runStats'])/max(1,min(r['room'],11))
specs=lambda s:[x for x,_ in TM[s-12000]]
print('## Ranking Deckel 20 (Teams 12000+, Normal)')
b,f=A['rbase'],A['rfull']; ks=[k for k in b if k in f]
print(f"Teams gepaart {len(ks)}; Basis: Ø Raum {mean([b[k]['room'] for k in b]):.2f}, Boss 10 geschlagen {mean([b[k]['room']>10 for k in b])*100:.0f} %, Ø Raum>=15: {mean([b[k]['room']>=15 for k in b])*100:.0f} %; voller Baum: Ø Raum {mean([f[k]['room'] for k in f]):.2f}, Boss 10 {mean([f[k]['room']>10 for k in f])*100:.0f} %, Raum>=15 {mean([f[k]['room']>=15 for k in f])*100:.0f} %, Siege {sum(1 for k in f if f[k]['won'])}, gepaart Δ Raum {mean([f[k]['room']-b[k]['room'] for k in ks]):+.2f} ±{se([f[k]['room']-b[k]['room'] for k in ks]):.2f}")
# Partner-bereinigt: Ridge
try:
    import numpy as np
    S=sorted({x for t in TM for x,_ in t}); ix={s:i for i,s in enumerate(S)}
    def ridge(d,lam=3.0):
        ks=list(d); X=np.zeros((len(ks),len(S))); y=np.array([d[k]['room'] for k in ks],float)
        for i,k in enumerate(ks):
            for s in specs(k): X[i,ix[s]]=1
        m=y.mean(); w=np.linalg.solve(X.T@X+lam*np.eye(len(S)),X.T@(y-m)); return dict(zip(S,w))
    rb,rf=ridge(b),ridge(f)
except Exception as e: rb=rf={}
rows=[]
for s in sorted({x for t in TM for x,_ in t}):
    kb=[k for k in b if s in specs(k)]; kf=[k for k in f if s in specs(k)]
    rows.append((s,len(kb),mean([b[k]['room'] for k in kb]),mean([f[k]['room'] for k in kf]),rb.get(s,0),rf.get(s,0)))
print('\n| Subklasse | Teams | Ø Raum Basis | Ø Raum voller Baum | Δ | Ridge Basis | Ridge voll |\n|--|--|--|--|--|--|--|')
json.dump(rows,open('/tmp/ms/rank20.json','w'))
for r in sorted(rows,key=lambda r:-r[2]): print(f"| {r[0]} | {r[1]} | {r[2]:.1f} | {r[3]:.1f} | {r[3]-r[2]:+.1f} | {r[4]:+.2f} | {r[5]:+.2f} |")
print('\n## Klassenknoten je Subklasse (Knoten nur am Helden der Subklasse, 3 Teams, Deckel 11, gepaart mit Basis desselben Teams)')
cell={}
for cfg,d in C.items():
    if cfg.startswith('cn_'):
        _,s,n=cfg.split('_'); ds=[];db=[];dt=[]
        for k,r in d.items():
            if k in b: ds.append(min(r['room'],11)-min(b[k]['room'],11)); db.append(int(r['room']>10)-int(b[k]['room']>10)); dt.append(tk(r)-tk(b[k]))
        cell[(s,n)]=(len(ds),mean(ds),mean(db),0)   # Schaden/Raum nicht vergleichbar (Basis Deckel 20, Knoten Deckel 11)
print('| Subklasse | VC (Vitality) | MCR (Strength) | SCR (Support) | Summe Δ Raum |\n|--|--|--|--|--|')
for s in sorted({k[0] for k in cell}):
    t=[cell.get((s,n)) for n in ('VC','MCR','SCR')]
    f2=lambda c:'-' if not c else f"{c[1]:+.2f} ({c[0]})"
    print(f"| {s} | {f2(t[0])} | {f2(t[1])} | {f2(t[2])} | {sum(c[1] for c in t if c):+.2f} |")
print('(Zelle: Δ Raum, Anzahl Läufe)')
print('\nNach Knotenart (Ø über Subklassen): ',end='')
for n in('VC','MCR','SCR'):
    x=[v for (s,nn),v in cell.items() if nn==n]; print(f"{n} Δ Raum {mean([v[1] for v in x]):+.2f} Δ Boss10 {mean([v[2] for v in x])*100:+.0f} pp (n={sum(v[0] for v in x)}); ",end='')
print('\n\n## Einzelknoten mit mehr Läufen (alle 4 Helden, Deckel 11, gepaart mit Basis aus out_main)')
bb=M['base']
for n,name in (('MK','Ambush'),('JSV','Lifebond'),('SNL','Campfire Tales'),('VBN2','Bulwark')):
    d=C['n_'+n]; ks=[k for k in d if k in bb]
    dr=[min(d[k]['room'],11)-min(bb[k]['room'],11) for k in ks]; db=[int(d[k]['room']>10)-int(bb[k]['room']>10) for k in ks]; dt=[tk(d[k])-tk(bb[k]) for k in ks]
    print(f"- {name} ({n}) n={len(ks)}: Δ Raum {mean(dr):+.2f} ±{se(dr):.2f}, Δ Boss10 {mean(db)*100:+.0f} pp ±{se(db)*100:.0f}, Δ Schaden/Raum {mean(dt):+.1f} ±{se(dt):.1f}")

json.dump({f'{k[0]}_{k[1]}':v for k,v in cell.items()},open('/tmp/ms/cn.json','w'))
