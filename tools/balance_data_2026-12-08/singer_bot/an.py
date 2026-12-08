import json,glob,statistics as st,math,sys
OLD='/home/claude/dev/tools/balance_data_2026-12-08/rank'; NEW='/tmp/sg/new'
def load(d):
    r={}
    for f in glob.glob(d+'/RANK_*.json'):
        x=json.load(open(f))[0]; r[x['seed']]=x
    return r
o,n=load(OLD),load(NEW)
def ms(v):
    m=sum(v)/len(v); return m,(st.stdev(v)/math.sqrt(len(v)) if len(v)>1 else 0)
for sp in('dissrapper','popidol','melody'):
    K=[k for k in n if sp in n[k]['specs'] and k in o]
    if not K: continue
    ro=[min(o[k]['room'],14) for k in K]; rn=[min(n[k]['room'],14) for k in K]; d=[b-a for a,b in zip(ro,rn)]
    same=sum(1 for k in K if o[k]['room']==n[k]['room'])
    print(f"## {sp} n={len(K)} vorher {ms(ro)[0]:.1f}±{ms(ro)[1]:.1f} nachher {ms(rn)[0]:.1f}±{ms(rn)[1]:.1f} Diff {ms(d)[0]:+.1f}±{ms(d)[1]:.1f} Boss10 {sum(r>10 for r in ro)}->{sum(r>10 for r in rn)} gleicher Raum {same}  errs {sum(bool(n[k]['errs']) for k in K)} stuck {sum(bool(n[k]['stuck']) for k in K)}")
    ks=set()
    for k in K:
        for src in(o,n): ks|=set(src[k]['bot2']['mech'].get(sp,{}))
    for m in sorted(ks):
        a=[o[k]['bot2']['mech'].get(sp,{}).get(m) for k in K]; b=[n[k]['bot2']['mech'].get(sp,{}).get(m,0) for k in K]
        print(f"   {m}: vorher {('%.1f'%(sum(x or 0 for x in a)/len(K))) if any(x is not None for x in a) else '-'}  nachher {sum(b)/len(K):.1f}")
