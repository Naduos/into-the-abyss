import json,collections,sys
r=[]
for f in sys.argv[1:]:
    try: r+=json.load(open(f))
    except Exception as e: print('skip',f,e)
print('runs',len(r),'errors',sum(1 for x in r if x['errs']),'stuck',sum(1 for x in r if x['stuck']))
errs=collections.Counter(e for x in r for e in x['errs']); print(errs.most_common(5))
def stat(rs):
    n=len(rs); 
    if not n: return '-'
    return f"n={n:3d} avg={sum(x['room'] for x in rs)/n:5.1f} reach15={sum(x['room']>=15 for x in rs)/n*100:4.0f}% beat15={sum(x['room']>15 for x in rs)/n*100:4.0f}% reach30={sum(x['room']>=30 for x in rs)/n*100:4.0f}% beat30={sum(x['room']>30 for x in rs)/n*100:4.0f}%"
for size in [1,2,4]:
    print('party',size, stat([x for x in r if len(x['party'])==size]))
print('--- per spec (all runs containing it)')
specs=sorted(set(s for x in r for s in x['specs']))
rows=[]
for s in specs:
    rs=[x for x in r if s in x['specs']]
    rows.append((sum(x['room'] for x in rs)/len(rs),s,stat(rs),stat([x for x in rs if len(x['party'])==1])))
for a,s,st,so in sorted(rows,reverse=True): print(f"{s:13s} {st} | solo {so}")
print('--- per class')
for c in ['knight','mage','assassin','ranger','brawler','soulbinder','eldritch']:
    rs=[x for x in r if c in x['party']]; print(f"{c:11s}",stat(rs))
print('--- death places (top)')
print(collections.Counter(x['deadIn'].split('+')[0] for x in r).most_common(15))
print('--- death by biome index')
print(collections.Counter((len(x['biomes']), x['biomes'][-1] if x['biomes'] else '') for x in r).most_common())
