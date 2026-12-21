#!/usr/bin/env python3
"""Auswertung Messung 2 (21.12. abends): meta_an3.py <out_r20 neu> <runs_nachmessung.json alt> [teams2.json] -> Markdown auf stdout, /tmp/bs/an3.json
Vorher = out_r20:rbase/rfull aus runs_nachmessung.json (Build 21.12. 03:00), jetzt = neue Laeufe. Gleiche 36 Teams/Seeds (12000+)."""
import sys,json,glob,os,math,collections
import numpy as np
new,oldf=sys.argv[1:3]; TMf=sys.argv[3] if len(sys.argv)>3 else os.path.dirname(os.path.abspath(__file__))+'/../../docs/entwuerfe/meta_sim_data/teams2.json'
TM=json.load(open(TMf)); specs=lambda s:[x for x,_ in TM[s-12000]]
old=json.load(open(oldf)); O={'base':{},'full':{}}
for k,v in old.items():
    if k in('out_r20:rbase','out_r20:rfull'):
        for sd,r in v.items(): O['base' if k.endswith('rbase') else 'full'][int(sd)]=r
N={'base':{},'full':{}}
for f in glob.glob(new+'/*.json')+glob.glob(new+'/*.json.tmp'):
    cfg=os.path.basename(f).split('__')[0]
    try:
        for r in json.load(open(f)): N['base' if cfg=='rbase' else 'full'][r['seed']]=r
    except Exception: pass
mean=lambda x:sum(x)/len(x) if x else float('nan')
def se(x):
    n=len(x); m=mean(x); return math.sqrt(sum((a-m)**2 for a in x)/(n-1)/n) if n>1 else float('nan')
COM=sorted(set(O['base'])&set(N['base'])&set(O['full'])&set(N['full'])); N36=N; N={c:{k:v for k,v in N36[c].items() if k in COM} for c in N36}; O={c:{k:v for k,v in O[c].items() if k in COM} for c in O}
S=sorted({x for t in TM for x,_ in t}); ix={s:i for i,s in enumerate(S)}
def ridge(d,lam=3.0):
    ks=list(d); X=np.zeros((len(ks),len(S))); y=np.array([d[k]['room'] for k in ks],float)
    for i,k in enumerate(ks):
        for s in specs(k): X[i,ix[s]]=1
    m=y.mean(); w=np.linalg.solve(X.T@X+lam*np.eye(len(S)),X.T@(y-m)); return dict(zip(S,w))
b10=lambda r:r['room']>10
def summ(tag,d):
    ks=list(d); return f"{tag}: n={len(ks)}, Ø Raum {mean([d[k]['room'] for k in ks]):.2f} ±{se([d[k]['room'] for k in ks]):.2f}, Boss 10 {mean([b10(d[k]) for k in ks])*100:.0f} %, Raum>=15 {mean([d[k]['room']>=15 for k in ks])*100:.0f} %, Siege {sum(1 for k in ks if d[k]['won'])}"
print('## Gesamt (Deckel 20)')
for cfg in('base','full'): print('- jetzt alle 36 Teams',summ(cfg,N36[cfg]))
for cfg in('base','full'):
    print('- vorher',summ(cfg,O[cfg])); print('- jetzt  ',summ(cfg,N[cfg]))
print(f'(alt/neu-Vergleich nur auf den {len(COM)} gemeinsamen Teams; alle 36 jetzt siehe oben)')
for tag,D in(('vorher',O),('jetzt',N)):
    ks=[k for k in D['base'] if k in D['full']]
    dr=[D['full'][k]['room']-D['base'][k]['room'] for k in ks]; db=[b10(D['full'][k])-b10(D['base'][k]) for k in ks]
    print(f"- Baum-Effekt {tag} (gepaart n={len(ks)}): Δ Raum {mean(dr):+.2f} ±{se(dr):.2f}, Δ Boss10 {mean(db)*100:+.0f} pp ±{se(db)*100:.0f}")
# gepaart alt/neu
for cfg in('base','full'):
    ks=[k for k in N[cfg] if k in O[cfg]]; d=[N[cfg][k]['room']-O[cfg][k]['room'] for k in ks]; e=[b10(N[cfg][k])-b10(O[cfg][k]) for k in ks]
    print(f"- {cfg}: jetzt minus vorher gepaart n={len(ks)}: Δ Raum {mean(d):+.2f} ±{se(d):.2f}, Δ Boss10 {mean(e)*100:+.0f} pp ±{se(e)*100:.0f}")
R={}
for tag,D in(('o',O),('n',N)):
    for cfg in('base','full'): R[(tag,cfg)]=ridge(D[cfg]) if len(D[cfg])>8 else {}
rows=[]
print('\n## Je Subklasse (Teams mit der Subklasse; Ridge = partnerbereinigt, ±ca. 1 Raum)')
print('| Subklasse | Teams | Basis Raum alt→neu | Basis Boss10 alt→neu | Voll Raum alt→neu | Voll Boss10 alt→neu | Ridge Basis alt→neu | Ridge Voll alt→neu | Ridge alle 36 Basis / Voll |\n|--|--|--|--|--|--|--|--|--|')
for s in S:
    ks=[k for k in range(12000,12036) if s in specs(k)]
    def m(D,cfg,f): 
        x=[f(D[cfg][k]) for k in ks if k in D[cfg]]; return mean(x)
    r=dict(spec=s,n=len(ks),
      bo=m(O,'base',lambda r:r['room']),bn=m(N,'base',lambda r:r['room']),bbo=m(O,'base',b10)*100,bbn=m(N,'base',b10)*100,
      fo=m(O,'full',lambda r:r['room']),fn=m(N,'full',lambda r:r['room']),fbo=m(O,'full',b10)*100,fbn=m(N,'full',b10)*100,
      rbo=R[('o','base')].get(s,0),rbn=R[('n','base')].get(s,0),rfo=R[('o','full')].get(s,0),rfn=R[('n','full')].get(s,0))
    rows.append(r)
R36={c:ridge({k:v for k,v in N36[c].items()}) for c in('base','full')}
for r in rows: r['r36b']=R36['base'].get(r['spec'],0); r['r36f']=R36['full'].get(r['spec'],0)
for r in sorted(rows,key=lambda r:-r['r36b']):
    print(f"| {r['spec']} | {r['n']} | {r['bo']:.1f}→{r['bn']:.1f} | {r['bbo']:.0f}→{r['bbn']:.0f} % | {r['fo']:.1f}→{r['fn']:.1f} | {r['fbo']:.0f}→{r['fbn']:.0f} % | {r['rbo']:+.1f}→{r['rbn']:+.1f} | {r['rfo']:+.1f}→{r['rfn']:+.1f} | {r['r36b']:+.1f} / {r['r36f']:+.1f} |")
json.dump(rows,open('/tmp/bs/an3.json','w'))
dead=collections.Counter()
for cfg in('base','full'):
    for k,r in N36[cfg].items():
        if not r['won'] and r['room']<20: dead[(cfg,(r['deadIn'] or '?').split(',')[0].split(' ')[0],min(r['room'],21))]+=1
print('\n## Sterbeorte jetzt (cfg, Gegner, Raum): '+'; '.join(f"{k[0]} {k[1]} R{k[2]}: {v}" for k,v in sorted(dead.items(),key=lambda x:-x[1])[:14]))
