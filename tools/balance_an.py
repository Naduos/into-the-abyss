#!/usr/bin/env python3
"""Auswertung: balance_an.py cmp  v1dir v2dir [cap]  |  hard normdir harddir hardmdir | rank dir [cap]"""
import sys,json,glob,math,statistics as st,collections
CAP=20
def load(d,pat='*.json'):
    r={}
    for f in sorted(glob.glob(d+'/'+pat)):
        try:
            for x in json.load(open(f)): r[x['seed']]=x
        except Exception as e: pass
    return r
def rm(x,cap=CAP): return min(x['room'],cap)
def ms(v):
    n=len(v); m=sum(v)/n if n else 0; sd=st.stdev(v) if n>1 else 0; return m,sd/math.sqrt(n) if n else 0,n
if sys.argv[1]=='cmp':
    a,b=load(sys.argv[2]),load(sys.argv[3]); K=sorted(set(a)&set(b)); cap=int(sys.argv[4]) if len(sys.argv)>4 else CAP
    d=[rm(b[k],cap)-rm(a[k],cap) for k in K]
    print('n',len(K),'v1 Ø',ms([rm(a[k],cap) for k in K]),'v2 Ø',ms([rm(b[k],cap) for k in K]),'Diff',ms(d))
    print('Raum>=11 (Boss 10 geschlagen) v1',sum(a[k]['room']>10 for k in K),'v2',sum(b[k]['room']>10 for k in K),'Siege',sum(a[k]['won'] for k in K),sum(b[k]['won'] for k in K))
    print('Tode in Raum 10: v1',sum(a[k]['room']==10 and not a[k]['won'] for k in K),'v2',sum(b[k]['room']==10 and not b[k]['won'] for k in K))
    for k in K: print(k,a[k]['party'],a[k]['specs'],'v1',a[k]['room'],a[k]['deadIn'][:20],'| v2',b[k]['room'],b[k]['deadIn'][:20],b[k]['sec'],'s')
if sys.argv[1]=='hard':
    n,h,hm=load(sys.argv[2]),load(sys.argv[3],'HARD_*.json'),load(sys.argv[3],'HARDM_*.json')
    K=sorted(set(n)&set(h)&set(hm)); print('Teams (vollständig)',len(K))
    for nm,d in [('Normal',n),('Hart',h),('Hart+3 Mods',hm)]:
        v=[rm(d[k]) for k in K]; m,se,_=ms(v); sc=[d[k].get('score') or 0 for k in K]
        print(f"{nm:12s} Ø Raum {m:5.1f} ±{se:3.1f}  Median {st.median(v):4.1f}  Raum>10 {sum(d[k]['room']>10 for k in K)}/{len(K)}  Siege {sum(d[k]['won'] for k in K)}  Ø Score {st.mean(sc):6.0f}  Ø Sek {st.mean(d[k]['sec'] for k in K):.0f}")
    for a,b,t in [(n,h,'Normal-Hart'),(h,hm,'Hart-Hart+Mods'),(n,hm,'Normal-Hart+Mods')]:
        d=[rm(a[k])-rm(b[k]) for k in K]; m,se,_=ms(d); print(f'{t}: Differenz Ø {m:+.1f} ±{se:.1f} (gepaart)')
    for nm,d in [('Hart',h),('Hart+Mods',hm)]: print(nm,'Todesorte',collections.Counter(d[k]['deadIn'][:22] for k in K).most_common(6))
    print('Fehler/Stuck/JS:',sum(1 for d in (n,h,hm) for k in K if d[k]['errs']),sum(1 for d in (n,h,hm) for k in K if d[k]['stuck']))
    print('Mod-Score-Faktor dm (Hart / Hart+Mods):',st.mean(h[k].get('dm') or 0 for k in K),st.mean(hm[k].get('dm') or 0 for k in K))
if sys.argv[1]=='rank':
    R=load(sys.argv[2]); cap=int(sys.argv[3]) if len(sys.argv)>3 else 14
    X=list(R.values()); print('Läufe',len(X),'Fehler',sum(1 for x in X if x['errs']),'stuck',sum(1 for x in X if x['stuck']),'Gesamt-Ø',round(st.mean(rm(x,cap) for x in X),2),'Boss10 geschlagen',sum(x['room']>10 for x in X))
    specs=sorted(set(s for x in X for s in x['specs'])); idx={s:i for i,s in enumerate(specs)}
    import numpy as np
    A=np.zeros((len(X),len(specs))); y=np.array([rm(x,cap) for x in X],float)
    for i,x in enumerate(X):
        for s in x['specs']: A[i,idx[s]]=1.0/len(x['specs'])*1   # Teamgröße 2: Anteil
    lam=1.0; mu=y.mean()
    # Ridge: y = mu + sum_s b_s * [s im Team]   (Indikator, nicht Anteil)
    I=np.zeros((len(X),len(specs)))
    for i,x in enumerate(X):
        for s in x['specs']: I[i,idx[s]]=1
    beta=np.linalg.solve(I.T@I+lam*np.eye(len(specs)),I.T@(y-mu))
    res=y-mu-I@beta; s2=res.var(ddof=1) if len(X)>1 else 0; cov=s2*np.linalg.inv(I.T@I+lam*np.eye(len(specs)))
    rows=[]
    for s in specs:
        rs=[x for x in X if s in x['specs']]; v=[rm(x,cap) for x in rs]; m,se,n=ms(v)
        rows.append((m,s,n,se,st.median(v),sum(x['room']>10 for x in rs)/n,beta[idx[s]],math.sqrt(cov[idx[s],idx[s]]),st.mean(x.get('score') or 0 for x in rs),collections.Counter(x['deadIn'][:16] for x in rs if x['room']<=10).most_common(1)))
    print('| # | Subklasse | n | Ø Raum (Deckel %d) | ±SE | Median | Boss 10 geschlagen | Partner-bereinigt (Ridge) ±SE | Ø Score |'%cap); print('|--|--|--|--|--|--|--|--|--|')
    for i,r in enumerate(sorted(rows,reverse=True),1): print(f'| {i} | {r[1]} | {r[2]} | {r[0]:.1f} | {r[3]:.1f} | {r[4]:.1f} | {r[5]*100:.0f} % | {r[6]:+.1f} ±{r[7]:.1f} | {r[8]:.0f} |')
