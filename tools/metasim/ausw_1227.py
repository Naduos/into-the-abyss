import json,glob,statistics as st,numpy as np
S=json.load(open('/tmp/bt/specs.json')); nm={s[0]:s[1] for v in S.values() for s in v}
def lade(d): return {r['seed']:r for f in glob.glob(d+'/*.json') for r in json.load(open(f))}
B,X,F=[lade('/tmp/bt/bal/'+d) for d in ('o20','ox','of')]
alt=json.load(open('docs/entwuerfe/meta_sim_data2/runs.json')); AB={int(k):r for k,r in alt['rbase'].items()}; AF={int(k):r for k,r in alt['rfull'].items()}
sp=sorted(nm); ix={s:i for i,s in enumerate(sp)}
def sps(r): return [x if isinstance(x,str) else x[0] for x in r['specs']]
def ridge(L,lam=3.):
    M=np.zeros((len(L),len(sp))); y=np.zeros(len(L))
    for i,(r,m) in enumerate(L):
        for s in sps(r): M[i,ix[s]]=1
        y[i]=r['room']-m
    return np.linalg.solve(M.T@M+lam*np.eye(len(sp)),M.T@y)
def mit(*D): return [(r,st.mean(q['room'] for q in d.values())) for d in D if d for r in d.values()]
def z(n,d):
    R=[r['room'] for r in d.values()]; print(f"{n}: n={len(R)} Raum {st.mean(R):.2f} ±{st.stdev(R)/len(R)**.5:.2f}, Boss10 {100*sum(x>10 for x in R)/len(R):.0f} %")
z('Basis alt',AB); z('Basis neu',B); z('Baum alt',AF); z('Baum neu',F)
for n,a,b in (('Basis',AB,B),('Baum',AF,F)):
    k=[s for s in b if s in a]; d=[b[s]['room']-a[s]['room'] for s in k]; print(n,'gepaart',len(k),f"{st.mean(d):+.2f} ±{st.stdev(d)/len(d)**.5:.2f}")
solo={s:r for s,r in X.items() if len(r['specs'])==1}; duo={s:r for s,r in X.items() if len(r['specs'])==2}; z('Solo',solo); z('Duo',duo)
wn=ridge(mit(B,F)); wa=ridge(mit(AB,AF)); wd=ridge(mit(duo)); ms=st.mean(r['room'] for r in solo.values())
rng=np.random.default_rng(1); L=mit(B,F); bs=np.std([ridge([L[i] for i in rng.integers(0,len(L),len(L))]) for _ in range(300)],axis=0)
print('Spec | Team neu ±  | Team alt | Duo | Solo Δ (Raeume)')
for s in sorted(sp,key=lambda s:-wn[ix[s]]):
    q=[r['room'] for r in solo.values() if sps(r)==[s]]; print(f"{nm[s]:18} {wn[ix[s]]:+.2f} ±{bs[ix[s]]:.2f} | {wa[ix[s]]:+.2f} | {wd[ix[s]]:+.2f} | {st.mean(q)-ms:+.2f} {q}")
