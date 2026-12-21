#!/usr/bin/env python3
"""Auswertung der Meta-Sim: meta_an.py outdir teams.json -> Tabellen (Markdown) auf stdout + results.json"""
import sys,json,glob,os,math,collections
out,teams=sys.argv[1:3]; TM=json.load(open(teams))
R=collections.defaultdict(dict)   # cfg -> seed -> run
for f in glob.glob(out+'/*.json')+glob.glob(out+'/*.json.tmp'):
    cfg=os.path.basename(f).split('__')[0]
    try: d=json.load(open(f))
    except Exception: continue
    for r in d: R[cfg][r['seed']]=r
def sc(r): return min(r['room'],11)
def mean(x): return sum(x)/len(x) if x else float('nan')
def se(x):
    n=len(x); 
    if n<2: return float('nan')
    m=mean(x); return math.sqrt(sum((a-m)**2 for a in x)/(n-1)/n)
def paired(cfg,base='base',f=sc):
    s=[k for k in R[cfg] if k in R[base]]; d=[f(R[cfg][k])-f(R[base][k]) for k in s]; return len(d),mean(d),se(d)
def beat(r): return 1 if r['room']>10 else 0
def taken(r): return sum(h['taken'] for h in r['runStats'])/max(1,min(r['room'],11))   # Schaden je Raum (Proxy fuer Haerte der Raeume 1-9)
def falls(r): return sum(h['falls'] for h in r['runStats'])/max(1,min(r['room'],11))
def reach(r): return 1 if r['room']>=11 else 0
res={}
print('## Teams (Normal, Deckel Raum 12)\n| Konfiguration | n | Ø Raum | Boss-10 geschlagen | Raum 12 erreicht | Ø Schritte | gepaart Δ Raum ±SE | Δ Boss10 (pp) |\n|--|--|--|--|--|--|--|--|')
for cfg in ['base','mid12','full25','general25','class']:
    rs=list(R[cfg].values())
    if not rs: continue
    n,dm,ds=paired(cfg); n2,bm,bs=paired(cfg,f=beat)
    print(f"| {cfg} | {len(rs)} | {mean([sc(r) for r in rs]):.2f} ±{se([sc(r) for r in rs]):.2f} | {mean([beat(r) for r in rs])*100:.0f} % | {mean([reach(r) for r in rs])*100:.0f} % | {mean([r['steps'] for r in rs]):.0f} | {dm:+.2f} ±{ds:.2f} | {bm*100:+.0f} ±{bs*100:.0f} |")
    res[cfg]={'n':len(rs),'room':mean([sc(r) for r in rs]),'d':dm,'dse':ds}
# je Subklasse (Hero-Slot-Spec)
spec_of=lambda k,cfg: None
def specs_in(seed):
    i=seed-9000; return [s for s,_ in TM[i]]
print('\n## Subklassen: Ø Raum der Teams mit der Subklasse (Teams der 36, nicht partner-bereinigt) und Zuwachs durch Baum\n| Subklasse | Teams | Base | full25 | Δ full25 | class | Δ class | general25 | Δ general |\n|--|--|--|--|--|--|--|--|--|')
sp=collections.defaultdict(lambda: collections.defaultdict(list))
for cfg in ['base','full25','class','general25','mid12']:
    for k,r in R[cfg].items():
        if k in R['base'] or cfg=='base':
            for s in specs_in(k): sp[s][cfg].append((k,sc(r)))
rows=[]
for s,d in sp.items():
    b=dict(d['base'])
    def dl(cfg):
        x=[v-b[k] for k,v in d[cfg] if k in b]; return mean(x),se(x),len(x)
    rows.append((s,len(b),mean(list(b.values())),dl('full25'),dl('class'),dl('general25'),mean([v for _,v in d['full25']]) if d['full25'] else float('nan')))
for s,n,bm,f,c,g,fm in sorted(rows,key=lambda r:-r[2]):
    print(f"| {s} | {n} | {bm:.1f} | {fm:.1f} | {f[0]:+.1f} ±{f[1]:.1f} | {bm+c[0]:.1f} | {c[0]:+.1f} ±{c[1]:.1f} | {bm+g[0]:.1f} | {g[0]:+.1f} ±{g[1]:.1f} |")
json.dump({'rows':[(r[0],r[1],r[2],r[3],r[4],r[5]) for r in rows],'cfg':res},open('/tmp/ms/results.json','w'))
# Einzelknoten
print('\n## Einzelknoten (alle 4 Helden bekommen den Knoten, gepaart mit Base auf denselben Teams/Seeds)\n| Knoten | Name | n | Δ Raum ±SE | Δ Boss10 (pp) | Δ Schaden/Raum | Δ KOs/Raum |\n|--|--|--|--|--|--|--|')
info=json.load(open('/tmp/ms/info_keep.json'))['tree']
nodes=[]
for cfg in R:
    if cfg.startswith('n_'):
        n,dm,ds=paired(cfg); _,bm,_=paired(cfg,f=beat); _,st,_=paired(cfg,f=taken); _,fl,_=paired(cfg,f=falls)
        nodes.append((dm,cfg[2:],n,ds,bm,st,fl))
for dm,c,n,ds,bm,st,fl in sorted(nodes,key=lambda x:x[5]):
    print(f"| {c} | {info.get(c,['','','',''])[3]} | {n} | {dm:+.2f} ±{ds:.2f} | {bm*100:+.0f} | {st:+.1f} | {fl:+.2f} |")
json.dump(nodes,open('/tmp/ms/nodes.json','w'))
NOISE=('Could not parse CSS','setTransform','reading \'querySelector\'')   # bekannte jsdom-Artefakte (kein Canvas, CSS-Parser)
errs=sum(1 for c in R for r in R[c].values() if [e for e in r['errs'] if not any(n in e for n in NOISE)]); stuck=sum(1 for c in R for r in R[c].values() if r['stuck'])
print(f"\nLaeufe gesamt {sum(len(v) for v in R.values())}, mit JS-Fehlern {errs}, haengend {stuck}, Siege {sum(1 for c in R for r in R[c].values() if r['won'])}")
